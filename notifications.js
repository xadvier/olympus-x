'use strict';
// The public key verifies this server. The private keys never leave Cloudflare.
const OXPush=(()=>{
  const host='https://alerts.olympus-x-app.workers.dev',vapid='BC0NH94klxVN90RfrJBykk2uxJG2-MqiMN3CE1yEyp_OmCRJFunmwEuR1MqvS4FtH6rPbns_zSbyzkyndtdIfw4';
  const KEY='olympusX.push.v1';
  const names=['Round 1','Round 2','Round 3','Round 4','Workout','Breakfast','Lunch','Dinner','Hydration','Recovery & sleep','Weekly review · Sun'];
  const defaults=()=>({enabled:[true,true,true,true,false,false,false,false,false,false,false],extra:['17:30','06:00','13:30','19:30','10:00','21:30','18:00']});
  function state(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
  const storeState=v=>localStorage.setItem(KEY,JSON.stringify(v));
  const active=()=>state().active===true;
  const homeOnly=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  const installed=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  const needHome=()=>homeOnly()&&!installed();
  const canPush=()=>isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const encode=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  const applicationKey=()=>Uint8Array.from(atob(vapid.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const phone=()=>s.daily||OXDaily.fresh();
  function config(pref){
    const local=phone(),day=nowDay();
    const mute=OXDaily.day(local,day).rounds.reduce((v,r,i)=>v|(r?1<<i:0),0);
    const times=[...local.schedule.times,...pref.extra].map((t,i)=>pref.enabled[i]?t:null);
    return {times,day,mute,zone:Intl.DateTimeFormat().resolvedOptions().timeZone};
  }
  const readable=t=>`${+t.slice(0,2)%12||12}:${t.slice(3)} ${+t.slice(0,2)>=12?'PM':'AM'}`;
  function message(err){
    if(err?.name==='NotAllowedError'||canPush()&&Notification.permission==='denied')return 'Notifications are blocked. Allow Olympus X in iPhone Settings → Notifications and try again.';
    return ({
      pair:'Check the private pairing code. It works once and expires after 14 days. Use the same Home Screen installation.',
      wait:'Wait two minutes between tests, then check the connection.',
      server:'The alert service is unavailable. Reopen Olympus online and try again.',
      invalid:'This browser’s push subscription or schedule is unsupported. Try the Home Screen app on iPhone.',
      expired:'This device needs to reconnect. Use Reconnect push below.',
      worker:'The new version is still installing. Close Olympus and reopen from the Home Screen while online.',
      storage:'Allow device storage for this app and try again.',
      unsupported:'Push is unavailable here. Open Olympus from your iPhone Home Screen.',
      denied:'Tap Allow to receive push alerts. You can also use in-app banners.'
    })[err?.message]||'Could not reach the alert service. Check your connection and retry.';
  }
  function feedback(text,error=false){
    const el=$('push-status');
    if(el&&$('modal').open){el.textContent=text;el.classList.toggle('danger',error);el.classList.toggle('good',!error)}
  }
  async function send(path,device,body={}){
    const controller=new AbortController(),cancel=setTimeout(()=>controller.abort(),15000);
    try{
      const res=await fetch(host+'/'+path,{method:'POST',mode:'cors',credentials:'omit',keepalive:path==='sync',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({device,...body}),signal:controller.signal});
      if(!res.ok)throw Error(({403:'pair',400:'invalid',429:'wait'})[res.status]||'server');
      return await res.json();
    }finally{clearTimeout(cancel)}
  }
  const inFlight=r=>r.test==='queued'||r.test==='sending';
  const failed=r=>!r.active||!inFlight(r)&&(r.test==='failed'||r.test==='expired'||r.error!=null);
  const repairNeeded=r=>!r.active||r.reason==='VapidPkHashMismatch'||r.reason==='BadDeviceToken';
  function statusText(r){
    if(!r.active)return message(Error('expired'));
    if(inFlight(r))return 'Test queued. Close Olympus and lock your phone. Allow 1–2 minutes for the test.';
    if(r.test==='expired')return 'The test timed out before it was sent. Try a new test.';
    if(failed(r)){
      if(repairNeeded(r))return message(Error('expired'));
      const detail=r.error?' (HTTP '+r.error+(r.reason?' · '+r.reason:'')+')':'';
      if(r.error===429||r.error>=500||r.error===0)return 'The push service is temporarily unavailable'+detail+'. Stay paired and try again in a few minutes.';
      if(r.error>=400)return 'The push service rejected the alert'+detail+'. Your device is paired. Keep the pairing and retry the test.';
      return 'The previous test failed. Your device is paired. Try a new test.';
    }
    if(r.test==='accepted')return 'The push service accepted the test. Check your Lock Screen for delivery.';
    return 'Connected. Your schedule is up to date.';
  }
  function registration(){
    if(!canPush()||needHome())throw Error('unsupported');
    return navigator.serviceWorker.getRegistration().then(r=>{
      if(!r?.active||!r.pushManager||r.installing||r.waiting)throw Error('worker');
      return r;
    });
  }
  function summary(prefs){
    return names.map((title,i)=>`${i===0?'<h3>Calisthenics</h3>':i===4?'<h3>Other reminders</h3>':''}
      <div class="push-choice"><label><input type="checkbox" name="enable${i}" ${prefs.enabled[i]?'checked':''}>${title}</label>
      ${i<4?`<span>${readable(phone().schedule.times[i])}</span>`:`<input aria-label="${title} time" type="time" name="time${i}" value="${esc(prefs.extra[i-4])}" required>`}</div>`).join('');
  }
  function panel(){
    const st=state(),prefs=st.prefs||defaults(),has=st.active,blocked=needHome()||!canPush();
    const denied=canPush()&&Notification.permission==='denied';
    const notice=needHome()?'In Safari, tap Share → Add to Home Screen. Open the Olympus X icon to enable push. If already installed, use that icon.':!canPush()?message(Error('unsupported')):denied?message({name:'NotAllowedError'}):'';
    return `<div class="push-intro"><div class="line"><strong>${icon('bell')} Lock Screen alerts</strong><span>${has&&!denied?'Paired':'Off'}</span></div>
      <p class="hint sm">${has?'Push runs even when Olympus is closed.':'Get a reminder even when Olympus is closed.'} ${notice}</p></div>
      <div id="push-status" role="status" ${has?'':'hidden'}>${has?(denied?'Notifications are blocked.':st.pending?'Changes pending · reconnect to sync.':'Checking your connection…'):''}</div>
      <form id="push-form" class="form">
      ${!has&&!st.paired?`<label>Private pairing code<input type="text" name="pair" placeholder="Paste your one-time code" inputmode="text" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" maxlength="70" required></label>`:''}
      ${!has?`<p class="hint">Cloudflare stores an encrypted push subscription, selected times, time zone and which rounds to silence today. Your weights, reps, meals and health readings stay on this device.</p>
      <button class="primary full" type="submit" ${blocked?'disabled':''}>${icon('bell')} Enable push</button><small>A test will follow in 1–2 minutes. Keep Apple Reminders until it arrives.</small>`:''}
      <div class="push-list">${summary(prefs)}</div>
      <small>Times follow ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_',' '))}. Edit round times in Calisthenics → Edit daily schedule.</small>
      ${has?`<button class="primary" type="submit" ${blocked?'disabled':''}>Save alert settings</button>
      <button type="button" data-push="repair" class="secondary" id="repair-push" hidden>Reconnect push</button>
      <button type="button" data-push="test" class="secondary">Test in 1–2 minutes</button>
      <button type="button" data-push="check" class="plain">Check connection</button>
      <button type="button" data-push="off" class="plain danger">Turn off push</button>`:''}
      </form>`;
  }
  function prefsFrom(form){
    const f=new FormData(form);
    return {enabled:names.map((_,i)=>f.has('enable'+i)),extra:names.slice(4).map((_,i)=>f.get('time'+(i+4)))};
  }
  let busy=false,checkId=0;
  function render(){
    if($('modal').open&&$('push-form'))diary.alerts();
    if(page==='daily')$('main').innerHTML=diary.calisthenics();
  }
  function showFeedback(value,bad=false){
    const el=$('push-status');
    if(!el||!$('modal').open){if(value)tell(value);return}
    el.hidden=false;feedback(value,bad);$('modal').scrollTop=0;
  }
  async function operation(action){
    if(busy)return;
    const f=$('push-form'),st=state(),buttons=[...$('modal').querySelectorAll('button:not([data-action="close"])')].filter(el=>!el.disabled);
    busy=true;checkId++;
    buttons.forEach(b=>b.disabled=true);
    try{
      if(action==='off'){
        await disable();render();tell('Push turned off');return;
      }
      if(action==='check'||action==='test'){
        const res=await send(action==='check'?'status':'test',st.device);
        const reg=await registration(),sub=await reg.pushManager.getSubscription();
        if(!res.active||!sub||Notification.permission!=='granted')throw Error('expired');
        if($('repair-push'))$('repair-push').hidden=!repairNeeded(res);
        showFeedback(statusText(res),failed(res));return;
      }
      const prefs=prefsFrom(f),code=(f.elements.namedItem('pair')?.value||'').toLowerCase().replace(/[\s-]/g,'');
      if(!st.paired&&!/^[0-9a-f]{24}$/.test(code))throw Error('pair');
      if(!prefs.enabled.some(Boolean)){showFeedback('Select a reminder or turn off push.',true);return}
      if(needHome()||!canPush())throw Error('unsupported');
      if(!st.device){
        st.device=encode(crypto.getRandomValues(new Uint8Array(32)));
        try{storeState(st)}catch{throw Error('storage')}
      }
      // iOS requires permission to be requested from this user gesture.
      if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('denied');
      const reg=await registration();
      let sub=await reg.pushManager.getSubscription();
      if(sub&&(action==='repair'||sub.options?.applicationServerKey&&encode(new Uint8Array(sub.options.applicationServerKey))!==vapid)){
        await sub.unsubscribe();sub=null;
      }
      if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:applicationKey()});
      await queue;
      const cfg=config(prefs);
      const result=await send('sync',st.device,{subscription:sub.toJSON(),config:cfg,code});
      storeState({device:st.device,paired:true,active:true,prefs,synced:JSON.stringify(cfg)});
      localStorage.setItem('olympusX.roundAlerts','off');
      $('daily-alert').hidden=true;
      render();
      if($('repair-push'))$('repair-push').hidden=!repairNeeded(result);
      showFeedback(inFlight(result)||!st.active||failed(result)?statusText(result):'Push schedule saved.',failed(result));
    }catch(err){
      if($('repair-push')&&['denied','expired'].includes(err.message))$('repair-push').hidden=false;
      showFeedback(message(err),true);
    }finally{busy=false;buttons.forEach(b=>b.disabled=false)}
  }
  async function disable(){
    await queue;
    const st=state();
    if(st.device&&st.active)await send('off',st.device);
    if('serviceWorker' in navigator&&st.device){
      try{const reg=await navigator.serviceWorker.getRegistration();const sub=await reg?.pushManager?.getSubscription();await sub?.unsubscribe()}catch{}
    }
    if(st.device)storeState({device:st.device,paired:st.paired,prefs:st.prefs});
  }
  let queue=Promise.resolve();
  function sync(){
    if(!active()||outOfDate||storageBlocked||busy)return;
    queue=queue.then(async()=>{
      const st=state();if(!st.active)return;
      const cfg=config(st.prefs),key=JSON.stringify(cfg);
      if(st.synced===key&&!st.pending)return;
      try{
        const reg=await registration(),sub=await reg.pushManager.getSubscription();
        if(!sub||Notification.permission!=='granted')throw Error('expired');
        await send('sync',st.device,{subscription:sub.toJSON(),config:cfg});
        if(state().active&&state().synced===st.synced)storeState({...st,pending:false,synced:key});
      }catch{
        if(state().active){storeState({...state(),pending:true});if(!st.pending)tell('Saved here. Push sync pending.')}
      }
    }).catch(()=>{});
    return queue;
  }
  function bind(){
    const f=$('push-form');
    f.onsubmit=e=>{e.preventDefault();operation('save')};
    f.querySelectorAll('[data-push]').forEach(button=>button.onclick=()=>operation(button.dataset.push));
    refresh();
  }
  function refresh(){
    const f=$('push-form');
    if(!f||!$('modal').open||!active()||busy)return;
    const st=state(),id=++checkId;
    const current=()=>$('push-form')===f&&$('modal').open&&checkId===id&&!busy;
    send('status',st.device).then(r=>{
      if(!current())return;
      const blocked=!canPush()||Notification.permission!=='granted';
      $('repair-push').hidden=!(repairNeeded(r)||blocked);
      if(blocked)feedback(canPush()?message(Error('denied')):message(Error('unsupported')),true);
      else if(st.pending)feedback('Device changes pending. Save settings to retry.',true);
      else feedback(statusText(r),failed(r));
    }).catch(err=>{if(current())feedback(message(err),true)});
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  return {active,panel,bind,sync,disable,config,defaults};
})();
