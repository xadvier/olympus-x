'use strict';
const assert=require('node:assert/strict'),fs=require('fs');
const {parse,week,mean,valid}=require('./recovery.js');
const raw=`OX1 2025-01-02 19:30
[RHR]
58 bpm
[HRV]
40 ms
50 ms
[STEPS]
8,700
[KCAL]
753 kcal
[EXERCISE]
45 min
[WEIGHT]
90,5 kg
[FAT]
17.5%
[SLEEP]
2025-01-01T15:00:00|2025-01-01T17:00:00|Asleep
2025-01-01T21:00:00|2025-01-02T10:00:00|In Bed
2025-01-01T22:00:00|2025-01-02T01:00:00|Core
2025-01-01T22:30:00|2025-01-02T00:30:00|Asleep
2025-01-02T01:00:00|2025-01-02T01:30:00|Awake
2025-01-02T01:30:00|2025-01-02T05:30:00|Deep
2025-01-02T05:30:00|2025-01-02T06:00:00|REM
[END]`;
const {record,notes}=parse(raw);
assert.deepEqual(notes,[]);
assert.deepEqual(record,{date:'2025-01-02',rhr:58,hrv:45,steps:8700,kcal:753,exercise:45,weight:199.5,fat:17.5,sleep:450});
assert.equal(parse(raw.replace('8,700','1000\n2000')).record.steps,undefined);
assert.equal(parse(raw.replace('90,5 kg','')).record.weight,undefined);
assert.equal(parse(raw.replace('Asleep','Unknown')).record.sleep,undefined);
assert.equal(parse(raw.replace('753 kcal','0 kcal')).record.kcal,0);
assert.throws(()=>parse(raw.slice(0,-6)));
assert.throws(()=>parse('OX1 2025-01-01\n[HRV]\n[END]'));
assert.equal(valid('2025-02-29'),false);
const rows=week('2025-01-02',{'2025-01-02':record,'2024-12-27':{rhr:62},'2024-12-26':{rhr:90}});
assert.deepEqual(mean('rhr',rows),{avg:60,n:2});
assert.deepEqual(mean('sleep',rows),{avg:450,n:1});
assert.deepEqual(mean('steps',[]),{avg:null,n:0});
const worker=fs.readFileSync('sw.js','utf8');
for(const [,url] of fs.readFileSync('recovery.html','utf8').matchAll(/(?:href|src)="([^"#]+)"/g)){
  assert(worker.includes("'./"+url.replace(/^\.\//,'')+"'"),url);
}
console.log('OK: overnight sleep, duplicates, missing and zero readings, unit conversion, dates, means and offline assets');
module.exports=raw;
