/* Olympus X 0.4.0. JEFIT exercise order, sets and repetition ranges.
   Fourth column = editable timer preset in seconds (not a JEFIT target).
   Fifth column = equipment illustration. No personal measurements here. */
const OX = (() => {
  const plans = {
    rehab: {title:'Rehab', days:[
      ['Day 1', [
        ['Band External Rotation',3,20,60,'band'],
        ['Band Pull-Aparts',3,20,60,'band'],
        ['Trap Bar Deadlift',4,25,180,'hex'],
        ['Bench Hip Thrust',4,25,120,'bench'],
        ['Dumbbell Bench Press',4,25,120,'db'],
        ['Cable Seated Row',4,25,120,'cable'],
        ['Dumbbell Lateral Raise',3,25,75,'db'],
        ['Cable Rope Overhead Tricep Extension',3,25,75,'cable']
      ]],
      ['Day 2', [
        ['Cable Internal Rotation',3,20,60,'cable'],
        ['Band Y T W Raises',3,20,60,'band'],
        ['Cable Mid Chest Crossover',4,25,90,'cable'],
        ['Barbell Bent-Over Row',4,25,120,'bar'],
        ['Machine Leg Extension',4,25,90,'leg'],
        ['Machine Leg Curl (Prone)',4,25,90,'leg'],
        ['Cable Tricep Pushdown (Rope)',4,25,75,'cable'],
        ['EZ Bar Curl',4,25,75,'bar']
      ]],
      ['Day 3', [
        ['Band External Rotation',3,20,60,'band'],
        ['Band Pull-Aparts',3,20,60,'band'],
        ['Cable Lat Pulldown (Wide Grip)',4,25,120,'cable'],
        ['Dumbbell Bench Press',4,25,120,'db'],
        ['Dumbbell Romanian Deadlift',4,25,150,'db'],
        ['Kettlebell Goblet Squat',4,25,120,'kb'],
        ['Barbell Skull Crusher (Reverse Grip)',4,25,90,'bar'],
        ['Dumbbell Alternating Hammer Curl',4,25,75,'db']
      ]],
      ['Day 4', [
        ['Cable Internal Rotation',3,20,60,'cable'],
        ['Band Y T W Raises',3,20,60,'band'],
        ['Dumbbell Press (Close Grip)',4,25,120,'db'],
        ['Cable Seated Row',4,25,120,'cable'],
        ['Machine Leg Extension',4,25,90,'leg'],
        ['Machine Leg Curl (Prone)',4,25,90,'leg'],
        ['Dumbbell Alternating Bicep Curl',4,25,75,'db'],
        ['Cable Tricep Pushdown (Rope)',4,25,75,'cable']
      ]]
    ]},
    strength: {title:'Strength', days:[
      ['Push', [
        ['Barbell Bench Press',5,'5–20',150,'bar'],
        ['Barbell Shoulder Press',3,10,120,'bar'],
        ['Dip',4,6,120,'body'],
        ['Barbell Incline Bench Press',4,6,150,'bar'],
        ['Cable Tricep Pushdown (Rope)',3,25,75,'cable'],
        ['Dumbbell Lateral Raise',3,25,75,'db']
      ]],
      ['Pull', [
        ['Barbell Deadlift',5,5,180,'bar'],
        ['Barbell Bent-Over Row',4,25,120,'bar'],
        ['Pull-Up',4,5,120,'body'],
        ['Cable Seated Row',3,25,120,'cable'],
        ['Barbell Bicep Curl (Wide Grip)',3,6,90,'bar'],
        ['Dumbbell Hammer Curl',3,15,75,'db']
      ]],
      ['Legs', [
        ['Barbell Squat',5,5,180,'bar'],
        ['Barbell Romanian Deadlift',4,10,150,'bar'],
        ['Machine Leg Press',4,6,150,'leg'],
        ['Dumbbell Walking Lunge',4,'10–12',120,'db'],
        ['Machine Calf Raise',4,20,75,'leg']
      ]]
    ]},
    hyper: {title:'Hypertrophy', days:[
      ['Push', [
        ['Dumbbell Incline Bench Press',4,15,120,'db'],
        ['Barbell Bench Press',4,'5–20',150,'bar'],
        ['Cable Cross-Over',3,15,90,'cable'],
        ['Dumbbell Shoulder Press',4,12,120,'db'],
        ['Dumbbell Lateral Raise',4,25,75,'db'],
        ['Barbell Skull Crusher (Reverse Grip)',4,25,90,'bar'],
        ['Cable Tricep Pushdown (Rope)',3,25,75,'cable']
      ]],
      ['Pull', [
        ['Cable Lat Pulldown (Wide Grip)',4,25,120,'cable'],
        ['Cable Seated Row',4,25,120,'cable'],
        ['Cable Pullover (Supine)',4,15,90,'cable'],
        ['Dumbbell One-Arm Row',3,20,90,'db'],
        ['EZ Bar Curl',3,25,75,'bar'],
        ['Dumbbell Alternating Bicep Curl',3,25,75,'db'],
        ['Cable Rope Face Pull',3,20,60,'cable']
      ]],
      ['Legs', [
        ['Trap Bar Deadlift',4,25,180,'hex'],
        ['Kettlebell Goblet Squat',4,25,120,'kb'],
        ['Machine Leg Extension',4,25,90,'leg'],
        ['Machine Leg Curl (Prone)',4,25,90,'leg'],
        ['Barbell Hip Thrust',4,10,120,'bar'],
        ['Machine Calf Raise',4,20,75,'leg']
      ]]
    ]},
    base:{title:'Calibration',days:[['Upper',[
      ['Smith Incline Press',3,'8–12',150,'bar'],
      ['Lat Pulldown',3,'8–12',120,'cable'],
      ['Cable Lateral Raise',3,'12–20',75,'cable'],
      ['Face Pull',3,'12–20',60,'cable']
    ]]]}
  };
  const list={};
  for(const [group,p] of Object.entries(plans)){
    p.ids=p.days.map(([day,rows],idx)=>{
      const id=group+'-'+idx;
      list[id]={id,idx,group,day,title:p.title+' · '+day,items:rows.map(([name,sets,reps,rest,gear])=>({name,sets,reps:String(reps),rest,gear}))};
      return id;
    });
  }

  // Each movement gets one primary focus so filters never double-count a set.
  const zones=['Shoulders','Chest','Back','Arms','Lower body'];
  const focusGroups=[
    ['Band External Rotation','Band Pull-Aparts','Dumbbell Lateral Raise','Cable Internal Rotation','Band Y T W Raises','Barbell Shoulder Press','Dumbbell Shoulder Press','Cable Rope Face Pull','Cable Lateral Raise','Face Pull'],
    ['Dumbbell Bench Press','Cable Mid Chest Crossover','Dumbbell Press (Close Grip)','Barbell Bench Press','Barbell Incline Bench Press','Dumbbell Incline Bench Press','Cable Cross-Over','Smith Incline Press'],
    ['Cable Seated Row','Barbell Bent-Over Row','Cable Lat Pulldown (Wide Grip)','Pull-Up','Cable Pullover (Supine)','Dumbbell One-Arm Row','Lat Pulldown'],
    ['Cable Rope Overhead Tricep Extension','Cable Tricep Pushdown (Rope)','EZ Bar Curl','Barbell Skull Crusher (Reverse Grip)','Dumbbell Alternating Hammer Curl','Dumbbell Alternating Bicep Curl','Dip','Barbell Bicep Curl (Wide Grip)','Dumbbell Hammer Curl'],
    ['Trap Bar Deadlift','Bench Hip Thrust','Machine Leg Extension','Machine Leg Curl (Prone)','Dumbbell Romanian Deadlift','Kettlebell Goblet Squat','Barbell Deadlift','Barbell Squat','Barbell Romanian Deadlift','Machine Leg Press','Dumbbell Walking Lunge','Machine Calf Raise','Barbell Hip Thrust']
  ];
  const focusByName=new Map(focusGroups.flatMap((names,i)=>names.map(name=>[name,i])));
  const focus=name=>focusByName.get(name);
  const splitDefault=name=>['Band External Rotation','Cable Internal Rotation','Dumbbell One-Arm Row','Cable Lateral Raise'].includes(name);
  const kit={db:'Dumbbells',bench:'Bench',kb:'Kettlebell',hex:'Trap bar',smith:'Smith machine',cable:'Cable station',band:'Bands',bar:'Barbell',ez:'EZ bar',pull:'Pull-up bar',dip:'Dip bars',leg:'Leg extension / curl',sled:'Leg press',calf:'Calf machine'};
  const catalog=new Map(Object.values(list).flatMap(p=>p.items.map(e=>[e.name,e.gear])));
  function needs(name){
    const special={
      'Barbell Hip Thrust':['bar','bench'],'Barbell Skull Crusher (Reverse Grip)':['bar','bench'],
      'Dumbbell One-Arm Row':['db','bench'],'Smith Incline Press':['smith','bench'],
      'Dumbbell Press (Close Grip)':['db','bench'],'Cable Pullover (Supine)':['cable','bench'],
      'Machine Leg Press':['sled'],'Machine Calf Raise':['calf'],'EZ Bar Curl':['ez'],
      'Pull-Up':['pull'],'Dip':['dip']
    };
    if(name.includes('Bench Press'))return [catalog.get(name),'bench'];
    return special[name]||[catalog.get(name)];
  }
  // Only offer hand-picked variants with their own offline demonstration.
  const variants=[
    ['Barbell Bench Press','Dumbbell Bench Press'],
    ['Smith Incline Press','Dumbbell Incline Bench Press','Barbell Incline Bench Press'],
    ['Barbell Shoulder Press','Dumbbell Shoulder Press'],
    ['Dumbbell Lateral Raise','Cable Lateral Raise'],
    ['Barbell Bent-Over Row','Cable Seated Row','Dumbbell One-Arm Row'],
    ['Pull-Up','Lat Pulldown','Cable Lat Pulldown (Wide Grip)'],
    ['Barbell Romanian Deadlift','Dumbbell Romanian Deadlift'],
    ['Barbell Deadlift','Trap Bar Deadlift'],
    ['Kettlebell Goblet Squat','Barbell Squat','Machine Leg Press'],
    ['Bench Hip Thrust','Barbell Hip Thrust'],
    ['Cable Mid Chest Crossover','Cable Cross-Over'],
    ['Dumbbell Hammer Curl','Dumbbell Alternating Hammer Curl'],
    ['EZ Bar Curl','Barbell Bicep Curl (Wide Grip)','Dumbbell Alternating Bicep Curl'],
    ['Cable Rope Overhead Tricep Extension','Cable Tricep Pushdown (Rope)','Barbell Skull Crusher (Reverse Grip)']
  ];
  const alternatives=name=>(variants.find(row=>row.includes(name))||[]).filter(n=>n!==name);
  const defaultKit=['db','bench','kb','hex','smith','cable','band'];
  const available=(name,enabled=defaultKit)=>needs(name).every(k=>enabled.includes(k));
  function resolve(base,config={}){
    const name=alternatives(base.name).includes(config.variant)?config.variant:base.name;
    return {...base,sets:config.sets??base.sets,reps:config.reps??base.reps,rest:config.rest??base.rest,name,gear:catalog.get(name)};
  }
  function canChange(a,i){
    return !a||(!a.logs[i].length&&!a.skip[i]&&!a.notes?.[i]?.trim());
  }
  function customize(state,id,i,preset){
    const base=list[id].items[i],key=id+'_'+i,a=state.drafts[id];
    const day=a?.items||items(id,state.custom),old=day[i],e=resolve(base,preset);
    if(preset.variant&&e.name!==preset.variant)return false;
    if(old.name!==e.name&&(!canChange(a,i)||day.some((item,n)=>n!==i&&(item.name===e.name||list[id].items[n].name===e.name))))return false;
    if(e.sets<(a?.logs[i].length||0))return false;
    const config={sets:e.sets,reps:e.reps,rest:e.rest};
    if(e.name!==base.name)config.variant=e.name;
    if(Object.keys(config).every(k=>base[k]===config[k]))delete state.custom[key];
    else state.custom[key]=config;
    if(a)a.items[i]=e;
    return true;
  }
  const splitReps=l=>l.left!=null||l.right!=null;
  function validReps(l){
    const valid=n=>Number.isInteger(n)&&n>=0&&n<=999;
    return splitReps(l)?valid(l.left)&&valid(l.right)&&l.left+l.right>0&&l.reps==null:valid(l.reps)&&l.reps>0;
  }
  const hasNotes=a=>Object.values(a.notes||{}).some(v=>v.trim().length);
  const canArchive=a=>!!(count(a)||hasNotes(a)||Object.values(a.skip).includes('pain'));
  const sum=items=>items.reduce((n,e)=>n+e.sets,0);
  function items(id,overrides={}) {
    return list[id].items.map((e,i)=>resolve(e,overrides[id+'_'+i]));
  }
  const fresh=()=>({schema:2,selected:'rehab-0',month:'2027-01',sound:true,custom:{},sessions:[],checkins:[],journal:[],drafts:{},completed:{},legacy:null,equipment:[...defaultKit]});
  function createSession(id,custom,when=Date.now()){
    return {id,start:when,i:0,items:items(id,custom),logs:list[id].items.map(()=>[]),skip:{},notes:{},rest:null};
  }
  function migrate(old){
    const s=fresh();
    if(!old) return s;
    if(Array.isArray(old.checkins)) s.checkins=old.checkins.map(v=>({date:v.date,w:v.w||null,waist:v.waist||null,shoulders:v.shoulders||null}));
    if(old.journal && old.journal.date) s.journal=[old.journal];
    if(old.logs && Object.values(old.logs).some(a=>a?.length)){
      const a=createSession('base-0',{});
      a.logs=a.logs.map((_,i)=>(old.logs[i]||[]).map(l=>({load:l.weight,reps:l.reps,rir:l.rir,ts:l.ts})));
      a.i=Math.max(0,Math.min(3,old.exerciseIndex||0));
      a.start=Math.min(...a.logs.flat().map(l=>l.ts||Date.now()));
      if(complete(a)){a.end=Math.max(...a.logs.flat().map(l=>l.ts||a.start));s.sessions=[a]}
      else s.drafts[a.id]=a;
    }
    s.legacy='0.1.0';
    return s;
  }
  const count=a=>a.logs.reduce((n,l)=>n+l.length,0);
  const complete=a=>a.items.every((e,i)=>a.logs[i].length===e.sets);
  const pending=(a,i)=>!a.skip[i] && a.logs[i].length<a.items[i].sets;
  function nextExercise(a){
    for(let n=1;n<=a.items.length;n++){
      const i=(a.i+n)%a.items.length;
      if(pending(a,i))return i;
    }
    return -1;
  }
  function record(a,set,when=Date.now()){
    if(!pending(a,a.i)||a.rest||!validReps(set)||
       (set.load!=null&&(!Number.isFinite(set.load)||set.load<0||set.load>9999))||
       (set.rir!=null&&(!Number.isInteger(set.rir)||set.rir<0||set.rir>10)))return false;
    a.logs[a.i].push({...set,ts:when});
    const e=a.items[a.i];
    if(pending(a,a.i)&&e.rest)a.rest={until:when+e.rest*1000,started:when,seconds:e.rest};
    return true;
  }
  function archive(s,id,advance,when=Date.now()){
    const a=s.drafts[id]; if(!a || !canArchive(a))return;
    a.end=when;a.rest=null;s.sessions.push(a);delete s.drafts[id];
    const p=list[id],ids=plans[p.group].ids;
    if(complete(a)){
      const done=s.completed[p.group]||[];
      s.completed[p.group]=[...new Set([...(done.length===ids.length?[]:done),id])];
    }
    s.selected=advance?ids[(p.idx+1)%ids.length]:id;
  }
  return {zones,focus,splitDefault,kit,needs,alternatives,available,defaultKit,resolve,canChange,customize,splitReps,validReps,hasNotes,canArchive,plans,list,sum,items,fresh,createSession,migrate,count,complete,pending,nextExercise,record,archive};
})();
if(typeof module!=='undefined')module.exports=OX;
