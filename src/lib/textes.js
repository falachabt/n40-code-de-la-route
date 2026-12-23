export const pl = (n, mot, plus = mot + 's') => `${n} ${n > 1 ? plus : mot}`;
export const duNom = v => (/^[AEÉIOUYH]/.test(v) ? 'd’' : 'de ') + v;
export const annoncer = t => { const a = document.getElementById('annonce'); if (!a) return; a.textContent = ''; setTimeout(() => { a.textContent = t; }, 60); };
export const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
