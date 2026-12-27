import { dogrulayici, supabase } from './dogrula.js';

const adres = Deno.env.get('SUPABASE_URL');
const anahtar = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!adres || !anahtar) throw new Error('Supabase ortamı eksik');
Deno.serve(dogrulayici(supabase(adres, anahtar)));
