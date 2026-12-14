const menu=document.querySelector('#menu'),nav=document.querySelector('nav');
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close ×':'Menu ☰'}
menu.onclick=()=>toggle(!nav.classList.contains('open'));nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const form=document.querySelector('#enquiry'),statusText=document.querySelector('#status'),send=document.querySelector('#send');
const note=t=>statusText.textContent=t;
let widget,token='',busy=false;
function clear(){token='';send.disabled=true}
function failed(){clear();note('The security check is unavailable. Please refresh the page or use the email link.')}
function load(){
 if(!form.dataset.key){note('Online enquiries are not set up yet. Please use the email link.');return}
 note('Loading the security check…');
 const script=document.createElement('script');
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 script.onerror=failed;
 script.onload=()=>{widget=window.turnstile.render('#check',{sitekey:form.dataset.key,action:'enquiry',size:'flexible',theme:'light',
 callback:t=>{token=t;send.disabled=busy;note('')},'error-callback':failed,'expired-callback':()=>{clear();note('Please repeat the security check.');window.turnstile.reset(widget)}})};
 document.head.append(script);
}
if(!form.dataset.key){form.hidden=true;note('Online requests are not available yet. Please use the email link.')}
else form.addEventListener('focusin',load,{once:true});
form.onsubmit=async e=>{
 e.preventDefault();if(busy||!token)return;
 const f=new FormData(form),payload={first:f.get('first').trim(),email:f.get('email').trim(),time:f.get('time'),consent:f.has('consent'),website:f.get('website'),token};
 if(!/^[\p{L}][\p{L}\p{M} ’'.-]{0,49}$/u.test(payload.first)){note('Please use just your first name or initials.');form.elements.first.focus();return}
 busy=true;send.disabled=true;note('Sending your request…');
 try{
  const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
  if(!r.ok || !(await r.json()).ok)throw Error();
  form.reset();form.hidden=true;note('Thank you. Your request has been sent. I’ll reply by email to arrange a time. No appointment has been booked yet.');statusText.focus();
 }catch{
  busy=false;clear();note('I couldn’t confirm that your request went through. Please email me directly if you’re unsure.');window.turnstile.reset(widget);
 }
};
