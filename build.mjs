import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs';
const cfg=JSON.parse(read('settings.json','utf8'));
if(typeof cfg.live!=='boolean'|| !Number.isInteger(cfg.retentionDays)||cfg.retentionDays<1)throw Error('Check live and retentionDays');
for(const k of ['controller','businessAddress','mailProvider','transferDetails','sessionDetails','turnstileSiteKey','reviewDate']){
 if(typeof cfg[k]!=='string'||(cfg.live&&!cfg[k].trim()))throw Error('Complete settings.json field '+k+' before launch');
}
if(cfg.live && !/^0x[\w-]{10,}$/.test(cfg.turnstileSiteKey))throw Error('Enter a real public Turnstile site key');
const url='https://affordablecounselling.co.uk';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const values={...cfg,sessionDetails:cfg.sessionDetails||'Please ask me about current times, location and session length.'};
const fill=s=>s.replace(/{{(\w+)}}/g,(_,key)=>escape(values[key]||'Awaiting confirmation before launch'));
mkdirSync('public',{recursive:true});
for(const f of ['style.css','contact.js','meadow.webp'])copyFileSync('site/'+f,'public/'+f);
const main=read('site/index.html','utf8');
const logo=main.slice(main.indexOf('<svg xmlns'),main.indexOf('</defs></svg>')+13);
const brand=main.match(/<a class="brand".*?<\/a>/)[0].replace('#top','/');
const foot=main.match(/<footer>.*?<\/footer>/s)[0].replace('href="#top"','href="/"');
write('public/favicon.svg',logo.replace('class="symbols"','viewBox="0 0 62 76"').replace('</svg>','<use href="#mark" width="62" height="76"/></svg>'));
function page(slug,title,body){
 const canonical=url+'/'+slug;
 let html=body? `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Affordable Counselling with Donna</title><link rel="stylesheet" href="/style.css"></head><body id="top">${logo}<main class="policy">${brand}<h1>${title}</h1>${body}<p><a href="/#contact">Return to the contact section</a></p></main>${foot}</body></html>`:main;
 html=html.replace('</head>',`<link rel="icon" href="/favicon.svg"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}"><meta property="og:image" content="${url}/meadow.webp"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website">${cfg.live && slug!=='404'?'':'<meta name="robots" content="noindex,nofollow">'}</head>`);
 write('public/'+(slug||'index')+'.html',fill(html).replace('href="style.css"','href="/style.css"').replace('src="meadow.webp"','src="/meadow.webp"'));
}
page('','Affordable Counselling with Donna');
const email='<a href="mailto:info@affordablecounselling.co.uk">info@affordablecounselling.co.uk</a>';
page('privacy','Privacy &amp; cookies',`
<p>Last reviewed {{reviewDate}}</p>
<p>This notice covers visiting this website, requesting a chat and exchanging initial emails. Before counselling begins, I’ll explain how I keep session records, how supervision works and the limits of confidentiality in a separate agreement and client privacy notice.</p>
<h2>Who looks after your information?</h2>
<p>I’m {{controller}}, trading as Affordable Counselling with Donna. I’m the data controller. You can contact me at ${email} or write to {{businessAddress}}.</p>
<h2>When you ask for a chat</h2>
<p>The form asks for your first name or initials and a safe email address so I can respond. You may also choose a time of day. I receive these details, the time of your request and a record of your consent by email. Without an email address I can’t reply through this service. You can also email me directly. Please keep health details and information about anyone else out of your enquiry.</p>
<p>For the form I rely on your consent under UK GDPR Article 6(1)(a) and your explicit consent under Article 9(2)(a) if the request suggests anything about your health. You can withdraw consent at any time by emailing me. Withdrawal does not affect earlier lawful use. I’ll stop following up your request.</p>
<p>For direct enquiries about booking, I use contact details to take steps at your request before entering a contract under Article 6(1)(b). For general correspondence my legitimate interest is responding to questions under Article 6(1)(f). If you send sensitive information unexpectedly, I’ll minimise what I keep and establish a suitable legal condition before using it further.</p>
<h2>Where the information goes</h2>
<p>Cloudflare hosts the site, checks for spam and passes form submissions to my mailbox. My email provider is {{mailProvider}}. Email can be intercepted or seen by others who share an account or device. I use your details to reply and organise contact. I don’t sell your data, add you to marketing lists or use automated decisions about your access to counselling.</p>
<p>Providers may process information outside the UK. {{transferDetails}} Contact me for details of the safeguards and how to obtain copies. I may also share information where required by law or where a lawful safeguarding need arises.</p>
<h2>How long I keep enquiries</h2>
<p>If we don’t start counselling, I delete enquiry emails within {{retentionDays}} days of our last exchange, including sent and deleted items, unless I need to retain specific information for a legal obligation or dispute. In that case I keep only what is necessary for as long as the reason applies. If we work together, relevant information moves into the client record under my separate client notice. Service providers may retain security logs and backups under their own schedules.</p>
<h2>Cookies and security</h2>
<p>This site does not set advertising or analytics cookies. Cloudflare processes technical information such as your IP address, browser and request details to deliver and secure the service. My legitimate interest is protecting the site and inbox from misuse under Article 6(1)(f). Cloudflare may use essential security cookies when protecting the site.</p>
<p>When you interact with the form, Cloudflare Turnstile checks browser and device signals to help prevent automated submissions. If you prefer, use the direct email link instead. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a> and the <a href="https://www.cloudflare.com/cloudflare-customer-dpa/">data processing addendum</a>.</p>
<h2>Your choices and rights</h2>
<p>You can ask to see or correct information, ask for deletion or restriction, object to processing based on legitimate interests and, where applicable, request a portable copy. Contact me at ${email}. You can raise concerns with me or complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a> on 0303 123 1113.</p>`);
page('terms','Website terms',`<p>Last reviewed {{reviewDate}}</p><p>{{controller}} trades as Affordable Counselling with Donna at {{businessAddress}}. Contact ${email} with questions, accessibility requests or complaints. I’ll discuss any adjustments you need and explain my complaints process.</p>
<h2>Enquiries and appointments</h2><p>Sending an enquiry does not book a session or start a counselling relationship. The introductory 15-minute chat is free. There’s no obligation to continue. We’ll discuss suitability and availability before agreeing a first session.</p>
<p>{{sessionDetails}} We’ll agree your fee between £30 and £50, payment and cancellation arrangements, confidentiality and any relevant cancellation rights before you commit. A higher fee helps make lower fees possible across the practice. It does not purchase a session for a particular person.</p>
<h2>Using this site</h2><p>The information here is general. It cannot assess your situation or provide emergency help. See <a href="/support">urgent support</a> if you need help now. Other websites have their own terms and privacy policies. Please don’t misuse the enquiry form or send someone else’s personal details.</p><p>Nothing here limits your statutory rights. Please read the <a href="/privacy">privacy and cookies notice</a> before contacting me.</p>`);
page('support','Help if you need it now',`<p>I don’t monitor enquiries continuously. Please don’t wait for an email reply if you need immediate support.</p><h2>Immediate danger</h2><p>Call <a href="tel:999">999</a> or go to A&amp;E if someone’s life is at risk or you can’t keep yourself or someone else safe.</p><h2>Urgent mental health support in England</h2><p>Call <a href="tel:111">NHS 111</a> and select the mental health option. You can also <a href="https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/">read the NHS guidance</a>.</p><h2>Someone to listen</h2><p>Call <a href="tel:116123">Samaritans on 116 123</a> free, day or night. <a href="https://www.samaritans.org/how-we-can-help/contact-samaritan/">Other ways to contact Samaritans</a>.</p>`);
page('404','Page not found','<p>This page may have moved. <a href="/">Go to the homepage</a> to find fees, common questions and ways to contact Donna.</p>');
write('public/robots.txt',cfg.live?'User-agent: *\nAllow: /\nSitemap: '+url+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
write('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','privacy','terms','support'].map(s=>'<url><loc>'+url+'/'+s+'</loc></url>').join('')+'</urlset>');
write('public/_headers',`/*
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY
${cfg.live?'':'  X-Robots-Tag: noindex, nofollow'}\n`);
