import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const frontend = fileURLToPath(new URL('../final_project_personal_financial_tracker/', import.meta.url));
const vite = fileURLToPath(new URL('../final_project_personal_financial_tracker/node_modules/vite/bin/vite.js', import.meta.url));
if (!existsSync(vite)) throw new Error('Install frontend dependencies: npm.cmd --prefix final_project_personal_financial_tracker install');
const children = [
  spawn(process.execPath, ['--watch', 'server.js'], { cwd: root, stdio: 'inherit' }),
  spawn(process.execPath, [vite], { cwd: frontend, stdio: 'inherit' }),
];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
}
for (const child of children) {
  child.on('error', (error) => { console.error(error.message); stop(1); });
  child.on('exit', (code) => stop(code || 0));
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
