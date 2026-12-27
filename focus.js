/* Primary training focus. The figures and text controls share the same filter.
   One primary region per exercise, even for compound movements. */
'use strict';
const FocusMap=(()=>{
  // Paired paths draw the front and back of one half of each figure.
  const groups=[
    ['M2 47Q14 45 24 40Q38 38 42 53L43 64L34 61L27 53L12 47Z','M1 31L9 31Q11 38 25 40L32 44L17 54L2 65Z M22 45Q39 35 42 54L43 64L34 61L28 55Z'],
    ['M1 47Q15 42 24 46L31 58Q26 69 12 68L2 65Z',''],
    ['M25 64L19 84L15 81L14 69Z','M3 65L16 53L29 51L27 72L19 88L5 76Z M2 70L17 87L16 103L2 96Z'],
    ['M30 59Q40 60 42 66L40 85L32 92L28 79Z M33 91L41 84Q48 87 49 101L53 118L46 120L35 103Z','M29 60L42 64Q43 77 40 84L33 90L29 79Z M34 91L40 85Q48 88 49 101L53 118L46 120L35 104Z'],
    ['M2 116L20 102Q27 118 24 139L19 159Q12 160 9 153L4 139Z M9 166L19 164Q25 175 19 194L15 211L10 209L9 193Q4 180 9 166Z','M1 103L17 96Q27 104 24 119Q19 126 2 119Z M3 120Q14 126 24 119Q27 140 18 159L10 160L5 138Z M9 166L18 164Q26 174 18 194L15 209L10 210L7 186Q5 177 9 166Z']
  ];
  function half(back){
    let m='<path class="shadow" d="M0 30L9 30Q6 38 23 41L32 45L32 58L24 73L18 91L22 105L3 124L0 119Z M45 117L53 115L57 126L56 135L51 133L46 126Z M9 156L19 156L19 167L9 169Z M9 206L16 206L19 215L24 221Q24 224 19 224L8 222Z"/>';
    if(!back)m+='<path d="M1 68L13 69L14 78L1 77Z M1 78L14 79L13 88L1 87Z M1 89L13 90L9 101L1 107Z M16 81L20 85L18 99L11 103Z"/>';
    groups.forEach((pair,i)=>{
      const shape=pair[back];
      if(!shape)return;
      let detail='';
      if(i===0)detail='M23 45Q35 40 41 53L43 67L35 63L29 57Z';
      if(i===3)detail='M40 86L46 103L48 115L44 112L34 95Z';
      if(i===4)detail=back?'M15 123L22 122L19 150L16 157Z M16 167Q23 175 15 195L13 181Z':'M19 106Q28 126 20 148L16 155L15 134Z M4 119L13 137L10 151L4 137Z M11 167L12 192L16 181L16 167Z';
      m+=`<g data-muscle="${i}"><path d="${shape}"/>${detail?`<path class="shadow" d="${detail}"/>`:''}</g>`;
    });
    return m;
  }
  function figure(back,x){
    const side=half(back);
    return `<g transform="translate(${x} 0)"><path d="M-8 32L-13 22L-14 12Q-13 2 0 2Q13 2 14 12L13 22L8 32L0 35Z"/>${side}<g transform="scale(-1 1)">${side}</g></g>`;
  }
  const figures=figure(0,59)+figure(1,179);
  function panel(day,model=OX){
    const controls=model.zones.map((zone,i)=>{
      const n=day.filter(e=>model.focus(e.name)===i).length;
      return `<button type="button" data-zone="${i}" aria-pressed="false" ${n?'':'disabled'}>${zone}<span>${n||'–'}</span></button>`;
    }).join('');
    return `<section class="panel muscle-panel" aria-label="Muscle focus">
      <div class="line"><h2>Muscle focus</h2><button class="focus-all" data-zone="-1" aria-pressed="true">All exercises <span>${day.length}</span></button></div>
      <div class="muscle-stage">
        <svg class="figures" viewBox="0 0 238 228" aria-hidden="true">${figures}</svg>
        <div class="zones" role="group" aria-label="Filter by primary muscle group">${controls}</div>
      </div>
    </section>`;
  }
  return {panel};
})();
if(typeof module!=='undefined')module.exports=FocusMap;
