// Ortak paketin kendi çizgi simgeleri (WordNerd'in simge takımından). Oyunların kendi icons.svg dosyalarına bağlı değildir.
const C = {
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0', eyeoff: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 20L20 4',
  users: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.2A7 7 0 0 1 22 20', calendar: 'M4 6h16v15H4zM4 10.5h16M8 3v4M16 3v4M9 15l2 2 4-4',
  rozet: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.4 14.2 7 21l5-2.8 5 2.8-1.4-6.8', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v4M17 18h4', close: 'M6 6l12 12M18 6L6 18', link: 'M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1.5-1.5',
  copy: 'M9 9h11v12H9zM5 15H4V3h11v2', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', paylas: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', play: 'M7 4.500v15l12-7.500z', plus: 'M12 5v14M5 12h14',
  palet: 'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.600-2.200-.500-1.600.400-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 11h.01M10 7.500h.01M14.500 7.500h.01M17 11h.01',
  ara: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.200 16.200L21 21', geri: 'M15 5l-7 7 7 7', ileri: 'M9 5l7 7-7 7', kisi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.500a8 8 0 0 1 16 0', kilit: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  anahtar: 'M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 12l8-8M15.500 7.500l3 3', can: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5.600 5.600l3.600 3.600M14.800 14.800l3.600 3.600M18.400 5.600l-3.600 3.600M9.200 14.800l-3.600 3.600', cihaz: 'M5 5h14v10H5zM2 19h20', zar: 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01',
  el: 'M7 12.500V6.800a1.500 1.500 0 0 1 3 0V11M10 10.500V5a1.500 1.500 0 0 1 3 0v5.500M13 10.500V6a1.500 1.500 0 0 1 3 0v6M16 9.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6h-1c-2.500 0-3.800-1-5-3l-2.700-4.400a1.500 1.500 0 0 1 2.500-1.600L7 13.500',
};
export const ikon = (ad, b = 20) => `<svg class="ek-ik" width="${b}" height="${b}" viewBox="0 0 24 24" aria-hidden="true"><path d="${C[ad]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const BAYRAK = {
  tr: '<svg viewBox="0 0 30 20" width="22" height="15" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.250" cy="10" r="4" fill="#e30a17"/><path fill="#fff" d="M13.700 10l1.690-.59.04-1.790 1.080 1.430 1.710-.52L17.200 10l1.020 1.470-1.710-.52-1.080 1.430-.04-1.790z"/></svg>',
  en: '<svg viewBox="0 0 60 40" width="22" height="15" aria-hidden="true"><rect width="60" height="40" rx="4" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="7"/></svg>',
};
