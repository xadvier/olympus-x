'use strict';
const {plans,list,items,sum,count,complete,nextExercise,pending}=OX;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const clock=s=>`${pad(Math.floor(s/60))}:${pad(s%60)}`;
const dayKey=date=>{let d=new Date(date);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const nowDay=()=>dayKey(Date.now());
const dateLabel=d=>new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric'});
const monthLabel=m=>new Date(m+'-01T12:00').toLocaleDateString('en-US',{month:'long',year:'numeric'});
const glyphs={
pause:'M8 5v14M16 5v14',view:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
home:'M3 10 12 3 21 10V20a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z',
db:'m6.5 14.5 8-8m-5 11 8-8M3 12l9 9m0-18 9 9M5 10l9 9M10 5l9 9M1.5 15.5l7 7m7-21 7 7M5 19l-1 1M19 5l1-1',
progress:'M4 20V13M10 20v-7m6 7V8m5 12V4M3 9l5-4 4 3 5-6',
journal:'M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m3-13h6m-6 4h4',
settings:'M10 2h4l.8 2.5 2 .95 2.4-1.1 2.1 3.5-2.1 1.9v4.5l2.1 1.9-2.1 3.5-2.4-1.1-2 .95L14 22h-4l-.8-2.5-2-.95-2.4 1.1-2.1-3.5 2.1-1.9v-4.5l-2.1-1.9 2.1-3.5 2.4 1.1 2-.95ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
play:'M6 4.5a1 1 0 0 1 1.6-.8l12 7.5a1 1 0 0 1 0 1.6l-12 7.5a1 1 0 0 1-1.6-.8Z',
layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
right:'m9 5 7 7-7 7',close:'m6 6 12 12M18 6 6 18',
time:'M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 9v5l3 1M10 2h4m3.75 5.25L20 5',
date:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
ok:'m4 12 5 5 11-11', edit:'m4 16 13-13 4 4-13 13-5 1zM15 5l4 4',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.2',
band:'M4 14Q0 21 7 21L19 10Q25 2 17 3L4 14ZM3.5 17q2 1 5-2l8-7q3-3 4-2M10 10l4 4',
bar:'M2 12h2m16 0h2M4 7h3v10H4zM17 7h3v10h-3zM7 5v14M17 5v14M7 11h10M7 13h10',
hex:'M2 12h4m12 0h4M4 8v8m16-8v8M6 12l3-6h6l3 6-3 6H9zM10 10v4m4-4v4',
bench:'M3 11h17v4H3zM6 15l-2 6m13-6 2 6M2 21h5m9 0h5M4 5h15M6 3v5m11-5v5',
cable:'M4 21V3h11v3H7v15M2 21h9M4 16h3M14 6v7l-4 5h8l-4-5M17 4h3',
leg:'M4 4v11h9l5 4m-11-4v6m-4 0h14M5 12h10l4 4M5 11l-1-6m17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
body:'M3 3h18M5 3v5l7 4 7-4V3m-7 9v5m-5 5 5-5 5 5M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
kb:'M7 10C4 1 20 1 17 10M9 9C8 4 16 4 15 9M8 21C1 17 5 9 10 9h4c5 0 9 8 2 12zM9 13l-1 2',
save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q6 7 0 14'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[k]}"/></svg>`;
const navs={home:['Home','home'],plans:['Workouts','db'],progress:['Progress','progress'],journal:['Journal','journal']};
const KEY='olympusX.v2';
let s,page='home',toastId,timerId,audio,storageBlocked=false,rawBackup=null,activeDialog='',dirty=false;
const titles={...Object.fromEntries(Object.entries(navs).map(([k,[title]])=>[k,title])),work:'Workout'};
const active=()=>s.drafts[s.selected];
const todayJournal=()=>s.journal.findLast(v=>dayKey(v.date)===nowDay());
const alertStorage=msg=>{$('warning').textContent=msg;$('warning').hidden=false};
try{
  const data=localStorage.getItem(KEY);
  rawBackup=data||localStorage.getItem('olympusState');
  s=data?JSON.parse(data):OX.migrate(rawBackup?JSON.parse(rawBackup):null);
  if(s.schema!==2||!list[s.selected])throw Error('invalid data');
}catch(err){
  s=OX.fresh();storageBlocked=true;
  alertStorage('Local data could not be read. Your original data is untouched. Export this session before leaving.');
}
// Protect a newer log if two tabs are open on the same device.
let outOfDate=false;
window.addEventListener('storage',event=>{
  if(event.key===KEY||event.key===null){
    outOfDate=true;
    alertStorage('Another window changed your data. Export any changes from this tab and reload to avoid overwriting them.');
  }
});
function save(){
  if(outOfDate)return false;
  if(storageBlocked)return false;
  try{localStorage.setItem(KEY,JSON.stringify(s));$('warning').hidden=true;return true}
  catch{alertStorage('Unable to save on this device. Export your records before leaving.');return false}
}
function tell(text){clearTimeout(toastId);$('toast').textContent=text;$('toast').hidden=false;toastId=setTimeout(()=>$('toast').hidden=true,3100)}
function show(title,html,kind='',closable=true){
  const d=$('modal');activeDialog=kind;
  d.innerHTML=`<div class="modbody"><div class="line modhead"><h2 id="mod-title">${title}</h2>${closable?`<button class="round" aria-label="Close" data-action="close">${icon('close')}</button>`:''}</div>${html}</div>`;
  if(!d.open)d.showModal();d.scrollTop=0;syncGuide();
}
function closeModal(){clearInterval(timerId);activeDialog='';$('modal').close();syncGuide()}
$('modal').addEventListener('cancel',e=>{e.preventDefault();if(activeDialog!=='timer')closeModal()});
function confirmBox(title,info,btn,fn){
  show(title,`<p class="muted">${info}</p><div class="actions space"><button class="secondary" data-action="close">Cancel</button><button id="yes" class="primary">${btn}</button></div>`);
  $('yes').onclick=()=>{closeModal();fn()};
}
function navigate(dest,keep=false){
  if(page==='journal'&&dirty&&dest!==page){
    confirmBox('Unsaved entry','Leaving will discard your changes to this entry.','Leave',()=>{dirty=false;navigate(dest)});return;
  }
  if(page==='journal'&&dirty&&dest===page)return;
  if(dest==='work'&&!active())dest='home';
  page=dest;
  document.title=`${titles[page]} · Olympus X`;
  $('nav').innerHTML=Object.entries(navs).map(([key,[title,symbol]])=>{
    const current=key===(page==='work'?'home':page);
    return `<button data-go="${key}" class="nav-item${current?' active':''}" ${current?'aria-current="page"':''}>${icon(symbol)}<span>${title}</span></button>`
  }).join('');
  $('main').innerHTML=({home,plans:library,progress,journal,work})[page]();
  if(!keep)window.scrollTo(0,0);
  posters($('main'));
  if(page==='work'&&active()?.rest)restDialog();else syncGuide();
}
function selectDay(id){
  const inHome=page==='home' && window.scrollY<90;
  s.selected=id;save();navigate('home',inHome);
  
}
const getItems=id=>s.drafts[id]?.items||items(id,s.custom);
const heading=(sub,title)=>`<div class="heading"><div class="kicker rule">${sub}</div><h1>${title}</h1></div>`;
const pledge=`<div class="pledge"><b>Semper Melior</b><span>Discipline forges you. Excellence sets you apart.</span></div>`;
const note=`<div class="note">${icon('info')}<b>Before you start</b><p class="sm">Rehab follows the JEFIT routine. Review the volume and range of motion with your physical therapist. If an exercise hurts, stop and seek advice before trying it again.</p><a class="sm" href="https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/" target="_blank" rel="noopener noreferrer">AAOS shoulder conditioning guide</a></div>`;

function formGuide(name,full=false){
  const g=Guides.library[name];
  if(!g)return '';
  return `<section class="guide" data-guide="${esc(name)}" aria-label="${esc(name)} form guide">
    <div class="guide-box">
      <div class="stage">
        <canvas width="760" height="400" role="img" aria-label="${esc(name)} demonstration">${esc(g.move)}</canvas>
        <span class="phase" aria-hidden="true"></span>
      </div>
      <div class="controls">
        <button class="playback" type="button" aria-label="Pause demonstration"></button>
        <input class="seek" type="range" min="0" max="1000" value="0" aria-label="Demonstration position">
        <button class="speed" type="button" aria-label="Half speed" aria-pressed="false">0.5×</button>
        <button class="angle" type="button" aria-label="Switch camera angle" aria-pressed="false">${icon('view')}<span>View 1</span></button>
      </div>
    </div>
    <details class="technique" ${full?'open':''}><summary>${icon('info')} Form tips ${icon('right')}</summary>
      <p><b>Setup</b> ${esc(g.setup)}</p><p><b>Movement</b> ${esc(g.move)}</p>
    </details>
  </section>`;
}
function guideDialog(name){
  if(!Guides.library[name])return;
  show('Form guide',`<h3>${esc(name)}</h3>${formGuide(name,true)}
    <p class="hint sm">Illustration only. Follow your clinician’s guidance for rehab. Stop if a movement hurts.</p>`,'guide');
}
const previewCache=new Map();
function posters(root){
  for(const c of root.querySelectorAll('canvas[data-poster]')){
    const g=Guides.library[c.dataset.poster];
    if(!g)continue;
    const t=g.key.startsWith('alt')||g.key==='lunge' ? .25 : g.key==='ytw' ? .16 : ['dead','trap'].includes(g.key) ? .1 : .34;
    if(!previewCache.has(g.key)){
      const still=document.createElement('canvas');
      still.width=c.width;still.height=c.height;
      Guides.draw(still,g,t);
      if(previewCache.size>=12)previewCache.delete(previewCache.keys().next().value);
      previewCache.set(g.key,still);
    }
    c.getContext('2d')?.drawImage(previewCache.get(g.key),0,0);
  }
}
// Only one player runs at a time. Dialogs suspend the workout player,
// and seeking or switching views never changes a set or timer.
const players=new WeakMap();
let playerFrame=0;
function syncGuide(){
  cancelAnimationFrame(playerFrame);
  if(document.hidden)return;
  const panel=($('modal').open?$('modal'):$('main')).querySelector('[data-guide]');
  if(!panel)return;
  const g=Guides.library[panel.dataset.guide],el=s=>panel.querySelector(s);
  const c=el('canvas'),toggle=el('.playback'),seek=el('.seek'),speed=el('.speed'),view=el('.angle');
  let p=players.get(panel);
  if(!p){
    p={t:0,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,slow:false,alt:false};
    players.set(panel,p);
  }
  const playback=()=>{
    toggle.innerHTML=icon(p.playing?'pause':'play');
    toggle.setAttribute('aria-label',(p.playing?'Pause':'Play')+' demonstration');
  };
  const paint=()=>{
    Guides.draw(c,g,p.t,p.alt);
    seek.value=String(Math.round(1000*p.t));
    seek.style.setProperty('--played',100*p.t+'%');
    seek.setAttribute('aria-valuetext',Math.round(p.t*100)+'%');
    if(g.key==='ytw')el('.phase').textContent=['Y','T','W'][Math.min(2,Math.floor(p.t*3))];
  };
  toggle.onclick=()=>{p.playing=!p.playing;syncGuide()};
  seek.oninput=()=>{p.t=+seek.value/1000;p.playing=false;cancelAnimationFrame(playerFrame);paint();playback()};
  view.onclick=()=>{p.alt=!p.alt;view.setAttribute('aria-pressed',String(p.alt));view.querySelector('span').textContent=p.alt?'View 2':'View 1';paint()};
  speed.onclick=()=>{p.slow=!p.slow;speed.setAttribute('aria-pressed',String(p.slow))};
  playback();paint();
  let last=performance.now();
  const animate=now=>{
    if(!p.playing||!panel.isConnected||document.hidden)return;
    if(now-last>=39){
      const dt=Math.min(120,now-last);last=now;
      const r=c.getBoundingClientRect();
      if(r.bottom>0&&r.top<innerHeight){
        p.t=(p.t+dt*(p.slow ? .5 : 1)/(1000*g.seconds))%1;paint();
      }
    }
    playerFrame=requestAnimationFrame(animate);
  };
  if(p.playing)playerFrame=requestAnimationFrame(animate);
}
document.addEventListener('visibilitychange',syncGuide);
window.addEventListener('pageshow',syncGuide);


function moveList(day,training=false){
  const a=active();
  return `<div class="list">${day.map((e,i)=>{
    const done=a?.logs[i].length||0,skipped=a?.skip[i],changed=s.custom[s.selected+'_'+i];
    const st=skipped?'Skipped':done===e.sets?'Complete':done?done+'/'+e.sets+' sets':'';
    return `<div class="move ${training&&a.i===i?'current':''}">
      <span class="number">${pad(i+1)}</span>
      <button class="preview" data-watch="${esc(e.name)}" aria-label="Watch ${esc(e.name)}">
        <canvas width="180" height="144" data-poster="${esc(e.name)}" aria-hidden="true"></canvas><span>${icon('play')}</span>
      </button>
      <button class="move-open" data-${training?'jump':'edit'}="${i}" aria-label="${training?'Go to':'Edit'} ${esc(e.name)}, ${e.sets} sets of ${e.reps}, ${e.rest} seconds${st?', '+st:''}">
      <span class="desc"><strong>${esc(e.name)}</strong><small>${e.sets} × ${e.reps} reps${changed?' · Edited':''}${st?` · <span class="gold">${st}</span>`:''}</small></span>
      <span class="meta-icon tail">${icon('time')}${clock(e.rest)}</span>${icon('right').replace('<svg ','<svg class="chev" ')}</button></div>`;
  }).join('')}</div>`;
}
function home(){
  const p=list[s.selected],days=plans[p.group].ids,a=active(),day=getItems(s.selected);
  const done=s.completed[p.group]||[],entries=todayJournal(),w=s.checkins.findLast(x=>x.w);
  const st=a?`${count(a)} / ${sum(day)} sets`:`${sum(day)} sets`;
  return `<section class="hero ${p.group==='hyper'||p.group==='base'?'long':''}">
  <div class="kicker rule">${a?'Workout in progress':'Up next'}</div>
  <h1>${plans[p.group].title} <em>${p.day}</em></h1>
  <div class="hero-stats"><span class="meta-icon">${icon('db')}${day.length} exercises</span><span class="meta-icon">${icon('layers')}${st}</span></div>
  <button data-action="start" class="primary">${icon('play')}${a?'Resume workout':'Start workout'}</button></section>
  <div class="grid"><div>
    <div class="topline"><h2>Exercises</h2>${days.length>1?`<div class="tabs" aria-label="${plans[p.group].title} workouts">${days.map(id=>`<button class="${id===p.id?'on':''}" aria-pressed="${id===p.id}" data-plan="${id}">${list[id].day}</button>`).join('')}</div>`:`<button class="plain" data-go="plans">View workouts</button>`}</div>
    ${moveList(day)}
    <p class="hint space">${icon('edit')} Tap a preview for the form guide or the exercise name to edit sets, reps and rest.</p>
  </div><aside class="stack">
    <section class="panel">
      <div class="line"><h3>${icon('date')} My cycle</h3><button class="plain" data-action="month">${monthLabel(s.month)}</button></div>
      <div class="line space"><strong>${plans[p.group].title}</strong><span class="meta">${done.length} of ${days.length} workouts</span></div>
      <div class="segments">${days.map(id=>`<span class="${id===p.id?'active':''}"><i style="width:${done.includes(id)?100:s.drafts[id]?100*count(s.drafts[id])/sum(s.drafts[id].items):0}%"></i></span>`).join('')}</div>
      <div class="mini">${days.map(id=>`<span class="${id===p.id?'gold':''}">${list[id].day}${done.includes(id)?' ✓':''}</span>`).join('')}</div>
      <button class="secondary full space" data-go="plans">Switch workout</button>
    </section>
    <section class="panel"><div class="line"><h3>${icon('journal')} Today’s journal</h3>${entries?`<span class="good">${icon('ok')}</span>`:''}</div>
    <div class="measure-grid space"><div><small>Recovery</small><span class="reading">${entries?.recovery??'—'}<small> / 10</small></span></div><div><small>Latest weight</small><span class="reading">${w?.w??'—'} <small>lb</small></span></div></div>
    <div class="side-info line"><button class="plain" data-go="journal">${entries?'View entry':'Write entry'}</button><button class="round" aria-label="View progress" data-go="progress">${icon('progress')}</button></div>
    </section>
    ${p.group==='rehab'?note:''}
    ${pledge}
  </aside></div>`;
}
function library(){
  return heading('Olympus X','Workouts')+`<div class="library">${Object.entries(plans).map(([key,p])=>`<section>
    <h2 class="group-title">${p.title} · ${key==='base'?'Week 0':p.ids.length+' days'}</h2>
    <div class="list">${p.ids.map(id=>{
      const r=list[id],day=getItems(id),a=s.drafts[id];
      return `<button class="pick ${id===s.selected?'on':''}" data-plan="${id}">
        <span class="badge">${pad(r.idx+1)}</span><span class="desc"><strong>${r.title}</strong><small>${day.length} exercises · ${sum(day)} sets${a?` · ${count(a)} logged`:''}</small></span>${icon(id===s.selected?'ok':'right')}</button>`;
    }).join('')}</div></section>`).join('')}</div>
    <p class="hint lg">The 10 JEFIT workouts keep the original order, sets and reps. You can edit rest timers in Olympus X and switch workouts without losing a session in progress.</p>`;
}
function monthDialog(){
  show('Start month',`<form id="month-form" class="form"><label>Cycle start month<input name="month" type="month" pattern="[0-9]{4}-(0[1-9]|1[0-2])" value="${s.month}" required></label><p class="hint">You can train on any date. Changing the month keeps your sessions and leaves your schedule open.</p><button class="primary">Save month</button></form>`);
}
function edit(i){
  const p=list[s.selected],e=getItems(p.id)[i],base=p.items[i],a=active(),n=a?.logs[i].length||0;
  show('Edit exercise',`<h3>${esc(e.name)}</h3>
    <p class="hint sm">${p.group==='base'?'Week 0':'JEFIT'} · ${base.sets} × ${base.reps} reps</p>
    ${formGuide(e.name)}
    <form id="edit-form" data-index="${i}" class="form space">
    <div class="fields"><label>Sets<input name="sets" type="number" inputmode="numeric" min="${Math.max(1,n)}" max="20" required value="${e.sets}"></label>
    <label>Reps or range<input name="reps" required maxlength="9" value="${e.reps}"></label></div>
    <label>Rest in seconds<input type="number" name="rest" min="0" max="900" inputmode="numeric" required value="${e.rest}"></label>
    <p class="hint">Set rest to 0 to disable the timer. Changes apply to ${p.title} and keep your logged sets.</p>
    <button class="primary" type="submit">Save changes</button>
    <button type="button" class="plain" id="defaults" ${n>base.sets?'disabled':''}>Restore defaults</button></form>`);
  $('defaults').onclick=()=>{const f=$('edit-form');for(const key of ['sets','reps','rest'])f.elements[key].value=base[key];f.requestSubmit()};
}
function editSave(f){
  const i=+f.dataset.index,key=s.selected+'_'+i,original=list[s.selected].items[i],a=active();
  const reps=f.elements.reps.value.trim().replace(/\s+/g,'').replace(/-/g,'–');
  if(!/^[1-9]\d{0,2}(?:–[1-9]\d{0,2})?$/.test(reps)||+reps.split('–')[0]>+reps.split('–')[1]){
    f.elements.reps.setCustomValidity('Enter a number or an increasing range such as 10–12.');f.reportValidity();return;
  }
  const data={sets:+f.elements.sets.value,reps,rest:+f.elements.rest.value};
  if(Object.keys(data).every(k=>original[k]===data[k]))delete s.custom[key];else s.custom[key]=data;
  if(a)Object.assign(a.items[i],data);
  const ok=save();closeModal();navigate(page,true);if(ok)tell('Changes saved');
}


function start(){
  if(!active())s.drafts[s.selected]=OX.createSession(s.selected,s.custom);
  save();navigate('work');
}
const showLoad=(v,e)=>v==null?(e.gear==='band'?'Band':e.gear==='body'?'Bodyweight':'No weight logged'):v+' lb';
const result=(l,e)=>`${showLoad(l.load,e)} × ${l.reps}${l.rir!=null?' · RIR '+l.rir:''}`;
function previous(e){
  for(let j=s.sessions.length-1;j>=0;j--){
    const hist=s.sessions[j],n=hist.items.findIndex(x=>x.name===e.name);
    if(n>=0&&hist.logs[n]?.length)return hist.logs[n];
  }return [];
}
function work(){
  const a=active(),p=list[a.id],i=a.i,e=a.items[i],logs=a.logs[i],n=logs.length,prev=previous(e),last=logs.at(-1)||prev[n]||prev.at(-1);
  const canLog=pending(a,i),next=nextExercise(a),reached=complete(a),qty=sum(a.items);
  return `<div class="work-top">
    <div class="line"><button class="plain" data-go="home">${icon('home')} ${p.title}</button><button class="chip" data-action="finish">${reached?'Finish':'End workout'}</button></div>
    <div class="line meta sm"><span>Exercise ${i+1} of ${a.items.length}</span><span>${count(a)} of ${qty} sets</span></div><div class="track"><div style="width:${100*count(a)/qty}%"></div></div></div>
    <div class="training"><div class="stack">
    <section class="panel"><div class="line"><div class="kicker">${canLog?'Set '+(n+1)+' of '+e.sets:a.skip[i]?'Exercise skipped':'All sets complete'}</div><button class="round" data-edit="${i}" aria-label="Edit targets and rest">${icon('edit')}</button></div>
    <h1 class="work-title">${esc(e.name)}</h1>
    <div class="work-meta">${e.sets} × ${e.reps} reps <button data-edit="${i}">${icon('time')} ${clock(e.rest)} rest</button></div>
    ${formGuide(e.name)}
    ${prev.length?`<p class="hint last">Last time · ${prev.map(l=>result(l,e)).join(' / ')}</p>`:''}
    ${canLog?`<form id="set-form" class="space">
    <div class="fields"><label>Weight (lb)<input type="number" name="load" inputmode="decimal" min="0" max="9999" step="any" value="${last?.load??''}" placeholder="${e.gear==='band'?'Band':e.gear==='body'?'Bodyweight':'Optional'}"></label>
    <label>Reps<input name="reps" type="number" inputmode="numeric" min="1" max="999" placeholder="${e.reps}" required></label>
    <label>RIR<select name="rir"><option value="">—</option>${Array.from({length:11},(_,v)=>`<option ${last?.rir===v?'selected':''}>${v}</option>`).join('')}</select></label></div>
    <div class="hint sm">Weight is optional · RIR = reps in reserve</div>
    ${p.group==='rehab'&&i===0&&n===0?'<p class="hint sm">Review your rehab targets with your physical therapist first.</p>':''}
    <button class="primary full space">${icon('ok')} Log set</button></form>
    <div class="line sm"><button class="plain" data-action="skip">Skip exercise</button><button class="plain danger" data-action="pain">I feel pain</button></div>`:
    `<div class="space">${a.skip[i]?`<p class="hint">${a.skip[i]==='pain'?'Skipped due to pain. Seek advice before trying this exercise again.':'Skipped for this workout.'}</p><button data-action="resume" class="plain">Undo skip</button>`:''}
    <button class="primary full sm" ${next!==-1?`data-jump="${next}"`:'data-action="finish"'}>${next!==-1?'Next exercise':reached?'Finish workout':'Save partial workout'}</button></div>`}
    <div class="space">${Array.from({length:e.sets},(_,j)=>{const l=logs[j];return `<div class="set ${canLog&&j===n?'active':''}"><strong>${l?'✓ ':''}${j+1}</strong><span>${l?showLoad(l.load,e):'—'}</span><span>${l?l.reps+' reps':'—'}</span><span>${l&&l.rir!=null?'RIR '+l.rir:'—'}</span></div>`}).join('')}</div>
    ${n?`<button class="plain" data-action="undo">Undo last set</button>`:''}</section>
    ${p.group==='rehab'?note:''}
    </div><div><div class="topline"><h2>In this workout</h2></div>${moveList(a.items,true)}</div></div>`;
}
function jump(i){const a=active();a.i=i;save();navigate('work')}
function recordSet(f){
  const a=active(),data=Object.fromEntries(new FormData(f));
  const set={reps:+data.reps,load:data.load===''?null:+data.load,rir:data.rir===''?null:+data.rir};
  if(!OX.record(a,set))return;
  if(a.rest)unlockAudio();
  save();navigate('work');
}
function finish(){
  const a=active(),n=count(a),isFull=complete(a),plan=list[a.id],skipped=Object.values(a.skip).filter(x=>x==='pain').length;
  if(!n&&!skipped){
    confirmBox('Leave workout?','You haven’t logged any sets in this workout.','Leave',()=>{delete s.drafts[a.id];save();navigate('home')});return;
  }
  show(isFull?'Workout complete':'Save partial workout',`<h3>${plan.title}</h3><p class="muted sm">${n} of ${sum(a.items)} sets logged${skipped===1?' · 1 exercise skipped due to pain':skipped?' · '+skipped+' exercises skipped due to pain':''}.</p>
  <p class="hint sm">${isFull?'Your workout will appear in Progress. The next workout in this block will be selected.':'This will appear as a partial workout in Progress. You can start this day again at any time.'}</p>
  <button class="primary full space" id="end-save">Save and open journal</button><button class="secondary full sm" data-action="close">Back to workout</button>`);
  $('end-save').onclick=()=>{OX.archive(s,a.id,isFull);const ok=save();closeModal();navigate('journal');if(ok)tell('Workout saved in Progress')};
}
function skip(reason){
  const a=active();
  a.skip[a.i]=reason;
  const next=nextExercise(a);if(next>=0&&reason!=='pain')a.i=next;
  save();navigate('work');
}
function pain(){
  show('Stop this exercise',`<p>If you feel pain, check with your doctor or physical therapist before resuming this movement.</p>
    <p class="hint sm">You can mark it as skipped due to pain. Your logged sets will be saved.</p>
    <button class="primary full space" id="mark-pain">Flag pain and pause</button>
    <button class="secondary full sm" id="stop-pain">Flag pain and end workout</button>`);
  $('mark-pain').onclick=()=>{closeModal();skip('pain');navigate('home')};
  $('stop-pain').onclick=()=>{closeModal();skip('pain');finish()};
}
function unlockAudio(){
  if(!s.sound)return;
  try{audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
}
function signal(){
  if(!s.sound)return;
  try{
    navigator.vibrate?.([100,90,150]);
    if(!audio)return;
    for(const [t,hz] of [[0,660],[.19,880]]){
      const osc=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+t;
      osc.frequency.value=hz;g.gain.setValueAtTime(.001,at);
      g.gain.exponentialRampToValueAtTime(.18,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+.24);
      osc.connect(g).connect(audio.destination);osc.start(at);osc.stop(at+.25);
    }
  }catch{}
}
function tick(){
  const a=active(),rest=a?.rest;
  if(!rest||activeDialog!=='timer')return;
  const left=Math.max(0,Math.ceil((rest.until-Date.now())/1000));
  $('clock').textContent=clock(left);
  $('dial').style.setProperty('--fill',Math.min(100,100*left/rest.seconds)+'%');
  if(left===0){
    clearInterval(timerId);$('timer-label').textContent='Rest complete';
    $('ready').textContent='Continue';
    if(!rest.notified){rest.notified=true;save();signal()}
  }
}
function restDialog(){
  const a=active(),e=a.items[a.i],logs=a.logs[a.i];
  show('Rest',`<div class="timer"><h3>${esc(e.name)}</h3><div id="dial" class="dial"><div id="clock" role="timer"></div></div>
    <div class="kicker" id="timer-label" aria-live="polite">Next set · ${logs.length+1} of ${e.sets}</div>
    <p class="sm">Target · ${e.reps} reps</p>
    <p class="meta sm">Last set · ${result(logs.at(-1),e)}</p>
    <button class="plain full" id="review" aria-expanded="false" aria-controls="rest-guide">${icon('play')} Review form</button>
    <div id="rest-guide"></div>
    <div class="chips">${[15,30,60].map(v=>`<button class="secondary" data-extra="${v}">+${v} s</button>`).join('')}</div>
    <button class="primary full" data-action="ready" id="ready">End rest</button>
    <button class="plain full sm" data-action="undo-rest">Undo set</button></div>`,'timer',false);
  $('review').onclick=()=>{
    const expanded=$('review').closest('.timer').classList.toggle('reviewing');
    $('review').setAttribute('aria-expanded',String(expanded));
    $('review').innerHTML=expanded?'Hide form guide':icon('play')+' Review form';
    $('rest-guide').innerHTML=expanded?formGuide(e.name):'';
    $('modal').scrollTop=0;
    syncGuide();
  };
  clearInterval(timerId);timerId=setInterval(tick,250);tick();
}
function addTime(seconds){
  unlockAudio();
  const a=active(),r=a.rest,now=Date.now(),old=Math.max(0,r.until-now);
  r.until=now+old+seconds*1000;r.seconds=(old?r.seconds:0)+seconds;r.notified=false;
  save();
  $('timer-label').textContent='Next set · '+(a.logs[a.i].length+1)+' of '+a.items[a.i].sets;
  $('ready').textContent='End rest';
  clearInterval(timerId);timerId=setInterval(tick,250);tick();
}
function stopTimer(){
  const a=active(),last=a.logs[a.i].at(-1);
  last.restSec=Math.max(0,Math.round((Date.now()-a.rest.started)/1000));a.rest=null;
  closeModal();save();navigate('work');
}
function undo(){
  const a=active();
  a.logs[a.i].pop();a.rest=null;delete a.skip[a.i];closeModal();save();navigate('work');tell('Set removed');
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
window.addEventListener('pageshow',tick);


function historyEntry(a){
  const line=e=>`<small>${e}</small>`;
  return `<details><summary class="summary"><span class="desc"><strong>${list[a.id].title}</strong>${line(`${dateLabel(a.end)} · ${count(a)}/${sum(a.items)} sets · ${complete(a)?'Complete':'Partial'}`)}</span></summary>
  <div class="detail">${a.items.map((e,i)=>`<div class="history-line"><button class="history-guide" data-watch="${esc(e.name)}">${icon('play')}<b>${esc(e.name)}</b></button>
    ${a.logs[i].map((l,j)=>line(`${j+1}. ${result(l,e)}${l.restSec!=null?' · '+clock(l.restSec)+' rest':''}`)).join('')}
    ${a.skip[i]?line(a.skip[i]==='pain'?'Skipped due to pain':'Skipped'):a.logs[i].length?'':line('No sets')}</div>`).join('')}</div></details>`;
}
function progress(){
  const n=s.sessions.length,series=s.sessions.reduce((v,a)=>v+count(a),0);
  const metrics=[['w','Weight','lb'],['waist','Waist','in'],['shoulders','Shoulders','in']];
  return heading('History','Progress')+`<div class="grid"><div class="stack">
    <section class="panel measure-grid"><div><small>Completed workouts</small><span class="reading">${s.sessions.filter(complete).length}</span></div><div><small>Sets logged</small><span class="reading">${series}</span></div></section>
    ${Object.keys(s.drafts).length?`<h2>In progress</h2><div class="list">${Object.values(s.drafts).map(a=>`<button class="pick" data-continue="${a.id}"><span class="glyph">${icon('play')}</span><span class="desc"><strong>${list[a.id].title}</strong><small>${count(a)} / ${sum(a.items)} sets</small></span>${icon('right')}</button>`).join('')}</div>`:''}
    <h2>Saved workouts</h2>
    ${n?`<div class="list">${[...s.sessions].reverse().map(historyEntry).join('')}</div>`:
    '<div class="panel"><p class="muted">Finish a workout to see your sets, weights and reps for each exercise here.</p><button data-go="plans" class="plain sm">View workouts</button></div>'}
    </div><div class="stack">
    <section class="panel"><h2>Measurements</h2><form id="metrics-form" class="form">
    ${metrics.map(([k,name,unit])=>`<label>${name} (${unit})<input type="number" step="0.1" min="0.1" max="2000" inputmode="decimal" name="${k}" placeholder="${s.checkins.findLast(x=>x[k])?.[k]??'—'}"></label>`).join('')}
    <button class="primary">Save measurements</button></form></section>
    ${s.checkins.length?`<section class="panel"><h3>Measurement history</h3>${[...s.checkins].reverse().map(x=>`<div class="history-line"><strong>${dateLabel(x.date)}</strong>${metrics.map(([k,n,u])=>x[k]?`<small>${n} · ${x[k]} ${u}</small>`:'').join('')}</div>`).join('')}</section>`:''}
    </div></div>`;
}
function saveMeasures(f){
  const data=Object.fromEntries(new FormData(f));
  if(!Object.values(data).some(v=>+v>0)){f.elements.w.setCustomValidity('Enter at least one measurement.');f.reportValidity();return}
  s.checkins.push({date:new Date().toISOString(),w:+data.w||null,waist:+data.waist||null,shoulders:+data.shoulders||null});
  const ok=save();navigate('progress');if(ok)tell('Measurements saved');
}
function journal(){
  const existing=todayJournal(),d=existing||{energy:5,recovery:5,pain:0,note:''};
  return heading('Olympus Journal','Journal')+`<div class="grid">
  <div class="panel"><div class="line"><h2>How do you feel?</h2><span class="meta">${dateLabel(Date.now())}</span></div>
    <form id="entry-form" class="form space">
    ${[['energy','Energy'],['recovery','Recovery'],['pain','Joint pain']].map(([k,title])=>`<label><span class="line">${title}<output>${d[k]} / 10</output></span><input type="range" aria-label="${title}" min="${k==='pain'?0:1}" max="10" name="${k}" value="${d[k]}"></label>`).join('')}
    <label>Notes<textarea name="note" maxlength="5000" placeholder="What improved? What needs adjusting?">${esc(d.note)}</textarea></label>
    <button class="primary">${existing?'Update today’s entry':'Save entry'}</button></form></div>
    <div class="stack"><h2>Previous entries</h2>
    <div class="panel">${[...s.journal].reverse().filter(v=>v!==existing).map(v=>`<div class="history-line"><h3>${dateLabel(v.date)}</h3><small class="sm">Energy ${v.energy} · Recovery ${v.recovery} · Pain ${v.pain}</small><p class="sm lognote">${esc(v.note)}</p></div>`).join('')||'<p class="muted">Your previous entries will appear here.</p>'}</div>
    ${pledge}</div></div>`;
}
function saveJournal(f){
  const data=Object.fromEntries(new FormData(f)),entry={date:new Date().toISOString(),note:data.note,energy:+data.energy,recovery:+data.recovery,pain:+data.pain};
  const old=todayJournal();
  if(old)s.journal[s.journal.indexOf(old)]=entry;else s.journal.push(entry);
  dirty=false;const ok=save();navigate('home');if(ok)tell('Journal updated');
}
function settings(){
  show('Olympus X',`<div class="kicker">v0.3.0 · Form Guide</div>${pledge}
    <label class="line side-info">${icon('sound')} Rest timer alert<input type="checkbox" id="sound" ${s.sound?'checked':''}></label>
    <p class="hint sm">Sound and vibration depend on your browser. The timer catches up when you reopen the app.</p>
    <button data-action="month" class="plain">${icon('date')} Cycle start · ${monthLabel(s.month)}</button>
    <div class="side-info"><h3>My data</h3><p class="hint sm">Data stays in this browser. Export a backup before changing devices or web addresses. It includes your journal and measurements.</p>
    <button class="secondary full space" data-action="export">${icon('save')} Export JSON backup</button>
    <button class="secondary full sm" data-action="import">Import v0.2 or v0.3 backup</button>
    ${s.legacy?'<p class="hint sm">Records from v0.1.0 were imported.</p>':''}
    </div><div class="side-info"><h3>Release notes</h3>
    <p class="hint sm"><b>0.3.0</b> · English interface and animated form guides with two views, playback controls and technique tips.</p>
    <p class="hint sm"><b>0.2.0</b> · Rehab, Strength and Hypertrophy. Editable targets, timers, partial workouts, history and manual backups.</p>
    <p class="hint sm"><b>0.1.0</b> · Calibration, set logging, measurements and journal.</p></div>
    <button class="plain danger space" data-action="erase">Erase local data</button>`);
}
function download(){
  const data=JSON.stringify({app:'olympus-x',version:'0.3.0',saved:new Date().toISOString(),data:s},null,2);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  a.download='Olympus-X-'+nowDay()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
// Accept only known fields and bounded values from backups. Rebuild all display labels locally.
function parseBackup(raw){
  const pack=JSON.parse(raw),d=pack.data;
  function check(v){if(!v)throw Error('invalid backup')}
  const validId=id=>typeof id==='string'&&Object.hasOwn(list,id);
  const num=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
  const int=(n,lo,hi)=>Number.isInteger(n)&&num(n,lo,hi);
  const time=n=>int(n,1,8640000000000000);
  const date=v=>typeof v==='string'&&time(Date.parse(v));
  const maybe=(n,cond)=>n==null||cond;
  check(pack.app==='olympus-x'&&d?.schema===2&&validId(d.selected)&&/^[0-9]{4}-(0[1-9]|1[0-2])$/.test(d.month));
  const r=OX.fresh();r.selected=d.selected;r.month=String(d.month);r.sound=!!d.sound;
  function preset(x){
    check(int(x.sets,1,20)&&int(x.rest,0,900)&&/^[1-9]\d{0,2}(?:–[1-9]\d{0,2})?$/.test(x.reps));
    return {sets:x.sets,reps:String(x.reps),rest:x.rest};
  }
  for(const [id,p] of Object.entries(list)){
    p.items.forEach((_,i)=>{let k=id+'_'+i;if(d.custom[k])r.custom[k]=preset(d.custom[k])});
    if(d.drafts[id]){check(d.drafts[id].id===id);r.drafts[id]=session(d.drafts[id],true)}
  }
  for(const [group,p] of Object.entries(plans)) r.completed[group]=[...new Set((d.completed[group]||[]).filter(k=>p.ids.includes(k)))];
  function session(x,draft=false){
    check(validId(x.id)&&time(x.start));
    const a=OX.createSession(x.id,{},x.start);
    check(int(x.i,0,a.items.length-1)&&a.items.length===x.items.length&&a.items.length===x.logs.length);
    a.i=x.i;
    a.items.forEach((e,i)=>{
      Object.assign(e,preset(x.items[i]));check(x.logs[i].length<=e.sets);
      a.logs[i]=x.logs[i].map(l=>{
        check(maybe(l.load,num(l.load,0,9999))&&int(l.reps,1,999)&&maybe(l.rir,int(l.rir,0,10))&&time(l.ts)&&maybe(l.restSec,int(l.restSec,0,1e10)));
        return {load:l.load,reps:l.reps,rir:l.rir,ts:l.ts,restSec:l.restSec};
      });
      if(['skip','pain'].includes(x.skip[i]))a.skip[i]=x.skip[i];
    });
    if(!draft){check(time(x.end));a.end=x.end}
    else if(x.rest){
      const {until,started,seconds,notified}=x.rest;
      check(time(until)&&time(started)&&num(seconds,1,1e10)&&a.logs[a.i].length&&pending(a,a.i));
      a.rest={until,started,seconds,notified:!!notified};
    }
    return a;
  }
  r.sessions=d.sessions.map(x=>session(x));
  r.journal=d.journal.map(({date:v,energy,recovery,pain,note})=>{
    check(date(v)&&int(energy,1,10)&&int(recovery,1,10)&&int(pain,0,10)&&typeof note==='string');
    return {date:v,energy,recovery,pain,note};
  });
  r.checkins=d.checkins.map(({date:v,w,waist,shoulders})=>{
    check(date(v)&&[w,waist,shoulders].every(x=>maybe(x,num(x,0,2000))));return {date:v,w,waist,shoulders};
  });return r;
}
$('restore').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  try{
    if(file.size>20000000)throw Error();
    const restored=parseBackup(await file.text());
    confirmBox('Import backup',`This replaces data in this browser with ${restored.sessions.length} saved workouts, ${Object.keys(restored.drafts).length} in progress, ${restored.journal.length} journal entries and ${restored.checkins.length} check-ins. Export your current data first.`,'Import',()=>{
      const old=s;s=restored;if(!save()){s=old;return}
      dirty=false;navigate('home');tell('Backup imported');
    });
  }catch{show('Incompatible file','<p>Choose an Olympus X v0.2 or v0.3 JSON backup. Your records are unchanged.</p>')}
};
const actions={
  settings,start,skip:()=>skip('skip'),pain,finish,month:monthDialog,close:closeModal,
  ready:stopTimer,undo:()=>confirmBox('Undo set','This removes the last set of this exercise.','Undo',undo),
  'undo-rest':undo,resume:()=>{const a=active();delete a.skip[a.i];save();navigate('work')},
  export:download,import:()=>$('restore').click(),
  erase:()=>confirmBox('Erase Olympus X data','This permanently deletes your workouts, settings, measurements and journal in this browser, including previous calibration data.','Erase everything',()=>{
    try{localStorage.removeItem('olympusState');localStorage.removeItem(KEY);location.reload()}catch{alertStorage('Unable to erase local data.')}
  })
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const ds=b.dataset;
  if(ds.go)navigate(ds.go);
  else if(ds.action)actions[ds.action]();
  else if(ds.plan)selectDay(ds.plan);
  else if(ds.continue){s.selected=ds.continue;start()}
  else if(ds.watch)guideDialog(ds.watch);
  else if(ds.edit!=null)edit(+ds.edit);
  else if(ds.jump!=null)jump(+ds.jump);
  else if(ds.extra)addTime(+ds.extra);
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='sound'){s.sound=el.checked;save()}
  if(el.form?.id==='entry-form')dirty=true;
  if(el.type==='range'&&el.form?.id==='entry-form')el.parentElement.querySelector('output').value=el.value+' / 10';
  if(el.form?.id==='metrics-form')el.form.elements.w.setCustomValidity('');
  if(el.name==='reps')el.setCustomValidity('');
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target;
  if(f.id==='set-form')recordSet(f);
  if(f.id==='metrics-form')saveMeasures(f);
  if(f.id==='entry-form')saveJournal(f);
  if(f.id==='edit-form')editSave(f);
  if(f.id==='month-form'){s.month=f.elements.month.value;save();closeModal();if(page==='home')navigate(page,true);tell('Month updated')}
});
$('nav').setAttribute('aria-label','Main navigation');
document.querySelector('.settings').innerHTML=icon('settings');
navigate(active()?.rest?'work':'home');
if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname.endsWith('.github.io')){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>alertStorage('Olympus X requires an internet connection for now.'));
}
