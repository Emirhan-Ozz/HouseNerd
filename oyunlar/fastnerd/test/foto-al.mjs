// foto.html'in çektiği resimleri assets/img altına yazar. Çalıştır: node test/foto-al.mjs, sonra test/foto.html?is=dunya | araba | kapak
import { createServer } from 'node:http'; import { writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const kok = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img');
createServer((q, y) => { y.setHeader('access-control-allow-origin', '*'); const m = /^\/((?:dunya|araba)\/)?([a-z0-9-]+\.(?:webp|jpg))$/.exec(q.url); if (q.method !== 'POST' || !m) { y.statusCode = 400; return y.end(); } const l = []; q.on('data', d => l.push(d)); q.on('end', () => { const f = join(kok, m[1] || '', m[2]); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.concat(l)); y.end('tamam'); }); }).listen(5181, '127.0.0.1', () => console.log('hazır: 5181'));
setTimeout(() => process.exit(0), 1000 * 60 * 30).unref?.();
