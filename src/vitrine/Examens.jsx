import Lancer from '../composants/Lancer.jsx';
/* Les 12 examens fixes : une plaque, un départ. */
export default function Examens() { return <div className="v-plaques">{Array.from({ length: 12 }, (_, i) => <Lancer key={i} type="examen" args={{ n: i + 1 }} className="v-plaque" aria-label={`Commencer l’examen blanc ${i + 1}`}>{i + 1}</Lancer>)}</div>; }
