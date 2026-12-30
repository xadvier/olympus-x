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
daily:'M3 12h4l3-9 4 18 3-9h4',
left:'m15 5-7 7 7 7',plus:'M5 12h14M12 5v14',
bell:'M5 9a7 7 0 0 1 14 0v5l2 4H3l2-4ZM10 21q2 2 4 0',
pushup:'M20 8a1.7 1.7 0 1 0 .01 0M2 18h20M3 16l13-6-2 3 4 3m-3-5 3 1',
squat:'M14 2a2 2 0 1 0 .01 0M21 9h-9l-5 5 9 1-2 6h4M7 14l-2 1 6 1-1 5h3',
food:'M4 3v5a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 4-5 10h5',
target:'M12 2a10 10 0 1 0 .01 0M12 6a6 6 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0',
breakfast:'M2 16h20M5 20h14M7 16a5 5 0 0 1 10 0M12 3v5M4 7l2 2m12 0 2-2',
lunch:'M12 7a5 5 0 1 0 .01 0M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M19 5l-1 1',
dinner:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6',
snack:'M12 8Q1 4 5 16q3 7 7 4 4 3 7-4 4-12-7-8ZM12 8q-1-5-4-5m5 2q2-4 6-3-1 4-6 3Z',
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
const navs={home:['Home','home'],plans:['Workouts','db'],daily:['Calisthenics','daily'],food:['Food Log','food'],progress:['Progress','progress'],journal:['Journal','journal']};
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
  diary.updatePage(dest,keep);
  page=dest;
  document.title=`${titles[page]} · Olympus X`;
  $('nav').innerHTML=Object.entries(navs).map(([key,[title,symbol]])=>{
    const current=key===(page==='work'?'home':page);
    return `<button data-go="${key}" class="nav-item${current?' active':''}" ${current?'aria-current="page"':''}>${icon(symbol)}<span>${title}</span></button>`
  }).join('');
  document.querySelector('.compact-plans').classList.toggle('gold',page==='plans');
  $('main').innerHTML=({home,plans:library,daily:diary.calisthenics,food:diary.nutrition,progress,journal,work})[page]();
  if(page==='home')filterZone(currentZone);
  if(!keep)window.scrollTo(0,0);
  posters($('main'));
  if(page==='work'&&active()?.rest)restDialog();else syncGuide();
}

const lastDay=new Map();
let currentZone=-1;
function switcher(p){
  return `<div class="programs tabs" role="group" aria-label="Training program">${Object.entries(plans).map(([group,program])=>{
    const selected=p.group===group;
    return `<button aria-label="${program.title}" data-program="${group}" aria-pressed="${selected}" class="${selected?'on':''}">${group==='base'?'Base':program.title}</button>`;
  }).join('')}</div>`;
}
function chooseProgram(group){
  if(group===list[s.selected].group)return;
  const ids=plans[group].ids;
  selectDay(lastDay.get(group)||ids.find(id=>s.drafts[id])||ids[0]);
}
function filterZone(zone){
  if(page!=='home')return;
  const day=getItems(s.selected),counts=OX.zones.map((_,i)=>day.filter(e=>OX.focus(e.name)===i).length);
  currentZone=counts[zone]?zone:-1;
  for(const b of $('main').querySelectorAll('[data-zone]'))b.setAttribute('aria-pressed',String(+b.dataset.zone===currentZone));
  for(const g of $('main').querySelectorAll('[data-muscle]')){
    const i=+g.dataset.muscle;
    g.classList.toggle('enabled',!!counts[i]);
    g.classList.toggle('lit',i===currentZone);
    g.classList.toggle('included',currentZone===-1&&!!counts[i]);
  }
  for(const row of $('main').querySelectorAll('.move[data-focus]')){
    row.hidden=currentZone!==-1&&+row.dataset.focus!==currentZone;
  }
  $('focus-label').textContent=currentZone<0?'All exercises':`${OX.zones[currentZone]} · ${counts[currentZone]} of ${day.length}`;
}
function toggleZone(zone){
  if(zone>=0&&$('main').querySelector(`[data-zone="${zone}"]`)?.disabled)return;
  filterZone(currentZone===zone?-1:zone);
}
function selectDay(id){
  const inHome=page==='home';
  lastDay.set(list[s.selected].group,s.selected);currentZone=-1;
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
    return `<div class="move ${training&&a.i===i?'current':''}" data-focus="${OX.focus(e.name)}">
      <span class="number">${pad(i+1)}</span>
      <button class="preview" data-watch="${esc(e.name)}" aria-label="Watch ${esc(e.name)}">
        <canvas width="180" height="144" data-poster="${esc(e.name)}" aria-hidden="true"></canvas><span>${icon('play')}</span>
      </button>
      <button class="move-open" data-${training?'jump':'begin'}="${i}" aria-label="${training?'Go to':'Start at'} ${esc(e.name)}, ${e.sets} sets of ${e.reps}, ${e.rest} seconds${st?', '+st:''}">
      <span class="desc"><strong>${esc(e.name)}</strong><small>${e.sets} × ${e.reps} reps${changed?' · Edited':''}${st?` · <span class="gold">${st}</span>`:''}</small></span>
      <span class="meta-icon tail">${icon('time')}${clock(e.rest)}</span>${training?icon('right').replace('<svg ','<svg class="chev" '):''}</button>
      ${training?'':`<button class="edit-row" data-edit="${i}" aria-label="Edit ${esc(e.name)}">${icon('edit')}</button>`}</div>`;
  }).join('')}</div>`;
}
function home(){
  const p=list[s.selected],days=plans[p.group].ids,a=active(),day=getItems(s.selected);
  const done=s.completed[p.group]||[],entries=todayJournal(),w=s.checkins.findLast(x=>x.w);
  const st=a?`${count(a)} / ${sum(day)} sets`:`${sum(day)} sets`;
  return `${switcher(p)}<section class="hero ${p.group==='hyper'||p.group==='base'?'long':''}">
  <div class="kicker rule">${a?'Workout in progress':'Up next'}</div>
  <h1>${plans[p.group].title} <em>${p.day}</em></h1>
  <div class="hero-stats"><span class="meta-icon">${icon('db')}${day.length} exercises</span><span class="meta-icon">${icon('layers')}${st}</span></div>
  <button data-action="start" class="primary">${icon('play')}${a?'Resume workout':'Start workout'}</button></section>
  <a class="secondary full space" style="text-decoration:none" href="./recovery.html">${icon('progress')} Recovery · Apple Health ↗</a>
  <div class="grid home-grid"><div>
    <div class="topline day-switch"><h2>${p.group==='base'?'Week 0':'Training day'}</h2>${days.length>1?`<div class="tabs" aria-label="${plans[p.group].title} workouts">${days.map(id=>`<button class="${id===p.id?'on':''}" aria-pressed="${id===p.id}" data-plan="${id}">${list[id].day}</button>`).join('')}</div>`:`<button class="plain" data-go="plans">View workouts</button>`}</div>
    ${FocusMap.panel(day)}
    <div class="line focus-heading"><h2 id="focus-label" aria-live="polite">All exercises</h2><button class="plain" data-action="equipment">${icon('db')} My equipment</button></div>
    ${moveList(day)}
    <p class="hint space">${icon('edit')} Tap a name to train, a preview for form tips or the pencil to edit targets and equipment. Filters keep your full workout intact.</p>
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

function equipmentDialog(){
  const kit=s.equipment||OX.defaultKit;
  show('My equipment',`<p class="hint">Select the equipment you have. This filters exercise swaps. Your original workouts stay available.</p>
    <form id="equipment-form"><div class="kit-grid space">${Object.entries(OX.kit).map(([k,label])=>`<label><input name="equipment" type="checkbox" value="${k}" ${kit.includes(k)?'checked':''}>${label}</label>`).join('')}</div>
    <button class="primary full space">Save equipment</button></form>`);
  $('equipment-form').onsubmit=event=>{
    event.preventDefault();
    s.equipment=new FormData(event.target).getAll('equipment');
    const ok=save();closeModal();if(ok)tell('Equipment saved');
  };
}
const gearText=name=>OX.needs(name).map(k=>OX.kit[k]).join(' + ');
function swapControl(p,i,day){
  const base=p.items[i],e=day[i],options=OX.alternatives(base.name);
  if(!options.length)return `<p class="hint sm">${gearText(e.name)}</p>`;
  if(!OX.canChange(active(),i))return `<p class="hint sm">This exercise has a log, note or skip. You can swap it next time.</p>`;
  const available=options.filter(name=>name===e.name||OX.available(name,s.equipment)&&
    !day.some((item,n)=>n!==i&&(item.name===name||p.items[n].name===name)));
  if(!available.length)return `<p class="hint sm">No other option fits this day and your equipment. Check My equipment on Home.</p>`;
  return `<label class="swap-label">Exercise for this day
    <select name="variant" id="variant" form="edit-form" aria-label="Exercise for this day">${[base.name,...available].map(name=>`<option value="${esc(name)}" ${name===e.name?'selected':''}>${esc(name)}${name===base.name?' (original)':''}</option>`).join('')}</select></label>
    <p class="hint sm" id="kit-info">${gearText(e.name)}</p>
    <p class="hint sm">Review the targets for each variation.${p.group==='rehab'?' Check changes with your physical therapist.':''}</p>`;
}
function edit(i){
  const p=list[s.selected],e=getItems(p.id)[i],base=p.items[i],a=active(),n=a?.logs[i].length||0;
  show('Edit exercise',`<h3 id="movement-title">${esc(e.name)}</h3>
    <p class="hint sm">${p.group==='base'?'Week 0':'JEFIT'} · ${esc(base.name)} · ${base.sets} × ${base.reps} reps</p>
    ${swapControl(p,i,getItems(p.id))}
    <div id="edit-guide">${formGuide(e.name)}</div>
    <form id="edit-form" data-index="${i}" class="form space">
    <div class="fields"><label>Sets<input name="sets" type="number" inputmode="numeric" min="${Math.max(1,n)}" max="20" required value="${e.sets}"></label>
    <label>Reps or range<input name="reps" required maxlength="9" value="${e.reps}"></label></div>
    <label>Rest in seconds<input type="number" name="rest" min="0" max="900" inputmode="numeric" required value="${e.rest}"></label>
    <p class="hint">Set rest to 0 to disable the timer. Changes apply to ${p.title} and keep your logged sets.</p>
    <button class="primary" type="submit">Save changes</button>
    <button type="button" class="plain" id="defaults" ${n>base.sets?'disabled':''}>Restore defaults</button></form>`);
  if($('variant'))$('variant').onchange=event=>{
    const name=event.target.value;$('movement-title').textContent=name;
    $('kit-info').textContent=gearText(name);$('edit-guide').innerHTML=formGuide(name);syncGuide();
  };
  $('defaults').onclick=()=>{const f=$('edit-form');if($('variant'))$('variant').value=base.name;for(const key of ['sets','reps','rest'])f.elements[key].value=base[key];f.requestSubmit()};
}
function editSave(f){
  const i=+f.dataset.index,a=active();
  const reps=f.elements.reps.value.trim().replace(/\s+/g,'').replace(/-/g,'–');
  if(!/^[1-9]\d{0,2}(?:–[1-9]\d{0,2})?$/.test(reps)||+reps.split('–')[0]>+reps.split('–')[1]){
    f.elements.reps.setCustomValidity('Enter a number or an increasing range such as 10–12.');f.reportValidity();return;
  }
  const data={sets:+f.elements.sets.value,reps,rest:+f.elements.rest.value};
  const oldName=getItems(s.selected)[i].name;
  data.variant=$('variant')?.value||oldName;
  if(!OX.customize(s,s.selected,i,data)){tell('Unable to change this exercise');return}
  if(oldName!==data.variant){currentZone=-1;if(a)pendingInputs.get(a)?.delete(i)}
  const ok=save();closeModal();navigate(page,true);if(ok)tell('Changes saved');
}


function start(index){
  if(!active()){
    s.drafts[s.selected]=OX.createSession(s.selected,s.custom);
    if(currentZone>=0)active().i=Math.max(0,active().items.findIndex(e=>OX.focus(e.name)===currentZone));
  }
  if(index!=null&&!active().rest)active().i=index;
  save();navigate('work');
}
const showLoad=(v,e)=>v==null?(e.gear==='band'?'Band':e.gear==='body'?'Bodyweight':'No weight logged'):v+' lb';

// Keep unsubmitted edits separate from the log while jumping between exercises.
const pendingInputs=new WeakMap();
function rememberInputs(f){
  const a=active();
  if(!a)return;
  if(!pendingInputs.has(a))pendingInputs.set(a,new Map());
  pendingInputs.get(a).set(a.i,{
    split:f.elements.split.checked,
    ...Object.fromEntries(['load','reps','left','right','rir'].map(k=>[k,f.elements[k].value]))
  });
}
const repLabel=l=>OX.splitReps(l)?`L ${l.left} · R ${l.right}`:`${l.reps} reps`;
function stepper(key,label,value,off=false){
  const weight=key==='load',min=key==='reps'?1:0;
  const hint=weight?'Optional':'0';
  return `<div class="stepper" ${off?'hidden':''}>
    <label for="set-${key}">${label}</label>
    <div class="adjust">
      <button type="button" data-adjust="${key}" data-dir="-1" aria-label="Decrease ${label}">−</button>
      <input type="number" id="set-${key}" name="${key}" inputmode="${weight?'decimal':'numeric'}" step="${weight?'any':'1'}" min="${min}" max="${weight?9999:999}" value="${esc(value)}" placeholder="${hint}" ${weight?'':'required'} ${off?'disabled':''}>
      <button type="button" data-adjust="${key}" data-dir="1" aria-label="Increase ${label}">+</button>
    </div>
  </div>`;
}
function quickLog(a,e,n,last){
  const draft=pendingInputs.get(a)?.get(a.i);
  // Older sessions have a single rep count. Open unilateral exercises with
  // both sides visible, then follow the lifter's choice within this workout.
  const split=draft?.split??((!n&&OX.splitDefault(e.name))||!!last&&OX.splitReps(last));
  const target=parseInt(e.reps,10);
  const reps=draft?.reps??last?.reps??target;
  const rir=draft?.rir??last?.rir;
  return `<form id="set-form" class="quick">
    <div class="line quick-top"><label class="switch-sides"><input name="split" type="checkbox" ${split?'checked':''}>Track sides</label>
      <label class="rir">RIR<select name="rir" aria-label="Reps in reserve"><option value="">—</option>${Array.from({length:11},(_,v)=>`<option ${String(rir)===String(v)?'selected':''}>${v}</option>`).join('')}</select></label></div>
    ${stepper('reps','Reps',reps,split)}
    ${stepper('left','Left reps',draft?.left??last?.left??reps,!split)}
    ${stepper('right','Right reps',draft?.right??last?.right??reps,!split)}
    ${stepper('load','Weight (lb)',draft?.load??last?.load??'')}
    <p class="meta quick-help">±5 lb · RIR = reps in reserve</p>
    ${a.id.startsWith('rehab-')&&a.i===0&&n===0?'<p class="hint sm">Review your rehab targets with your physical therapist first.</p>':''}
    <button class="primary full log-set">${icon('ok')} ${e.rest&&n+1<e.sets?'Log set & start rest':'Log set'}</button>
  </form>`;
}
function adjustSet(button){
  const key=button.dataset.adjust,input=button.form.elements[key];
  const step=key==='load'?5:1;
  const v=Number(input.value||0)+Number(button.dataset.dir)*step;
  input.value=String(Math.max(+input.min,Math.min(+input.max,+v.toFixed(6))));
  input.dispatchEvent(new Event('input',{bubbles:true}));
}
function changeSet(el){
  const f=el.form;
  if(el.name==='split'){
    for(const k of ['reps','left','right']){
      const input=f.elements[k];
      input.disabled=(k==='reps')===el.checked;
      input.closest('.stepper').hidden=input.disabled;
    }
  }
  f.elements.left.setCustomValidity('');
  rememberInputs(f);
}
function exerciseNotes(a,i,e){
  let prior='';
  for(let k=s.sessions.length-1;k>=0;k--){
    const hist=s.sessions[k],idx=hist.items.findIndex(x=>x.name===e.name);
    if(idx>=0&&hist.notes?.[idx]){prior=hist.notes[idx];break}
  }
  const current=a.notes?.[i]||'';
  return `<details class="exercise-notes" ${current?'open':''}><summary class="summary">${icon('journal')} Exercise notes${prior?' · Previous note':''}</summary>
    ${prior?`<p class="last lognote hint"><b>Last note</b> · ${esc(prior)}</p>`:''}
    <textarea id="exercise-note" rows="2" maxlength="1500" aria-label="Exercise note" placeholder="Setup, band color, how each side felt…">${esc(current)}</textarea>
    <small id="note-state" role="status">Notes save with this workout.</small></details>`;
}
function updateNote(value){
  const a=active();if(!a)return;
  a.notes??={};
  if(value.trim())a.notes[a.i]=value;else delete a.notes[a.i];
  $('note-state').textContent=save()?'Saved on this device':'Unsaved · export a backup';
}
const result=(l,e)=>`${showLoad(l.load,e)} · ${repLabel(l)}${l.rir!=null?' · RIR '+l.rir:''}`;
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
    <div class="work-meta">${e.sets} × ${e.reps} reps <button data-edit="${i}">${icon('time')} ${clock(e.rest)} rest</button>${!n&&OX.canChange(a,i)&&OX.alternatives(p.items[i].name).length?`<button data-edit="${i}">Swap</button>`:''}</div>
    ${formGuide(e.name)}
    ${prev.length?`<p class="hint last">Last time · ${prev.map(l=>result(l,e)).join(' / ')}</p>`:''}
    ${canLog?`${quickLog(a,e,n,last)}
    <div class="line sm"><button class="plain" data-action="skip">Skip exercise</button><button class="plain danger" data-action="pain">I feel pain</button></div>`:
    `<div class="space">${a.skip[i]?`<p class="hint">${a.skip[i]==='pain'?'Skipped due to pain. Seek advice before trying this exercise again.':'Skipped for this workout.'}</p><button data-action="resume" class="plain">Undo skip</button>`:''}
    <button class="primary full sm" ${next!==-1?`data-jump="${next}"`:'data-action="finish"'}>${next!==-1?'Next exercise':reached?'Finish workout':'Save partial workout'}</button></div>`}
    ${exerciseNotes(a,i,e)}
    <div class="space">${Array.from({length:e.sets},(_,j)=>{const l=logs[j];return `<div class="set ${canLog&&j===n?'active':''}"><strong>${l?'✓ ':''}${j+1}</strong><span>${l?showLoad(l.load,e):'—'}</span><span>${l?repLabel(l):'—'}</span><span>${l&&l.rir!=null?'RIR '+l.rir:'—'}</span></div>`}).join('')}</div>
    ${n?`<button class="plain" data-action="undo">Undo last set</button>`:''}</section>
    ${p.group==='rehab'?note:''}
    </div><div><div class="topline"><h2>In this workout</h2></div>${moveList(a.items,true)}</div></div>`;
}
function jump(i){const a=active();a.i=i;save();navigate('work')}
function recordSet(f){
  const a=active(),data=Object.fromEntries(new FormData(f));
  const reps=data.split?{left:+data.left,right:+data.right}:{reps:+data.reps};
  if(!OX.validReps(reps)){
    const field=data.split?f.elements.left:f.elements.reps;
    field.setCustomValidity('Log at least one rep.');field.reportValidity();return;
  }
  const set={...reps,load:data.load===''?null:+data.load,rir:data.rir===''?null:+data.rir};
  if(!OX.record(a,set))return;
  pendingInputs.get(a)?.delete(a.i);
  if(a.rest)unlockAudio();
  save();navigate('work');
  if(!a.rest)showSetControls();
}
function finish(){
  const a=active(),n=count(a),isFull=complete(a),plan=list[a.id],skipped=Object.values(a.skip).filter(x=>x==='pain').length;
  if(!OX.canArchive(a)){
    confirmBox('Leave workout?','You haven’t logged any sets in this workout.','Leave',()=>{delete s.drafts[a.id];save();navigate('home')});return;
  }
  show(isFull?'Workout complete':'Save partial workout',`<h3>${plan.title}</h3><p class="muted sm">${n} of ${sum(a.items)} sets logged${skipped===1?' · 1 exercise skipped due to pain':skipped?' · '+skipped+' exercises skipped due to pain':''}.</p>
  <p class="hint sm">${isFull?'Your workout will appear in Progress. The next workout in this block will be selected.':'This will appear as a partial workout in Progress. You can start this day again at any time.'}</p>
  <button class="primary full space" id="end-save">Save and open journal</button><button class="secondary full sm" data-action="close">Back to workout</button>`);
  $('end-save').onclick=()=>{OX.archive(s,a.id,isFull);currentZone=-1;const ok=save();closeModal();navigate('journal');if(ok)tell('Workout saved in Progress')};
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
// Keep the next log button clear of the bottom navigation on small screens.
function showSetControls(){
  const form=$('set-form');
  if(form&&form.getBoundingClientRect().bottom>window.innerHeight-105){
    form.scrollIntoView({block:'center'});
  }
}
function stopTimer(){
  const a=active(),last=a.logs[a.i].at(-1);
  last.restSec=Math.max(0,Math.round((Date.now()-a.rest.started)/1000));a.rest=null;
  closeModal();save();navigate('work');showSetControls();
}
function undo(){
  const a=active();
  const removed=a.logs[a.i].pop();
  if(removed){
    if(!pendingInputs.has(a))pendingInputs.set(a,new Map());
    pendingInputs.get(a).set(a.i,{...removed,split:OX.splitReps(removed)});
  }
  a.rest=null;delete a.skip[a.i];closeModal();save();navigate('work');showSetControls();tell('Set removed');
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
window.addEventListener('pageshow',tick);


function historyEntry(a){
  const line=e=>`<small>${e}</small>`;
  return `<details><summary class="summary"><span class="desc"><strong>${list[a.id].title}</strong>${line(`${dateLabel(a.end)} · ${count(a)}/${sum(a.items)} sets · ${complete(a)?'Complete':'Partial'}`)}</span></summary>
  <div class="detail">${a.items.map((e,i)=>`<div class="history-line"><button class="history-guide" data-watch="${esc(e.name)}">${icon('play')}<b>${esc(e.name)}</b></button>
    ${a.notes?.[i]?`<p class="hint lognote">${esc(a.notes[i])}</p>`:''}
    ${a.logs[i].map((l,j)=>line(`${j+1}. ${result(l,e)}${l.restSec!=null?' · '+clock(l.restSec)+' rest':''}`)).join('')}
    ${a.skip[i]?line(a.skip[i]==='pain'?'Skipped due to pain':'Skipped'):a.logs[i].length?'':line('No sets')}</div>`).join('')}</div></details>`;
}
function progress(){
  const n=s.sessions.length,series=s.sessions.reduce((v,a)=>v+count(a),0);
  const metrics=[['w','Weight','lb'],['waist','Waist','in'],['shoulders','Shoulders','in']];
  return heading('History','Progress')+`<div class="grid"><div class="stack">
    <a class="secondary full" href="./recovery.html">Daily recovery ↗</a>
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
  show('Olympus X',`<div class="kicker">v0.4.4 · Smart notifications</div>${pledge}
    <button class="secondary full space" data-daily="alerts">${icon('bell')} Smart notifications</button>
    <label class="line side-info">${icon('sound')} Rest timer alert<input type="checkbox" id="sound" ${s.sound?'checked':''}></label>
    <p class="hint sm">Sound and vibration depend on your browser. The timer catches up when you reopen the app.</p>
    <button class="plain" data-action="equipment">${icon('db')} My equipment</button>
    <button data-action="month" class="plain">${icon('date')} Cycle start · ${monthLabel(s.month)}</button>
    <div class="side-info"><h3>My data</h3><p class="hint sm">Your logs stay in this browser. Optional push reminders sync alert settings only. Export a backup before changing devices or web addresses. It includes your journal, measurements, calisthenics and food log. Recovery readings are saved separately and excluded from this backup.</p>
    <button class="secondary full space" data-action="export">${icon('save')} Export JSON backup</button>
    <button class="secondary full sm" data-action="import">Import v0.2–v0.4 backup</button>
    ${s.legacy?'<p class="hint sm">Records from v0.1.0 were imported.</p>':''}
    </div><div class="side-info"><h3>Release notes</h3>
    <p class="hint sm"><b>0.4.4</b> · Improved iPhone notification delivery. Check connection now distinguishes a rejected alert from a permission issue.</p>
    <p class="hint sm"><b>0.4.3</b> · Scheduled Lock Screen alerts, a private pairing code and a test notification.</p>
    <p class="hint sm"><b>0.4.2</b> · Calisthenics rounds, optional open-app alerts and Food Log with an editable sample day.</p>
    <p class="hint sm"><b>0.4.1</b> · Daily recovery dashboard, Shortcut import and optional summary.</p>
    <p class="hint sm"><b>0.4.0</b> · Muscle map, program switcher, left and right reps, quick controls, exercise notes and equipment swaps.</p>
    <p class="hint sm"><b>0.3.0</b> · English interface and animated form guides with two views, playback controls and technique tips.</p>
    <p class="hint sm"><b>0.2.0</b> · Rehab, Strength and Hypertrophy. Editable targets, timers, partial workouts, history and manual backups.</p>
    <p class="hint sm"><b>0.1.0</b> · Calibration, set logging, measurements and journal.</p></div>
    <button class="plain danger space" data-action="erase">Erase local data</button>`);
}
function download(){
  const data=JSON.stringify({app:'olympus-x',version:'0.4.4',saved:new Date().toISOString(),data:s},null,2);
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
  if(d.daily!=null)r.daily=OXDaily.restore(d.daily);
  if(d.equipment!=null){
    check(Array.isArray(d.equipment)&&d.equipment.every(k=>typeof k==='string'&&Object.hasOwn(OX.kit,k)));
    r.equipment=[...new Set(d.equipment)];
  }
  function preset(x,base){
    check(int(x.sets,1,20)&&int(x.rest,0,900)&&/^[1-9]\d{0,2}(?:–[1-9]\d{0,2})?$/.test(x.reps));
    const data={sets:x.sets,reps:String(x.reps),rest:x.rest};
    if(x.variant!=null){
      check(OX.alternatives(base.name).includes(x.variant));
      data.variant=x.variant;
    }
    return data;
  }
  for(const [id,p] of Object.entries(list)){
    p.items.forEach((base,i)=>{let k=id+'_'+i;if(d.custom[k])r.custom[k]=preset(d.custom[k],base)});
    const day=OX.items(id,r.custom);
    check(new Set(day.map(e=>e.name)).size===day.length);
    if(d.drafts[id]){check(d.drafts[id].id===id);r.drafts[id]=session(d.drafts[id],true)}
  }
  for(const [group,p] of Object.entries(plans)) r.completed[group]=[...new Set((d.completed[group]||[]).filter(k=>p.ids.includes(k)))];
  function session(x,draft=false){
    check(validId(x.id)&&time(x.start));
    const a=OX.createSession(x.id,{},x.start);
    check(int(x.i,0,a.items.length-1)&&a.items.length===x.items.length&&a.items.length===x.logs.length);
    a.i=x.i;
    a.items.forEach((e,i)=>{
      const saved=x.items[i],config=preset(saved,e);
      if(saved.name!=null&&saved.name!==e.name){
        check(OX.alternatives(e.name).includes(saved.name));
        config.variant=saved.name;
      }
      Object.assign(e,OX.resolve(e,config));
      check(x.logs[i].length<=e.sets);
      const note=x.notes?.[i];
      if(note!=null){check(typeof note==='string'&&note.length<=1500);a.notes[i]=note}
      a.logs[i]=x.logs[i].map(l=>{
        check(maybe(l.load,num(l.load,0,9999))&&OX.validReps(l)&&maybe(l.rir,int(l.rir,0,10))&&time(l.ts)&&maybe(l.restSec,int(l.restSec,0,1e10)));
        const reps=OX.splitReps(l)?{left:l.left,right:l.right}:{reps:l.reps};
        return {load:l.load,...reps,rir:l.rir,ts:l.ts,restSec:l.restSec};
      });
      if(['skip','pain'].includes(x.skip[i]))a.skip[i]=x.skip[i];
    });
    check(new Set(a.items.map(e=>e.name)).size===a.items.length);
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
    const dailyInfo=restored.daily?'This also replaces your calisthenics and food log.':'This older backup keeps your current calisthenics and food log.';
    if(!restored.daily&&s.daily)restored.daily=s.daily;
    confirmBox('Import backup',`This replaces data in this browser with ${restored.sessions.length} saved workouts, ${Object.keys(restored.drafts).length} in progress, ${restored.journal.length} journal entries and ${restored.checkins.length} check-ins. ${dailyInfo} Export your current data first.`,'Import',()=>{
      const old=s;s=restored;if(!save()){s=old;return}
      dirty=false;currentZone=-1;lastDay.clear();OXPush.sync();navigate('home');tell('Backup imported');
    });
  }catch{show('Incompatible file','<p>Choose an Olympus X v0.2–v0.4 JSON backup. Your records are unchanged.</p>')}
};
const actions={
  equipment:equipmentDialog,settings,start,skip:()=>skip('skip'),pain,finish,month:monthDialog,close:closeModal,
  ready:stopTimer,undo:()=>confirmBox('Undo set','This removes the last set of this exercise.','Undo',undo),
  'undo-rest':undo,resume:()=>{const a=active();delete a.skip[a.i];save();navigate('work')},
  export:download,import:()=>$('restore').click(),
  erase:()=>confirmBox('Erase Olympus X data','This permanently deletes your workouts, settings, measurements, calisthenics, food log, recovery readings and journal in this browser, including previous calibration data. Push will be disconnected. Pairing again requires a new private code.','Erase everything',async()=>{
    try{await OXPush.disable()}catch{tell('Reconnect to the internet and turn off push first. Your data is still here.');return}
    try{localStorage.removeItem('olympusX.push.v1');localStorage.removeItem('olympusX.roundAlerts');localStorage.removeItem('olympusX.roundSeen');localStorage.removeItem('olympusX.recovery.v1');localStorage.removeItem('olympusState');localStorage.removeItem(KEY);location.reload()}catch{alertStorage('Unable to erase local data.')}
  })
};
document.addEventListener('click',e=>{
  const part=e.target.closest('[data-muscle]');if(part){toggleZone(+part.dataset.muscle);return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const ds=b.dataset;
  if(ds.go)navigate(ds.go);
  else if(ds.action)actions[ds.action]();
  else if(ds.zone!=null)toggleZone(+ds.zone);
  else if(ds.program)chooseProgram(ds.program);
  else if(ds.plan)selectDay(ds.plan);
  else if(ds.begin!=null)start(+ds.begin);
  else if(ds.continue){s.selected=ds.continue;start()}
  else if(ds.watch)guideDialog(ds.watch);
  else if(ds.edit!=null)edit(+ds.edit);
  else if(ds.jump!=null)jump(+ds.jump);
  else if(ds.adjust)adjustSet(b);
  else if(ds.extra)addTime(+ds.extra);
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.form?.id==='set-form')changeSet(el);
  if(el.id==='exercise-note')updateNote(el.value);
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
document.querySelector('.compact-plans').innerHTML=icon('db');
navigate(active()?.rest?'work':diary.initial());
diary.init();
if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname.endsWith('.github.io')){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>alertStorage('Olympus X requires an internet connection for now.'));
}
