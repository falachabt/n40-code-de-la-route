export const dynamic = 'force-static';
export const GET = () => new Response(process.env.VERSION, { headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noindex', 'Access-Control-Allow-Origin': '*' } });
