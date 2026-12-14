import settings from './settings.json' with {type:'json'};
const home='affordablecounselling.co.uk';
const json=(status,ok=false)=>Response.json({ok},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const validEmail=s=>typeof s==='string' && s.length<=254 && /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(s);
export async function contact(req,env,cfg=settings,verify=fetch){
  const u=new URL(req.url);
  if(req.method!=='POST')return json(405);
  if(u.protocol!=='https:' || req.headers.get('origin')!==u.origin ||
     !(cfg.live ? u.hostname===home : u.hostname.endsWith('.workers.dev')))return json(403);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return json(415);
  if(!cfg.turnstileSiteKey || !env.TURNSTILE_SECRET || !validEmail(env.CONTACT_TO) || !env.EMAIL)return json(503);
  if(!req.body || Number(req.headers.get('content-length'))>4096)return json(413);
  let data;
  try{
    const reader=req.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
    let size=0, raw='';
    for(;;){const {value,done}=await reader.read();if(done)break;
      size+=value.length;if(size>4096){await reader.cancel();return json(413)}
      raw+=decoder.decode(value,{stream:true});
    }
    data=JSON.parse(raw+decoder.decode());
  }catch{return json(400)}
  if(!data || typeof data!=='object')return json(400);
  const {first,email,time,consent,token,website}=data;
  if(website || typeof first!=='string' || !/^[\p{L}][\p{L}\p{M} ’'.-]{0,49}$/u.test(first)
    || !validEmail(email) || !['No preference','Morning','Afternoon','Evening'].includes(time)
    || consent!==true || typeof token!=='string' || !token || token.length>2048)return json(400);
  try{
    const result=await verify('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token}),signal:AbortSignal.timeout(8000)});
    if(!result.ok)return json(503);
    const check=await result.json();
    if(!check.success || check.hostname!==u.hostname || check.action!=='enquiry')return json(403);
    const receipt=await env.EMAIL.send({from:'website@notify.affordablecounselling.co.uk',to:env.CONTACT_TO,
      subject:'New website enquiry',text:[
        'Request for a free introductory chat','First name: '+first,'Contact email: '+email,
        'Preferred time: '+time+' (UK time)','',
        'Please write a new email to the contact address above. Do not reply to this notification.',
        'Explicit consent given to process this enquiry, including any indication of health needs, and contact the sender by email.',
        'Notice dated '+cfg.reviewDate+' | '+new Date().toISOString()
      ].join('\n')});
    if(receipt?.success===false || receipt?.errors?.length)return json(502);
    return json(200,true);
  }catch{return json(502)}
}
export default {async fetch(req,env){
  const u=new URL(req.url);
  if(settings.live && u.hostname.endsWith('.workers.dev') && ['GET','HEAD'].includes(req.method)){
    u.hostname=home;return Response.redirect(u.href,302);
  }
  if(u.hostname==='www.'+home && ['GET','HEAD'].includes(req.method)){u.hostname=home;return Response.redirect(u.href,301)}
  if(u.pathname==='/api/contact')return contact(req,env);
  if(u.pathname.startsWith('/api/'))return json(404);
  return env.ASSETS.fetch(req);
}};
