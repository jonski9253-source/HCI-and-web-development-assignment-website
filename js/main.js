document.documentElement.classList.add('js');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const q=new URLSearchParams(location.search);

// Mobile menu (hamburger)
const btn=$('#menu-btn'),menu=$('#menu');
btn.addEventListener('click',()=>{btn.setAttribute('aria-expanded',menu.classList.toggle('open'))});

// Service directory: category chips + text search
if($('#filter')){
 const cards=$$('.card[data-cat]'),input=$('#search'),status=$('#status');
 let cat=q.get('cat')||'all';
 input.value=q.get('q')||'';
 const run=()=>{
  const term=input.value.toLowerCase().trim();let n=0;
  cards.forEach(c=>{
   const show=(cat==='all'||c.dataset.cat===cat)&&c.textContent.toLowerCase().includes(term);
   c.classList.toggle('hidden',!show);n+=show;
  });
  $$('.chip[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
  status.textContent=n?`Showing ${n} result${n>1?'s':''}`:'Nothing matches. Try a different word or choose All.';
 };
 $$('.chip[data-cat]').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.cat;run()}));
 input.addEventListener('input',run);run();
}

// Booking and contact forms (demo only: nothing is sent anywhere)
const form=$('form[data-demo]');
if(form){
 const ev=$('#event');if(ev&&q.get('event'))ev.value=q.get('event');
 const msgs={name:'Enter your name.',email:'Enter an email address like name@example.com.',event:'Choose an event.',message:'Write a short message.'};
 form.addEventListener('submit',e=>{
  e.preventDefault();let first=null;
  $$('[required]',form).forEach(f=>{
   const bad=!f.checkValidity();
   $('#'+f.id+'-err').textContent=bad?msgs[f.id]:'';
   f.setAttribute('aria-invalid',bad);
   if(bad&&!first)first=f;
  });
  if(first)return first.focus();
  const sel=$('#event'),pk=$('#picked');if(sel&&pk)pk.textContent=sel.options[sel.selectedIndex].text+', '+$('#guests').value+' place(s)';
  form.classList.add('hidden');
  const done=$('#done');done.classList.remove('hidden');done.focus();
 });
}

// Step-by-step booking
const wz=$('#wizard');
if(wz){
 const steps=$$('.step',wz),pills=$$('#steps li'),back=$('#back'),next=$('#next');
 const M={name:'Enter your name.',email:'Enter an email address like name@example.com.',guests:'Choose between 1 and 4 places.'};
 let n=1;const PL=['1. Choose event','2. Your details','3. Check and confirm'];
 const show=(k,focus=true)=>{
  n=k;
  steps.forEach((s,i)=>s.classList.toggle('on',i+1===k));
  pills.forEach((p,i)=>{p.classList.toggle('done',i+1<k);i+1===k?p.setAttribute('aria-current','step'):p.removeAttribute('aria-current');p.textContent='';if(i+1<k){const b=document.createElement('button');b.type='button';b.className='pillbtn';b.textContent=PL[i];b.addEventListener('click',()=>show(i+1));p.append(b)}else p.textContent=PL[i]});
  const ce=$('#chosen-event');if(ce)ce.textContent=chosen();
  back.classList.toggle('hidden',k===1);
  next.textContent=k===3?'Confirm booking':'Continue';
  if(focus)$('h2',steps[k-1]).focus();
 };
 const chosen=()=>{const r=$('input[name=event]:checked',wz);return r?r.closest('label').querySelector('strong').textContent+', '+r.dataset.when:''};
 const check=()=>{
  if(n===1){const ok=!!$('input[name=event]:checked',wz);$('#event-err').textContent=ok?'':'Choose an event to continue.';return ok?null:$('input[name=event]',wz)}
  let first=null;
  if(n===2)$$('[required]',steps[1]).forEach(f=>{const bad=!f.checkValidity();$('#'+f.id+'-err').textContent=bad?M[f.id]:'';f.setAttribute('aria-invalid',bad);if(bad&&!first)first=f});
  return first;
 };
 next.addEventListener('click',()=>{
  const bad=check();if(bad)return bad.focus();
  if(n===2){
   const sm=$('#summary');sm.textContent='';
   [['Event',chosen(),1],['Name',$('#name').value,2],['Email',$('#email').value,2],['Places',$('#guests').value,2],['Access needs',$('#access').value||'None given',2]].forEach(([k,v,s])=>{const dt=document.createElement('dt'),dd=document.createElement('dd'),c=document.createElement('button');dt.textContent=k;dd.textContent=v+' ';c.type='button';c.className='linkbtn';c.textContent='Change';c.setAttribute('aria-label','Change '+k.toLowerCase());c.addEventListener('click',()=>show(s));dd.append(c);sm.append(dt,dd)});
  }
  if(n<3)return show(n+1);
  $('#d-event').textContent=chosen();$('#d-name').textContent=$('#name').value;
  wz.classList.add('hidden');$('#steps').classList.add('hidden');
  const d=$('#done');d.classList.remove('hidden');d.focus();
 });
 back.addEventListener('click',()=>show(n-1));
 wz.addEventListener('submit',e=>e.preventDefault());
 $$('[data-goto]',wz).forEach(b=>b.addEventListener('click',()=>show(+b.dataset.goto)));
 const pre=q.get('event'),r=pre&&$(`input[name=event][value="${pre}"]`,wz);
 if(r){r.checked=true;show(2,false)}else show(1,false);
}

// Display settings: text size and high contrast (remembered in this browser)
const S=(()=>{try{return JSON.parse(localStorage.oddAccess||'{}')}catch(e){return{}}})();
const root=document.documentElement,zb=$$('[data-z]'),hc=$('#hc');
const save=()=>{try{localStorage.oddAccess=JSON.stringify(S)}catch(e){}};
const apply=()=>{
 if(S.z)root.dataset.z=S.z;else delete root.dataset.z;
 if(S.c)root.dataset.c='1';else delete root.dataset.c;
 zb.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z===(S.z||0)));
 hc.setAttribute('aria-pressed',!!S.c);
};
zb.forEach(b=>b.addEventListener('click',()=>{S.z=+b.dataset.z;save();apply()}));
hc.addEventListener('click',()=>{S.c=!S.c;save();apply()});
apply();

// Display options sit inside the menu on small screens
const tools=$('.tools'),hdr=$('header'),mq=matchMedia('(max-width:760px)'),tli=document.createElement('li');
const place=()=>{if(mq.matches){tli.append(tools);menu.append(tli)}else{hdr.append(tools);tli.remove()}};
mq.addEventListener('change',place);place();
