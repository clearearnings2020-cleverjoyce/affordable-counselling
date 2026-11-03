const json = (body, status = 200) => new Response(JSON.stringify(body), {status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequest({request, env}) {
  if (request.method !== 'POST') return json({error:'Method not allowed.'},405);
  if (env.CONTACT_ENABLED !== 'true') return json({error:'The enquiry form is not available yet. Please email Donna directly.'},503);
  const origins = (env.ALLOWED_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean);
  const origin = request.headers.get('Origin');
  if (!origins.includes(origin) || origin !== new URL(request.url).origin) return json({error:'This request is not allowed.'},403);
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return json({error:'Invalid request format.'},415);
  if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return json({error:'The enquiry form is temporarily unavailable. Please email Donna directly.'},503);
  let data;
  try {
    // Cap bytes while streaming, including requests without Content-Length.
    const reader = request.body?.getReader(); if (!reader) return json({error:'Empty request.'},400);
    const chunks=[]; let size=0;
    while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>12000){await reader.cancel();return json({error:'Please shorten your enquiry.'},413);}chunks.push(value);}
    const bytes=new Uint8Array(size);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length;}
    data=JSON.parse(new TextDecoder().decode(bytes));
  } catch { return json({error:'Invalid request.'},400); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json({error:'Invalid request.'},400);
  if (data.website) return json({error:'This enquiry could not be accepted.'},400);
  const limits={name:80,email:254,phone:40,message:1500,preference:10,token:2048};
  for(const [key,max] of Object.entries(limits)) { if (data[key] !== undefined && (typeof data[key] !== 'string' || data[key].length>max)) return json({error:'Please check the length and format of your details.'},400); }
  const name=(data.name||'').trim(), email=(data.email||'').trim(), phone=(data.phone||'').trim(), message=(data.message||'').trim();
  if(!name || /[\r\n]/.test(name) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || !['email','phone'].includes(data.preference) || (data.preference==='phone' && !phone) || !data.token) return json({error:'Please check your name, email address and preferred contact details.'},400);
  try {
    const verification=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:data.token,remoteip:request.headers.get('CF-Connecting-IP')||undefined}),signal:AbortSignal.timeout(8000)});
    if(!verification.ok) return json({error:'The security check is unavailable. Please try again shortly.'},503);
    const checked=await verification.json();
    if(!checked.success || checked.action!=='contact' || checked.hostname!==new URL(origin).hostname) return json({error:'Please complete the security check again.'},400);
    const text=['New website enquiry','',`First name: ${name}`,`Email: ${email}`,`Telephone: ${phone||'Not provided'}`,`Preferred reply: ${data.preference}`,'','Message:',message||'No message provided.','', 'Reply to this email to contact the enquirer.'].join('\n');
    const sent=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.CONTACT_FROM,to:[env.CONTACT_TO],reply_to:email,subject:'New website enquiry — Affordable Counselling',text}),signal:AbortSignal.timeout(10000)});
    if(!sent.ok) return json({error:'We could not send your enquiry. Please try again later or email Donna directly.'},502);
    return json({ok:true});
  } catch { return json({error:'We could not confirm delivery. Your enquiry may have gone through; please email Donna if you need to check.'},502); }
}
