/* Olympus X • Form Guide. Poses use metres, Y up and Z forward. */
'use strict';
const Guides = (() => {
const library = Object.create(null);
function add(name,key,yaw,alt,setup,move,pitch=10,seconds=4.6){
  library[name]={name,key,yaw,alt,setup,move,pitch,seconds};
}
add('Band External Rotation','external',12,65,
  'Anchor the band across your body at elbow height. Bend your elbow 90° and keep it at your side.',
  'Turn your forearm outward without twisting your torso. Return slowly. Switch sides.',32);
add('Cable Internal Rotation','internal',-20,54,
  'Stand with your working side next to the pulley. Keep your elbow bent 90° against your side.',
  'Rotate your forearm toward your stomach. Keep your wrist straight and control the return. Switch sides.',30);
add('Band Pull-Aparts','apart',28,0,
  'Hold the band at shoulder height with a soft bend in both elbows.',
  'Open your arms until the band approaches your chest. Keep your ribs down and ease back in.',16);
add('Band Y T W Raises','ytw',169,18,
  'Face a secure band anchor. Reach forward with shoulders relaxed.',
  'Raise into a Y, open into a T, then bend your elbows into a W. Return to the start between letters.',10,11.4);
add('Trap Bar Deadlift','trap',57,12,
  'Center yourself inside the bar. Bend at your knees and hips and grip both handles evenly.',
  'Push through the floor with arms long. Stand tall, then hinge and bend your knees to lower.');
add('Bench Hip Thrust','bridge',71,33,
  'Rest your upper back on a stable bench. Plant both feet with knees bent.',
  'Drive through your feet until your hips line up with your shoulders and knees. Avoid arching your back.');
add('Barbell Hip Thrust','thrust',66,32,
  'Brace your upper back on the bench. Secure a padded bar across your hip crease.',
  'Lift your hips until your shins are vertical and your trunk is level. Keep your ribs down as you lower.');
add('Dumbbell Bench Press','chestDB',46,6,
  'Plant your feet and set your shoulder blades against the bench. Stack wrists over elbows.',
  'Press the weights over your chest. Lower slowly with elbows angled slightly toward your sides.',24);
add('Dumbbell Press (Close Grip)','close',28,68,
  'Lie on a flat bench. Hold the dumbbells side by side with palms facing each other.',
  'Press over your chest with elbows close to your ribs. Lower both weights together.',23);
add('Barbell Bench Press','chest',51,14,
  'Plant your feet and support your upper back. Grip the bar slightly beyond shoulder width.',
  'Lower toward mid-chest with wrists over elbows. Press back up over your shoulders.',21);
for(const [name,key] of [['Dumbbell Incline Bench Press','inclineDB'],['Barbell Incline Bench Press','incline'],['Smith Incline Press','smith']]){
  add(name,key,42,5,
    key==='smith'?'Set the safety stops. Align the incline bench so the guided bar tracks over your upper chest.':'Set a low incline and plant your feet. Keep your head and upper back on the pad.',
    'Lower toward your upper chest with forearms upright. Press up without shrugging or lifting your hips.',17);
}
add('Cable Seated Row','seatedRow',65,30,
  'Sit tall with knees slightly bent, feet braced and arms extended.',
  'Draw the handle toward your lower ribs. Keep your torso steady and let your arms reach forward slowly.',13);
add('Barbell Bent-Over Row','bentRow',56,15,
  'Hinge at your hips with soft knees. Keep your back neutral and let the bar hang below your shoulders.',
  'Pull the bar toward your lower ribs. Lead with your elbows and lower without rocking your trunk.');
add('Dumbbell One-Arm Row','oneRow',67,145,
  'Support one knee and the same-side hand on the bench. Let the weight hang from your other shoulder.',
  'Draw your elbow toward your hip. Lower the weight without rotating your torso. Switch sides.');
add('Dumbbell Lateral Raise','lateral',22,67,
  'Stand tall with a dumbbell in each hand and elbows slightly bent.',
  'Raise both arms slightly forward of your sides to shoulder height. Lower without swinging.');
add('Cable Lateral Raise','sideCable',12,55,
  'Stand sideways to a low pulley. Hold the handle in your outside hand across your body.',
  'Lead with your elbow to shoulder height. Lower with control and switch sides.');
add('Cable Rope Overhead Tricep Extension','overhead',65,18,
  'Face away from the low pulley. Hold the rope behind your head with elbows pointing up.',
  'Keep your upper arms steady. Straighten your elbows, then ease the rope behind your head.');
add('Cable Tricep Pushdown (Rope)','pressdown',46,5,
  'Face the high pulley. Keep your elbows by your ribs and your wrists straight.',
  'Extend your elbows, separating the rope ends near your thighs. Return without lifting your upper arms.');
add('Barbell Skull Crusher (Reverse Grip)','skull',64,21,
  'Lie on a bench. With a secure underhand grip, hold the bar above your shoulders.',
  'Keep upper arms steady as you bend your elbows toward the space behind your head. Extend smoothly.',18);
add('Cable Mid Chest Crossover','midFly',32,4,
  'Stand just ahead of chest-height pulleys with a staggered stance. Soften both elbows.',
  'Sweep your hands together at chest height. Let your arms open slowly with shoulders steady.',17);
add('Cable Cross-Over','highFly',15,57,
  'Step forward from the high pulleys with one foot ahead. Hinge slightly and keep elbows soft.',
  'Draw your hands in a downward arc toward each other. Return smoothly without swinging.');
add('Cable Pullover (Supine)','pullover',74,35,
  'Lie with your head near the low pulley. Hold the bar with a slight bend in your elbows.',
  'Sweep the bar over your chest in an arc. Keep your ribs down and return only as far as comfortable.');
add('Machine Leg Extension','extension',57,19,
  'Align your knees with the machine pivot. Rest the pad just above your ankles.',
  'Extend your knees smoothly. Control the pad back down and keep your hips on the seat.');
add('Machine Leg Curl (Prone)','prone',66,128,
  'Lie face down with the pivot at your knees. Set the pad above your heels.',
  'Bend your knees to bring your heels toward your glutes. Lower slowly with hips on the pad.',15);
add('Machine Leg Press','legPress',68,34,
  'Sit with your back and pelvis on the pad. Place both feet flat on the platform.',
  'Push through your whole foot. Track your knees over your toes. Return before your hips roll up.');
add('Machine Calf Raise','calf',67,142,
  'Set the pads on your shoulders. Place the balls of both feet on the step with heels free.',
  'Rise onto your toes, pause, then lower your heels slowly. Keep your knees soft and steady.',10,3.8);
add('EZ Bar Curl','ez',35,4,
  'Take a comfortable grip on the angled sections. Keep your elbows by your ribs.',
  'Bend your elbows to lift the bar toward your shoulders. Lower without leaning back.');
add('Barbell Bicep Curl (Wide Grip)','wideCurl',23,58,
  'Grip the bar palms up, wider than your shoulders. Keep your wrists straight.',
  'Curl toward your shoulders with upper arms still. Lower smoothly without swinging.');
for(const [name,key] of [['Dumbbell Hammer Curl','hammer'],['Dumbbell Alternating Hammer Curl','altHammer'],['Dumbbell Alternating Bicep Curl','altCurl']]){
  add(name,key,34,2,
    key==='altCurl'?'Stand tall with elbows at your sides and palms facing forward.':'Hold the weights with thumbs forward. Keep your palms facing each other throughout.',
    key==='hammer'?'Curl both weights without bringing your elbows forward. Lower under control.':'Curl one dumbbell without swaying. Lower it fully before switching arms.',10,key==='hammer'?4:7.6);
}
for(const [name,key] of [['Cable Lat Pulldown (Wide Grip)','wideLat'],['Lat Pulldown','lat']]){
  add(name,key,26,144,
    'Secure your thighs under the pad. Take '+(key==='lat'?'a shoulder-width':'a wide overhand')+' grip and lift your chest.',
    'Draw your elbows down toward your sides. Bring the bar toward your upper chest and return slowly.');
}
for(const name of ['Cable Rope Face Pull','Face Pull'])add(name,'face',49,147,
  'Set the pulley near face height. Hold the rope with arms reaching forward.',
  'Pull toward your face, separating your hands beside your head. Keep your shoulders down as you return.',15);
add('Barbell Deadlift','dead',58,20,
  'Position the bar over midfoot. Hinge and bend your knees to grip just outside your legs.',
  'Brace and push the floor away. Keep the bar close as you stand. Hinge first on the way down.');
for(const [name,key] of [['Dumbbell Romanian Deadlift','rdlDB'],['Barbell Romanian Deadlift','rdl']]){
  add(name,key,65,28,
    'Stand tall with the weight close to your thighs. Keep a small bend in your knees.',
    'Reach your hips back as the weight tracks down your legs. Stop before your back rounds and drive your hips forward.');
}
add('Kettlebell Goblet Squat','goblet',47,8,
  'Hold the kettlebell close to your chest with both hands. Set your feet about shoulder width apart.',
  'Sit down between your hips with knees tracking over toes. Keep your whole foot planted as you stand.');
add('Barbell Squat','squat',46,145,
  'Rest the bar across your upper traps, clear of your neck. Brace your trunk.',
  'Bend your hips and knees together. Keep the bar over midfoot and drive through both feet to stand.');
add('Dumbbell Walking Lunge','lunge',71,25,
  'Stand tall with the weights at your sides. Step forward onto the whole foot.',
  'Lower your back knee toward the floor. Push through the front foot and step through with the other leg.',10,7.6);
add('Barbell Shoulder Press','press',40,6,
  'Hold the bar at your upper chest with forearms upright. Brace your trunk.',
  'Move your chin back slightly and press overhead. Finish over your shoulders and lower smoothly.');
add('Dumbbell Shoulder Press','pressDB',23,64,
  'Start with the weights at shoulder height. Keep your wrists over your elbows.',
  'Press overhead without leaning back. Lower with elbows slightly forward of your shoulders.');
add('Dip','dip',56,14,
  'Support yourself on parallel bars. Keep your shoulders away from your ears.',
  'Bend your elbows back to a comfortable depth. Press through the bars to rise without swinging.');
add('Pull-Up','pullup',29,156,
  'Take an overhand grip and steady your legs. Begin with long arms and engaged shoulders.',
  'Draw your elbows down and lift your chin above the bar without craning your neck. Lower under control.');

// Shared geometry. A two-link chain bends toward a pole vector while
// retaining the same bone lengths throughout a repetition.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],D=Math.PI/180;
const sum=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const sub=(a,b)=>sum(a,mul(b,-1)),mix=(a,b,t)=>sum(a,mul(sub(b,a),t));
const plus=(a,x=0,y=0,z=0)=>sum(a,[x,y,z]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.sqrt(dot(a,a)),unit=a=>mul(a,1/(len(a)||1));
const sin=a=>Math.sin(a*D),cos=a=>Math.cos(a*D),cycle=t=>(1-cos(t*360))/2;
function bend(a,b,pole,l=.31,r=.33){
  const u=unit(sub(b,a)),d=Math.min(l+r,Math.max(Math.abs(l-r)+.00001,len(sub(b,a))));
  const x=(l*l-r*r+d*d)/(2*d),v=unit(sub(pole,mul(u,dot(u,pole))));
  return sum(sum(a,mul(u,x)),mul(v,Math.sqrt(Math.max(0,l*l-x*x))));
}
const skin=0xf0c397,top=0xe4e4da,trim=0xf5b74f,hair=0x453933,shorts=0x48546a,shoes=0xe5e9e7;
const steel=0x99a7b5,plate=0x535e6c,pad=0x526275,band=0xffbc48,black=0x282e39;
const sides=[-1,1];
function pose(k,t){
  const q=cycle(t),parts=[],bounds=[],arms=[],legs=[];
  function tube(a,b,r,c,profile=null,side=null){
    if(len(sub(a,b))>.00001)parts.push({a,b,r,c,profile,side});
  }
  function oval(o,x,y,z,c,axis=Y,side=X){
    parts.push({o,x,y,z,c,axis,side});
  }
  const ball=(p,r,c)=>oval(p,r,r,r,c);
  const rod=(a,b,r=.019,c=steel)=>tube(a,b,r,c);
  function path(points,r=.018,c=steel){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c)}
  function pulley(a,b,r=.007,c=trim){
    rod(a,b,r,c);ball(a,.037,steel);ball(b,.019,trim);
  }
  function bar(o,span=.78,r=.154,ez=false,hex=false){
    const at=x=>plus(o,x);
    if(hex){
      for(const s of sides){
        path([[.5,0],[.29,.31],[-.29,.31],[-.5,0]].map(([x,z])=>plus(o,x,0,s*z)),.018);
        path([at(s*.5),at(s*span)]);
        path([plus(o,.305*s,0,-.3),plus(o,.305*s,.104,-.157),plus(o,.305*s,.104,.157),plus(o,.305*s,0,.3)],.018,trim);
      }
    }else if(ez){
      for(const s of sides)path([[0,0],[.1,0],[.25,.05],[.34,0],[span,0]].map(([x,y])=>plus(o,x*s,y-.032)),.016);
    }else rod(at(-span),at(span),.016);
    for(const s of sides){
      let w=(span-.1)*s;
      rod(at(w-.047),at(w+.047),r,plate);
      rod(at(w+s*.047),at(w+s*.052),r*.81,black);
      rod(at(w+s*.052),at(w+s*.072),r*.41,trim);
      rod(at(w+s*.07),at(span*s),.03,steel);
      bounds.push(plus(at(w),0,r),plus(at(w),0,-r));
    }
  }
  function db(o,axis=X){
    const at=d=>sum(o,mul(axis,d));
    rod(at(-.15),at(.15),.016,steel);
    for(const s of sides){
      rod(at(s*.073),at(s*.145),.083,plate);
      rod(at(s*.143),at(s*.155),.072,trim);
      rod(at(s*.155),at(s*.16),.041,black);
    }
  }
  function cushion(a,b,width=.16){
    tube(a,b,width,pad,[[0,.86,.15],[.025,1,.28],[.975,1,.28],[1,.86,.15]],a[0]===b[0]?X:Z);
  }
  function stand(a){
    const base=[a[0],.023,a[2]];rod(base,a,.034,plate);rod(plus(base,-.22),plus(base,.22),.022);
  }
  let H=[0,.95,0],angle=0,footZ=0,stance=.143,step=0,heel=0,headTilt=0;
  const flat=['chest','chestDB','close','skull','pullover'].includes(k);
  const incline=['inclineDB','incline','smith'].includes(k);
  const lat=['lat','wideLat'].includes(k);
  const bridge=k==='bridge'||k==='thrust',squat=k==='squat'||k==='goblet';
  const hinge=['dead','rdl','rdlDB','bentRow','trap'].includes(k);
  // Lower body and bench positions.
  if(flat||incline){
    H=[0,.54,.21];angle=incline?-60:-90;footZ=.74;stance=.205;
  }else if(bridge){
    angle=-55-35*q;
    H=[0,.52-.53*cos(angle),-.5-.53*sin(angle)];footZ=.46;stance=.17;headTilt=22;
    cushion([-.38,.375,-.49],[.38,.375,-.49],.15);
    stand([-.24,.37,-.49]);stand([.24,.37,-.49]);
  }else if(hinge||squat){
    const trap=k==='trap',dead=k==='dead',row=k==='bentRow';
    const d=squat?q:trap||dead?1-q:row ? .85:q;
    const a=(squat?37:trap?25:dead?19:row?13:9)*d;
    const b=(squat?91:trap?81:dead?79:row?51:35)*d;
    H=[0,.09+.43*(cos(a)+cos(b)),.43*(sin(a)-sin(b))];
    angle=(squat? (k==='goblet'?26:34):trap?42:dead?55:row?64:67)*d;
    stance=squat ? .21:.142;
  }else if(k==='prone'){
    H=[0,.65,0];angle=90;
  }else if(k==='seatedRow'||lat||k==='extension'||k==='legPress'){
    H=[0,k==='seatedRow' ? .38:.56,0];angle=k==='legPress'?-26:lat?-12:-4;
    footZ=k==='seatedRow' ? .78:.45;
    const seat=plus(H,0,-.144);
    cushion(plus(seat,0,0,-.18),plus(seat,0,0,.35),.202);stand(seat);
    if(k==='legPress'||k==='extension'){
      const a=plus(H,0,-.05,-.14);cushion(a,plus(a,0,.68*cos(angle),.68*sin(angle)),.19);
    }
    if(lat)rod([-.23,.688,.29],[.23,.688,.29],.065,pad);
  }else if(k==='pullup'){
    H=[0,1.08+.49*q,-.09-.07*q];angle=-6;
  }else if(k==='dip'){
    H=[0,1.16-.265*q,.035];angle=8+15*q;
  }else if(k==='calf'){
    H=[0,1.085+.109*q,0];heel=-10+50*q;
    rod([-.32,.137,.156],[.32,.137,.156],.066,pad);
  }else if(k==='oneRow'){
    H=[0,.93,0];angle=78;
    cushion([-.14,.455,-.63],[-.14,.455,.99]);stand([-.14,.455,-.44]);stand([-.14,.455,.61]);
  }else if(k==='lunge'){
    const p=t*2%1, lead=t<.5?1:-1;
    const ease=v=>cycle(.5*Math.min(1,Math.max(0,v)));
    const down=cycle(Math.max(0,Math.min(1,(p-.19)/.62)));
    const travel=ease(p/.35),follow=ease((p-.65)/.35);
    const stride=.802*(travel-follow);
    H=[0,.95-.136*stride-.30*down,0];angle=8*down;
    step=lead*stride*.5;footZ=.076*(cycle(Math.min(1,p/.35))-cycle(Math.max(0,(p-.65)/.35)));
    // The camera follows the hips while the two feet alternate.

  }else if(['highFly','midFly','overhead'].includes(k)){
    step=.205;H[1]=.906;angle=k==='highFly'?14:8;
  }else if(k==='pressdown')angle=8;
  const up=[0,cos(angle),sin(angle)],front=[0,-sin(angle),cos(angle)];
  const rel=(p,x,y,z)=>sum(plus(p,x),sum(mul(up,y),mul(front,z)));
  const body=(x,y,z)=>rel(H,x,y,z), S=body(0,.53,0);
  if(flat||incline){
    const a=body(0,0,-.145);
    cushion(a,body(0,.875,-.145));cushion(a,plus(a,0,0,.29));
    stand(a);stand(body(0,.64,-.145));
  }
  if(k==='prone'){
    cushion([0,.49,-.423],[0,.49,.61]);stand([0,.49,-.28]);stand([0,.49,.51]);
  }
  for(const s of sides){
    const hip=plus(H,.104*s);
    let foot=[stance*s,.092,footZ+s*step],knee,toe=heel;
    if(k==='calf')foot=[.14*s,H[1]-.852,.15-.15*cos(heel)];
    if(k==='lunge'){
      const p=t*2%1,lead=t<.5?1:-1;
      toe=s===-lead?41*Math.min(1,Math.abs(step)*4):0;
      foot[1]+=.138*sin(toe)+(s===lead&&p<.295 ? .064*cycle(p/.295):s!==lead&&p>.71 ? .051*cycle((p-.71)/.29):0);
    }
    if(k==='extension'||k==='prone'){
      const dir=k==='extension'?1:-1, a=k==='extension'?86*q:96*q;
      knee=plus(hip,0,0,.43*dir);
      foot=plus(knee,0,dir===1?-.43*cos(a):.43*sin(a),dir===1 ? .43*sin(a):-.43*cos(a));
      toe=dir===1?-a:90+a;
      const roller=plus(mix(knee,foot,.88),0,dir===1 ? .09*sin(a):.09*cos(a),dir===1 ? .09*cos(a):.09*sin(a));
      const edge=[s*.242,roller[1],roller[2]],pivot=[s*.242,knee[1],knee[2]];
      rod(edge,[0,...edge.slice(1)],.054,black);rod(edge,pivot,.018,steel);ball(pivot,.036,trim);
      rod(pivot,plus(pivot,0,-.16,-.115*dir),.023,plate);
    }
    if(k==='legPress'){
      foot=[s*.16,.785+.199*q,.52+.221*q];toe=-126;
      knee=bend(hip,foot,[s*.042,1,-.6],.432,.432);
      const center=plus(foot,-s*.16,.153,.082);
      if(s===1)cushion(plus(center,0,.205,-.154),plus(center,0,-.205,.154),.31);
      rod([s*.335,.71,.36],[s*.335,1.32,.997],.019);rod(center,plus(center,s*.355),.034,plate);
    }
    if(k==='pullup'||k==='dip'){
      knee=plus(hip,0,-.423,.065);foot=plus(knee,0,-.206,-.376);toe=64;
    }
    if(k==='oneRow'){
      if(s<0){knee=plus(hip,0,-.359,-.234);foot=plus(knee,0,.04,-.425);toe=77}
      else foot=[.255,.093,-.096];
    }
    if(squat||hinge)knee=bend(hip,foot,[s*(squat ? .15:.025),0,1],.432,.432);
    knee??=bend(hip,foot,[s*.038,0,1],.432,.432);
    legs.push({hip,knee,foot,toe,s});
    bounds.push(foot,knee);
  }

  // Shoulders, elbows, grips and equipment. Where the hand is fixed by
  // the machine or bar, solve the elbow instead of rotating the weight.
  let load,handle,barWidth=.78,barRadius=.15;
  for(const s of sides){
    const A=plus(S,.194*s);
    let E=plus(A,.018*s,-.308,.015),B=plus(E,.032*s,-.325,.048);
    if(['internal','external'].includes(k)&&s>0){
      const ext=k==='external',a=ext?-35+94*q:53-88*q;
      E=plus(A,.012,-.31,0);B=plus(E,.33*sin(a),0,.33*cos(a));
      const anchor=[ext?-.77:.9,E[1],.16];
      pulley(anchor,B,ext ? .012:.008);rod(plus(anchor,0,-.24),plus(anchor,0,.24),.025,plate);
      bounds.push(anchor);
    }else if(k==='apart'||k==='ytw'){
      const j=Math.min(2,Math.floor(t*3)),p=k==='apart'?q:cycle(t*3);
      const target=k==='apart'?[s*.614,0,.144]:[[s*.38,.48,.135],[s*.617,0,.135],[s*.36,.124,.11]][j];
      const d=mix([s*.018,k==='apart'?0:-.09,.624],target,p);
      B=sum(A,mul(unit(d),.628+(len(target)-.628)*p));
      E=bend(A,B,k==='ytw'&&j===2?mix([s*.45,-.68,-1],[s*.3,-1,-.35],p):[s*.45,-.68,-1]);
      if(k==='ytw')pulley([s*.095,1.39,1.08],B,.009);
      if(s>0&&k==='apart')rod([-B[0],B[1],B[2]],B,.014,band);
    }else if(hinge){
      const row=k==='bentRow',dbs=k==='rdlDB',hex=k==='trap';
      const x=hex ? .305:dbs ? .225:.24;
      const z=hex ? .015:.148;
      const dz=z-A[2],dy=Math.sqrt(.64**2-(x-.194)**2-dz**2);
      B=[x*s,A[1]-dy,z];
      if(row)B=mix(plus(A,s*.041,-.632,0),body(s*x,.296,.151),q);
      E=bend(A,B,[s*.27,0,-1]);
      if(dbs)db(B);else{load=plus(B,-x*s,hex?-.104:0);barRadius=row ? .135:.221;barWidth=hex ? .767:.824}
    }else if(bridge){
      B=body(.224*s,.025,.15);
      E=bend(A,B,[s,-1,.2]);
      if(k==='thrust'){load=body(0,.025,.15);barRadius=.187}
      else {B=plus(A,s*.195,0,.05);E=plus(A,s*.27,-.10,-.116);B=plus(E,s*.04,.056,.316)}
    }else if(['chest','chestDB','close'].includes(k)||incline){
      const dumb=k.endsWith('DB'),close=k==='close',smith=k==='smith';
      const x=close ? .094:dumb ? .404-.235*q:incline ? .396:.374;
      const z=smith ? .147:(incline ? .161:close ? .247:.19)*(1-q);
      const h=close ? .183:incline ? .163:.162;
      const rise=h+q*(Math.sqrt(.634**2-(x-.194)**2-z**2)-h);
      B=plus(A,s*(x-.194),rise,z);
      E=bend(A,B,[s*(close ? .205:incline?1.21:.98),-.2,incline ? .842:1]);
      if(dumb||close)db(B,close?Z:unit([1,0,-s*.36]));else load=plus(B,-s*x);
      if(smith)rod([s*.556,0,A[2]+z],[s*.556,1.75,A[2]+z],.022,steel);
    }else if(k==='skull'){
      E=plus(A,0,.302,-.068);
      const b=-10-99*q;
      B=plus(E,0,.33*cos(b),.33*sin(b));
      load=plus(B,-s*.194);barWidth=.55;barRadius=.092;
    }else if(k==='pullover'){
      const b=-69+94*q;
      B=plus(A,0,.624*cos(b),.624*sin(b));
      E=bend(A,B,[s,-.3,.1]);
      handle=plus(B,-.194*s);barWidth=.288;
      if(s>0)pulley([0,.144,-1.36],handle);
    }else if(k==='oneRow'||k==='seatedRow'){
      if(k==='oneRow'){
        B=s<0?[-.155,.55,.875]:mix(plus(A,.042,-.635),body(.246,.267,.078),q);
        if(s>0)db(B,Z);
      }else{
        B=plus(A,-s*.095,-.12-q*.105,.614-.409*q);
        handle=plus(B,-.099*s);barWidth=.137;
        if(s>0)pulley([0,.58,1.099],handle);
        rod([s*.223,.052,.818],[s*.056,.052,.818],.043,pad);
      }
      E=bend(A,B,k==='oneRow'&&s>0?[s*.084,1,-.483]:[.37*s,-.5,-1]);
    }else if(k==='lateral'||k==='sideCable'&&s===1){
      const cable=k==='sideCable',b=(cable?-14:9)+(cable?103:80)*q;
      E=sum(A,mul(unit([s*.307*sin(b),-.303*cos(b),cable ? .098*(1-q)+.042:.04]),.311));
      B=plus(E,.31*s*sin(b-5),-.306*cos(b-5),.116);
      if(cable)pulley([-.615,.134,.203],B);else db(B,Z);
    }else if(k==='overhead'){
      E=plus(A,-s*.04,.306,.028);
      const b=-135+139*q;
      B=plus(E,s*.021,.33*cos(b),.33*sin(b));
      const v=plus(B,-B[0],-.109,-.191);
      rod(B,v,.015,trim);if(s>0)pulley([0,.158,-.62],v);
    }else if(k==='pressdown'){
      E=plus(A,.013*s,-.301,-.067);
      const b=102-89*q;
      B=plus(E,s*(-.106+.115*q),-.317*cos(b),.319*sin(b));
      const v=plus(B,-B[0],Math.sqrt(.254**2-B[0]**2),.025);
      rod(B,v,.016,trim);if(s>0)pulley([0,1.991,.585],v);
    }else if(['highFly','midFly'].includes(k)){
      const b=77-91*q, a=k==='highFly'?-14+54*q:5;
      B=plus(A,s*.612*sin(b)*cos(a),-.612*sin(a),.612*cos(b)*cos(a));
      E=bend(A,B,[s,-.44,-.33]);
      pulley([s*1.08,k==='highFly'?1.96:1.387,-.452],B);
    }else if(['extension','legPress'].includes(k)){
      B=plus(H,s*.242,-.028,.149);E=bend(A,B,[s*.5,0,-1]);
      rod(plus(B,0,0,-.158),plus(B,0,0,.094),.024);
    }else if(k==='prone'){
      B=plus(A,s*.058,-.358,.322);E=bend(A,B,[s*.4,-1,-.5]);
      rod(plus(B,-B[0]),plus(B,s*.048),.02);
    }else if(k==='calf'){
      const a=plus(A,-s*.071,.092);
      rod(plus(a,0,0,-.128),plus(a,0,0,.131),.053,plate);
      B=plus(a,s*.089,-.042,.218);E=bend(A,B,[s*.2,-1,.5]);
      path([plus(a,0,0,.127),B,plus(B,0,-.105)]);
      rod([.255*s,.08,-.136],[.255*s,1.98,-.136],.02,steel);
      rod(plus(a,0,0,-.128),[.255*s,a[1],-.136],.032,plate);
    }else if(['wideCurl','ez','hammer','altHammer','altCurl'].includes(k)){
      const p=k.startsWith('alt')?(s===1?cycle(Math.min(1,t*2)):cycle(Math.max(0,t*2-1))):q;
      const b=9+131*p,w=k==='wideCurl' ? .325:k==='ez' ? .199:.273;
      E=plus(A,s*.036,-.306,.021);
      const r=Math.sqrt(.33**2-(w-.23)**2);
      B=[s*w,E[1]-r*cos(b),E[2]+r*sin(b)];
      if(k==='ez'||k==='wideCurl'){load=plus(B,-w*s);barRadius=.098;barWidth=.56}
      else db(B,k==='altCurl'?X:[0,sin(b),cos(b)]);
    }else if(lat||k==='pullup'){
      const pull=k==='pullup',x=k==='wideLat' ? .449:pull ? .354:.247;
      B=pull?[s*x,2.2,0]:plus(A,s*(x-.194),Math.sqrt(.63**2-(x-.194)**2-.19**2)*(1-q)-.024*q,.196);
      E=bend(A,B,[s*(k==='lat' ? .32:1),-1.42,-.39]);
      handle=plus(B,-s*x);barWidth=.549;
      if(lat&&s>0)pulley([0,2.009,.08],handle);
      if(pull)rod(plus(handle,s*.515),plus(handle,s*.515,.215),.022,plate);
    }else if(k==='face'){
      B=plus(A,s*(-.098+.183*q),.091+.112*q,.621-.478*q);
      E=bend(A,B,[s,-.4,-.31]);
      const v=plus(B,-B[0],-.022,Math.sqrt(.371**2-B[0]**2));
      rod(B,v,.015,trim);if(s>0)pulley([0,1.667,1.201],v);
    }else if(k==='goblet'){
      const v=body(0,.408,.244);
      B=plus(v,.084*s,.041,0);E=bend(A,B,[s*.27,-1,.23]);
      if(s>0){ball(plus(v,0,-.055),.107,plate);path([plus(v,-.08),plus(v,-.08,.118),plus(v,.08,.118),plus(v,.08)],.018,trim)}
    }else if(k==='squat'){
      load=body(0,.573,-.091);B=plus(load,s*.361);
      E=bend(A,B,[s*.59,-1,-.4]);
    }else if(k==='dip'){
      B=[s*.275,1.065,0];E=bend(A,B,[s*.189,.04,-1]);
      rod(plus(B,0,0,-.477),plus(B,0,0,.35),.025,trim);
      rod(plus(B,0,0,-.449),[s*.275,0,-.449],.032,plate);
    }else if(k==='press'||k==='pressDB'){
      const dbl=k==='pressDB',x=dbl ? .436-.207*q:.323;
      const h=dbl ? .16:.109;
      B=plus(A,s*(x-.194),h+(.62-h)*q,dbl ? .105-.079*q:.174*(1-q*q*q));
      E=bend(A,B,[s*.078,-1,.014]);if(dbl)db(B);else load=plus(B,-x*s);
    }else if(k==='lunge')db(B,Z);
    arms.push({s,A,E,B});bounds.push(A,E,B);
  }
  if(handle)rod(plus(handle,-barWidth),plus(handle,barWidth),.018,steel);
  if(load){
    bar(load,barWidth,barRadius,k==='ez',k==='trap');
    if(k==='thrust')rod(plus(load,-.174),plus(load,.174),.057,black);
  }

  // Athlete. Lofted profiles give each limb a distinct joint, muscle and taper.
  tube(body(0,-.05,0),body(0,.579,0),.176,top,[
    [0,.79,.58],[.27,.77,.57],[.44,.8,.59],[.66,.992,.68],
    [.803,1.11,.705],[.89,1.12,.644],[.965,.97,.538],[1,.484,.43]],X);
  tube(body(0,-.084,0),body(0,.087,0),.16,shorts,[
    [0,.79,.65],[.44,1.041,.757],[1,.946,.68]],X);
  tube(body(0,.079,0),body(0,.099,0),.148,black,[[0,1,.721],[1,1,.73]],X);
  tube(body(0,.542,0),body(0,.693,.015),.067,skin);
  tube(body(0,.562,0),body(0,.58,0),.091,trim);
  const headUp=[0,cos(angle+headTilt),sin(angle+headTilt)],face=cross(X,headUp);
  const head=sum(body(0,.62,.017),mul(headUp,.127));
  const skull=(x,y,z)=>sum(sum(plus(head,x),mul(headUp,y)),mul(face,z));
  tube(skull(0,-.126,.016),skull(0,.121,.016),.091,skin,[
    [0,.43,.49],[.15,.743,.799],[.41,.939,1.034],[.683,1,1.04],[.91,.8,.79],[1,.39,.45]],X);
  oval(skull(0,.069,-.006),.096,.078,.109,hair,headUp);
  oval(skull(0,.011,-.043),.092,.092,.073,hair,headUp);
  oval(skull(0,-.022,.106),.016,.026,.021,skin,headUp);
  for(const s of sides){
    oval(skull(.087*s,-.015,0),.013,.025,.019,skin,headUp);
    oval(skull(.038*s,.002,.101),.015,.005,.005,hair,headUp);
    // Gold piping along the tank.
    rod(body(.125*s,.122,.053),body(.166*s,.412,.079),.009,trim);
    rod(body(.128*s,.119,-.047),body(.165*s,.404,-.073),.009,trim);
  }
  for(const {A,E,B,s} of arms){
    ball(A,.077,skin);
    tube(A,E,.068,skin,[[0,1,1],[.2,1.06,1.06],[.34,.887,.85],[.57,.94,.93],[.9,.668,.653],[1,.644,.636]]);
    ball(E,.044,skin);
    tube(E,B,.054,skin,[[0,.809,.79],[.235,.98,1],[.666,.652,.677],[.814,.59,.58],[1,.55,.55]]);
    rod(mix(E,B,.714),mix(E,B,.81),.036,black);
    rod(mix(E,B,.785),mix(E,B,.82),.037,trim);
    const wrist=unit(sub(B,E));
    oval(B,.049,.064,.046,skin,wrist,Z);
    const underhand=['skull','ez','wideCurl','altCurl'].includes(k);
    const neutral=['hammer','altHammer','close','lunge','face','internal','external','pressdown','overhead','trap','oneRow','seatedRow','ytw','midFly','highFly'].includes(k);
    const side=neutral?unit(cross(X,wrist)):mul(X,(underhand?1:-1)*s);
    oval(sum(sum(B,mul(wrist,-.013)),mul(side,.04)),.022,.037,.018,skin,wrist,side);
  }
  for(const {hip,knee,foot,toe,s} of legs){
    tube(hip,knee,.09,skin,[[0,.97,1.1],[.49,.91,1],[.767,.73,.79],[1,.61,.61]]);
    tube(hip,mix(hip,knee,.597),.098,shorts,[[0,1,1.067],[.55,1.01,1.063],[1,.892,.935]]);
    rod(mix(hip,knee,.567),mix(hip,knee,.601),.092,trim);
    ball(knee,.057,skin);
    tube(knee,foot,.066,skin,[[0,.83,.83],[.315,1,1.014],[.452,.962,.952],[.79,.59,.58],[1,.52,.57]]);
    rod(mix(knee,foot,.731),foot,.046,shoes);
    const u=[0,cos(toe),sin(toe)],v=cross(X,u);
    const shoe=(y,z)=>sum(sum(foot,mul(u,y)),mul(v,z));
    oval(shoe(-.026,.051),.061,.054,.139,shoes,u);
    oval(shoe(-.065,.062),.066,.026,.153,black,u);
    oval(shoe(-.054,.064),.066,.018,.154,trim,u);
    bounds.push(shoe(-.069,.203));
  }
  bounds.push(skull(0,.136,0),H);
  return {parts,bounds,arms,legs,head,H,S};
}

// Orthographic cameras and a small depth-buffered mesh renderer. No
// remote media, texture downloads or hardware acceleration required.
const frames=new Map();
const closeUp=['external','internal','apart','face','ytw','pressdown','overhead','altHammer','altCurl','wideCurl','ez','hammer','lateral','sideCable','press','pressDB','highFly','midFly'];
function camera(g,alt,aspect){
  const id=g.key+'-'+alt+'-'+aspect;
  if(frames.has(id))return frames.get(id);
  const yaw=alt?g.alt:g.yaw,pitch=alt?g.pitch*.55:g.pitch;
  const side=[cos(yaw),0,-sin(yaw)],view=[cos(pitch)*sin(yaw),sin(pitch),cos(pitch)*cos(yaw)],up=cross(view,side);
  const project=p=>[dot(p,side),dot(p,up),dot(p,view)];
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
  for(let i=0;i<12;i++){
    const {bounds,H,arms,head}=pose(g.key,i/12);
    const pts=closeUp.includes(g.key)?[head,H,...bounds.slice(4,-4),...bounds.slice(-2)]:bounds;
    for(const p of pts){
      const [x,y]=project(p);
      left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);
    }
  }
  const span=Math.max(top-bottom+.225,(right-left+.295)/aspect);
  const cam={project,view,up,side,span,x:(right+left)/2,y:(top+bottom)/2};
  frames.set(id,cam);return cam;
}
const rings=new Map(),buffers=new WeakMap();
function circle(n){
  if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[cos(i*360/n),sin(i*360/n)]));
  return rings.get(n);
}
const roundShape=[[0,.018,.018],[.06,.47,.47],[.2,.8,.8],[.365,.963,.963],[.5,1,1],[.635,.963,.963],[.8,.8,.8],[.94,.47,.47],[1,.018,.018]];
const basicShape=[[0,1,1],[1,1,1]];
function draw(canvas,g,t=0,alt=false){
  const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
  if(!ctx)return;
  const cam=camera(g,alt,w/h),zoom=h/cam.span;
  const {parts}=pose(g.key,t);
  let buf=buffers.get(canvas);
  if(!buf||buf.image.width!==w||buf.image.height!==h){
    const image=ctx.createImageData(w,h);
    buf={image,depth:new Float32Array(w*h),pixels:new Uint32Array(image.data.buffer)};
    buffers.set(canvas,buf);
  }
  const {depth,pixels,image}=buf;
  depth.fill(-Infinity);pixels.fill(0);
  const eye=cam.view,light=unit(sum(sum(mul(cam.side,-.53),mul(cam.up,.77)),mul(eye,.54)));
  function shade(n){
    const sun=Math.max(0,dot(n,light)),edge=1-Math.abs(dot(n,eye));
    return .52+.565*sun+.145*edge*edge;
  }
  function point(p,l=1){
    const [x,y,z]=cam.project(p);
    return [(x-cam.x)*zoom+w/2,(cam.y-y)*zoom+h/2,z,l];
  }
  // Barycentric depth and light interpolation, clipping to the canvas.
  let red,green,blue;
  function triangle(a,b,c){
    const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx;
    if(Math.abs(det)<.00001)return;
    const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],c[0]));
    const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.max(a[1],b[1],c[1]));
    const dx=cy/det,dy=-by/det,bz=b[2]-a[2],cz=c[2]-a[2],bl=b[3]-a[3],cl=c[3]-a[3];
    for(let y=y0;y<=y1;y++){
      let u=((x0-a[0])*cy-(y-a[1])*cx)/det,v=((y-a[1])*bx-(x0-a[0])*by)/det;
      for(let x=x0,index=y*w+x;x<=x1;x++,index++,u+=dx,v+=dy){
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const z=a[2]+u*bz+v*cz;
        if(z<depth[index])continue;
        depth[index]=z;
        const l=a[3]+u*bl+v*cl;
        pixels[index]=0xff000000|(Math.min(255,blue*l)<<16)|(Math.min(255,green*l)<<8)|Math.min(255,red*l);
      }
    }
  }
  for(const part of parts){
    let {a,b,r,c,profile,side}=part;
    if(part.o){
      const v=mul(part.axis,part.y);
      a=sub(part.o,v);b=sum(part.o,v);r=part.x;profile=roundShape;
    }
    const dir=unit(sub(b,a)),length=len(sub(b,a));
    if(!side||Math.abs(dot(dir,side))>.985)side=Math.abs(dir[0])<.9?X:Z;
    const front=unit(cross(side,dir)),right=cross(dir,front);
    const rad=part.o?part.z:r;
    profile=profile||basicShape;
    const n=h<145?8:r<.03?7:14,cs=circle(n);
    red=c>>16;green=c>>8&255;blue=c&255;
    let prev=null;
    for(let j=0;j<profile.length;j++){
      const [d,wid,dep]=profile[j],p=mix(a,b,d);
      const lo=profile[Math.max(0,j-1)],hi=profile[Math.min(profile.length-1,j+1)];
      const slope=(lo[1]-hi[1])*r/((hi[0]-lo[0])*length);
      const row=[];
      for(let i=0;i<n;i++){
        const [u,v]=cs[i];
        const normal=unit(sum(sum(mul(right,u),mul(front,v*r*wid/(rad*dep))),mul(dir,slope)));
        const pos=sum(p,sum(mul(right,u*r*wid),mul(front,v*rad*dep)));
        row.push(point(pos,shade(normal)));
      }
      if(prev){
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          triangle(prev[i],row[i],row[k]);triangle(prev[i],row[k],prev[k]);
        }
      }
      if(j===0||j===profile.length-1){
        const l=shade(mul(dir,j===0?-1:1)),center=point(p,l);
        const cap=row.map(p=>[p[0],p[1],p[2],l]);
        for(let i=0;i<n;i++)triangle(center,cap[i],cap[(i+1)%n]);
      }
      prev=row;
    }
  }
  ctx.putImageData(image,0,0);
}
return {library,draw,pose,camera};
})();
if(typeof module!=='undefined')module.exports=Guides;
