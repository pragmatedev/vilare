import fs from 'fs';
import path from 'path';
import { merge } from 'lodash-es';
import { config } from '../utils.js';

class Plugin {
  async components() {
    const assets = [];

    for (const type of ['components', 'blocks', 'templates', 'plugins']) {
      for (const item of fs.readdirSync(`resources/${type}`)) {
        if (fs.existsSync(`resources/${type}/${item}/script.js`)) {
          assets.push(`resources/${type}/${item}/script.js`);
        }

        if (fs.existsSync(`resources/${type}/${item}/style.scss`)) {
          assets.push(`resources/${type}/${item}/style.scss`);
        }
      }
    }

    return assets;
  }

  async domain() {
    return await config('DOMAIN_LOCAL');
  }
}

export default function() {
  const ROOT = path.resolve(process.cwd(), '../../../');
  const BASE = process.cwd().replace(ROOT, '');

  const plugin = new Plugin();

  return {
    name: 'vilare',

    async config(config) {
      const setup = {
        base: process.env.NODE_ENV === 'production' ? `${BASE}/dist/` : BASE,

        build: {
          rollupOptions: {
            input: [
              ...config.build.rollupOptions.input,
              ...await plugin.components(),
            ],
          },
        },

        css: {
          preprocessorOptions: {
            scss: {
              silenceDeprecations: ['global-builtin', 'import', 'legacy-js-api'],
            },
          },
        },

        server: {
          host: process.env.VITE_HOST,
          port: Number(process.env.VITE_PORT) || undefined,
          strictPort: !!process.env.VITE_PORT,
          cors: {
            origin: process.env.NODE_ENV !== 'production' ? await plugin.domain() : '',
          },
        },

        resolve: {
          alias: {
            '@': `${process.cwd()}`,
            '@styles': `${process.cwd()}/resources/styles`,
            '@scripts': `${process.cwd()}/resources/scripts`,
          },
        },
      };

      Object.assign(config, merge(config, setup));
    },

    configureServer(server) {
      if (!process.env.WORDPRESS_PORT) {
        return;
      }

      server.printUrls = () => {
        const urls = {
          WordPress: process.env.DOMAIN_LOCAL,
          Mailpit: `http://localhost:${process.env.MAILER_PORT}`,
          phpMyAdmin: `http://localhost:${process.env.PMA_PORT}`,
        };

        for (const [label, url] of Object.entries(urls)) {
          server.config.logger.info(`  ➜  ${`${label}:`.padEnd(12)}${url}`);
        }
      };
    },

    handleHotUpdate({ file, server }) {
      if (file.endsWith('.php')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}
