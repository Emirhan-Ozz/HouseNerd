// foto.html'in çektiği resmi assets/img altına yazar. Çalıştır: node test/foto-al.mjs, sonra tarayıcıda test/foto.html
import { createServer } from 'node:http'; import { writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const kok = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img');
createServer((q, y) => { y.setHeader('access-control-allow-origin', '*'); const m = /^\/([a-z0-9-]+\.(?:webp|jpg))$/.exec(q.url); if (q.method !== 'POST' || !m) { y.statusCode = 400; return y.end(); } const l = []; q.on('data', d => l.push(d)); q.on('end', () => { writeFileSync(join(kok, m[1]), Buffer.concat(l)); y.end('tamam'); }); }).listen(5182, '127.0.0.1', () => console.log('hazır: 5182'));
setTimeout(() => process.exit(0), 1000 * 60 * 15);
