'use strict';
// Dates are calendar days in the device's local time, never UTC slices of a timestamp.
const OXDaily=(()=>{
  const meals=['Breakfast','Lunch','Dinner','Snacks'];
  const keys=['kcal','protein','carbs','fat'];
  const fresh=()=>({schedule:{times:['09:00','11:00','13:00','15:00'],push:25,squat:25},days:{},foods:{},goals:{kcal:null,protein:null,carbs:null,fat:null}});
  const check=ok=>{if(!ok)throw new Error('Invalid daily record')};
  const amount=(n,max=999)=>Number.isInteger(n)&&n>=0&&n<=max;
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  function dayOK(key){
    if(!/^\d{4}-\d\d-\d\d$/.test(key))return false;
    const d=new Date(key+'T12:00:00Z');
    return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===key;
  }
  function schedule(value){
    const {times,push,squat}=value;
    check(Array.isArray(times)&&times.length===4&&times.every((t,i)=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)&&(!i||times[i-1]<t)));
    check(amount(push)&&amount(squat)&&push+squat>0);
    return {times:times.slice(),push,squat};
  }
  function day(data,key){
    return data.days[key]||{plan:schedule(data.schedule),rounds:[null,null,null,null]};
  }
  function outcome(status,push,squat){
    if(status==='skip')return {status,push:0,squat:0};
    check(status==='done'&&amount(push)&&amount(squat)&&push+squat>0);
    return {status,push,squat};
  }
  function mark(data,key,i,status,push,squat){
    check(dayOK(key)&&amount(i,3));
    const log=day(data,key);
    log.rounds[i]=status==='undo'?null:outcome(status,push??log.plan.push,squat??log.plan.squat);
    data.days[key]=log;
  }
  function summary(log){
    const total={done:0,skip:0,push:0,squat:0};
    for(const r of log.rounds)if(r){
      total[r.status]++;
      total.push+=r.push;
      total.squat+=r.squat;
    }
    return total;
  }
  function due(log,hhmm){
    return log.plan.times.findLastIndex((time,i)=>time<=hhmm&&!log.rounds[i]);
  }
  function nutrients(item,goal=false){
    const clean={};
    for(const key of keys){
      const n=item[key];
      check(n===null||Number.isFinite(n)&&n>=(goal?1:0)&&n<=(key==='kcal'?99999:9999));
      clean[key]=n;
    }
    if(!goal)check(clean.kcal!=null);
    return clean;
  }
  function food(item){
    const {name,meal,serving}=item;
    check(typeof name==='string'&&name.trim()&&name.length<=90&&amount(meal,3)&&typeof serving==='string'&&serving.length<=50);
    return {name:name.trim(),meal,serving:serving.trim(),...nutrients(item)};
  }
  function totals(foods){
    const result={};
    for(const k of keys){
      const known=foods.filter(item=>item[k]!=null);
      result[k]={sum:Math.round(known.reduce((v,x)=>v+x[k],0)*10)/10,missing:foods.length-known.length};
    }
    return result;
  }
  function restore(input){
    check(object(input)&&object(input.days)&&object(input.foods)&&object(input.goals));
    const data={schedule:schedule(input.schedule),days:{},foods:{},goals:nutrients(input.goals,true)};
    for(const [date,d] of Object.entries(input.days)){
      check(dayOK(date)&&Array.isArray(d.rounds)&&d.rounds.length===4);
      data.days[date]={plan:schedule(d.plan),rounds:d.rounds.map(r=>r===null?null:outcome(r.status,r.push,r.squat))};
    }
    for(const [date,items] of Object.entries(input.foods)){
      check(dayOK(date)&&Array.isArray(items));
      data.foods[date]=items.map(food);
    }
    return data;
  }
  // Standalone example. Never add these to a person's records or backup.
  const example=()=>({
    goals:{kcal:2400,protein:180,carbs:240,fat:80},
    items:[
      {meal:0,name:'Greek yogurt & berries',serving:'1 bowl',kcal:260,protein:24,carbs:32,fat:4},
      {meal:0,name:'Whey shake',serving:'1 scoop',kcal:130,protein:25,carbs:3,fat:2},
      {meal:1,name:'Chicken, rice & beans',serving:'1 plate',kcal:650,protein:56,carbs:75,fat:14},
      {meal:3,name:'Apple & peanut butter',serving:'1 snack',kcal:260,protein:7,carbs:31,fat:12}
    ]});
  return {fresh,day,mark,summary,due,dayOK,schedule,nutrients,food,totals,keys,meals,restore,example};
})();
if(typeof module!=='undefined')module.exports=OXDaily;
