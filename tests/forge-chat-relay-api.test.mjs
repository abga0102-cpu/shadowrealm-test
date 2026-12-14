import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeHandler} from '../api/chat-relay.mjs';
const origin='https://pilot.example.test', t=1797220000000;
const turns={username:'test-ephemeral',credential:'ephemeral-only',urls:['turn:standard.relay.metered.ca:80','turns:standard.relay.metered.ca:443?transport=tcp']};
const expiry=new Date(t+600000).toISOString();
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview/go284-relais-prive',SHADOW_CHAT_RELAY_ENABLED:'1',SHADOW_CHAT_PREVIEW_ORIGIN:origin,SHADOW_CHAT_PILOT_EXPIRES_AT:expiry,SHADOW_CHAT_PILOT_ICE_SERVERS:JSON.stringify([{...turns,urls:[...turns.urls,'turn:untrusted.example:3478?transport=udp'],adminKey:'discarded'}])};
const request=({method='POST',site='same-origin',sender=origin,url=origin}={})=>new Request(url+'/api/chat-relay',{method,headers:{Origin:sender,'Sec-Fetch-Site':site}});
const handler=(e=env)=>makeHandler({env:e,now:()=>t});
for(const [label,e,req,status] of [
 ['production', {...env,VERCEL_ENV:'production'},request(),404],
 ['other branch',{...env,VERCEL_GIT_COMMIT_REF:'main'},request(),404],
 ['get',env,request({method:'GET'}),405],
 ['cross-origin',env,request({sender:'https://other.invalid',site:'cross-site'}),403],
 ['unconfigured',{...env,SHADOW_CHAT_PILOT_ICE_SERVERS:''},request(),503],
 ['different alias',env,request({sender:'https://other.example.test',url:'https://other.example.test'}),503]
]) test(label,async()=>assert.equal((await handler(e)(req)).status,status));
test('only scoped TURN configuration leaves the server without browser caching',async()=>{
 const result=await handler()(request());
 assert.equal(result.status,200);assert.equal(result.headers.get('cache-control'),'private, no-store');assert.deepEqual(await result.json(),{iceServers:[turns],expiresAt:expiry});
});
test('expiry is required and bounded in both directions',async()=>{
 for(const until of ['invalid',new Date(t+10000),new Date(t+4*60*60*1000+1000)]) assert.equal((await handler({...env,SHADOW_CHAT_PILOT_EXPIRES_AT:until})(request())).status,503);
});
test('non-Metered URLs and malformed JSON remain disabled',async()=>{
 for(const payload of ['{',JSON.stringify([{...turns,urls:['https://untrusted.invalid']}])]) assert.equal((await handler({...env,SHADOW_CHAT_PILOT_ICE_SERVERS:payload})(request())).status,503);
});
