import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';

export const envPath = path.resolve(process.cwd(), '../../../.env');

dotenv.config({ path: envPath, quiet: true });

export const readEnv = (file) => {
  return fs.existsSync(file) ? dotenv.parse(fs.readFileSync(file)) : {};
};

export const writeEnv = (file, template, values) => {
  const keys = new Set();

  const lines = fs.readFileSync(template, 'utf8').split('\n').map((line) => {
    const [key] = line.split('=');

    if (!line.includes('=') || !(key in values)) {
      return line;
    }

    keys.add(key);

    return `${key}='${values[key]}'`;
  });

  for (const [key, value] of Object.entries(values)) {
    if (!keys.has(key)) {
      lines.push(`${key}='${value}'`);
    }
  }

  fs.writeFileSync(file, lines.join('\n'));
};

export const config = async(name, ask = true) => {
  const value = process.env[name]?.trim() || '';

  if (!value && ask) {
    const data = await inquirer.prompt([
      {
        type: name.includes('PASSWORD') ? 'password' : 'input',
        name: 'value',
        message: name,
        validate: (value) => {
          return value.trim() === '' ? 'Value is required' : true;
        },
      },
    ]);

    return data.value.trim();
  }

  return value;
};

export const isFileExists = (value) => {
  return fs.existsSync(value);
};

export const isKebabCase = (value) => {
  return /^[a-z]+(-[a-z]+)*$/.test(value);
};

export const isPascalCase = (value) => {
  return /^[A-Z][a-zA-Z]*$/.test(value);
};

export const isUrl = (value) => {
  try {
    const url = new URL(value);

    return !!url;
  } catch (e) {
    return false;
  }
};

export const replace = (file, replacements) => {
  let content = fs.readFileSync(file, 'utf8');

  for (const [search, value] of replacements) {
    content = content.replaceAll(search, value);
  }

  fs.writeFileSync(file, content);
};

export const removeLines = (file, lines) => {
  const content = fs.readFileSync(file, 'utf8')
    .split('\n')
    .filter(line => !lines.includes(line))
    .join('\n');

  fs.writeFileSync(file, content);
};
