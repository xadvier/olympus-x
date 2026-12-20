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
const parse=vm.runInNewContext('('+source.slice(source.indexOf('function parseBackup'),source.indexOf("$('restore').onchange"))+')',{OX:ox,plans,list,pending:ox.pending});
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
assert.match(page,/guides\.js\?v=030/);
for(const [,filename] of page.matchAll(/(?:href|src)="([^"]+)"/g)){
  assert(worker.includes("'./"+filename+"'"),filename+' offline');
  assert(fs.existsSync(path.join(root,filename.split('?')[0])));
}
assert.match(worker,/v0\.3\.0/);
assert.match(source,/olympusX\.v2/);
for(const version of ['0.2.0','0.3.0']){
  const restored=parse(JSON.stringify({app:'olympus-x',version,data:s}));
  assert.equal(restored.sessions.length,s.sessions.length);
}
console.log('OK: English interface, '+names.size+' exercise guides, both cameras, joint checks, offline manifest, v0.2 and v0.3 backups');
