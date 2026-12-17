import { Command } from 'commander';
import { database } from './commands/database.js';
import { component } from './commands/component.js';
import { install } from './commands/install.js';
import { model } from './commands/model.js';
import { release } from './commands/release.js';
import { deploy } from './commands/deploy.js';
import { test } from './commands/test.js';
import { skills } from './commands/skills.js';

const program = new Command();

console.clear();

program
  .name('vilare')
  .version('1.0.0');

program.addCommand(database());
program.addCommand(component());
program.addCommand(model());
program.addCommand(release());
program.addCommand(deploy());
program.addCommand(test());
program.addCommand(skills());
program.addCommand(install());

program.parseAsync(process.argv);
