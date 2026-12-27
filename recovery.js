'use strict';
// Read the versioned text produced by the iPhone Shortcut. Discard raw samples after preview.
const Recovery=(()=>{
  const fields={
    sleep:['Time asleep','min',1,1440,0], rhr:['Resting HR','bpm',1,300,0],
    hrv:['Mean HRV','ms',0,2000,1], steps:['Steps','steps',0,250000,0],
    kcal:['Active energy','kcal',0,50000,0], exercise:['Exercise','min',0,1440,0],
    weight:['Weight','lb',1,2000,1], fat:['Body fat','%',0.1,100,1]
  };
  const keys=Object.keys(fields);
  const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const stamp=s=>new Date(s+'T12:00:00');
  const valid=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&day(stamp(s))===s;
  const validNumber=(k,v)=>Number.isFinite(v)&&v>=fields[k][2]&&v<=fields[k][3];
  const round=(k,v)=>Number(v.toFixed(fields[k][4]));
  const units={rhr:/^(bpm|beats?\/?min|count\/min|lpm|lat\/min|ppm|\/min)$/i,hrv:/^(ms|s|msec)$/i,steps:/^(steps?|pasos?|count)$/i,kcal:/^(kcal|cal|calories|kilocalories|kj)$/i,exercise:/^(min|mins|minutes?|minutos?|s|sec|h|hr)$/i,weight:/^(lb|lbs|kg|libra[s]?)$/i,fat:/^%$/};
  function value(k,s){
    const m=s.trim().replace(/[\s\u200e\u200f]/g,'').match(/^(\d[\d,.]*)([^\d,.]*)$/);
    if(!m||m[2]&&!units[k].test(m[2]))return NaN;
    let [,number,u]=m;u=u.toLowerCase();
    if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(number)&&(!['hrv','weight','fat'].includes(k)||number.includes('.')))number=number.replaceAll(',','');
    else number=number.replace(',','.');
    let n=Number(number);
    if(u==='kg')n*=2.20462262185;
    if(u==='kj')n/=4.184;
    if(k==='exercise'&&['s','sec'].includes(u))n/=60;
    if(k==='exercise'&&['h','hr'].includes(u))n*=60;
    if(k==='hrv'&&u==='s')n*=1000;
    if(k==='fat'&&n<1&&!u)return NaN;
    return n;
  }
  function night(date,rows,notes){
    // Clip to 6 pm through noon in the browser's local time, then union overlapping intervals.
    const hi=stamp(date),lo=stamp(date);lo.setDate(lo.getDate()-1);lo.setHours(18);
    const spans=[];let unknown=false;
    for(const row of rows){
      const [a,b,c]=row.split('|').map(t=>t.trim());
      const label=(c||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').replace(/^hkcategoryvaluesleepanalysis/,'');
      if(/^(inbed|awake|encama|despiert[oa]|vigilia|0|2)$/.test(label))continue;
      if(!/^(asleep(unspecified|core|rem|deep)?|unspecified|core|rem|deep|dormid[oa]|sueno(ligero|esencial|profundo|rem|nodiferenciado)|ligero|esencial|profundo|1|3|4|5)$/.test(label)){unknown=true;continue}
      const start=Date.parse(a),end=Date.parse(b);
      if(!a.includes(':')||!b.includes(':')||!(start<end)){unknown=true;continue}
      if(start<hi&&end>lo)spans.push([Math.max(start,+lo),Math.min(end,+hi)]);
    }
    if(unknown){notes.push('Verify time asleep in Health. Some sleep rows were unreadable.');return}
    let last=0,total=0;
    for(const [a,b] of spans.sort((x,y)=>x[0]-y[0])){total+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b)}
    return Math.round(total/60000)||undefined;
  }
  function parse(raw){
    const lines=raw.trim().replace(/\r/g,'').split('\n').map(s=>s.trim());
    if(raw.length>250000||!lines[0].startsWith('OX1 ')||lines.at(-1)!=='[END]')throw Error('Paste the complete Olympus Recovery report, from OX1 through [END].');
    const header=lines.shift().slice(4),date=header.slice(0,10);
    if(!valid(date)||date>day(new Date()))throw Error('Check the report date. Use yyyy-MM-dd in the first Format Date action or enter today’s numbers manually.');
    const record={date},blocks={},notes=[];let tag;
    for(const line of lines){
      if(!line)continue;
      if(/^\[[A-Z]+\]$/.test(line)){
        tag=line.slice(1,-1).toLowerCase();
        if(![...keys,'end'].includes(tag)||blocks[tag])throw Error('Use a single, complete report.');
        blocks[tag]=[];
      }else if(tag)blocks[tag].push(line);
      else throw Error('Check the report header.');
    }
    for(const k of keys){
      const rows=blocks[k];if(!rows?.length)continue;
      if(k==='sleep'){const v=night(date,rows,notes);if(v)record.sleep=v;continue}
      const nums=rows.map(s=>value(k,s));
      if((k!=='hrv'&&rows.length!==1)||nums.some(v=>!validNumber(k,v))){
        notes.push('Check '+fields[k][0]+' in Health and enter it manually.');continue
      }
      record[k]=round(k,nums.reduce((a,b)=>a+b,0)/nums.length);
    }
    if(Object.keys(record).length===1)throw Error('No usable readings. Check Health permissions, units and the report format.');
    return {record,notes};
  }
  function week(date,log){
    return Array.from({length:7},(_,i)=>{const d=stamp(date);d.setDate(d.getDate()+i-6);return log[day(d)]||{date:day(d)}});
  }
  function mean(k,records){
    const values=records.map(r=>r[k]).filter(v=>validNumber(k,v));
    return {n:values.length,avg:values.length?round(k,values.reduce((a,b)=>a+b,0)/values.length):null};
  }
  return {fields,keys,day,valid,stamp,validNumber,round,parse,week,mean};
})();
if(typeof module!=='undefined')module.exports=Recovery;
