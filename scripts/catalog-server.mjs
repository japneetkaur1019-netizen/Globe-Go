import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

export function startCatalogServer() {
  return spawn(process.execPath, [
    'node_modules/json-server/lib/bin.js',
    'mock-db.json',
    '--host', '127.0.0.1',
    '--port', '3001',
  ], { cwd: root, stdio: 'inherit' });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const server = startCatalogServer();
  server.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
  server.on('exit', (code) => { process.exitCode = code ?? 0; });
  process.on('SIGINT', () => server.kill());
  process.on('SIGTERM', () => server.kill());
}
