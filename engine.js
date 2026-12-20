/* ============================================================
   Myeongni calendar engine (engine.js) — English build
   Reuses the verified calculation core from saju-2027 (flady4/saju-2027).
   Lunar data 1901–2049 · solar-term based pillars · Ten Gods · branch/stem relations
   (No personal data: everything is calculated in the browser only)
   ============================================================ */
/* ============================================================
   Heavenly Stems · Earthly Branches · Five Elements
   ============================================================ */
const GAN=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'];
const GAN_H=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const ZHI=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const ZHI_H=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const ANIMAL=['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'];
const GAN_EL=[0,0,1,1,2,2,3,3,4,4];          // 0 Wood 1 Fire 2 Earth 3 Metal 4 Water
const ZHI_EL=[4,2,0,0,2,1,1,2,3,3,2,4];
const EL=['Wood','Fire','Earth','Metal','Water'];
const EL_H=['木','火','土','金','水'];
const EL_CLS=['mok','hwa','to','geum','su'];
const EL_HEX=['#4a7259','#ac3f2c','#a8813a','#71766f','#39587a'];
const EL_SHAPE=['Tree','Flame','Soil','Metal','Water'];
const EL_LUCK=[
  {c:'Teal · Leaf green',n:'3 · 8',d:'East',act:'Open the window in the morning and let fresh air in'},
  {c:'Red · Orange',n:'2 · 7',d:'South',act:'Spend time in sunlight and keep your body warm'},
  {c:'Yellow · Beige',n:'5 · 10',d:'Center · nearby ground',act:'Eat at regular hours and walk with your feet on the ground'},
  {c:'White · Silver',n:'4 · 9',d:'West',act:'Tidy up, clean, and finish the paperwork you put off'},
  {c:'Black · Navy',n:'1 · 6',d:'North',act:'Drink water often and let late-night thoughts flow away'}
];
const mod=(a,n)=>((a%n)+n)%n;
const saeng=e=>(e+1)%5;      // 목생화 화생토 토생금 금생수 수생목
const geuk=e=>(e+2)%5;       // 목극토 화극금 토극수 금극목 수극화

/* ============================================================
   음력 데이터 (1901–2049, 1년 = 4글자: 윤달 1 + 월길이 12/13비트 3)
   ============================================================ */
const LUN_LEAP="00500400206005002070050040020600500307006004002070050030800600400307005004080060040a006005003080050040020700500309005004002060050030b0060050020700500";
const LUN_MASK="1g22w54ei18r23f47q12i28p4lu1g25d12792173ob23x12i2952ax5ea2oi2lh5711ue0j94a51ck2p55ua2vm2li10n21j3p22561ck2w91ft4gj23710r21n1v12965ec2as28958z23946j10t23x48a2pe2p05s92mi59123a11y2452511ci2w52w52tm2hi23f47q12i28p4lu1g21et4ej2173or0j112j2952p52oi5d12lh57121i0ja4a51ck2p55ua2vm2li21i21j3p228q1ck2x51ft1ar46f10r21n47u0oa5ed2as28958z23910t21p23x4a215e2p15sa2mi23946l11y2454a21ci2w52w52tm2hi2hn1222512954lu1g22794ej2170x712312l2955ea2oi5r92lh2194310ja14l";
const LUN_BASE=[1901,2,19];   // 음력 1901-01-01
const B36="0123456789abcdefghijklmnopqrstuvwxyz";
function lunMonths(y){
  const i=y-1901;
  const lm=parseInt(LUN_LEAP[i],36);
  let bits=0;
  for(let k=0;k<3;k++) bits=bits*36+parseInt(LUN_MASK[i*3+k],36);
  const out=[];
  for(let m=1;m<=12;m++){ out.push([m,false]); if(m===lm) out.push([m,true]); }
  return {lm,bits,out};
}
function lunYearDays(y){
  const {out,bits}=lunMonths(y);
  let s=0; for(let j=0;j<out.length;j++) s+=((bits>>j)&1)?30:29;
  return s;
}
function baseDate(){ return new Date(LUN_BASE[0],LUN_BASE[1]-1,LUN_BASE[2]); }
function lunarToSolar(y,m,d,leap){
  if(y<1901||y>2049) return null;
  const {out,bits}=lunMonths(y);
  let idx=-1;
  for(let j=0;j<out.length;j++) if(out[j][0]===m&&out[j][1]===!!leap) idx=j;
  if(idx<0) return null;
  const len=((bits>>idx)&1)?30:29;
  if(d<1||d>len) return null;
  let off=0;
  for(let k=1901;k<y;k++) off+=lunYearDays(k);
  for(let j=0;j<idx;j++) off+=((bits>>j)&1)?30:29;
  const b=baseDate();
  return new Date(b.getFullYear(),b.getMonth(),b.getDate()+off+d-1);
}
function lunarMonthLen(y,m,leap){
  const {out,bits}=lunMonths(y);
  for(let j=0;j<out.length;j++) if(out[j][0]===m&&out[j][1]===!!leap) return ((bits>>j)&1)?30:29;
  return 0;
}
function solarToLunar(y,m,d){
  const t=new Date(y,m-1,d), b=baseDate();
  let days=Math.round((t-b)/86400000);
  if(days<0) return null;
  let ly=1901;
  while(ly<=2049&&days>=lunYearDays(ly)){ days-=lunYearDays(ly); ly++; }
  if(ly>2049) return null;
  const {out,bits}=lunMonths(ly);
  for(let j=0;j<out.length;j++){
    const L=((bits>>j)&1)?30:29;
    if(days<L) return {y:ly,m:out[j][0],d:days+1,leap:out[j][1]};
    days-=L;
  }
  return null;
}

/* ============================================================
   천문 : 태양황경 · 절기 · 사주 사주(四柱)
   ============================================================ */
const RAD=Math.PI/180;
function jdn(y,m,d){
  const a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;
}
function sunLong(jd){
  const T=(jd-2451545.0)/36525.0;
  const L0=280.46646+36000.76983*T+0.0003032*T*T;
  const M=(357.52911+35999.05029*T-0.0001537*T*T)*RAD;
  const C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(M)
        +(0.019993-0.000101*T)*Math.sin(2*M)
        +0.000289*Math.sin(3*M);
  const om=(125.04-1934.136*T)*RAD;
  return mod(L0+C-0.00569-0.00478*Math.sin(om),360);
}
// 분 단위 현지시각 → JD (KST = UTC+9 항상 적용)
function jdLocal(y,mo,d,mins){ return jdn(y,mo,d)-0.5+(mins-540)/1440; }
function difDeg(L,deg){ let x=mod(L-deg,360); return x>180?x-360:x; }
function findTerm(year,guessMonth,guessDay,deg){
  let a=jdLocal(year,guessMonth,guessDay,0)-4, b=a+9;
  const f=jd=>difDeg(sunLong(jd),deg);
  if(f(a)>0){ for(let i=0;i<24;i++){ a-=1; if(f(a)<0) break; } }
  for(let i=0;i<48;i++){ const m=(a+b)/2; if(f(m)<0) a=m; else b=m; }
  return (a+b)/2;
}
const TERM_GUESS=[[2,4],[3,6],[4,5],[5,6],[6,6],[7,7],[8,8],[9,8],[10,8],[11,7],[12,7],[1,6]];
const TERM_NAME=['Ipchun','Gyeongchip','Cheongmyeong','Ipha','Mangjong','Soseo','Ipchu','Baekro','Hanro','Ipdong','Daeseol','Sohan'];
const jcCache={};
function ipchun(year){
  if(jcCache[year]===undefined) jcCache[year]=findTerm(year,2,4,315);
  return jcCache[year];
}
// 절입 날짜(현지) 반환
function termDateOf(k, sajuYear){
  const [gm,gd]=TERM_GUESS[k];
  const y=sajuYear+(k===11?1:0);
  const jd=findTerm(y,gm,gd,(315+30*k)%360);
  const z=jd+0.5+9/24, Z=Math.floor(z), F=z-Z;
  let A=Z; if(Z>=2299161){ const al=Math.floor((Z-1867216.25)/36524.25); A=Z+1+al-Math.floor(al/4); }
  const B=A+1524, C=Math.floor((B-122.1)/365.25), D=Math.floor(365.25*C), E=Math.floor((B-D)/30.6001);
  const dd=B-D-Math.floor(30.6001*E)+F;
  const mo=E<14?E-1:E-13, yy=mo>2?C-4716:C-4715;
  const day=Math.floor(dd), hh=(dd-day)*24;
  return {y:yy,m:mo,d:day,h:Math.floor(hh),min:Math.round((hh%1)*60)};
}

function calcSaju(y,m,d,mins,hasTime){
  const jd=jdLocal(y,m,d,mins);
  const sy = jd < ipchun(y) ? y-1 : y;                 // 입춘 기준 년주
  const ys=mod(sy-4,10), yb=mod(sy-4,12);
  const L=sunLong(jd);
  const k=mod(Math.floor(mod(L-315,360)/30),12);       // 0=인월
  const ms=(ys%5)*2+2+k, mStem=mod(ms,10), mBranch=(2+k)%12;
  const di=mod(jdn(y,m,d)+49,60), dStem=di%10, dBranch=di%12;
  let hStem=null,hBranch=null;
  if(hasTime){ hBranch=Math.floor(mod(Math.floor(mins/60)+1,24)/2); hStem=mod((dStem%5)*2+hBranch,10); }
  const pillars=[
    {label:'Year',stem:ys,branch:yb,hanja:true},
    {label:'Month',stem:mStem,branch:mBranch},
    {label:'Day',stem:dStem,branch:dBranch},
    hasTime?{label:'Hour',stem:hStem,branch:hBranch}:{label:'Hour',unknown:true}
  ];
  const counts=[0,0,0,0,0];
  pillars.forEach(p=>{ if(!p.unknown){ counts[GAN_EL[p.stem]]++; counts[ZHI_EL[p.branch]]++; } });
  return {sy,ys,yb,mStem,mBranch,dStem,dBranch,hStem,hBranch,hasTime,pillars,counts,
          mKey:k,animal:ANIMAL[yb],jd,
          gz:(g,b)=>GAN[g]+ZHI[b]};
}
const gz=(gs,gb)=>GAN[gs]+ZHI[gb];
const gzH=(gs,gb)=>GAN_H[gs]+ZHI_H[gb];

/* 십신 */
function tenGod(dayS,otherS){
  const a=GAN_EL[dayS], b=GAN_EL[otherS];
  const same=(dayS%2)===(otherS%2);
  if(a===b) return same?'비견':'겁재';
  if(saeng(a)===b) return same?'식신':'상관';
  if(geuk(a)===b) return same?'편재':'정재';
  if(geuk(b)===a) return same?'편관':'정관';
  return same?'편인':'정인';
}

/* ============================================================
   관계 · 궁합
   ============================================================ */
const YUKHAP=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
const CHUNG=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
const SAMHAP=[[8,0,4],[11,3,7],[2,6,10],[5,9,1]];
const HYUNG=[[2,5,8],[1,10,7],[0,3]];
const PA=[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]];
const HAE=[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]];
const GAN_HAP=[[0,5],[1,6],[2,7],[3,8],[4,9]];
const GAN_CHUNG=[[0,6],[1,7],[2,8],[3,9]];
const inPairs=(arr,a,b,allowSame)=>arr.some(g=>g.indexOf(a)>=0&&g.indexOf(b)>=0)&&(allowSame||a!==b);

function jiRel(a,b){
  if(inPairs(YUKHAP,a,b))  return {t:'육합',s:30,n:'Six Harmony',m:'Attraction',d:'Born positions that hold each other exactly' };
  if(inPairs(SAMHAP,a,b))  return {t:'삼합',s:26,n:'Three Harmony',m:'Harmony',d:'Two energies flowing in the same direction, meeting' };
  if(a===b)                return {t:'동일',s:18,n:'Same Branch',m:'Alike',d:'The same grain — comfortable, though with little change' };
  if(inPairs(CHUNG,a,b))   return {t:'충',s:4,n:'Clash',m:'Friction',d:'Head-on collision, but just as much spark' };
  if(inPairs(HYUNG,a,b,true))   return {t:'형',s:9,n:'Punishment',m:'Tension',d:'Two edges polishing each other — easy to clash' };
  if(inPairs(PA,a,b))      return {t:'파',s:8,n:'Break',m:'Misalignment',d:'Small misalignments pile up easily' };
  if(inPairs(HAE,a,b))     return {t:'해',s:11,n:'Harm',m:'Misunderstanding',d:'Words get passed along the wrong way' };
  return {t:'무난',s:15,n:'Neutral',m:'Calm',d:'Flows smoothly without friction' };
}
function ganRel(a,b){
  if(inPairs(GAN_HAP,a,b))            return {t:'천간합',s:30,n:'Stem Harmony',m:'Attraction',d:'Attraction to each other from the first meeting' };
  if(inPairs(GAN_CHUNG,a,b))          return {t:'천간충',s:8,n:'Stem Clash',m:'Friction',d:'Opposite in words and in ways' };
  const ea=GAN_EL[a], eb=GAN_EL[b];
  if(ea===eb)                          return {t:'비화',s:17,n:'Same Element',m:'Alike',d:'The same element, similar grain' };
  if(saeng(ea)===eb||saeng(eb)===ea)   return {t:'상생',s:26,n:'Mutual Generation',m:'Harmony',d:'One element nourishes the other' };
  return {t:'상극',s:9,n:'Mutual Control',m:'Tension',d:'Elements that press on each other — needs effort' };
}
function calcMatch(me,them){
  const g=ganRel(me.dStem,them.dStem);
  const j=jiRel(me.dBranch,them.dBranch);
  const yb=jiRel(me.yb,them.yb);
  // 오행 보완
  let el=12, filled=[], over=[];
  for(let e=0;e<5;e++){
    if(me.counts[e]===0&&them.counts[e]>=2){ el+=9; filled.push(e); }
    else if(me.counts[e]===0&&them.counts[e]===1){ el+=5; filled.push(e); }
    if(them.counts[e]>=5){ el-=4; over.push(e); }
    if(me.counts[e]>=5){ el-=3; }
  }
  el=Math.max(0,Math.min(30,el));
  const yy=(me.dStem%2)===(them.dStem%2)?6:10;
  const raw=g.s+j.s+el+yb.s+yy;
  let score=Math.round(raw/110*100);
  score=Math.max(38,Math.min(97,score));
  let grade,sub;
  if(score>=88){grade='천생연분';sub='태어난 자리부터 서로를 향해 있는 조합';}
  else if(score>=78){grade='찰떡궁합';sub='부딪혀도 결국 같은 방향으로 가는 조합';}
  else if(score>=68){grade='잘 맞는 사이';sub='노력한 만큼 정확히 돌아오는 조합';}
  else if(score>=58){grade='노력이 필요한 사이';sub='다름을 이해하면 오래 가는 조합';}
  else {grade='서로 다른 세계';sub='끌림은 크지만 맞춰가는 과정이 필요한 조합';}
  return {score,grade,sub,gan:g,ji:j,yb,el,filled,over,yy,
          pull:Math.round((g.s/30)*100), talk:Math.round(((j.s+el)/60)*100),
          rhythm:Math.round(((yb.s+yy)/20)*100)};
}
