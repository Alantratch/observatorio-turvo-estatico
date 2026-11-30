import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const venvPython = join('.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const python = existsSync(venvPython) ? venvPython : (process.platform === 'win32' ? 'python' : 'python3');

for (const [command, args] of [
  [python, ['-m', 'unittest', 'discover', '-s', 'tests']],
  [process.execPath, ['--test', ...readdirSync('tests').filter(file => file.endsWith('.test.mjs')).map(file => join('tests', file))]],
]) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
