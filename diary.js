'use strict';
const diary=(()=>{
  const D=OXDaily;
  const data=()=>s.daily??=D.fresh();
  const thisTime=()=>new Date().toTimeString().slice(0,5);
  const pretty=t=>`${+t.slice(0,2)%12||12}:${t.slice(3)} ${+t.slice(0,2)>=12?'PM':'AM'}`;
  const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
  const plus=(d,by)=>{const v=new Date(d+'T12:00:00');v.setDate(v.getDate()+by);return dayKey(v)};
  const iconBtn=(action,symbol,label,opts='')=>`<button type="button" class="round" data-daily="${action}" aria-label="${label}" title="${label}" ${opts}>${icon(symbol)}</button>`;
  const dateTitle=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',...(d.slice(0,4)!==nowDay().slice(0,4)?{year:'numeric'}:{})});
  let selected='',today='',example=null;
  function updatePage(dest,keep){
    if(!keep){selected=nowDay();today=selected}
    if(dest!=='food')example=null;
    const hash=dest==='daily'?'#calisthenics':dest==='food'?(example?'#food-demo':'#food'):'';
    if(location.hash!==hash&&(!location.hash||/^#(calisthenics|food|food-demo|progress)$/.test(location.hash))){
      history.replaceState(null,'',location.pathname+location.search+hash);
    }
  }
  function initial(){
    example=location.hash==='#food-demo'?D.example():null;
    return location.hash==='#calisthenics'?'daily':example||location.hash==='#food'?'food':location.hash==='#progress'?'progress':'home';
  }
  function dayBar(){
    return `<div class="daybar">${iconBtn('prev','left','Previous day')}
      <button class="day-current" data-daily="date">${icon('date')} ${selected===nowDay()?'Today · ':''}${dateTitle(selected)}</button>
      ${iconBtn('next','right','Next day',selected>=nowDay()?'disabled':'')}</div>`;
  }
  function dateDialog(){
    show('Choose a day',`<form id="daily-date" class="form"><label>Date<input type="date" required name="date" max="${nowDay()}" value="${selected}"></label>
      <button class="primary">View day</button><button type="button" class="secondary" data-daily="today">Back to today</button></form>`);
    $('daily-date').onsubmit=e=>{e.preventDefault();const d=e.target.elements.date.value;if(D.dayOK(d)&&d<=nowDay())changeDay(d)};
  }
  function changeDay(d){
    if($('modal').open)closeModal();
    selected=d;today=nowDay();navigate(page,true);
  }
  const ring=(pct,inside)=>`<div class="ox-ring" style="--fill:${Math.min(100,pct)}%"><div>${inside}</div></div>`;
  const surface=(title,tools,left,right)=>`<section class="daily-shell"><div class="daily-title line"><h1>${title}</h1><div class="row">${tools}</div></div>
    <div class="daily-grid"><div>${left}</div><div>${right}</div></div></section>`;
  function calisthenics(){
    const log=D.day(data(),selected),t=D.summary(log),p=log.plan,isToday=selected===nowDay();
    const at=isToday?D.due(log,thisTime()):-1;
    const markAt=at>=0?at:isToday?log.rounds.findIndex(r=>!r):-1;
    const hero=`<div class="round-hero">${ring(25*t.done,`<b>${t.done}<em> / 4</em></b><small>Done</small>`)}
      <div class="round-counts"><div class="kicker">Daily total</div>
        <div>${icon('pushup')} Push-ups <strong>${t.push}<small> / ${4*p.push}</small></strong></div>
        <div>${icon('squat')} Squats <strong>${t.squat}<small> / ${4*p.squat}</small></strong></div></div></div>`;
    const rows=log.rounds.map((r,i)=>{
      const state=r?.status,completed=state==='done',time=pretty(p.times[i]);
      return `<div class="round-line ${i===markAt?'due':''} ${state||''}">
        <button class="round-time" data-daily="edit-round" data-i="${i}" aria-label="Edit round ${i+1} at ${time}">
          <span class="round-no">${completed?icon('ok'):state==='skip'?'–':pad(i+1)}</span>
          <span><strong>${time} ${icon('edit')}</strong><small>${state==='skip'?'Skipped':`${completed?r.push:p.push} push-ups · ${completed?r.squat:p.squat} squats`}</small></span>
        </button>
        ${r?`<div class="was-marked">${completed?'<b>Done</b>':''}<button data-daily="undo" data-i="${i}" aria-label="Undo round ${i+1}">Undo</button></div>`:
          `<div class="round-actions"><button data-daily="done" data-i="${i}" aria-label="Done round ${i+1}">Done</button>
          <button data-daily="skip" data-i="${i}" aria-label="Skip round ${i+1}">Skip</button></div>`}
      </div>`}).join('');
    const alerts=OXPush.active()?'push':alertMode();
    return surface('Calisthenics',iconBtn('alerts','bell','Daily alerts')+iconBtn('schedule','edit','Edit daily schedule'),
      dayBar()+hero+`<button class="ox-alert-link" data-daily="alerts">${icon('bell')} Daily alerts<span>${alerts==='push'?'Push on':alerts==='off'?'Off':alerts==='system'?'On · app open':'In app'} ${icon('right')}</span></button>`,
      `<div class="round-head line"><h2>Rounds</h2><small>${t.skip} skipped · ${4-t.skip-t.done} pending</small></div>
      ${rows}<p class="hint sm">Tap a time to log different reps. Skip leaves your totals unchanged.</p>
      <button class="plain full sm" data-daily="schedule">${icon('time')} Edit daily schedule</button>`);
  }
  function mark(i,status,push,squat){
    D.mark(data(),selected,i,status,push,squat);
    if($('modal').open)closeModal();
    const ok=save();
    if(ok)OXPush.sync();
    navigate('daily',true);
    dismiss();
    if(ok)tell(status==='undo'?'Round reset':status==='skip'?'Round skipped':'Round logged');
  }
  function repFields(p){
    return `<div class="fields">${[['push','Push-ups'],['squat','Squats']].map(([key,label])=>`<label>${label}<input required type="number" name="${key}" inputmode="numeric" min="0" max="999" value="${p[key]}"></label>`).join('')}</div>`;
  }
  function configure(i){
    const editing=Number.isInteger(i),log=D.day(data(),selected);
    const p=editing?log.plan:data().schedule,old=editing?log.rounds[i]:null;
    const title=editing?`Round ${i+1} · ${pretty(p.times[i])}`:'Daily schedule';
    show(title,`<form id="round-form" class="form">
      ${editing?`<p class="hint">${dateTitle(selected)} · Enter the reps you completed. Use zero for a movement you left out.</p>`:
        `<p class="hint">Set four times in order, using your device’s local time. Changes apply from today onward. Logged totals and Apple Reminders stay unchanged.</p>
        <div class="daily-fields">${p.times.map((t,n)=>`<label>Round ${n+1}<input name="time" type="time" required value="${t}"></label>`).join('')}</div><h3>Reps per round</h3>`}
      ${repFields(old?.status==='done'?old:p)}
      <small class="danger" role="alert" id="round-error" hidden></small>
      <button class="primary">${editing?'Save as done':'Save schedule'}</button></form>`);
    $('round-form').onsubmit=e=>{
      e.preventDefault();
      const f=new FormData(e.target),push=+f.get('push'),squat=+f.get('squat'),times=f.getAll('time');
      const error=$('round-error');
      if(!push&&!squat){error.hidden=false;error.textContent='Enter at least one rep, or use Skip.';return}
      if(editing){mark(i,'done',push,squat);return}
      let plan;
      try{plan=D.schedule({push,squat,times})}catch{error.hidden=false;error.textContent='Choose four different times from earliest to latest.';return}
      data().schedule=plan;
      const current=data().days[nowDay()];if(current)current.plan=D.schedule(plan);
      const saved=save();changeDay(nowDay());dismiss();
      if(saved){OXPush.sync();tell('Schedule updated')}
    };
  }
  const labels={kcal:'Calories',protein:'Protein',carbs:'Carbs',fat:'Fat'};
  const items=()=>example?example.items:data().foods[selected]||[];
  const goals=()=>example?example.goals:data().goals;
  const percent=(x,g)=>g?Math.min(100,100*x/g):0;
  function nutrition(){
    const foods=items(),v=D.totals(foods),target=goals(),c=v.kcal.sum;
    const dif=target.kcal==null?null:Math.round((target.kcal-c)*10)/10;
    const macros=D.keys.slice(1).map(k=>{
      const {sum,missing}=v[k],unknown=missing&&missing===foods.length;
      const label=unknown?'—':`${fmt(sum)}${missing?'+':''}`;
      return `<div class="nutrient ${k}">
        <div><span>${labels[k]}</span><strong>${label}${target[k]?` <small>/ ${fmt(target[k])}</small>`:''} g</strong></div>
        ${target[k]?`<div class="daily-meter"><i style="width:${percent(sum,target[k])}%"></i></div>`:''}
        </div>`;
    }).join('');
    const chart=`<div class="food-chart">
      <div class="food-visual">${ring(percent(c,target.kcal),`<b>${fmt(c)}</b><small>kcal</small>`)}
      <div class="macro-list">${macros}</div></div>
      <button class="goal-line" data-daily="goals">${dif==null?'Set daily goals':`${fmt(Math.abs(dif))} kcal ${dif<0?'over goal':'left'} · ${fmt(target.kcal)} kcal goal`} ${icon('edit')}</button>
      ${D.keys.some(k=>v[k].missing)?'<small class="partial">+ means a partial total. A dash means no values logged.</small>':''}</div>`;
    const meals=D.meals.map((meal,m)=>{
      const rows=foods.map((x,i)=>x.meal===m?`<button class="food-entry" data-daily="edit-food" data-i="${i}">
        <span><b>${esc(x.name)}</b><small>${esc([x.serving,x.protein!=null?fmt(x.protein)+' g protein':''].filter(Boolean).join(' · '))}</small></span>
        <span>${fmt(x.kcal)} kcal ${icon('right')}</span></button>`:'').join('');
      return `<section class="meal-group"><div class="meal-title">
        ${icon(['breakfast','lunch','dinner','snack'][m])}<h3>${meal}</h3>
        <button data-daily="add-food" data-i="${m}" aria-label="Add food to ${meal}">${icon('plus')}</button></div>
        ${rows}</section>`;
    }).join('');
    const sample=example?`<div class="example-strip"><div><strong>Sample day</strong><small>Try edits here. Nothing is saved.</small></div><button class="chip" data-daily="real">My log</button></div>`:dayBar();
    const preview=example?`<button class="plain full" data-daily="real">Go to my food log ${icon('right')}</button>`:
      `<button class="plain full" data-daily="demo">${icon('view')} Explore a sample day</button>`;
    return surface('Food Log',`<button class="chip gold" data-daily="goals">${icon('target')} Goals</button>`,
      sample+chart+`<button class="primary full sm" data-daily="add-food">${icon('plus')} Add food</button>`+preview,
      `<div class="round-head line"><h2>Meals</h2><small>${foods.length} ${foods.length===1?'entry':'entries'}</small></div>${meals}
       ${example?'<p class="hint sm">Sample foods and goals are illustrative. Add your own values in My log.</p>':''}`);
  }
  const nutritionFields=(values,goal)=>`<div class="daily-fields">${D.keys.map(k=>`<label>${labels[k]} (${k==='kcal'?'kcal':'g'})<input type="number" inputmode="decimal" name="${k}" step="0.1" min="${goal?1:0}" max="${k==='kcal'?99999:9999}" ${!goal&&k==='kcal'?'required':''} value="${values[k]??''}" placeholder="${!goal&&k==='kcal'?'Required':'Optional'}"></label>`).join('')}</div>`;
  const readNumbers=f=>Object.fromEntries(D.keys.map(k=>[k,f.get(k)===''?null:+f.get(k)]));
  function foodSaved(text){
    const saved=example||save();
    closeModal();navigate('food',true);
    if(saved)tell(example?'Sample only · changes are temporary':text);
  }
  function editGoals(){
    show(example?'Sample goals':'Daily goals',`<form class="form" id="daily-goals">
      <p class="hint">${example?'These changes only affect the example.':'Set your own targets for all days. Leave any field blank to hide that target.'}</p>
      ${nutritionFields(goals(),true)}<button class="primary">${example?'Update sample':'Save goals'}</button></form>`);
    $('daily-goals').onsubmit=e=>{e.preventDefault();(example||data()).goals=D.nutrients(readNumbers(new FormData(e.target)),true);foodSaved('Goals saved')};
  }
  function recentFoods(){
    const recent=[],seen=new Set();
    const records=example?{sample:items()}:data().foods;
    for(const date of Object.keys(records).sort().reverse()){
      for(const x of [...records[date]].reverse()){
        const key=x.name.toLowerCase()+'\n'+x.serving.toLowerCase();
        if(!seen.has(key)){recent.push(x);seen.add(key)}
        if(recent.length===10)return recent;
      }
    }
    return recent;
  }
  function foodForm(i,m){
    const editing=Number.isInteger(i),item=editing?items()[i]:{},hour=new Date().getHours();
    const meal=item.meal??m??(hour<11?0:hour<15?1:hour<21?2:3),recent=editing?[]:recentFoods();
    const title=(editing?'Edit food':'Add food')+(example?' · Sample':'');
    show(title,`<form class="form" id="food-form">
      ${recent.length?`<div class="recent-food"><small>Use a recent entry</small><div>${recent.map((r,n)=>`<button class="chip" data-recent="${n}" type="button">${esc(r.name)} · ${fmt(r.kcal)} kcal</button>`).join('')}</div></div>`:''}
      <label>Meal<select name="meal">${D.meals.map((label,j)=>`<option value="${j}" ${meal===j?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>Food<input name="name" type="text" placeholder="e.g. Whey shake" required pattern=".*\\S.*" maxlength="90" value="${esc(item.name)}"></label>
      <label>Serving<input name="serving" type="text" placeholder="e.g. 1 scoop or 150 g" maxlength="50" value="${esc(item.serving)}"></label>
      <small>Enter totals for the portion you ate${example?' in this sample':` on ${dateTitle(selected)}`}.</small>
      ${nutritionFields(item,false)}
      <button class="primary">${example?'Update sample':editing?'Save changes':'Add to log'}</button>
      ${editing?'<button type="button" class="plain danger" id="remove-food">Remove entry</button>':''}</form>`);
    const form=$('food-form');
    for(const btn of form.querySelectorAll('[data-recent]'))btn.onclick=()=>{
      const copy=recent[+btn.dataset.recent];
      for(const k of ['name','serving',...D.keys])form.elements.namedItem(k).value=copy[k]??'';
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const f=new FormData(form);
      const x=D.food({name:f.get('name'),serving:f.get('serving'),meal:+f.get('meal'),...readNumbers(f)});
      const entries=example?example.items:(data().foods[selected]??=[]);
      if(editing)entries[i]=x;else entries.push(x);
      foodSaved(editing?'Food updated':'Food logged');
    };
    if(editing)$('remove-food').onclick=()=>confirmBox('Remove entry?',`Remove ${esc(item.name)} from ${example?'the sample':dateTitle(selected)}?`,'Remove',()=>{
      items().splice(i,1);
      if(!example&&!items().length)delete data().foods[selected];
      foodSaved('Entry removed');
    });
  }
  // Alerts are local to this installation. There is no push subscription or remote scheduler.

  const modeKey='olympusX.roundAlerts',seenKey='olympusX.roundSeen';
  function alertMode(){try{return localStorage.getItem(modeKey)||'off'}catch{return 'off'}}
  function canNotify(){
    return 'Notification' in window&&'serviceWorker' in navigator&&typeof Notification.requestPermission==='function'&&Notification.permission!=='denied';
  }
  async function systemAlert(body,ask=false){
    if(!canNotify())return false;
    try{
      if(ask&&Notification.permission!=='granted')await Notification.requestPermission();
      if(Notification.permission!=='granted')return false;
      const registration=await navigator.serviceWorker.getRegistration();
      if(!registration?.active||!registration.showNotification)return false;
      await registration.showNotification('Olympus X',{body,tag:'olympus-daily',icon:'./icon-192.png',data:{page:'daily'}});
      return true;
    }catch{return false}
  }
  function alerts(){
    const mode=alertMode();
    const fallback=OXPush.active()?'':`<details class="side-info" id="local-options" ${mode!=='off'?'open':''}><summary class="summary">When the app is open</summary><p class="hint">Olympus checks your four local times while the app is open and visible. On return it can show the latest pending round. Done and skipped rounds are silent.</p>
      <div class="stack space ox-modes">
        ${[['off','Off'],['banner','In-app banner'],['system','Banner + device alert']].map(([k,v])=>`<button class="secondary" data-daily="mode-${k}" aria-pressed="${k===mode}" ${k==='system'&&!canNotify()?'disabled':''}>${v}${mode===k?icon('ok'):''}</button>`).join('')}
        <p class="hint" id="alert-hint" role="status">${canNotify()?'Choosing device alerts sends a test notification.':'For device alerts on iPhone, open the app from your Home Screen and allow notifications if supported.'}</p>
      </div>
      </details>`;
    show('Smart notifications',OXPush.panel()+fallback+'<button class="plain full sm" data-action="close">Close</button>');
    OXPush.bind();
  }
  function dismiss(){$('daily-alert').hidden=true}
  async function setMode(mode){
    let message='';
    if(mode==='system'){
      const hint=$('alert-hint');
      for(const b of $('modal').querySelectorAll('.ox-modes button'))b.disabled=true;
      if(!await systemAlert('Test alert · Calisthenics',true)){
        mode='banner';message='Device test unavailable. In-app banners are on.';
      }else message='Test sent. Alerts run while Olympus is open.';
      if(!hint?.isConnected||!$('modal').open)return;
    }
    try{
      localStorage.setItem(modeKey,mode);
      if(mode!=='off')localStorage.setItem(seenKey,nowDay()+'|'+thisTime()+'|start');
    }catch{tell('Could not save alerts');return}
    dismiss();alerts();
    if(page==='daily')$('main').innerHTML=calisthenics();
    if(!$('alert-hint'))return;
    $('local-options').open=true;
    $('alert-hint').textContent=message||(mode==='off'?'Alerts are off.':'In-app banners are on.');
  }
  function checkAlerts(){
    if(document.hidden||outOfDate||storageBlocked||$('modal').open)return;
    const date=nowDay(),mode=alertMode(),banner=$('daily-alert');
    const log=D.day(data(),date),now=thisTime();
    if(today!==date){
      dismiss();if((page==='daily'||page==='food')&&!example&&selected===today)changeDay(date);
      today=date;
    }
    if(mode==='off'||OXPush.active()){dismiss();return}
    const i=D.due(log,now);
    if(i<0){dismiss();return}
    const time=log.plan.times[i];
    let seen;
    try{seen=localStorage.getItem(seenKey)||''}catch{return}
    const [lastDate,lastTime]=seen.split('|');
    if(lastDate===date&&lastTime>=time)return;
    try{localStorage.setItem(seenKey,date+'|'+time)}catch{return}
    if(page==='daily'&&selected===date)$('main').innerHTML=calisthenics();
    banner.innerHTML=`<button data-daily="open-alert">${icon('bell')}<span>Calisthenics · ${pretty(time)}<small>Round ${i+1} is due · Open log</small></span></button>${iconBtn('dismiss','close','Dismiss alert')}`;
    banner.hidden=false;
    if(mode==='system')systemAlert('Calisthenics · Round '+(i+1)+' is due').then(ok=>{
      if(!ok){try{localStorage.setItem(modeKey,'banner')}catch{}tell('Using in-app alerts only')}
    });
  }
  function openDaily(){
    dismiss();
    if($('modal').open)return;
    navigate('daily');
  }
  function init(){
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-daily]');if(!b||b.disabled)return;
      const action=b.dataset.daily,i=b.dataset.i==null?undefined:+b.dataset.i;
      switch(action){
        case 'prev':changeDay(plus(selected,-1));break;
        case 'next':if(selected<nowDay())changeDay(plus(selected,1));break;
        case 'today':changeDay(nowDay());break;
        case 'date':dateDialog();break;
        case 'edit-round':configure(i);break;
        case 'schedule':configure();break;
        case 'done':case 'skip':case 'undo':mark(i,action);break;
        case 'alerts':alerts();break;
        case 'mode-off':case 'mode-banner':case 'mode-system':setMode(action.slice(5));break;
        case 'dismiss':dismiss();break;
        case 'open-alert':openDaily();break;
        case 'demo':example=D.example();navigate('food');break;
        case 'real':example=null;navigate('food');break;
        case 'goals':editGoals();break;
        case 'add-food':foodForm(undefined,i);break;
        case 'edit-food':foodForm(i);break;
      }
    });
    if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{
      if($('modal').open||page==='work'||page==='journal'&&dirty)return;
      const dest=e.data?.open;
      if(dest==='calisthenics')openDaily();
      if(dest==='food'){example=null;navigate('food')}
      if(dest==='home'||dest==='progress')navigate(dest);
    });
    window.addEventListener('hashchange',()=>{
      if($('modal').open)return;
      const dest=initial();if(dest==='daily'||dest==='food'||dest==='progress')navigate(dest);
    });
    window.addEventListener('online',OXPush.sync);
    window.addEventListener('pageshow',OXPush.sync);
    document.addEventListener('visibilitychange',()=>{
      checkAlerts();
      if(!document.hidden)OXPush.sync();
    });
    OXPush.sync();
    window.addEventListener('pageshow',checkAlerts);
    setInterval(checkAlerts,12000);
    checkAlerts();
  }
  return {init,initial,updatePage,calisthenics,nutrition,alerts};
})();
