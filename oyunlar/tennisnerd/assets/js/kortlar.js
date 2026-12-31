// Kortların 3D dosyaları. Her kort kort/ içinde kendi dosyasındadır; yalnız açılan kortunki iner ve derlenir.
export const KORT = {}; const soz = {}; // KORT: inmiş olanlar
export const kortAl = d => (soz[d] ||= import(`./kort/${d}.js?v=25`).then(m => (KORT[d] = m.default), e => { delete soz[d]; throw e; }));
