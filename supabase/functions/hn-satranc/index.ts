import { satrancSunucusu } from './oyun.js';
import { supabase } from '../_shared/istek.js';

const adres = Deno.env.get('SUPABASE_URL');
const anahtar = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!adres || !anahtar) throw new Error('Supabase ortamı eksik');
Deno.serve(satrancSunucusu(supabase(adres, anahtar)));
