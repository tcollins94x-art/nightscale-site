/* Nightscale site behaviour. Every block checks its element exists, so one file serves every page. */
(function(){
const $=id=>document.getElementById(id),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,sl=ms=>new Promise(r=>setTimeout(r,ms));

/* old one-page links (#services, #ai-audit ...) now live at real URLs */
const OLD=['services','portfolio','ai-agents','ai-audit','ai-automation','crm-automation','lead-generation'];
const h=location.hash.slice(1);if(location.pathname==='/'&&OLD.includes(h))location.replace('/'+h+'/');

/* mobile menu */
const nav=$('nav'),menu=$('menuBtn');
if(menu){const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
 menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open')));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 document.querySelectorAll('#sheet a').forEach(a=>a.addEventListener('click',close));}

/* hero: typed everyday jobs */
const ty=$('typed');
if(ty){const res=$('res'),qk=$('qk');
 const Q=[["Reply to a website enquiry at 9pm on a Saturday","Sales",["Reply sent in 42 seconds","Questions asked to qualify the lead","Call booked for Monday, 10:30am"]],
  ["Chase the three documents a client still owes us","Admin",["Polite reminder sent by email and text","2 of 3 received and filed","Your team told only when it's stuck"]],
  ["Follow up the quote we sent last week","Sales",["Day 3 nudge sent","Reply flagged: wants a call","Added to your diary"]],
  ["Write Monday's weekly report","Admin",["Numbers pulled from your systems","Summary written in plain English","In your inbox at 8am"]]];
 const show=q=>{res.className='res'+(q[1]=='Admin'?' a':'');res.innerHTML='<small>Handled by Nightscale · '+q[1]+'</small>'+q[2].map(s=>'<div class="r"><i></i>'+s+'</div>').join('');res.classList.add('on')};
 const set=q=>{qk.textContent=q[1];qk.className=q[1]=='Admin'?'a':''};
 if(RM){ty.textContent=Q[0][0];set(Q[0]);show(Q[0])}
 else(async()=>{let i=0;for(;;){const q=Q[i++%Q.length];res.classList.remove('on');await sl(350);set(q);
  for(let c=0;c<=q[0].length;c++){ty.textContent=q[0].slice(0,c);await sl(30)}show(q);await sl(3400);
  for(let c=q[0].length;c>=0;c-=3){ty.textContent=q[0].slice(0,c);await sl(12)}}})();}

/* live sample feeds */
if($('ls')){const S=[["Enquiry answered","42 sec"],["Follow-up sent, day 3"],["Call booked, Mon 10:30"],["Proposal ready to approve"],["Viewing confirmed by text"]],
 A=[["Documents chased and filed"],["Invoice #1042 paid"],["Weekly report written"],["Client question answered"],["Statement sent to landlord"]];
 const T=['just now','2 min ago','5 min ago','8 min ago'];
 const fill=(el,L,o)=>{$(el).innerHTML=L.slice(o).concat(L.slice(0,o)).slice(0,4).map((e,i)=>'<div class="ev'+(i?'':' new')+'"><i></i><b>'+e[0]+'</b><small>'+T[i]+'</small></div>').join('')};
 let os=0,oa=0,side=0;fill('ls',S,0);fill('la',A,0);
 if(!RM)setInterval(()=>{if(side++%2){os=(os+S.length-1)%S.length;fill('ls',S,os)}else{oa=(oa+A.length-1)%A.length;fill('la',A,oa)}},2400);}

/* phone conversation */
const chat=$('chat');let play=null;
if(chat){const C=[["in","Hi, do you have any availability for a valuation next week? 3-bed semi in Didsbury.","9:14pm",0],["t",0,0,0],["out","Hi Sarah, thanks for getting in touch. We'd love to help. Are you looking to sell, let, or just get an idea of value?","9:14pm · 42 sec",0],["in","Looking to sell, probably in the spring.","9:16pm",1],["t",0,0,1],["out","Perfect. I can book you in with Dan on Tuesday at 10am or Wednesday at 4pm. Which suits you better?","9:16pm",1],["in","Wednesday at 4 please","9:17pm",2],["sys","Valuation booked · Wednesday 4pm · added to Dan's diary",0,2]];
 const beats=[...$('beats').children],beat=i=>beats.forEach((b,j)=>b.classList.toggle('on',j==i));
 const msg=c=>c[0]=='sys'?'<div class="m sys">✓ '+c[1]+'</div>':'<div class="m '+c[0]+'">'+c[1]+'<small>'+c[2]+'</small></div>';
 if(RM){chat.innerHTML=C.filter(c=>c[0]!='t').map(msg).join('');beat(2)}
 else{let on=false;play=async()=>{if(on)return;on=true;for(;;){chat.innerHTML='';for(const c of C){beat(c[3]);
  if(c[0]=='t'){chat.insertAdjacentHTML('beforeend','<div class="typing"><i></i><i></i><i></i></div>');await sl(1100);chat.lastChild.remove();continue}
  chat.insertAdjacentHTML('beforeend',msg(c));await sl(c[0]=='sys'?4500:1500)}}}}}

/* count-up numbers */
const count=n=>{if(RM)return;const v=+n.dataset.v,pre=n.dataset.pre||'',suf=n.dataset.suf||'',t0=performance.now();
 const f=t=>{const p=Math.min(1,(t-t0)/1600);n.textContent=pre+Math.round(v*(1-(1-p)**3)).toLocaleString('en-GB')+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add('in');io.unobserve(t);
 if(t.classList.contains('phone')&&play)play();t.querySelectorAll('[data-v]').forEach(count)}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
})();
