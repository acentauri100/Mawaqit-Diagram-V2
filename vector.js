'use strict';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));const f=x=>Number(x.toFixed(5));
const palettes={classic:['#fffdf4','#233e35','#aebeb4','#d7b66a','#236f9e','#d39b24','#167857','#9757a0','#bb4f34','#354586'],ocean:['#f5fbff','#163f60','#a6c0d3','#87bcd4','#007bad','#ac8012','#147b77','#7752a4','#b8552c','#234891'],mono:['#ffffff','#111111','#b0b0b0','#dddddd','#222222','#555555','#333333','#666666','#444444','#111111'],sepia:['#fff5e2','#553e2c','#c0a98e','#e4bc75','#265b75','#986f16','#447649','#835789','#ad4732','#4a466f']};
function styles(pal='classic'){let a=palettes[pal],s={};for(let k of ['front','base','arm'])s[k]={bg:a[0],ink:a[1],grid:a[2],accent:a[3],font:3.4,weight:400,stroke:k==='front'?.20:.15,curve:k==='front'?.65:.4,tickLen:3};s.colors=a.slice(4);return s;}
const dash=['','2 1','7 1','4 1','1 1','5 1 1 1'];
function svg(w,h,body,title){return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}mm" height="${f(h)}mm" viewBox="0 0 ${f(w)} ${f(h)}" role="img"><title>${esc(title)}</title><g font-family="Arial, sans-serif">${body}</g></svg>`;}
function line(x,y,X,Y,c,w,extra=''){return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(X)}" y2="${f(Y)}" stroke="${c}" stroke-width="${w}" ${extra}/>`;}
function circle(x,y,r,fill,stroke,w=.1,extra=''){return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;}
function text(x,y,t,s,extra='',size=s.font){return `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-weight="${s.weight}" text-anchor="middle" fill="${s.ink}" ${extra}>${esc(t)}</text>`;}
const point=(c,r,a)=>[c+r*sin(a),c-r*cos(a)];const mon=['JAN','FEB','MAR','APR','MEI','JUN','JUL','AGU','SEP','OKT','NOV','DES'];
function ring(p,rows,s,c){let r=p.diam/2,R=p.inner/2,N=rows.length,b='',band=r-R;for(let i=0;i<N;i++){let a=360*i/N,d=rows[i].d,major=d.getUTCDate()===1,m=d.getUTCMonth(),L=Math.min(band*.26,s.tickLen*(major?1.6:d.getUTCDate()%5===0?1.2:.65)),q=point(c,r-.4,a),t=point(c,r-.4-L,a);b+=line(...q,...t,s.ink,major?s.stroke*1.8:s.stroke);let u=point(c,R,a);b+=line(...point(c,p.r0,a),...u,s.grid,s.stroke*(major?1.25:.65));if(major||d.getUTCDate()%5===0){let rr=r-band*.37,[x,y]=point(c,rr,a),sz=Math.min(s.font,band*.24,2*Math.PI*rr/N*2.1);b+=text(x,y,d.getUTCDate(),s,`transform="rotate(${f(a)} ${f(x)} ${f(y)})" dominant-baseline="middle"`,sz);}if(major){let days=new Date(Date.UTC(d.getUTCFullYear(),m+1,0)).getUTCDate(),ang=360*(i+(days-1)/2)/N,rr=r-band*.77,[x,y]=point(c,rr,ang);b+=text(x,y,mon[m],s,`transform="rotate(${f(ang)} ${f(x)} ${f(y)})" dominant-baseline="middle"`,Math.min(s.font,band*.26));b+=line(...point(c,R,a),...point(c,r,a),s.accent,s.curve);}}return `<g id="kalender">${b}</g>`;}
// One full-year dial: AM and PM share the same twelve-hour radial geometry.
function periodValue(e,pm){if(!valid(e.plotDisplay))return null;let t=mod(e.plotDisplay,24);return (t>=12)===pm?t-(pm?12:0):null;}
function marker(q,pm,color,diam,estimated=false,shift=0,bg='none'){
 let [x,y]=q,r=diam/2,sw=Math.min(.25,diam*.23);
 if(pm) return `<path d="M ${f(x)} ${f(y-r)} L ${f(x+r)} ${f(y)} L ${f(x)} ${f(y+r)} L ${f(x-r)} ${f(y)} Z" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
 return circle(x,y,r,estimated?'none':color,color,estimated?sw:0);
}
function dial(p,rows,st){let s=st.front,r=p.diam/2,R=p.inner/2,c=r+1,span=R-p.r0,N=rows.length,radial=v=>p.r0+span*v/12,body=circle(c,c,r,s.bg,s.ink,s.curve)+circle(c,c,R,'none',s.accent,s.curve);body+=ring(p,rows,s,c);for(let v=0;v<=12;v++)body+=circle(c,c,radial(v),'none',s.grid,s.stroke);
 let paths='',amMarks='',pmMarks='',special='';
 for(let pm of [false,true])for(let k=0;k<KEYS.length;k++){
  let key=KEYS[k],seg=[],last=null,previous=null,color=st.colors[k],parts=[];
  function flush(){if(seg.length>1&&p.plot!=='dots')parts.push(`<path d="${seg.map((q,i)=>(i?'L':'M')+q.map(f).join(' ')).join(' ')}" fill="none" stroke="${color}" stroke-width="${s.curve}" stroke-linejoin="round" stroke-linecap="round" ${pm?'stroke-dasharray="3 2"':''}/>`);if(seg.length&&p.plot==='lines'){for(let q of [seg[0],seg[seg.length-1]]){let m=marker(q,pm,color,p.dotSize);if(pm)pmMarks+=m;else amMarks+=m;}}seg=[];}
  for(let i=0;i<N;i++){let e=rows[i].events[key],v=periodValue(e,pm),shift=valid(e.plotDisplay)?Math.floor(e.plotDisplay/24):null;
   if(!valid(v)||(last!==null&&(Math.abs(v-last)>6||Math.abs(e.plotOffset-previous.offset)>1e-7||e.method!==previous.method||shift!==previous.shift)))flush();
   if(!valid(v)){last=null;previous=null;continue;}
   let q=point(c,radial(v),360*i/N);seg.push(q);last=v;previous={offset:e.plotOffset,method:e.method,shift};
   if(p.plot!=='lines'||i%5===0){let m=marker(q,pm,color,p.dotSize,e.estimated,shift);if(pm)pmMarks+=m;else amMarks+=m;}
   if(e.estimated||shift){let z=p.dotSize*.88;if(e.estimated)special+=circle(...q,z,'none',color,s.stroke);if(shift)special+=`<rect x="${f(q[0]-z)}" y="${f(q[1]-z)}" width="${f(2*z)}" height="${f(2*z)}" fill="none" stroke="${color}" stroke-width="${s.stroke}"/>`;}
  }flush();paths+=`<g id="${key}-${pm?'PM':'AM'}">${parts.join('')}</g>`;
 }
 body+=circle(c,c,p.r0,s.bg,s.ink,s.stroke);body+=`<g id="kurva">${paths}</g><g id="titik-AM">${amMarks}</g><g id="titik-PM">${pmMarks}</g><g id="status-khusus">${special}</g>`;
 body+=circle(c,c,p.hole/2,'white',s.ink,s.stroke)+text(c,c+p.r0*.78,dialLabel(p),s,'',Math.min(s.font,p.r0*.24));return svg(2*c,2*c,body,`Mawaqit Diagram AM + PM ${p.loc} ${p.year}`);}
// Solid offset arms. AM uses the accent colour; PM uses the ink colour.
// Both reading edges are exactly radial; the digital view adds a secondary PM row on the AM edge.
function contrastInk(hex){let a=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),l=.2126*a[0]+.7152*a[1]+.0722*a[2];return l>.179?'#101820':'#ffffff';}
function armBody(p,st,virtual=false){
 let s=st.arm,L=p.arm/2,half=p.width/2,R=p.inner/2,span=R-p.r0,hub=p.hole/2+1.5,join=p.r0,tip=Math.min(half,L-p.diam/2-1),pt=(x,y)=>`${f(x)} ${f(y)}`;
 let am=s.accent,pm=s.ink;
 // If the user has set identical colours, keep the two halves distinguishable.
 if(am.toLowerCase()===pm.toLowerCase())pm=contrastInk(am);
 let outline=`M ${pt(-L,0)} L ${pt(-L+tip,-half)} L ${pt(-join,-half)} L ${pt(-hub,-hub)} L ${pt(hub,-hub)} L ${pt(hub,0)} L ${pt(L,0)} L ${pt(L-tip,half)} L ${pt(join,half)} L ${pt(hub,hub)} L ${pt(-hub,hub)} L ${pt(-hub,0)} Z`;
 let body=`<g id="arm-pm"><path d="M ${pt(-L,0)} L ${pt(-L+tip,-half)} L ${pt(-join,-half)} L ${pt(-hub,-hub)} L ${pt(0,-hub)} L ${pt(0,hub)} L ${pt(-hub,hub)} L ${pt(-hub,0)} Z" fill="${pm}"/></g><g id="arm-am"><path d="M ${pt(0,-hub)} L ${pt(hub,-hub)} L ${pt(hub,0)} L ${pt(L,0)} L ${pt(L-tip,half)} L ${pt(join,half)} L ${pt(hub,hub)} L ${pt(0,hub)} Z" fill="${am}"/></g><path d="${outline}" fill="none" stroke="${s.ink}" stroke-width="${s.curve}" stroke-linejoin="round"/>`;
 for(let sign of [1,-1]){
  let isPM=sign===-1,fill=isPM?pm:am,ink=contrastInk(fill),ss={...s,ink},dual=virtual&&!isPM,items=new Set([0,720]);
  for(let m=0;m<=720;m+=p.tick)items.add(m);for(let m=0;m<=720;m+=60)items.add(m);
  let t=Math.min(half*(dual?.27:.40),s.tickLen*1.8),sz=Math.min(s.font,span/12*.52,half*(dual?.23:.26)),rot=isPM?180:0;
  function label(x,y,str,size=sz,style=ss){return text(x,y,str,style,`dominant-baseline="middle" transform="rotate(${rot} ${f(x)} ${f(y)})"`,size);}
  for(let m of [...items].sort((a,b)=>a-b)){
   let big=m%60===0,med=m%15===0,x=sign*(p.r0+span*m/720),T=t*(big?1:med?.72:.38);
   body+=line(x,0,x,sign*T,ink,s.stroke*(big?1.3:1));
   if(big){body+=label(x,sign*(t+sz*.65),String((isPM?12:0)+m/60).padStart(2,'0'));if(dual)body+=label(x,t+sz*1.85,String(12+m/60).padStart(2,'0'));}
  }
  let x=sign*p.diam/2;body+=line(x,0,x,sign*Math.min(half*.65,t+sz),ink,s.curve);
  let tx=sign*(p.diam/2+(L-p.diam/2)*.42),size=Math.min(s.font*1.4,half*.42,(L-p.diam/2)*.22),ls={...ss,weight:700};
  if(dual){body+=label(tx,half*.28,'AM ●',size,ls)+label(tx,half*.70,'PM ◇',size,ls);}
  else body+=label(tx,sign*half*.48,isPM?'PM ◇':'AM ●',size,ls);
 }
 body+=circle(0,0,p.hole/2,'white',s.ink,s.stroke);return body;
}
function arm(p,st){let w=p.arm,h=p.width;return svg(w+2,h+2,`<g transform="translate(${f(w/2+1)} ${f(h/2+1)})">${armBody(p,st)}</g>`,'Alidade buram dua lengan AM dan PM berkontras');}
function base(p,st){let s=st.base,r=p.base/2,c=r+1,b=circle(c,c,r,s.bg,s.ink,s.curve)+circle(c,c,p.diam/2,'none',s.grid,s.stroke)+circle(c,c,p.hole/2,'white',s.ink,s.stroke);let sz=Math.min(s.font*1.7,p.diam/Math.max(24,p.loc.length)*1.4);b+=text(c,c+Math.max(10,p.hole),p.loc,s,'',sz)+text(c,c+Math.max(10,p.hole)+s.font*2,`Lintang ${p.lat}° · Bujur ${p.lon}°`,s)+text(c,c+Math.max(10,p.hole)+s.font*4,`MAWAQIT DIAGRAM · ${p.year} · ${dialLabel(p)}`,s,'',s.font*1.4);return svg(2*c,2*c,b,'Alas tetap Mawaqit Diagram');}
function component(p,rows,st,tab,row){return tab==='front'?dial(p,rows,st):tab==='base'?base(p,st):tab==='arm'?arm(p,st):tab==='legend'?legendCard(p,st):assembly(p,rows,st,row);}
function printSheet(raw){let m=raw.match(/width="([\d.]+)mm" height="([\d.]+)mm"/),w=+m[1],h=+m[2],W=Math.max(w+20,130),H=Math.max(h+36,130),s={font:3,weight:400,ink:'#111'};return svg(W,H,`<g transform="translate(10 10)">${raw.slice(raw.indexOf('>')+1,-6)}</g>`+line(10,H-14,110,H-14,'#111',.2)+line(W-5,10,W-5,110,'#111',.2)+text(60,H-8,'Kalibrasi X = 100 mm',s)+text(W-8,60,'Y = 100 mm',s,`transform="rotate(-90 ${W-8} 60)"`),'Lembar cetak 1:1');}

function legendCard(p,st){let s=st.front,w=150,h=90,b=`<rect x="1" y="1" width="148" height="88" rx="2" fill="${s.bg}" stroke="${s.ink}" stroke-width=".25"/>`;b+=text(75,9,'MAWAQIT DIAGRAM · '+p.year,s,'',4.5)+text(75,15,p.loc,s,'',Math.min(3.5,220/Math.max(1,p.loc.length)))+text(75,21,`φ ${p.lat}° · λ ${p.lon}° · ${p.zone==='iana'?p.iana:'UTC '+p.tz}`,s,'',3)+text(75,27,`Subuh −${p.fajr}° · Isya −${p.isha}° · Asar k=${p.asr} · elev. ${p.elev} m`,s,'',3);for(let i=0;i<6;i++){let x=i%2?87:12,y=35+Math.floor(i/2)*9;b+=line(x,y,x+15,y,st.colors[i],.65)+text(x+31,y+1,LABEL[i],s,'',3.6);}b+=text(75,65,'● AM 00–12 (utuh)  |  ◇ PM 12–24 (putus-putus)',s,'',3)+text(75,71,'Ihtiyat: '+KEYS.filter(k=>k!=='terbit').map(k=>p.ih[k]).join('/')+' menit (Subuh/Zuhur/Asar/Magrib/Isya)',s,'',2.8)+text(75,77,'Dial: '+dialLabel(p)+' · ○ estimasi · □ beda hari',s,'',2.8)+text(75,84,'Koreksi UTC per tanggal/peristiwa: lihat CSV',s,'',3);return svg(w,h,b,'Kartu identitas dan legenda');}

// Full-length virtual alidade: physical silhouette plus dual readout at the selected date.
function virtualArm(p,st){return armBody(p,st,true);}
function selectedMarkers(p,row,st){let span=p.inner/2-p.r0,b='';for(let k of KEYS){let e=row.events[k];if(!valid(e.plotDisplay))continue;let j=KEYS.indexOf(k),r=p.r0+span*mod(e.plotDisplay,12)/12,pm=mod(e.plotDisplay,24)>=12; // highlight on exact shared reading edge
 b+=circle(r,0,Math.max(p.dotSize*.8,.7),'none',st.colors[j],Math.max(.28,st.front.stroke));b+=marker([r,0],pm,st.colors[j],p.dotSize,e.estimated);}
 return b;}
function assembly(p,rows,st,row){let w=assemblySize(p),c=w/2,index=rows.findIndex(r=>iso(r.d)===iso(row.d)),inside=raw=>raw.slice(raw.indexOf('>')+1,-6),b=`<g transform="translate(${f(c-p.base/2-1)} ${f(c-p.base/2-1)})">${inside(base(p,st))}</g><g transform="translate(${f(c-p.diam/2-1)} ${f(c-p.diam/2-1)})">${inside(dial(p,rows,st))}</g><g id="assembly-alidade" transform="${assemblyArmTransform(p,rows.length,index)}">${virtualArm(p,st)}<g id="assembly-selected">${selectedMarkers(p,row,st)}</g></g>`;return svg(w,w,b,'Rakitan virtual AM + PM pada '+iso(row.d)+' — bukan pola potong');}
function assemblySize(p){return Math.max(Math.hypot(p.arm,p.width),p.base)+4;}
function assemblyArmTransform(p,N,index){let c=assemblySize(p)/2;return `translate(${f(c)} ${f(c)}) rotate(${f(index*360/N-90)})`;}
