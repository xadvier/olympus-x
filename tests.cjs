'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = __dirname;
const ox = require(path.resolve(root,'plans.js'));
const {list,plans,fresh,migrate,createSession,record,archive,sum,count,nextExercise,complete}=ox;
const cases = Object.values(list).filter(p=>p.group!=='base');
assert.deepEqual(cases.map(p=>sum(p.items)),[28,30,30,30,22,22,21,26,24,24]);
assert.equal(cases.flatMap(p=>p.items).length,69);
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const parse=vm.runInNewContext('('+source.slice(source.indexOf('function parseBackup'),source.indexOf("$('restore').onchange"))+')',{OX:ox,OXDaily:require('./daily.js'),plans,list,pending:ox.pending});
const pack=data=>JSON.stringify({app:'olympus-x',data});
let s=fresh(),total=0,rests=0;
assert.equal(s.month,'2027-01');assert.equal(s.selected,'rehab-0');
for(const p of cases){
  const id=p.id;
  if(p.idx===0)s.selected=id;
  assert.equal(s.selected,id);
  const a=s.drafts[id]=createSession(id,{});
  assert.equal(count(a),0);
  for(let i=0;i<a.items.length;i++){
    assert.equal(a.i,i);
    const e=a.items[i];
    for(let j=0;j<e.sets;j++){
      const set={reps:parseInt(e.reps),load:e.gear==='band'?null:25,rir:3};
      const now=Date.now();assert.ok(record(a,set,now));total++;
      if(j<e.sets-1){
        assert.equal(a.rest.until,now+e.rest*1000);assert.equal(record(a,set),false);rests++;
        const restored=parse(pack(s));
        assert.equal(restored.drafts[id].rest.until,a.rest.until); assert.equal(count(a),count(restored.drafts[id]));
        a.rest=null;
      }else assert.equal(a.rest,null);
    }
    assert.equal(record(a,{reps:1}),false);
    const next=nextExercise(a);if(next>=0)a.i=next;else assert.equal(i,a.items.length-1);
  }
  assert.ok(complete(a));archive(s,id,true);
  assert.equal(s.selected,plans[p.group].ids[(p.idx+1)%plans[p.group].ids.length]);
  assert.equal(count(createSession(id,{})),0);
  s=parse(pack(s));
}
assert.equal(total,257);assert.equal(rests,188);assert.equal(s.sessions.length,10);
assert.equal(s.completed.rehab.length,4);
assert.deepEqual(Array.from(s.sessions,count),[28,30,30,30,22,22,21,26,24,24]);
const a=s.drafts['rehab-0']=createSession('rehab-0',{'rehab-0_0':{sets:1,reps:'10–15',rest:0}});
assert.equal(a.items[0].sets,1);assert.equal(list['rehab-0'].items[0].sets,3);
for(const bad of [{reps:-1},{reps:1.1},{load:-5,reps:10},{reps:12,rir:11}])assert(!record(a,bad));
assert(record(a,{reps:10,load:null,rir:null}));assert(!a.rest);
a.skip[1]='pain';assert.equal(nextExercise(a),2);archive(s,'rehab-0',false);
assert.equal(s.selected,'rehab-0');assert(!complete(s.sessions.at(-1)));
s.drafts['rehab-2']=createSession('rehab-2',{});s.drafts['rehab-2'].skip[0]='pain';archive(s,'rehab-2',false);assert.equal(s.sessions.at(-1).skip[0],'pain');
const old={weight:226,recovery:8,checkins:[{w:155,waist:34,shoulders:0,date:new Date().toISOString()}],journal:{energy:6,recovery:5,pain:0,note:'Test',date:new Date().toISOString()},logs:{0:[{weight:60,reps:8,rir:3,ts:Date.now()}]}};
const m=parse(pack(migrate(old)));assert.equal(m.journal[0].note,'Test');assert.equal(m.checkins[0].w,155);assert.equal(m.drafts['base-0'].logs[0][0].load,60);assert(!m.drafts['rehab-0']);
assert.throws(()=>parse(pack({...s,selected:'toString'})));
assert.throws(()=>parse(pack({...s,custom:{'rehab-0_0':{reps:'<b>evil</b>',sets:2,rest:60}}})));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest')));
for(const name of [manifest.start_url,...manifest.icons.map(i=>i.src),'plans.js','app.js','styles.css','sw.js','olympus.webp'])assert(fs.existsSync(path.join(root,name)),name);
console.log('OK: '+cases.length+' routines, '+total+' sets, '+rests+' timers, backup, partial, legacy, input validation, icons');


// All movements, including the week 0 list, must have usable animation
// frames in both cameras. Test the rendering path without a DOM or npm.
const guides=require('./guides.js');
const names=new Set(Object.values(list).flatMap(day=>day.items.map(x=>x.name)));
assert.equal(names.size,47);
assert.deepEqual(new Set(Object.keys(guides.library)),names);
const canvas={width:180,height:96,getContext(){
  return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:img=>{canvas.buffer=Buffer.from(img.data)}};
}};
function image(guide,t,alt){
  guides.draw(canvas,guide,t,alt);
  assert.ok(canvas.buffer.some(v=>v!==0),guide.name);
  return canvas.buffer;
}
const distance=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
for(const name of names){
  const guide=guides.library[name];
  assert(guide.move&&guide.setup&&guide.seconds>0,name);
  const first=image(guide,0,false),mid=image(guide,.246,false),other=image(guide,.246,true);
  assert(!first.equals(mid),name+' must move');
  assert(!mid.equals(other),name+' must have two angles');
  const start=guides.pose(guide.key,0),end=guides.pose(guide.key,1);
  for(let j=0;j<start.bounds.length;j++)assert(distance(start.bounds[j],end.bounds[j])<1e-5,name+' loop');
  for(let j=0;j<=48;j++){
    const body=guides.pose(guide.key,j/48);
    assert(body.bounds.flat().every(Number.isFinite),name);
    for(const {A,E,B} of body.arms){
      assert(Math.abs(distance(A,E)-.31)<.022,name+' upper arm');
      assert(Math.abs(distance(E,B)-.33)<.022,name+' forearm');
    }
    for(const {hip,knee,foot} of body.legs){
      assert(Math.abs(distance(hip,knee)-.43)<.022,name+' thigh');
      assert(Math.abs(distance(knee,foot)-.43)<.022,name+' shin');
    }
  }
}
for(const move of ['internal','external']){
  const arm=t=>guides.pose(move,t).arms[1];
  for(let j=0;j<=24;j++){
    const a=arm(j/24);
    assert.deepEqual(a.E,arm(0).E);
    assert.equal(a.E[1],a.B[1]);
  }
  assert.equal(arm(.5).B[0]>arm(0).B[0],move==='external');
}
const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert.equal(manifest.lang,'en');
assert.match(page,/<html lang="en">/);
assert.match(page,/guides\.js\?v=040/);
for(const [,filename] of page.matchAll(/(?:href|src)="([^"]+)"/g)){
  assert(worker.includes("'./"+filename+"'"),filename+' offline');
  assert(fs.existsSync(path.join(root,filename.split('?')[0])));
}
assert.match(worker,/v0\.4\.4/);
assert.match(source,/olympusX\.v2/);
for(const version of ['0.2.0','0.3.0','0.4.0','0.4.1','0.4.2','0.4.3','0.4.4']){
  const restored=parse(JSON.stringify({app:'olympus-x',version,data:s}));
  assert.equal(restored.sessions.length,s.sessions.length);
}
console.log('OK: English interface, '+names.size+' exercise guides, both cameras, joint checks, offline manifest, v0.2–v0.4 backups');
// 0.4: filters, equipment choices, note-only sessions and split records.
const map=require('./focus.js');
for(const program of Object.values(list)){
  const panel=map.panel(program.items,ox);
  assert.equal((panel.match(/data-zone=/g)||[]).length,6);
  const byZone=ox.zones.map((_,i)=>program.items.filter(e=>ox.focus(e.name)===i));
  assert.equal(byZone.flat().length,program.items.length);
  for(const entry of program.items){
    assert(ox.needs(entry.name).every(key=>Object.hasOwn(ox.kit,key)));
    for(const variant of ox.alternatives(entry.name)){
      assert(names.has(variant));
      assert(guides.library[variant]);
      assert.equal(ox.focus(entry.name),ox.focus(variant));
    }
  }
}
assert.equal(list['rehab-0'].items.filter(e=>ox.focus(e.name)===0).length,3);
assert(ox.available('Smith Incline Press'));
assert(!ox.available('Dumbbell Bench Press',['db']));
assert(!ox.available('Machine Leg Press'));
assert(ox.available('Kettlebell Goblet Squat'));
const state=ox.fresh(),id='rehab-0';
const session=state.drafts[id]=createSession(id,{});
assert(ox.splitDefault(session.items[0].name));
const renderLog=vm.runInNewContext(source.slice(source.indexOf('function stepper('),source.indexOf('function adjustSet('))+'\nquickLog',
  {OX:ox,pendingInputs:new WeakMap(),esc:String,icon:()=>''});
const oldSet={reps:18,load:null,rir:null};
const initialLog=renderLog(session,session.items[0],0,oldSet);
assert.match(initialLog,/name="split"[^>]* checked/);
assert.match(initialLog,/name="left"[^>]*value="18"[^>]*required >/);
assert.match(initialLog,/name="right"[^>]*value="18"[^>]*required >/);
assert.doesNotMatch(renderLog(session,session.items[0],1,oldSet),/name="split"[^>]* checked/);
assert.doesNotMatch(renderLog(session,session.items[1],0,oldSet),/name="split"[^>]* checked/);
assert.match(renderLog(session,session.items[1],1,{left:17,right:19}),/name="split"[^>]* checked/);
const note='Light band <test> & "check"';
session.notes[0]=note;
assert.equal(ox.canChange(session,0),false);
for(const invalid of [{left:0,right:0},{left:-1,right:10},{left:20},{right:5},{left:7,right:5,reps:6},{left:1000,right:3},{left:2,right:3.4}])assert(!record(session,invalid));
const sample={load:null,left:18,right:20,rir:3};
assert(record(session,sample));
assert.equal(count(session),1);
assert.equal(session.rest.seconds,60);
assert(!record(session,sample));
state.equipment=['db','bench','band'];
const restored04=parse(pack(state));
const after=restored04.drafts[id];
assert.equal(after.logs[0][0].left,18);
assert.equal(after.logs[0][0].right,20);
assert.equal(after.rest.until,session.rest.until);
assert.equal(after.notes[0],note);
assert.equal(restored04.equipment.join(','),'db,bench,band');
session.rest=null;
assert(record(session,{left:12,right:0,load:null,rir:null}));
session.rest=null;
assert(record(session,{left:0,right:9,load:null,rir:null}));
assert.equal(session.rest,null);
const preset={variant:'Dumbbell One-Arm Row',sets:3,reps:'10–12',rest:70};
assert(ox.customize(state,id,5,preset));
assert.equal(session.items[5].name,preset.variant);
assert.equal(session.items[5].gear,'db');
assert.equal(list[id].items[5].name,'Cable Seated Row');
assert.equal(ox.items('rehab-3',state.custom)[3].name,'Cable Seated Row');
assert(!ox.customize(state,id,5,{...preset,variant:'Unknown'}));
session.i=5;assert(record(session,sample));
assert(!ox.customize(state,id,5,{...preset,variant:'Cable Seated Row'}));
assert.equal(parse(pack(state)).drafts[id].items[5].name,preset.variant);
archive(state,id,false);
assert(ox.customize(state,id,5,list[id].items[5]));
assert.equal(ox.items(id,state.custom)[5].name,'Cable Seated Row');
const saved04=parse(pack(state)).sessions[0];
assert.equal(saved04.items[5].name,preset.variant);
assert.equal(saved04.notes[0],note);
assert.equal(saved04.logs[5][0].right,20);
for(const mutate of [x=>x.sessions[0].notes[0]=42,x=>x.sessions[0].items[5].name='<b>bad</b>',x=>x.sessions[0].logs[0][0].right=-1,x=>x.equipment=['unknown'],x=>x.custom[id+'_5']={...preset,variant:'random'}]){
  const bad=structuredClone(state);mutate(bad);assert.throws(()=>parse(pack(bad)));
}
state.drafts[id]=createSession(id,{});
state.drafts[id].notes[1]='Setup only';
archive(state,id,false);
assert.equal(parse(pack(state)).sessions[1].notes[1],'Setup only');
const before04=fresh();
delete before04.equipment;
const beforeDraft=before04.drafts[id]=createSession(id,{});
delete beforeDraft.notes;
assert(record(beforeDraft,{reps:20,load:null,rir:null}));
const legacy03=parse(pack(before04));
assert.equal(legacy03.drafts[id].logs[0][0].reps,20);
assert.equal(legacy03.drafts[id].rest.seconds,60);
assert.match(page,/focus\.js\?v=040/);
console.log('OK: 11 maps, all equipment choices, single and per-side logs, exercise notes, history, old and new backups');
// v0.4.2 calendar, rounds, nutrition and backup isolation.
const D=require('./daily.js');
const daily=D.fresh(),key='2027-01-01',next='2027-01-02';
const dailyTotals=d=>D.summary(D.day(d,key));
assert.equal(D.dayOK('2027-02-29'),false);
assert.equal(D.dayOK('2028-02-29'),true);
assert.equal(D.due(D.day(daily,key),'08:59'),-1);
assert.equal(D.due(D.day(daily,key),'09:00'),0);
assert.equal(D.due(D.day(daily,key),'13:05'),2);
assert.throws(()=>D.schedule({...daily.schedule,times:['08:30','12:10','12:10','16:00']}));
assert.throws(()=>D.schedule({...daily.schedule,times:['08:30','12:10','12:24','25:00']}));
for(let i=0;i<4;i++)D.mark(daily,key,i,'done');
assert.deepEqual(dailyTotals(daily),{done:4,skip:0,push:100,squat:100});
assert.equal(D.due(D.day(daily,key),'19:00'),-1);
D.mark(daily,key,0,'skip');
D.mark(daily,key,0,'skip');
D.mark(daily,key,1,'done',0,15);
D.mark(daily,key,2,'undo');
assert.equal(D.due(D.day(daily,key),'19:00'),2);
assert.deepEqual(dailyTotals(daily),{done:2,skip:1,push:25,squat:40});
assert.throws(()=>D.mark(daily,key,0,'done',0,0));
assert.throws(()=>D.mark(daily,key,1,'done',-1,5));
daily.schedule.push=12;
assert.equal(D.day(daily,key).plan.push,25);
assert.equal(D.day(daily,next).plan.push,12);
assert.equal(D.summary(D.day(daily,next)).done,0);
const mock=D.example();
assert.equal(D.totals(mock.items).kcal.sum,1300);
assert.equal(D.totals(mock.items).protein.sum,112);
mock.items.shift();
assert.equal(D.example().items.length,4);
assert.deepEqual(daily.foods,{});
const meal=D.food({name:'Meal <one>',serving:'1 bowl',meal:0,kcal:350,protein:18.5,carbs:null,fat:0});
daily.foods[key]=[meal];
daily.goals.kcal=2050;
const stats=D.totals([meal,{...meal,protein:0.1}]);
assert.equal(stats.protein.sum,18.6);
assert.equal(stats.fat.missing,0);
assert.equal(stats.carbs.missing,2);
assert.throws(()=>D.food({...meal,kcal:null}));
assert.throws(()=>D.food({...meal,protein:-1}));
assert.throws(()=>D.food({...meal,meal:4}));
assert.throws(()=>D.food({...meal,name:'  '}));
const restored042=parse(pack({...fresh(),daily}));
assert.deepEqual(structuredClone(restored042.daily),daily);
assert.equal(parse(pack(fresh())).daily,undefined);
for(const mutate of [x=>x.days[key].rounds[0].status='foo',x=>x.schedule.times[0]='</html>',x=>x.foods[key][0].meal=9,x=>x.goals.kcal=-12,x=>x.foods['invalid']=[]]){
  const bad=structuredClone(daily);mutate(bad);assert.throws(()=>parse(pack({...fresh(),daily:bad})));
}
console.log('OK: 4 rounds, Done / Skip / Undo, custom reps, date isolation, alert times, editable meals, sample isolation, macro totals and backup validation');
// Simulate foreground schedule checks with a fake clock, no external notifications.
let tickAlerts,hhmm='08:59';
const mockStorage=new Map([['olympusX.roundAlerts','banner']]);
const nodes={modal:{open:false},'daily-alert':{hidden:true,innerHTML:''}};
const sampleApp={daily:D.fresh()};
const context={
  OXPush:{active:()=>false,sync(){}},OXDaily:D,s:sampleApp,nowDay:()=>key,Date:class{toTimeString(){return hhmm+':00'}},
  icon:()=>'',page:'home',document:{hidden:false,addEventListener(){}},window:{addEventListener(){}},
  navigator:{},outOfDate:false,storageBlocked:false,$:x=>nodes[x],
  localStorage:{getItem:k=>mockStorage.get(k),setItem:(k,v)=>mockStorage.set(k,v)},
  setInterval:fn=>{tickAlerts=fn}
};
vm.runInNewContext(fs.readFileSync(path.join(root,'diary.js'),'utf8')+'\ndiary.init()',context);
const banner=nodes['daily-alert'];
assert.equal(banner.hidden,true);
hhmm='09:00';tickAlerts();
assert.equal(banner.hidden,false);assert.match(banner.innerHTML,/Round 1 is due/);
banner.hidden=true;tickAlerts();assert.equal(banner.hidden,true);
D.mark(sampleApp.daily,key,1,'skip');hhmm='11:00';tickAlerts();assert.equal(banner.hidden,true);
context.document.hidden=true;hhmm='13:00';tickAlerts();assert.equal(banner.hidden,true);
context.document.hidden=false;nodes.modal.open=true;tickAlerts();assert.equal(banner.hidden,true);
nodes.modal.open=false;tickAlerts();assert.equal(banner.hidden,false);assert.match(banner.innerHTML,/Round 3 is due/);
banner.hidden=true;D.mark(sampleApp.daily,key,3,'done');hhmm='15:00';tickAlerts();assert.equal(banner.hidden,true);
console.log('OK: foreground alert timing, no duplicates, skips, visible return, active dialogs, completion');
// Push receives only a fixed slot. Even a malformed payload must display a visible notification.
(async()=>{
  const handlers={},captured=[],opened=[],focus=[],scope='https://xadvier.github.io/olympus-x/';
  let clients=[];
  const sw={registration:{scope,showNotification:async(title,options)=>{captured.push({title,...options})}},
    addEventListener:(name,fn)=>{handlers[name]=fn},
    clients:{matchAll:async()=>clients,openWindow:async url=>opened.push(url)}};
  vm.runInNewContext(worker,{self:sw,URL});
  async function trigger(type,params){
    let done;handlers[type]({...params,waitUntil:p=>{done=p}});
    assert.ok(done);await done;
  }
  for(let i=0;i<12;i++){
    await trigger('push',{data:{json:()=>({slot:i})}});
    const notice=captured.at(-1);
    assert.ok(notice.body&&notice.title);
    const page=i<4||i===11?'#calisthenics':i===4||i===8?'':i<=7?'#food':i===9?'recovery.html':'#progress';
    await trigger('notificationclick',{notification:{...notice,close(){}}});
    assert.equal(opened.at(-1),scope+page);
  }
  await trigger('push',{data:null});
  assert.equal(captured.length,13);
  clients=[{url:scope+'#food-demo',focus:async()=>{},postMessage:msg=>focus.push(msg.open)}];
  await trigger('notificationclick',{notification:{data:{page:'daily'},close(){}}});
  assert.deepEqual(focus,['calisthenics']);
  assert.equal(opened.length,12);
  const source=fs.readFileSync(path.join(root,'notifications.js'),'utf8');
  const env={...context,isSecureContext:true,esc:v=>v,s:{daily:D.fresh()},navigator:{userAgent:'iPhone'},matchMedia:()=>({matches:false})};
  vm.runInNewContext(source+'\nthis.push=OXPush',env);
  const prefs=env.push.defaults();
  const off=env.push.panel();
  assert.ok(off.includes('Add to Home Screen'));
  assert.equal((off.match(/type="checkbox"/g)||[]).length,11);
  assert.equal((off.match(/ checked/g)||[]).length,4);
  assert.deepEqual(Array.from(env.push.config(prefs).times),['09:00','11:00','13:00','15:00',...Array(7).fill(null)]);
  D.mark(env.s.daily,key,0,'done');D.mark(env.s.daily,key,2,'skip');
  assert.equal(env.push.config(prefs).mute,5);
  D.mark(env.s.daily,key,0,'undo');
  assert.equal(env.push.config(prefs).mute,4);
  assert.deepEqual(Object.keys(env.push.config(prefs)).sort(),['day','mute','times','zone']);
  console.log('OK: all 12 push routes, invalid payload fallback, existing window, iPhone prompt, opt-in defaults and mute sync');
  // Use a simulated Home Screen installation. No actual phone or cloud calls.
  const storage=new Map(),calls=[],traces=[];
  const fakeForm={elements:{namedItem:()=>({value:'d'.repeat(24)})},querySelectorAll:()=>[]};
  const statusClasses={};
  const status={classList:{toggle(k,v){statusClasses[k]=v}},hidden:true};
  const controls={modal:{open:true,querySelectorAll:()=>[]},'push-form':fakeForm,'push-status':status,'daily-alert':{hidden:false}};
  const subscription={toJSON:()=>({endpoint:'simulated'}),unsubscribe:async()=>traces.push('unsubscribed')};
  let sub=null;
  const manager={getSubscription:async()=>sub,subscribe:async options=>{
    assert.ok(options.userVisibleOnly&&options.applicationServerKey.length===65);
    traces.push('subscribed');return sub=subscription;
  }};
  const permissions={permission:'default',async requestPermission(){traces.push('requested');return this.permission='granted'}};
  Object.assign(env,{localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)},crypto,Uint8Array,atob,btoa,
    setTimeout,clearTimeout,AbortController,Notification:permissions,window:{Notification:permissions,PushManager:{}},
    navigator:{userAgent:'iPhone',standalone:true,serviceWorker:{getRegistration:async()=>({active:true,pushManager:manager})}},
    FormData:class{has(key){return /^enable[0-3]$/.test(key)}get(){return '08:30'}},
    $:id=>controls[id],diary:{alerts(){}},tell(){},fetch:async(url,opts)=>{
      calls.push([url.split('/').pop(),JSON.parse(opts.body)]);
      return {ok:true,json:async()=>({active:true,test:'queued'})};
    }});
  env.push.bind();
  fakeForm.onsubmit({preventDefault(){}});
  assert.deepEqual(traces,['requested']);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(env.push.active(),status.textContent);
  assert.deepEqual(traces,['requested','subscribed']);
  assert.equal(calls[0][0],'sync');
  assert.ok(calls[0][1].device.length===43);
  assert.match(status.textContent,/Test queued/);
  assert.equal(storage.get('olympusX.push.v1').includes('d'.repeat(24)),false);
  await env.push.sync();assert.equal(calls.length,1);
  D.mark(env.s.daily,key,1,'done');
  await env.push.sync();assert.equal(calls[1][1].config.mute,6);
  assert.ok(!Object.hasOwn(calls[1][1],'code'));
  // An HTTP failure is independent of the browser permission and does not break pairing.
  const originalFetch=env.fetch;
  const check={dataset:{push:'check'}};
  controls['repair-push']={hidden:true};
  fakeForm.querySelectorAll=()=>[check];
  let signal={active:true,test:'failed',error:400,reason:'BadWebPushTopic'};
  env.fetch=async()=>({ok:true,json:async()=>signal});
  env.push.bind();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(statusClasses.danger,true);
  assert.equal(statusClasses.good,false);
  assert.match(status.textContent,/HTTP 400/);
  assert.doesNotMatch(status.textContent,/permission/i);
  assert.equal(controls['repair-push'].hidden,true);
  signal={active:true,test:'expired',error:null};
  check.onclick();await new Promise(resolve=>setImmediate(resolve));
  assert.match(status.textContent,/timed out/);
  assert.equal(statusClasses.danger,true);
  signal={active:true,test:'accepted',error:null};
  check.onclick();await new Promise(resolve=>setImmediate(resolve));
  assert.match(status.textContent,/accepted the test/);
  assert.equal(statusClasses.danger,false);
  assert.equal(statusClasses.good,true);
  env.fetch=originalFetch;
  await env.push.disable();
  assert.ok(!env.push.active());
  assert.equal(calls[2][0],'off');
  assert.equal(traces.at(-1),'unsubscribed');
  console.log('OK: simulated pairing, user gesture, subscription, delayed test UI, schedule sync and disconnect');
})().catch(err=>{console.error(err);process.exitCode=1});
