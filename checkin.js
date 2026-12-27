'use strict';
(()=>{
  const {fields,keys,day,stamp,valid,validNumber,round,parse,week,mean}=Recovery;
  const $=id=>document.getElementById(id),KEY='olympusX.recovery.v1';
  let log={},selected=day(new Date()),dirty=false,failed=false;
  const short=d=>stamp(d).toLocaleDateString('en-US',{month:'short',day:'numeric'});
  function show(id,msg='',error=false){$(id).textContent=msg;$(id).classList.toggle('error',error)}
  function load(){
    const obj=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error();
    for(const [date,r] of Object.entries(obj)){
      if(!valid(date)||r?.date!==date||Object.keys(r).some(k=>k!=='date'&&(!keys.includes(k)||!validNumber(k,r[k]))))throw Error();
    }
    return obj;
  }
  try{log=load()}catch{failed=true;show('status','History unavailable. You can still prepare a summary. Saving is disabled to protect existing records.',true)}
  function commit(next){
    try{
      if(failed||JSON.stringify(log)!==JSON.stringify(load()))throw Error();
      localStorage.setItem(KEY,JSON.stringify(next));log=next;return true;
    }catch{alert('History changed in another tab or storage is unavailable. Your changes were not saved. Copy the summary before reloading.');return false}
  }
  $('fields').innerHTML=keys.map(k=>{
    const [label,unit,min,max,p]=fields[k];
    return '<label>'+label+'<input type="number" inputmode="'+(p?'decimal':'numeric')+'" min="'+min+'" max="'+max+'" step="'+(p?'0.1':'1')+'" id="'+k+'" placeholder="—"><em>'+unit+'</em></label>';
  }).join('');
  function display(k,v){
    if(k==='sleep')return Math.floor(v/60)+'h '+v%60+'m';
    return v.toLocaleString('en-US')+(k==='steps'?'':' '+fields[k][1]);
  }
  function chart(k,arr){
    const a=arr.map(x=>x[k]),nums=a.filter(Number.isFinite),lo=Math.min(...nums),hi=Math.max(...nums);
    let prev='',elems='';
    a.forEach((v,i)=>{
      const x=4+11*i,ok=Number.isFinite(v),y=!ok||lo===hi?14:24-20*(v-lo)/(hi-lo);
      if(prev&&ok)elems+='<path d="M'+prev+' L'+x+' '+y+'"/>';
      elems+='<circle class="'+(ok?'dot':'blank')+'" cx="'+x+'" cy="'+y+'" r="'+(ok?2.4:1.4)+'"/>';
      prev=ok?x+' '+y:'';
    });
    return '<svg viewBox="0 0 74 28" aria-hidden="true">'+elems+'</svg>';
  }
  function trends(){
    const arr=week(selected,log);
    $('until').textContent=short(selected).toUpperCase();
    $('averages').innerHTML=keys.map(k=>{
      const {n,avg}=mean(k,arr);
      return '<div class="avg"><span>'+fields[k][0]+'</span>'+chart(k,arr)+'<strong>'+(n?display(k,avg):'—')+'<i>'+n+' / 7 days</i></strong></div>';
    }).join('');
    const dates=Object.keys(log).sort().reverse().slice(0,7);
    $('recent').innerHTML=dates.map(d=>'<button class="history" data-date="'+d+'" aria-pressed="'+(selected===d)+'">'+d+'<span>'+(Object.keys(log[d]).length-1)+' readings ↗</span></button>').join('')||'<p>Your first saved day will appear here.</p>';
    $('remove').hidden=!log[selected];
  }
  function fill(r,changed=false){
    selected=r.date;$('date').value=selected;
    for(const k of keys)$(k).value=r[k]??'';
    dirty=changed;$('state').textContent=dirty?'Review first':log[selected]?'Saved':'New';
    show('feedback');show('status');trends();
  }
  function choose(d){
    if(!valid(d)||d>day(new Date())||dirty&&!confirm('Discard pending edits?')){$('date').value=selected;return}
    fill(log[d]||{date:d});window.scrollTo(0,0);
  }
  $('date').max=selected;$('date').onchange=e=>choose(e.target.value);
  $('today').onclick=()=>choose(day(new Date()));
  $('recent').onclick=e=>{const b=e.target.closest('[data-date]');if(b)choose(b.dataset.date)};
  $('entry').oninput=()=>{dirty=true;$('state').textContent='Unsaved';show('feedback')};
  function preview(text){
    try{
      const {record,notes}=parse(text);
      if(dirty&&!confirm('Replace pending edits with this preview?'))return;
      fill({...log[record.date],...record},true);
      $('raw').value='';$('manual').open=false;
      show('status',[record.date+' · Preview only.',log[selected]?'Existing values kept for missing readings.':'',...notes].join(' '),notes.length>0);
    }catch(e){show('status',e.message,true);$('manual').open=true}
  }
  $('paste').onclick=async()=>{
    try{preview(await navigator.clipboard.readText())}catch{
      $('manual').open=true;show('status','Use the text box above to paste your report.');$('raw').focus()
    }
  };
  $('preview').onclick=()=>preview($('raw').value);
  function read(){
    if(!$('entry').reportValidity())return;
    const r={date:selected};
    for(const k of keys)if($(k).value!=='')r[k]=round(k,$(k).valueAsNumber);
    if(Object.keys(r).length===1){show('feedback','Enter at least one reading.',true);return}
    return r;
  }
  $('entry').onsubmit=e=>{
    e.preventDefault();const r=read();if(!r)return;
    if(log[selected]&&!confirm('Replace the saved readings for '+selected+' with the values shown?'))return;
    if(commit({...log,[selected]:r})){fill(r);show('feedback','Saved for '+selected+'.')}
  };
  $('share').onclick=()=>{
    const r=read();if(!r)return;
    const rows=week(selected,{...log,[selected]:r});
    const out=['Olympus X | '+r.date+' | daily check-in','Activity totals are as of check-in. Missing values are unknown.'];
    for(const k of keys)if(r[k]!=null){
      const {n,avg}=mean(k,rows);
      out.push(fields[k][0]+' — '+display(k,r[k])+(n>1?' (7-day mean '+display(k,avg)+', '+n+' days including this entry)':''));
    }
    out.push('Suggest one realistic habit for tomorrow, when and where to do it, and a smaller version for a busy day. Flag uncertain patterns.');
    $('summary').value=out.join('\n');show('copied');$('review').showModal();
  };
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('summary').value);show('copied','Copied. Paste into ChatGPT when ready.')}
    catch{$('summary').focus();$('summary').select();show('copied','Select Copy from the text menu.')}
  };
  $('close').onclick=()=>$('review').close();
  $('review').onclose=()=>{$('summary').value=''};
  $('remove').onclick=()=>{
    if(confirm('Delete '+selected+' and discard pending edits?')){
      const next={...log};delete next[selected];if(commit(next))fill({date:selected});
    }
  };
  $('clear').onclick=()=>{
    if(!confirm('Erase all recovery readings and pending edits in this browser? Workout logs will stay intact.'))return;
    try{localStorage.removeItem(KEY);failed=false;log={};$('raw').value='';fill({date:selected})}
    catch{alert('Unable to erase readings.')}
  };
  fill(log[selected]||{date:selected});
  if(failed)show('status','History unavailable. Use Prepare for ChatGPT. Saving is disabled.',true);
})();
