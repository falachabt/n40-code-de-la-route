// Panneaux qui se ressemblent : leurs noms servent de fausses réponses. [panneau montré : panneaux à confondre]
// Règle : le nom proposé doit être faux pour le panneau montré. Exemple : jamais « Stationnement interdit » sous « Arrêt et stationnement interdits ».
const lire = s => Object.fromEntries(s.trim().split(/[|\n]/).map(l => { const [c, ...r] = l.split(' '); return [c, r]; }));
// Noms trop vrais pour servir de fausse réponse à ces panneaux. « Autre danger » ne sert jamais : il serait presque toujours vrai.
export const PARTOUT = ['A14', 'AK14'];
export const JAMAIS = lire(`B0 B7a B7b B8 B9a B9b B9c B9d B9e B9f B9g B9h B9i B18a B18b B18c|B1 B7a B7b B8 B9b B9c B9d B9e B9f B9g B9h B9i B18a B18b B18c|B7a B8 B9d B9f B9h B9i|B7b B8 B9d B9f B9g B9h B9i|B31 B33 B34 B35|CE15e CE15h|AK17 KC1b|K2 KC1 AK5|K5a AK5|K5c AK5|K8 AK5 AK3|K1 AK5|K10 AK5 KC1b`);
// Fausses réponses écrites à la main, quand aucun autre panneau ne convient. Elles passent avant les sosies.
export const TEXTES = {
  B16: ['Signaux sonores obligatoires avant le virage'], B17: ['Fin d’interdiction de dépasser'],
  SR3a: ['Caméras de surveillance du trafic', 'Contrôle des poids lourds à la prochaine aire', 'Zone couverte par la radio d’information trafic'],
  SR3d: ['Caméras de surveillance du trafic', 'Contrôle des poids lourds à la prochaine aire', 'Zone couverte par la radio d’information trafic'],
  M4f: ['Sauf poids lourds de marchandises'], M4g: ['Sauf véhicules au-dessus du poids indiqué'], M7: ['Plan de la déviation à suivre'], M11b: ['Durée maximale de stationnement']
};
// Trois sosies par panneau : même famille, même forme ou sens voisin.
export default lire(`
A1a A1c A1b A1d|A1b A1d A1a A1c|A1c A1d A1a A1b|A1d A1c A1b A1a|A2a A2b A16 A4|A2b A2a A16 A13b|A3 A18 B15 A3a|A3a A3b C28 B15|A3b A3a C28 B15|A4 A1c A24 AK22|A6 A20 A9b A16|A7 A8 A9b A6|A8 A7 A9b A6|A9b A7 A8 B27b
A13a A13b B9a B54|A13b A13a B22b B54|A14 AK14 A4 A16|A15a1 A15b A15c B9c|A15b A15a1 A15c B22c|A15c A15b B22c A15a1|A16 A2a C26a A4|A17 AK17 AB3b A7|A18 B15 C18 C12|A19 AK22 A4 A2a|A20 A6 A19 A16|A21 B22a B9b C24c|A23 A24 A20 A9b|A24 A4 A23 A16
AB1 AB2 AB6 AB3b|AB2 AB6 AB1 AB7|AB3a AB4 AB3b AB1|AB3b AB5 AB4 AB1|AB4 AB3a AB5 AB3b|AB5 AB3b AB3a AB1|AB6 AB2 AB7 AB1|AB7 AB6 AB2 AB3b|AB25 B2c AB1 B21a1|B15 C18 A18 AB3b|C18 B15 A18 AB2
B0 B1 B6a1 B31|B1 B0 C13a B2c|B2a B2b B21c2 B2c|B2b B2a B21c1 B2c|B2c B2a AB25 B2b|B3 B3a B17 B34|B3a B3 B8 B17|B4 B5a B5b B5c|B5a B5b B4 B5c|B5b B5a B4 B5c|B5c B4 B5a B5b
B6a1 B6d B6a2 B0|B6a2 B6a3 B6d B6b3|B6a3 B6a2 B6d B6b3|B6d B0 B1 B50a|B7a B7b B3 B9g|B7b B7a B3 B9b|B8 B3a B9f B13|B9a A13a A13b C20a|B9b A21 B22a B40|B9c B9e B9d A15a1|B9d B8 B9i B9c|B9e B9c B9b B9a|B9f B27a B8 C6|B9g B9h B9b B7a|B9h B9g B9b B7b|B9i B8 B9d B10a
B10a B17 B11 B12|B11 B12 B10a B17|B12 B11 B13 B10a|B13 B13a B12 B8|B13a B13 B12 B10a|B14 B25 C4a B33|B16 B35 B34|B17 B3 B10a|B18a B18b B8 B9f|B18b B18a B8 B9f|B18c B18a B18b B8
B21-1 B21c1 B21a1 B21-2|B21-2 B21c2 B21a2 B21-1|B21a1 B21a2 B21c1 B21-1|B21a2 B21a1 B21c2 B21-2|B21b C12 B21d1 B21d2|B21c1 B21-1 B21a1 B21d1|B21c2 B21-2 B21a2 B21d2|B21d1 B21d2 B21c1 B21e|B21d2 B21d1 B21c2 B21e|B21e B21d1 B21d2 B21b
B22a C113 A21 C115|B22b C115 B54 C20a|B22c A15c C115 B22b|B25 C4a B14 B43|B26 B58 A4 B44|B27a C6 C5 B9f|B27b C20c B27a B9f
B31 EB20 B51 AB7|B33 B31 B43 C4b|B34 B31 C18 B33|B35 B31 B33 B34|B40 C114 B41 B55|C114 B40 B41 B55|B41 B40 B55 B42|B42 B41 B40 B45|B43 B33 C4b B31|B44 B59 B31 B33|B45 B27a B40 B31|C108 C208 EB20 C112|C112 C111 C108 C208|C208 C108 EB20 C112
EB10 EB20 B30 B52|EB20 EB10 B31 B51|B30 B52 B54 B51|B51 B53 B33 B30|B52 B30 B54 B53|B53 B55 B51 B52|B54 B52 B30 B22b|B55 B53 B51 B54|B56 B57 B58 B6b1|B57 B56 B59 B50a|B58 B26 B56 B59|B59 EB20 B57 B58|B6b1 B50a B6b3 B6b4|B6b3 B6b1 B6b4 C1b|B6b4 B6b3 B6b1 C1c|B50a B6b1 B57 B51
C1a C1c C1b B6b4|C1b C1c B6b3 B6b4|C1c C1b B6b4 B6b3|C4a B25 B14 C4b|C4b B33 B43 C4a|C5 C6 C1a B27a|C6 B27a C5 B9f|C8 CE2a C1a C26a|C12 B21b C18 A18|C13a B1 C13c B0|C13b B1 C28 C13c|C13c C13d B22b B54|C13d C13c B22a C115
C20a A13b B22b A13a|C20c B27b A7 A8|C24a1 C24c B22a C113|C24c C24a1 A21 B22a|C26a C8 A16 C28|C27 A2a A13b C20a|C28 A3a B15 C12|C107 C207 B7a C108|C111 C112 C26a C8|C113 B22a C115 C24a1|C115 C113 B22b B22a|C207 C107 C208 C62
C62 C64d C64a C64b|C64a C62 C64b C64d|C64b C64d C64a C62|C64d C64b C62 C64a|CE1 CE2a CE14 C8|CE2a CE1 C8 CE23|CE14 M6h CE1 C1a|CE15e CE17 CE23 C1c|CE15h CE15e CE23 CE17|CE17 CE23 CE15e CE14|CE23 CE17 CE15e CE14
AK2 AK4 AK3 AK22|AK3 KC1b AK5 AK2|AK4 AK22 AK32 AK2|AK5 AK3 AK22 KC1|AK14 AK5 AK30 AK4|AK17 KC1 K10 AK5|AK22 AK4 AK5 A19|AK30 AK31 AK5 KC1|AK31 AK30 AK5 KC1|AK32 AK4 AK30 AK22|KC1 KC1b KD42 AK5|KC1b AK17 KC1 AK3|KD42 KD62 KD69 KC1|KD22D KD62 KD69 KD42|KD62 KD22D KD69 KD42|KD69 KD62 KC1 KD42
KM1 KM2 M5 M8c|KM2 KM1 M5 M8c|KM9 KM1 KM2 KD42|K5a K5c K8 K1|K5c K5a K8 K2|K8 K2 K5c K1|K2 K8 K5c K1|K1 K10 K5a K2|K10 K1 K2 AK17
M1 M2 M5 M8c|M2 M1 M8c M5|M3b M7 M12a M8a|M4d1 M9v M12a M12b|M4f M4g M9v|M4g M4f B13|M5 M1 M2 M3b|M6a M6h M6c M11b|M6c M11b M6a M2|M6h CE14 M6a M4d1|M7 M3b M2|M8a M8b M8c M3b|M8b M8a M8c M3b|M8c M8a M8b M2|M9v M4d1 M12a M12b|M11b M6c M2|M12a M12b M9v M4d1|M12b M12a M9v M4d1
`);
