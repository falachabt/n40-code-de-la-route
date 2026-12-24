export const pl = (n, mot, plus = mot + 's') => `${n} ${n > 1 ? plus : mot}`;
export const duNom = v => (/^[AEÉIOUYH]/.test(v) ? 'd’' : 'de ') + v;
// Espaces insécables du français : jamais un « : » ou un « ? » seul en début de ligne.
export const typo = s => String(s).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (km\/h|m|km|s|%|€|kg|t|ans|jours|points|questions|gagnées?|perdues?|égalités?)(?![\wé])/g, '$1\u00a0$2');
export const annoncer = t => { const a = document.getElementById('annonce'); if (!a) return; a.textContent = ''; setTimeout(() => { a.textContent = t; }, 60); };
export const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
