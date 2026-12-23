import Invitation from '../../../../composants/Invitation.jsx';
export const metadata = { title: 'On te défie sur le code de la route', description: '10 questions, les mêmes pour vous deux. Joue sans compte.', robots: { index: false } };
export default async function Page({ params }) { const { code } = await params; return <Invitation code={decodeURIComponent(code)} />; }
