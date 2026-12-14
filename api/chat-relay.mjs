// Protected Vercel pilot only. Never enable on an unprotected preview.
const PILOT_BRANCH = 'preview/go284-relais-prive';
const HEADERS = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'};
const json = (body,status=200,extra={}) => Response.json(body,{status,headers:{...HEADERS,...extra}});
export function makeHandler({env=process.env,now=Date.now}={}) {
  return async request => {
    if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!==PILOT_BRANCH) return json({error:'not_found'},404);
    if(request.method!=='POST') return json({error:'method_not_allowed'},405,{Allow:'POST'});
    const origin=new URL(request.url).origin;
    if(request.headers.get('origin')!==origin || (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site')!=='same-origin')) return json({error:'forbidden'},403);
    if(env.SHADOW_CHAT_RELAY_ENABLED!=='1'||!env.SHADOW_CHAT_PILOT_ICE_SERVERS||env.SHADOW_CHAT_PREVIEW_ORIGIN!==origin) return json({error:'relay_not_configured'},503);
    try {
      const iceServers=JSON.parse(env.SHADOW_CHAT_PILOT_ICE_SERVERS);
      const expiresAt=env.SHADOW_CHAT_PILOT_EXPIRES_AT;
      if(!Array.isArray(iceServers)||!Number.isFinite(Date.parse(expiresAt))||Date.parse(expiresAt)<now()+30000||Date.parse(expiresAt)>now()+4*60*60*1000) return json({error:'relay_not_configured'},503);
      // Pass only a scoped, expiring test credential, never a provider dashboard key.
      const clean=iceServers.slice(0,8).flatMap(v=>{
        if(typeof v?.username!=='string'||!v.username||v.username.length>128||typeof v.credential!=='string'||!v.credential||v.credential.length>128) return [];
        const urls=[v.urls].flat().filter(x=>typeof x==='string' && /^turns?:[a-z0-9-]+\.relay\.metered\.ca:(?:80|443|3478|5349)(?:\?transport=(?:udp|tcp))?$/i.test(x)).slice(0,4);
        return urls.length?[{urls,username:v.username,credential:v.credential}]:[];
      });
      return clean.length ? json({iceServers:clean,expiresAt}) : json({error:'relay_not_configured'},503);
    } catch {return json({error:'relay_not_configured'},503);}
  };
}
export default {fetch:makeHandler()};
