// Haltes panneaux du parcours : une petite série de panneaux après une leçon qui s'y rapporte.
// [id, étape, leçon après laquelle elle se place, titre, codes]. Les 205 panneaux du catalogue passent au moins une fois.
export default [
['HL1', 'L', 'L1', 'Les triangles de danger', 'A1a A1b A1c A1d A2a A2b A3 A3a A3b A14 A17 A18 A13a A13b'],
['HL3', 'L', 'L3', 'Qui passe en premier', 'AB1 AB2 AB3a AB3b AB4 AB5 AB6 AB7 AB25 B15 C18 M5 M7'],
['HL6', 'L', 'L6', 'Vitesse et zones', 'B14 B33 B25 B43 B17 C4a C4b EB10 EB20 B30 B51 B52 B53 B54 B55 B31'],
['HL7', 'L', 'L7', 'Ronds rouges, ronds bleus', 'B0 B1 B2a B2b B2c B3 B3a B34 B16 B35 B21-1 B21-2 B21a1 B21a2 B21b B21c1 B21c2 B21d1 B21d2 B21e C12'],
['HL9', 'L', 'L9', 'Les panneaux de chantier', 'AK5 AK3 AK4 AK2 AK14 AK17 AK22 AK30 AK31 AK32 KC1 KC1b KD42 KD22D KD62 KD69 KM1 KM2 KM9 K5a K5c K8 K2 K1 K10'],
['HL8', 'L', 'L8', 'S’arrêter, se garer', 'B6a1 B6a2 B6a3 B6d B6b1 B6b3 B6b4 B50a C1a C1b C1c C5 M6a M6c M6h M8a M8b M8c M11b'],
['HC4', 'C', 'C4', 'Voir le danger de loin', 'A4 A6 A9b A15a1 A15b A15c A16 A19 A20 A21 A23 A24 C27 C28'],
['HR1', 'R', 'R1', 'Neige, vent et pentes', 'A4 A16 A24 B26 B44 B58 B59 C26a AK4 AK32 M2'],
['HR3', 'R', 'R3', 'Autoroute et péage', 'C207 C208 C107 C108 C62 C64a C64b C64d B5c C8 CE2a C28 AK30 SR3a SR3d'],
['HR4', 'R', 'R4', 'Trains, tunnels et passages étroits', 'A7 A8 C111 C112 A9b C20c B11 B12 B13 B13a B10a A6'],
['HU2', 'U', 'U2', 'Piétons et vélos', 'C20a A13a A13b A21 B22a B22b B22c B40 B41 B42 C113 C114 C115 C24a1 C24c B9a B9b M9v M12a M12b M4d1'],
['HU4', 'U', 'U4', 'Camions, bus et tracteurs', 'B8 B9c B9d B9e B9f B9g B9h B10a B11 B13 B27a B27b B45 C6 C20c M4f M4g'],
['HD3', 'D', 'D3', 'Contrôles et accès interdits', 'B4 B5a B5b B5c SR3a SR3d B7a B7b B9g B9h B9i B18a B18b B18c B0 B1'],
['HA1', 'A', 'A1', 'En cas de coup dur', 'CE1 CE2a C8 AK31 AK14 A14 KM1 KM2 K1 C26a'],
['HP2', 'P', 'P2', 'Les petits panneaux du dessous', 'M1 M2 M3b M4d1 M4f M4g M5 M6a M6c M6h M7 M8a M8b M8c M9v M11b M12a M12b'],
['HM3', 'M', 'M3', 'Services et aires', 'CE1 CE2a CE14 CE15e CE15h CE17 CE23 C62 C64a C64b C64d'],
['HS2', 'S', 'S2', 'Impasses et voies particulières', 'C13a C13b C13c C13d C12 C24a1 C107 C108 B27a B45 C28 C115'],
['HE2', 'E', 'E2', 'La grande révision', 'B56 B57 CE15h B0 B14 B33 B1 AB3a AB4 AB6 AB7 AB2 AB1 B6a1 B6d B21b B22a C207 C113 C13a EB10 EB20 AK5 A18 C18 B15 B3 B34 B30 B51']
].map(([id, etape, apres, titre, codes]) => ({ id, etape, apres, titre, codes: codes.split(' ') }));
