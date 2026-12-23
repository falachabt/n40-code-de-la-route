// Espaces insécables du français.
export const typo = s => String(s).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3}|km\/h|km|m|s|%|€|h|ans|jours|points|questions|secondes|minutes)\b/g, '$1\u00a0$2');
