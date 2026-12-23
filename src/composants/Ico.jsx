const TRACES = {
  route: 'M7 21L10 3M17 21L14 3M12 5v2M12 11v3M12 18v3', cours: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', series: 'M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h8M13 13h8M13 20h8',
  examens: 'M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5l3 2M9 1h6', defis: 'M5 22V3M5 4h13l-3 4 3 4H5', panneaux: 'M12 3.5l9.5 16.5h-19zM12 10v4.5', progres: 'M4 21V11M10 21V4M16 21v-7M21 21H2',
  fleche: 'M4 12h15M13 5l7 7-7 7', retour: 'M20 12H5M11 5l-7 7 7 7', fermer: 'M5 5l14 14M19 5L5 19', coche: 'M4 13l5 5L20 6', son: 'M4 9v6h4l6 5V4L8 9zM17 9c2 2 2 4 0 6M20 6c4 4 4 8 0 12',
  grand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', haut: 'M12 3v18M5 10l7-7 7 7', rejouer: 'M4 12a8 8 0 1 0 3-6M7 2v5h5', cherche: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM16 16l5 5', envoyer: 'M12 15V3M7 8l5-5 5 5M5 12v8h14v-8', personne: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21.5c.8-4.3 4.3-6 8.5-6s7.7 1.7 8.5 6', question: 'M8 8.500a4 4 0 1 1 5.8 3.600c-1.2.6-1.8 1.3-1.8 2.600M12 19v.1', calendrier: 'M4 6h16v15H4zM4 11h16M8 3v4M16 3v4', duel: 'M4 3l13 13M20 3L7 16M13.5 19l6-6M10.5 19l-6-6M17 16l3.5 4M7 16l-3.5 4', croisement: 'M7 6l10 12M17 6L7 18', code: 'M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16', ecran: 'M3 4h18v12H3zM8 21h8M12 16v5', chevron: 'M9 5l7 7-7 7'
};
export default function Ico({ n, className }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d={TRACES[n]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
