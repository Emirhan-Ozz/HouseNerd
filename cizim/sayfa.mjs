// Sitenin ekran görüntüsü: node cizim/sayfa.mjs <çıktı.png> <genişlik> <yükseklik> [#daire]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [cikti, w, h, ek = ''] = process.argv.slice(2);
const tarayici = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const profil = mkdtempSync(join(tmpdir(), 'sayfa-'));
try { execFileSync(tarayici, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profil}`, `--window-size=${w},${h}`, '--virtual-time-budget=6000', `--screenshot=${resolve(cikti)}`, 'http://localhost:5180/web/' + ek], { stdio: 'ignore', timeout: 90000 }); console.log('yazıldı:', cikti); }
finally { try { rmSync(profil, { recursive: true, force: true }); } catch { } }
