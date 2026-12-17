import fs from 'fs';
import path from 'path';
import shell from 'shelljs';
import { Command } from 'commander';

export class Controller {
  constructor() {
    this.templates = {
      path: path.join(process.cwd(), '.vilare/templates/skills'),
    };
  }

  init() {
    const repository = shell.exec('git rev-parse --show-toplevel', { silent: true });
    const root = repository.code === 0 ? repository.stdout.trim() : process.cwd();

    fs.cpSync(this.templates.path, root, {
      recursive: true,
      filter: source => path.basename(source) !== '.DS_Store',
    });

    fs.mkdirSync(`${root}/.claude`, { recursive: true });

    for (const folder of ['agents', 'plans', 'skills']) {
      const link = `${root}/.claude/${folder}`;

      fs.rmSync(link, { force: true });
      fs.symlinkSync(`../.agents/${folder}`, link);
    }

    console.log('Skills are ready in .agents, and Claude reads them through .claude.');
  }
}

export const skills = () => {
  const program = new Command('skills');
  const controller = new Controller();

  program
    .description('manage agent skills');

  program
    .command('init')
    .description('add the agent skills and the Claude links to the project')
    .action(() => {
      try {
        controller.init();
      } catch (error) {
        program.error(error);
      }
    });

  return program;
};
