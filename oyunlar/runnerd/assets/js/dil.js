// Dil: her metin kullanıldığı yerde iki dilde yazılır, T(türkçe, ingilizce) o anki dilin metnini verir.
export const dil = () => (typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'tr');
export const T = (tr, en) => (dil() === 'en' ? en : tr);
