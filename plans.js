/* Olympus X 0.3.0. JEFIT exercise order, sets and repetition ranges.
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
  const sum=items=>items.reduce((n,e)=>n+e.sets,0);
  function items(id,overrides={}) {
    return list[id].items.map((e,i)=>({...e,...overrides[id+'_'+i]}));
  }
  const fresh=()=>({schema:2,selected:'rehab-0',month:'2027-01',sound:true,custom:{},sessions:[],checkins:[],journal:[],drafts:{},completed:{},legacy:null});
  function createSession(id,custom,when=Date.now()){
    return {id,start:when,i:0,items:items(id,custom),logs:list[id].items.map(()=>[]),skip:{},rest:null};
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
    if(!pending(a,a.i)||a.rest||!Number.isInteger(set.reps)||set.reps<1||set.reps>999||
       (set.load!=null&&(!Number.isFinite(set.load)||set.load<0||set.load>9999))||
       (set.rir!=null&&(!Number.isInteger(set.rir)||set.rir<0||set.rir>10)))return false;
    a.logs[a.i].push({...set,ts:when});
    const e=a.items[a.i];
    if(pending(a,a.i)&&e.rest)a.rest={until:when+e.rest*1000,started:when,seconds:e.rest};
    return true;
  }
  function archive(s,id,advance,when=Date.now()){
    const a=s.drafts[id]; if(!a || (!count(a)&&!Object.values(a.skip).includes("pain")))return;
    a.end=when;a.rest=null;s.sessions.push(a);delete s.drafts[id];
    const p=list[id],ids=plans[p.group].ids;
    if(complete(a)){
      const done=s.completed[p.group]||[];
      s.completed[p.group]=[...new Set([...(done.length===ids.length?[]:done),id])];
    }
    s.selected=advance?ids[(p.idx+1)%ids.length]:id;
  }
  return {plans,list,sum,items,fresh,createSession,migrate,count,complete,pending,nextExercise,record,archive};
})();
if(typeof module!=='undefined')module.exports=OX;
