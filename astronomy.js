'use strict';
const D=Math.PI/180, mod=(x,n)=>((x%n)+n)%n, sin=x=>Math.sin(x*D),cos=x=>Math.cos(x*D),tan=x=>Math.tan(x*D),asin=x=>Math.asin(Math.max(-1,Math.min(1,x)))/D,atan=x=>Math.atan(x)/D;
const KEYS=['subuh','terbit','zuhur','asar','magrib','isya'], LABEL=['Subuh','Terbit','Zuhur','Asar','Magrib','Isya'];
const iso=d=>d.toISOString().slice(0,10), day=(d,i)=>new Date(d.getTime()+i*86400000), valid=Number.isFinite;
// Direct port of jadwal_enam C15, C28:C54 and C59:C198. USNO low-order model as supplied.
function solar(d,t,offset){const JD=d.getTime()/86400000+2440587.5+(t-offset)/24, a=JD-2451545,g=mod(357.529+.98560028*a,360),q=mod(280.459+.98564736*a,360),L=q+1.915*sin(g)+.020*sin(2*g),eps=23.439-.00000036*a,dec=asin(sin(eps)*sin(L)),ra=mod(Math.atan2(cos(eps)*sin(L),cos(L))/D,360),e=4*(mod(q-ra+180,360)-180);return {dec,e};}
const TZ=new Map();
function offsetAt(ms,z){if(!TZ.has(z))TZ.set(z,new Intl.DateTimeFormat('en-US',{timeZone:z,timeZoneName:'longOffset',hour:'2-digit',hourCycle:'h23'}));let s=TZ.get(z).formatToParts(new Date(ms)).find(x=>x.type==='timeZoneName').value;let m=s.match(/GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?/);return m?(m[1]==='-'?-1:1)*(+m[2]+(+m[3])/60+(+(m[4]||0))/3600):0;}
function anchor(d,p){return p.zone==='manual'?p.tz:offsetAt(d.getTime()+12*3600000,p.iana);}
function civil(d,t,p,o){return valid(t)?t-o+(p.zone==='manual'?p.tz:offsetAt(d.getTime()+(t-o)*3600000,p.iana)):null;}
function sun(d,t,p,o){let {dec,e}=solar(d,t,o),H=15*(t-12+e/60+p.lon/15-o),east=-cos(dec)*sin(H),north=cos(p.lat)*sin(dec)-sin(p.lat)*cos(dec)*cos(H),up=sin(p.lat)*sin(dec)+cos(p.lat)*cos(dec)*cos(H);return {alt:asin(up),az:mod(Math.atan2(east,north)/D,360),dec,e};}
function rawDay(d,p){const o=anchor(d,p),h0=-(p.sd+p.ref+1.76*Math.sqrt(p.elev))/60;let noon=12;for(let i=0;i<4;i++)noon=12-solar(d,noon,o).e/60+(15*o-p.lon)/15;const z=solar(d,noon,o).dec;
 const target=(key,dec)=>key==='subuh'?-p.fajr:key==='isya'?-p.isha:key==='asar'?(Math.abs(p.lat-dec)<90?atan(1/(p.asr+tan(Math.abs(p.lat-dec)))):NaN):h0;
 let out={zuhur:noon};for(const key of KEYS.filter(k=>k!=='zuhur')){const sign=['subuh','terbit'].includes(key)?-1:1;let t=noon+sign*6,c;for(let i=0;i<3;i++){let dec=solar(d,t,o).dec,h=target(key,dec);c=(sin(h)-sin(p.lat)*sin(dec))/(cos(p.lat)*cos(dec));if(!valid(c)){t=NaN;break}t=noon+sign*Math.acos(Math.max(-1,Math.min(1,c)))/D/15;}out[key]=valid(c)&&Math.abs(c)<=1+1e-10&&valid(t)?t:null;}
 return {d,o,out,z,h0};}
// Keep the astronomical instant, civil schedule, and fixed-offset dial separate.
function roundTime(t,key,p){return valid(t)?(key==='terbit'?Math.floor(t*60+1e-8):p.round==='nearest'?Math.round(t*60):p.round==='floor'?Math.floor(t*60+1e-8):Math.ceil(t*60-1e-8))/60:null;}
function nightBounds(a,b){if(!valid(a.out.magrib)||!valid(b.out.terbit))return null;let sunset=a.d.getTime()/3600000+a.out.magrib-a.o,sunrise=b.d.getTime()/3600000+b.out.terbit-b.o,night=sunrise-sunset;return night>0&&night<24?{sunset,sunrise,night}:null;}
function utcLabel(o){return 'UTC'+(o>=0?'+':'-')+String(Math.floor(Math.abs(o))).padStart(2,'0')+':'+String(Math.round(Math.abs(o)%1*60)).padStart(2,'0');}
function dialLabel(p){return p.clockMode==='civil'||!p.clockMode?'Jam sipil':utcLabel(p.dialOffset);}
function schedule(d,p,prev,raw,next,refs){const {o,out,z,h0}=raw,events={},polar=!valid(out.terbit)||!valid(out.magrib),useRef=polar&&p.polar==='reference',base=d.getTime()/3600000;
 for(const key of KEYS){let t=out[key],astronomical=valid(t),method='';
  // In polar conditions an optional complete reference schedule avoids mixing incompatible events.
  if(useRef){let a=refs[1];t=valid(a.out[key])?a.out[key]-a.o+o:null;method='Lintang acuan '+p.refLat+'° (seluruh jadwal)';}
  if(!valid(t)&&!useRef&&p.high!=='none'&&['subuh','isya'].includes(key)){
   let morning=key==='subuh',a=morning?prev:raw,b=morning?raw:next,nb=nightBounds(a,b),portion=p.high==='half'?.5:p.high==='seventh'?1/7:(morning?p.fajr:p.isha)/60;
   if(p.high==='refRatio'){let ra=morning?refs[0]:refs[1],rb=morning?refs[1]:refs[2],rn=nightBounds(ra,rb),rr=refs[1];if(rn&&valid(rr.out[key])){let instant=rr.d.getTime()/3600000+rr.out[key]-rr.o;portion=(morning?rn.sunrise-instant:instant-rn.sunset)/rn.night;}else portion=NaN;}
   if(nb&&valid(portion)&&portion>=0&&portion<=.5){t=(morning?nb.sunrise-nb.night*portion:nb.sunset+nb.night*portion)-base+o;method=({'half':'Setengah malam','seventh':'Sepertujuh malam','angle':'Proporsi sudut / 60','refRatio':'Proporsi malam lintang acuan '+p.refLat+'°'})[p.high];}
  }
  // At the edge of polar day/night, a neighbouring sunset/sunrise can be absent even
  // when today's two horizon crossings exist. Use the explicitly selected reference fallback.
  if(!valid(t)&&!useRef&&p.polar==='reference'&&Math.abs(p.lat)>=66&&refs){let a=refs[1];if(valid(a.out[key])){t=a.out[key]-a.o+o;method='Lintang acuan '+p.refLat+'° (cadangan peristiwa)';}}
  let estimated=valid(t)&&!!method,local=civil(d,t,p,o),adjusted=valid(t)?t+(key==='terbit'?0:p.ih[key]/60):null;
  // Ihtiyat acts on elapsed time, before conversion to civil clock (DST transition safe).
  let adjustedLocal=civil(d,adjusted,p,o),display=roundTime(adjustedLocal,key,p),offset=valid(adjusted)?Math.round((o+adjustedLocal-adjusted)*3600)/3600:null;
  let fixed=p.clockMode&&p.clockMode!=='civil',plotDisplay=fixed&&valid(adjusted)?roundTime(adjusted-o+p.dialOffset,key,p):display;
  let reason=valid(t)?method:useRef?'Sudut tidak tercapai juga di lintang acuan':polar?'Terbit/terbenam lokal tidak lengkap; peristiwa tidak tersedia':key==='subuh'||key==='isya'?'Sudut depresi tidak tercapai / malam acuan tidak tersedia':'Kriteria astronomis tidak tercapai';
  events[key]={t:local,rawLocal:civil(d,out[key],p,o),display,plotDisplay,estimated,method,reason,astronomical,solar:valid(t)&&!estimated?sun(d,t,p,o):null,offset,plotOffset:fixed?p.dialOffset:offset,correction:valid(offset)&&fixed?offset-p.dialOffset:valid(offset)?0:null};
 }
 return {d,events,z,h0,o,polar,useRef};}
function annual(p){let start=new Date(Date.UTC(p.year,0,1)),N=(Date.UTC(p.year+1,0,1)-start.getTime())/86400000,raw=Array.from({length:N+2},(_,i)=>rawDay(day(start,i-1),p));
 p.clockMode=p.clockMode||'civil';p.refLat=Math.abs(p.refLat??45);p.dialOffset=p.zone==='manual'?p.tz:p.clockMode==='refManual'?p.refUTC:Math.min(...raw.slice(1,-1).map(r=>r.o));
 let needRef=p.high==='refRatio'||p.polar==='reference',ref=needRef?raw.map(r=>rawDay(r.d,{...p,lat:(p.lat<0?-1:1)*p.refLat})):null;
 return raw.slice(1,-1).map((r,i)=>schedule(r.d,p,raw[i],r,raw[i+2],ref?ref.slice(i,i+3):null));}
function clock(t,seconds=false){if(!valid(t))return '—';let unit=seconds?3600:60,v=Math.round(t*unit),shift=Math.floor(v/(24*unit)),x=mod(v,24*unit),hh=Math.floor(x/unit),mm=Math.floor(x/(unit/60))%60,ss=x%60;return [hh,mm,...(seconds?[ss]:[])].map(v=>String(v).padStart(2,'0')).join(':')+(shift?' ('+(shift>0?'+':'')+shift+'hri)':'');}
function shadow(h,p){if(!valid(h))return {L:null,status:'Peristiwa tidak tersedia'};if(h<=0)return {L:null,status:'Matahari di bawah / pada ufuk'};let L=p.gnomon/tan(h),lo=Math.max(p.dead,p.minShadow),hi=p.receiver-p.margin;return {L,status:L<lo?'Terlalu pendek / tertutup':L>hi?'Melebihi bidang':h<5||h>=85?'Waspada: dekat ufuk / zenit':'Layak geometris',low:lo*tan(h),high:hi*tan(h)};}
if(typeof module!=='undefined')module.exports={solar,rawDay,annual,clock,shadow};
