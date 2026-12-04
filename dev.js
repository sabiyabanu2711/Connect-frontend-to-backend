import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const processes = [
  {
    name: 'api',
    cwd: path.join(__dirname, 'backend'),
    args: ['--watch', 'server.js'],
  },
  {
    name: 'web',
    cwd: path.join(__dirname, 'frontend'),
    args: [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173'],
  },
];

const children = processes.map(({ name, cwd, args }) => {
  const child = spawn(process.execPath, args, {
    cwd,
    stdio: 'inherit',
  });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
});

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
