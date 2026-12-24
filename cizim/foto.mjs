// Dairenin ekran görüntüsü: node cizim/foto.mjs <ad> <çıktı.png> [ek sorgu, örn. "karanlik" ya da "w=390&h=330"]
// Sunucu açık olmalı: python -m http.server 5180
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [ad, cikti, sorgu = ''] = process.argv.slice(2);
const tarayici = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const profil = mkdtempSync(join(tmpdir(), 'daire-'));
const m = /w=(\d+)&h=(\d+)/.exec(sorgu);
try {
  execFileSync(tarayici, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profil}`, `--window-size=${m ? `${Math.max(500, m[1])},${+m[2] + 90}` : '1200,750'}`,
    '--virtual-time-budget=3000', `--screenshot=${resolve(cikti)}`, `http://localhost:5180/cizim/onizle.html?d=${ad}&${sorgu}`], { stdio: 'ignore', timeout: 60000 });
  console.log('yazıldı:', resolve(cikti));
} finally { try { rmSync(profil, { recursive: true, force: true }); } catch { } }
