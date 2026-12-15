import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

// El programador envía este secreto por cabecera. Nunca se incluye en la PWA.
const cronSecret = Deno.env.get('TRAMA_CRON_SECRET');
const url = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
const subject = Deno.env.get('VAPID_SUBJECT');
const allowedHosts = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'];
function trustedEndpoint(endpoint: string) {
  try { const u = new URL(endpoint); return u.protocol === 'https:' && allowedHosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h)); }
  catch { return false; }
}
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  if (!cronSecret || req.headers.get('x-trama-cron-secret') !== cronSecret) return new Response('No autorizado', { status: 401 });
  if (!url || !serviceKey || !publicKey || !privateKey || !subject) return new Response('Configuración incompleta', { status: 500 });
  try {
    const db = createClient(url, serviceKey, { auth: { persistSession: false } });
    webpush.setVapidDetails(subject, publicKey, privateKey);
    const [subResult, workResult] = await Promise.all([
      db.from('push_subscriptions').select('*'),
      db.from('works').select('id,user_id,title,category,anilist_id,experiences(status,created_at)').eq('category','anime').not('anilist_id','is',null),
    ]);
    if (subResult.error || workResult.error) throw new Error('No se pudieron consultar los datos');
    const following = (workResult.data || []).filter((work: any) => {
      const latest = [...(work.experiences || [])].sort((a: any,b: any) => (b.created_at || '').localeCompare(a.created_at || ''))[0];
      return ['En progreso','Revisitando'].includes(latest?.status);
    });
    const ids = [...new Set(following.map((work: any) => work.anilist_id))];
    const schedules: Record<number, any> = {};
    const query = 'query($ids:[Int]){Page(page:1,perPage:50){media(id_in:$ids,type:ANIME){id nextAiringEpisode{episode airingAt}}}}';
    for (let index = 0; index < ids.length; index += 50) {
      const response = await fetch('https://graphql.anilist.co', { method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify({query,variables:{ids:ids.slice(index,index+50)}}) });
      if (!response.ok) throw new Error('AniList no está disponible');
      const result = await response.json();
      if (result.errors?.length) throw new Error('La consulta a AniList falló');
      for (const media of result.data?.Page?.media || []) schedules[media.id] = media;
    }
    const now = Math.floor(Date.now()/1000); let sent = 0;
    for (const work of following) {
      const next = schedules[work.anilist_id]?.nextAiringEpisode;
      if (!next || !Number.isInteger(next.episode) || next.airingAt <= now || next.airingAt > now+3600) continue;
      for (const sub of (subResult.data || []).filter((s: any) => s.user_id === work.user_id)) {
        if (!trustedEndpoint(sub.endpoint) || sub.subscription?.endpoint !== sub.endpoint) continue;
        const claim = await db.from('push_deliveries').insert({subscription_id:sub.id,work_id:work.id,episode:next.episode});
        if (claim.error) { if (claim.error.code !== '23505') console.error('No se pudo reservar un aviso'); continue; }
        try {
          await webpush.sendNotification(sub.subscription, JSON.stringify({title:'Pronto en Trama',body:`${work.title}: episodio ${next.episode} se emite dentro de una hora.`,url:'/'})); sent++;
        } catch (error: any) {
          await db.from('push_deliveries').delete().eq('subscription_id',sub.id).eq('work_id',work.id).eq('episode',next.episode);
          if (error.statusCode === 404 || error.statusCode === 410) await db.from('push_subscriptions').delete().eq('id',sub.id);
          else console.error('No se pudo enviar un aviso');
        }
      }
    }
    return Response.json({sent});
  } catch (error) { console.error(error); return new Response('No se pudieron procesar los avisos', {status:500}); }
});
