import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import shell from 'shelljs';
import { Command } from 'commander';
import { config } from '../utils.js';

export class Controller {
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

    this.snapshot = {
      path: path.join(process.cwd(), '.vilare/snapshots/db.sql.gz'),
    };
  }

  async process() {
    const data = await inquirer.prompt([
      {
        type: 'select',
        name: 'action',
        message: 'Action:',
        choices: ['export', 'import', 'anonimize', 'optimize', 'snapshot'],
      },
      {
        type: 'select',
        name: 'environment',
        message: 'Environment:',
        choices: ['local', 'staging', 'production'],
        when: (answers) => ['export', 'import'].includes(answers.action),
      },
      {
        type: 'select',
        name: 'snapshot',
        message: 'Snapshot:',
        choices: ['make', 'load'],
        when: (answers) => answers.action === 'snapshot',
      },
    ]);

    switch (data.action) {
      case 'export':
        this.export(data.environment);
        break;

      case 'import':
        this.import(data.environment);
        break;

      case 'anonimize':
        this.anonimize();
        break;

      case 'optimize':
        this.optimize();
        break;

      case 'snapshot':
        await (data.snapshot === 'make' ? this.make() : this.load());
        break;

      default:
        break;
    }
  }

  async export(environment) {
    if (fs.existsSync(`${this.wordpress.path}/db.sql.gz`)) {
      shell.exec(`rm ${this.wordpress.path}/db.sql.gz`);
    }

    if (fs.existsSync(`${this.wordpress.path}/db.gz`)) {
      shell.exec(`rm ${this.wordpress.path}/db.gz`);
    }

    switch (environment) {
      case 'local':
        shell.exec(`wp db export ${this.wordpress.path}/db.sql`);
        shell.exec(`gzip ${this.wordpress.path}/db.sql`);
        break;

      case 'staging':
        shell.exec(`wp search-replace ${await config('DOMAIN_LOCAL')} ${await config('DOMAIN_STAGING')} --all-tables --report=0`);
        shell.exec(`wp db export ${this.wordpress.path}/db.sql`);
        shell.exec(`gzip ${this.wordpress.path}/db.sql`);
        shell.exec(`wp search-replace ${await config('DOMAIN_STAGING')} ${await config('DOMAIN_LOCAL')} --all-tables --report=0`);
        break;

      case 'production':
        shell.exec(`wp search-replace ${await config('DOMAIN_LOCAL')} ${await config('DOMAIN_PROD')} --all-tables --report=0`);
        shell.exec(`wp db export ${this.wordpress.path}/db.sql`);
        shell.exec(`gzip ${this.wordpress.path}/db.sql`);
        shell.exec(`wp search-replace ${await config('DOMAIN_PROD')} ${await config('DOMAIN_LOCAL')} --all-tables --report=0`);
        break;

      default:
        break;
    }
  }

  async import(environment) {
    if (fs.existsSync(`${this.wordpress.path}/db.sql.gz`)) {
      shell.exec(`gzip -d ${this.wordpress.path}/db.sql.gz`);
    }

    if (!fs.existsSync(`${this.wordpress.path}/db.sql`)) {
      throw new Error(`Database file not found: ${this.wordpress.path}/db.sql`);
    }

    shell.exec('wp db reset --yes');
    shell.exec(`wp db import ${this.wordpress.path}/db.sql`);
    shell.exec(`rm ${this.wordpress.path}/db.sql`);

    switch (environment) {
      case 'staging':
        shell.exec(`wp search-replace ${await config('DOMAIN_STAGING')} ${await config('DOMAIN_LOCAL')} --all-tables --report=0`);
        break;

      case 'production':
        shell.exec(`wp search-replace ${await config('DOMAIN_PROD')} ${await config('DOMAIN_LOCAL')} --all-tables --report=0`);
        break;

      default:
        break;
    }
  }

  async optimize() {
    shell.exec('wp post delete $(wp post list --post_type=\'revision\' --format=ids) --force');
    shell.exec('wp db query "DELETE pm FROM wp_postmeta pm LEFT JOIN wp_posts wp ON wp.ID = pm.post_id WHERE wp.ID IS NULL;"');
    shell.exec('wp db query "DELETE FROM wp_commentmeta WHERE comment_id NOT IN (SELECT comment_id FROM wp_comments);"');
    shell.exec('wp db query "DELETE FROM wp_options WHERE option_name LIKE \'_wp_session_%\'"');
    shell.exec('wp db query "DELETE FROM wp_options WHERE option_name LIKE (\'%_transient_%\')"');
    shell.exec('wp db query "DELETE FROM wp_comments WHERE comment_type = \'pingback\';"');
    shell.exec('wp db query "DELETE FROM wp_comments WHERE comment_type = \'trackback\';"');
    shell.exec('wp db optimize');
  }

  async anonimize() {
    const prefix = shell.exec('wp db prefix', { silent: true }).stdout.trim();
    const tables = shell.exec('wp db tables --all-tables-with-prefix --format=csv', { silent: true }).stdout.trim().split(',');
    const query = sql => shell.exec(`wp db query "${sql}"`);

    shell.exec('wp option set blog_public 0');
    shell.exec('wp option update admin_email admin@example.test');
    shell.exec('wp option update new_admin_email admin@example.test');

    query(`UPDATE ${prefix}users SET user_login = CONCAT('user', ID), user_nicename = CONCAT('user', ID), display_name = CONCAT('User ', ID), user_email = CONCAT('user', ID, '@example.test'), user_url = '', user_pass = MD5('test1234'), user_activation_key = ''`);
    query(`UPDATE ${prefix}usermeta SET meta_value = '' WHERE meta_key IN ('first_name', 'last_name', 'description')`);
    query(`UPDATE ${prefix}usermeta SET meta_value = CONCAT('user', user_id) WHERE meta_key = 'nickname'`);
    query(`DELETE FROM ${prefix}usermeta WHERE meta_key = 'session_tokens' OR meta_key LIKE 'billing\\_%' OR meta_key LIKE 'shipping\\_%'`);
    query(`UPDATE ${prefix}comments SET comment_author = 'Visitor', comment_author_email = CONCAT('comment', comment_ID, '@example.test'), comment_author_url = '', comment_author_IP = '', comment_agent = ''`);
    query(`DELETE FROM ${prefix}posts WHERE post_type IN ('shop_order', 'shop_order_refund', 'shop_order_placehold', 'shop_subscription', 'flamingo_inbound', 'flamingo_contact')`);

    const sensitive = [
      'wc_orders',
      'wc_orders_meta',
      'wc_order_addresses',
      'wc_order_operational_data',
      'wc_order_stats',
      'wc_order_product_lookup',
      'wc_order_tax_lookup',
      'wc_order_coupon_lookup',
      'wc_customer_lookup',
      'wc_download_log',
      'woocommerce_order_items',
      'woocommerce_order_itemmeta',
      'woocommerce_sessions',
      'woocommerce_downloadable_product_permissions',
      'gf_entry',
      'gf_entry_meta',
      'gf_entry_notes',
      'wpforms_entries',
      'wpforms_entry_fields',
      'wpforms_entry_meta',
      'frmt_form_entry',
      'frmt_form_entry_meta',
    ].map(table => `${prefix}${table}`).filter(table => tables.includes(table));

    for (const table of sensitive) {
      query(`TRUNCATE TABLE ${table}`);
    }

    console.log('\r\nUsers can log in as user<ID> with password test1234. Administrators:');
    shell.exec('wp user list --role=administrator --fields=ID,user_login');
  }

  async make() {
    const backup = `${this.output.path}/backup.sql`;
    const snapshot = this.snapshot.path.replace(/\.gz$/, '');

    fs.mkdirSync(this.output.path, { recursive: true });
    fs.mkdirSync(path.dirname(this.snapshot.path), { recursive: true });

    if (shell.exec(`wp db export ${backup}`).code !== 0) {
      throw new Error('Could not back up the database');
    }

    try {
      await this.anonimize();
      await this.optimize();

      if (shell.exec(`wp db export ${snapshot}`).code !== 0) {
        throw new Error('Could not export the snapshot');
      }

      shell.exec(`gzip -f ${snapshot}`);
    } finally {
      shell.exec('wp db reset --yes');
      shell.exec(`wp db import ${backup}`);
      fs.rmSync(backup);
    }

    console.log(`\r\nSnapshot saved to ${path.relative(this.theme.path, this.snapshot.path)}`);
  }

  async load() {
    if (!fs.existsSync(this.snapshot.path)) {
      throw new Error(`Snapshot not found: ${this.snapshot.path}`);
    }

    shell.exec('wp db reset --yes');

    if (shell.exec(`gzip -dc ${this.snapshot.path} | wp db import -`).code !== 0) {
      throw new Error('Could not import the snapshot');
    }

    const domain = shell.exec('wp option get home', { silent: true }).stdout.trim();

    shell.exec(`wp search-replace ${domain} ${await config('DOMAIN_LOCAL')} --all-tables --report=0`);
    shell.exec('wp cache flush');

    console.log('\r\nUsers can log in as user<ID> with password test1234. Administrators:');
    shell.exec('wp user list --role=administrator --fields=ID,user_login');
  }
}

export const database = () => {
  const program = new Command('database');
  const controller = new Controller();

  program
    .description('manage project database')
    .action(async() => {
      await controller.process();
    });

  program
    .command('export')
    .description('export database')
    .option('-e, --env <env>', 'local | staging | production', 'local')
    .action(async(options) => {
      try {
        await controller.export(options.env);
      } catch (error) {
        program.error(error);
      }
    });

  program
    .command('import')
    .description('import database')
    .option('-e, --env <env>', 'local | staging | production', 'local')
    .action(async(options) => {
      try {
        await controller.import(options.env);
      } catch (error) {
        program.error(error);
      }
    });

  program
    .command('anonimize')
    .description('anonimize database')
    .action(async() => {
      try {
        await controller.anonimize();
      } catch (error) {
        program.error(error);
      }
    });

  program
    .command('optimize')
    .description('optimize database')
    .action(async() => {
      try {
        await controller.optimize();
      } catch (error) {
        program.error(error);
      }
    });

  const snapshot = program
    .command('snapshot')
    .description('manage the anonimized database snapshot');

  snapshot
    .command('make')
    .description('save an anonimized copy of the database to .vilare/snapshots')
    .action(async() => {
      try {
        await controller.make();
      } catch (error) {
        program.error(error);
      }
    });

  snapshot
    .command('load')
    .description('replace the database with the snapshot from .vilare/snapshots')
    .action(async() => {
      try {
        await controller.load();
      } catch (error) {
        program.error(error);
      }
    });

  return program;
};
