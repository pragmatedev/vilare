import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import shell from 'shelljs';
import { Command } from 'commander';
import { config, envPath, readEnv, removeLines, replace, writeEnv } from '../utils.js';
import { Controller as Skills } from './skills.js';

class Controller {
  constructor() {
    this.wordpress = {
      path: path.resolve(process.cwd(), '../../..'),
    };

    this.theme = {
      path: path.join(process.cwd()),
      slug: path.basename(path.join(process.cwd())),
    };

    this.templates = {
      path: path.join(process.cwd(), '.vilare/templates'),
    };

    this.output = {
      path: path.join(process.cwd(), '.output'),
    };
  }

  async prepare() {
    console.log('\r\n🖌️ Setting Up WordPress Theme \r\n');

    const data = await inquirer.prompt([
      {
        type: 'input',
        name: 'slug',
        message: 'Slug:',
        default: 'vilare',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'name',
        message: 'Name:',
        default: 'Vilare',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'author',
        message: 'Author:',
        default: 'pragmatedev',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'author_uri',
        message: 'Author URI:',
        default: 'https://pragmate.dev',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
    ]);

    console.log();

    const files = fs.readdirSync(process.cwd())
      .filter(entry => !['.DS_Store', '.git', 'README.md', 'vilare.sh', 'docker-compose.yml', '.env', '.pnpm-store'].includes(entry))
      .map(entry => ({
        source: `${process.cwd()}/${entry}`,
        destination: `${process.cwd()}/wp-content/themes/${data.slug}/${entry}`,
      }));

    removeLines(`${process.cwd()}/.gitignore`, ['composer.lock', 'pnpm-lock.yaml']);

    replace(`${process.cwd()}/package.json`, [
      ['husky .husky', `cd ../../.. && husky wp-content/themes/${data.slug}/.husky`],
    ]);

    replace(`${process.cwd()}/.husky/pre-commit`, [
      ['pnpm lint-staged', 'docker compose exec -T -u www-data wordpress pnpm lint-staged'],
    ]);

    replace(`${process.cwd()}/composer.json`, [
      ['vilare/theme', `${data.slug}/theme`],
      ['Vilare Theme', `${data.name} Theme`],
    ]);

    replace(`${process.cwd()}/resources/style.css`, [
      ['Theme Name: Vilare', `Theme Name: ${data.name}`],
      ['Description: Vilare Theme', `Description: ${data.name} Theme`],
      ['Author: pragmatedev', `Author: ${data.author}`],
      ['Author URI: https://pragmate.dev', `Author URI: ${data.author_uri}`],
    ]);

    replace(`${process.cwd()}/docker-compose.yml`, [
      ['services:\n', `name: ${data.slug}\n\nservices:\n`],
      ['working_dir: /var/www/html\n', `working_dir: /var/www/html/wp-content/themes/${data.slug}\n`],
      ...['wordpress', 'vite', 'database', 'mailer', 'phpmyadmin'].map(service => [
        `  ${service}:\n    image:`,
        `  ${service}:\n    container_name: ${data.slug}-${service}\n    image:`,
      ]),
    ]);

    fs.mkdirSync(`${process.cwd()}/wp-content/themes/${data.slug}`, { recursive: true });

    for (const entry of files) {
      fs.renameSync(entry.source, entry.destination);
    }
  }

  async install() {
    await this.config();
    await this.htaccess();
    await this.core();
    await this.plugins();
    await this.repo();

    new Skills().init();
  }

  async activate() {
    console.log('🎨 Setting Up WordPress Theme\r\n');

    shell.exec('pnpm translate:build');
    shell.exec(`wp theme activate ${this.theme.slug}/resources`);
    shell.exec('wp post create --post_type=page --post_title="Playground" --page_template="playground" --post_status=publish --post_author=1');
    shell.exec('wp post create --post_type=page --post_title="Demo" --page_template="playground" --post_status=publish --post_author=1 --post_content=\'<!-- wp:acf/guide {"name":"acf/guide","data":[],"mode":"preview"} /-->\'');

    console.log();
  }

  async config() {
    console.log('🔑 Setting Up System Configuration\r\n');

    const env = readEnv(envPath);

    const questions = [
      {
        type: 'input',
        name: 'DATABASE_NAME',
        message: 'DATABASE_NAME: ',
        default: 'wordpress',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DATABASE_USER',
        message: 'DATABASE_USER: ',
        default: 'root',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DATABASE_PASSWORD',
        message: 'DATABASE_PASSWORD: ',
        default: 'root',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DATABASE_HOST',
        message: 'DATABASE_HOST: ',
        default: 'database',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DATABASE_CHARSET',
        message: 'DATABASE_CHARSET: ',
        default: 'utf8mb4',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DATABASE_COLLATE',
        message: 'DATABASE_COLLATE: ',
        default: 'utf8mb4_general_ci',
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DOMAIN_LOCAL',
        message: 'DOMAIN_LOCAL: ',
        default: `http://${this.theme.slug}.localhost${process.env.WORDPRESS_PORT === '80' ? '' : `:${process.env.WORDPRESS_PORT}`}`,
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DOMAIN_PROD',
        message: 'DOMAIN_PROD: ',
        default: `https://${this.theme.slug}.com`,
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'input',
        name: 'DOMAIN_STAGING',
        message: 'DOMAIN_STAGING: ',
        default: `https://dev.${this.theme.slug}.com`,
        validate: (value) => value ? true : 'value is required',
      },
      {
        type: 'password',
        name: 'ACF_PRO_LICENSE',
        message: 'ACF_PRO_LICENSE: ',
      },
    ];

    const inputs = await inquirer.prompt(questions.map(question => ({
      ...question,
      default: env[question.name] || question.default,
    })));

    console.log();

    const values = { ...env, ...inputs };

    fs.copyFileSync(`${this.templates.path}/configs/env`, `${this.wordpress.path}/.env.example`);
    writeEnv(envPath, `${this.templates.path}/configs/env`, values);

    Object.assign(process.env, values);
  }

  async htaccess() {
    const domains = {
      local: (await config('DOMAIN_LOCAL')).replace(/^https?:\/\//, '').replace(/\//g, ''),
      prod: (await config('DOMAIN_PROD')).replace(/^https?:\/\//, '').replace(/\//g, ''),
    };

    fs.copyFileSync(`${this.templates.path}/configs/htaccess`, `${this.wordpress.path}/.htaccess`);
    fs.copyFileSync(`${this.templates.path}/configs/htpasswd`, `${this.wordpress.path}/.htpasswd`);

    replace(`${this.wordpress.path}/.htaccess`, [
      ['example.test', domains.local],
      ['example.com', domains.prod],
      ['themes/vilare', `themes/${this.theme.slug}`],
    ]);
  }

  async core() {
    console.log('🔧 Setting Up WordPress Core\r\n');

    const site = await inquirer.prompt([
      {
        type: 'input',
        name: 'title',
        message: 'Title:',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'username',
        message: 'Username:',
        default: 'webmaster',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'password',
        message: 'Password:',
        default: 'test1234',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
      {
        type: 'input',
        name: 'email',
        message: 'Email:',
        default: 'team@pragmate.dev',
        validate: (value) => {
          return value ? true : 'value is required';
        },
      },
    ]);

    console.log();

    fs.copyFileSync(`${this.templates.path}/configs/wp-config.php`, `${this.wordpress.path}/wp-config.php`);
    fs.copyFileSync(`${this.templates.path}/configs/wp-cli.yml`, `${this.wordpress.path}/wp-cli.yml`);

    shell.exec(`wp core download --path=${this.wordpress.path}`);
    shell.exec('wp db reset --yes');
    shell.exec(`wp core install --url="${await config('DOMAIN_LOCAL')}" --title="${site.title}" --admin_user="${site.username}" --admin_password="${site.password}" --admin_email="${site.email}" --skip-email`);
    shell.exec('wp user update 1 --first_name=Dev --last_name=Team');
    shell.exec('wp user meta update 1 show_welcome_panel 0');
    shell.exec('wp post delete 3 --force');
    shell.exec('wp post update 2 --post_title=Homepage --post_name=homepage');
    shell.exec('wp term update category 1 --name=News --slug=news');
    shell.exec('wp plugin delete hello akismet');
    shell.exec('wp theme delete ipsum twentytwentythree twentytwentyfour twentytwentyfive');
    shell.exec('wp comment delete 1 --force');
    shell.exec('wp option set blog_public 0');
    shell.exec('wp option update show_on_front page');
    shell.exec('wp option update page_on_front 2');
    shell.exec('wp option update page_for_posts $(wp post create --post_title=Blog --post_name=blog --post_type=page --post_status=publish --post_author=1 --porcelain)');
    shell.exec('wp option update default_comment_status closed');
    shell.exec('wp option update default_ping_status closed');
    shell.exec('wp rewrite structure \'/%postname%/\'');
    shell.exec('wp rewrite flush --hard');

    fs.copyFileSync(`${this.templates.path}/configs/phpcs.xml.dist`, `${this.wordpress.path}/phpcs.xml.dist`);
    fs.copyFileSync(`${this.templates.path}/configs/gitignore`, `${this.wordpress.path}/.gitignore`);
    fs.copyFileSync(`${this.templates.path}/configs/gitattributes`, `${this.wordpress.path}/.gitattributes`);
    fs.unlinkSync(`${this.wordpress.path}/wp-cli.yml`);

    console.log();
  }

  async plugins() {
    console.log('🧩 Setting Up WordPress Plugins \r\n');

    const inputs = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'plugins',
        message: 'Plugins:',
        choices: [
          {
            name: 'Advanced Custom Fields',
            value: 'advanced-custom-fields',
            checked: true,
          },
          {
            name: 'Cache Enabler',
            value: 'cache-enabler',
            checked: false,
          },
          {
            name: 'Contact Form 7',
            value: 'contact-form-7',
            checked: false,
          },
          {
            name: 'Yoast SEO',
            value: 'wordpress-seo',
            checked: false,
          },
        ],
      },
    ]);

    console.log();

    if (inputs.plugins.includes('advanced-custom-fields')) {
      const license = await config('ACF_PRO_LICENSE', false);

      if (license) {
        shell.exec(`wp plugin install "https://connect.advancedcustomfields.com/v2/plugins/download?p=pro&k=${license}" --activate`);
      } else {
        shell.exec('wp plugin install https://advancedcustomfields.com/latest/ --activate');
      }
    }

    if (inputs.plugins.includes('cache-enabler')) {
      shell.exec('wp plugin install cache-enabler --activate');
      shell.exec('wp option patch update cache_enabler cache_expires 1', { silent: true });
      shell.exec('wp option patch update cache_enabler cache_expiry_time 4', { silent: true });
      shell.exec('wp option patch update cache_enabler clear_site_cache_on_saved_post 1', { silent: true });
      shell.exec('wp option patch update cache_enabler clear_site_cache_on_saved_term 1', { silent: true });
      shell.exec('wp option patch update cache_enabler clear_site_cache_on_saved_user 1', { silent: true });
      shell.exec('wp option patch update cache_enabler clear_site_cache_on_changed_plugin 1', { silent: true });
      shell.exec('wp plugin deactivate cache-enabler', { silent: true });
    }

    if (inputs.plugins.includes('contact-form-7')) {
      shell.exec('wp plugin install contact-form-7 --activate');
    }

    if (inputs.plugins.includes('wordpress-seo')) {
      shell.exec('wp plugin install wordpress-seo --activate');
      shell.exec('wp option patch update wpseo dismiss_configuration_workout_notice 1', { silent: true });
      shell.exec('wp option patch update wpseo ignore_search_engines_discouraged_notice 1', { silent: true });
      shell.exec('wp option patch update wpseo enable_ai_generator 0', { silent: true });
      shell.exec('wp option patch update wpseo enable_metabox_insights 0', { silent: true });
      shell.exec('wp option patch update wpseo enable_admin_bar_menu 0', { silent: true });
      shell.exec('wp option patch update wpseo enable_cornerstone_content 0', { silent: true });
      shell.exec('wp option patch update wpseo semrush_integration_active 0', { silent: true });
      shell.exec('wp option patch update wpseo wincher_integration_active 0', { silent: true });
    }

    console.log();
  }

  async repo() {
    console.log('🔄 Setting Up Repository \r\n');

    const { remote } = await inquirer.prompt([
      {
        type: 'input',
        name: 'remote',
        message: 'Remote:',
        default: '',
      },
    ]);

    console.log();

    shell.cd(this.wordpress.path);

    if (remote.includes('bitbucket')) {
      fs.copyFileSync(`${this.templates.path}/pipelines/bitbucket-pipelines.yml`, `${this.wordpress.path}/bitbucket-pipelines.yml`);
      replace(`${this.wordpress.path}/bitbucket-pipelines.yml`, [['themes/vilare', `themes/${this.theme.slug}`]]);
    }

    if (remote.includes('github')) {
      fs.mkdirSync(`${this.wordpress.path}/.github/workflows`, { recursive: true });
      fs.copyFileSync(`${this.templates.path}/pipelines/github-lint.yml`, `${this.wordpress.path}/.github/workflows/lint.yml`);
      replace(`${this.wordpress.path}/.github/workflows/lint.yml`, [['themes/vilare', `themes/${this.theme.slug}`]]);
    }

    shell.exec('git init --initial-branch=master --quiet');

    if (remote) {
      shell.exec(`git remote add origin ${remote}`);
    }

    shell.cd(this.theme.path);

    console.log();
  }
}

export const install = () => {
  const program = new Command('install');
  const controller = new Controller();

  program
    .description('install project')
    .option('-p, --prepare', 'prepare project installation')
    .option('-a, --activate', 'activate the theme')
    .action(async(options) => {
      try {
        if (options.prepare) {
          await controller.prepare();
        } else if (options.activate) {
          await controller.activate();
        } else {
          await controller.install();
        }
      } catch (error) {
        program.error(error);
      }
    });

  return program;
};
