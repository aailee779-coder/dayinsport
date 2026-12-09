/* Catalogue specifications and palettes. PRO hole rows follow the supplied PRO-2322 photographs. */
export const segmentTypes=[
 {code:'PRO',label:'Traditional size',size:13.5,distance:2.37,rows:{db:2,b:3,t:2,d:2},description:'13.5-inch face at 2.37 m. The smallest double bull of the four, with three bull rows and two-row double and triple rings for precision play.'},
 {code:'STD',label:'Novice size',size:13.5,distance:2.37,rows:{db:4,b:4,t:3,d:3},description:'13.5-inch face at 2.37 m. An enlarged four-row double bull, with four bull rows and three-row double and triple rings.'},
 {code:'JMB',label:'Large face',size:15.5,distance:2.44,rows:{db:4,b:4,t:6,d:6},description:'15.5-inch face at 2.44 m. Six-row double and triple rings give the widest scoring rings of the four.'},
 {code:'NEO',label:'Commercial stand-up size',size:15.5,distance:2.44,rows:{db:3,b:4,t:5,d:5},description:'15.5-inch face at 2.44 m. A three-row double bull and five-row double and triple rings, matching the commercial stand-up segment.'}
];
export const faceColours=[
 {code:'1',name:'Colour Option 1',description:'Black/white · red and grey',light:'#f9f8f5',dark:'#221714',first:'#e50011',second:'#9f9fa0',bull:'#e50011',outer:'#9f9fa0'},
 {code:'2',name:'Colour Option 2',description:'Black/white · red and blue',light:'#f9f8f5',dark:'#221714',first:'#e50011',second:'#036eb8',bull:'#e50011',outer:'#036eb8'},
 {code:'3',name:'Colour Option 3',description:'Black/white · red and green',light:'#f9f8f5',dark:'#221714',first:'#e50011',second:'#009139',bull:'#e50011',outer:'#009139'},
 {code:'4',name:'Colour Option 4',description:'Red/blue · red and blue scoring rings',light:'#e50011',dark:'#036eb8',first:'#e50011',second:'#036eb8',bull:'#e50011',outer:'#036eb8',wire:'#ffffff'},
 {code:'5',name:'Colour Option 5',description:'Black/white · blue and grey',light:'#f9f8f5',dark:'#221714',first:'#9f9fa0',second:'#036eb8',bull:'#036eb8',outer:'#9f9fa0'},
 {code:'6',name:'Colour Option 6',description:'Black/white · orange and green',light:'#f9f8f5',dark:'#221714',first:'#ea5414',second:'#009139',bull:'#ea5414',outer:'#009139'}
];
// Approximate radii as fractions of the outer double-ring radius. Measured
// across opposing scoring boundaries in the supplied PRO-2322, STD-4433,
// JMB-4466 and NEO-3455 photographs. These are illustration proportions.
const photographedProportions={
 PRO:{innerBull:.035,outerBull:.095,tripleInner:.560,tripleOuter:.620,doubleInner:.945},
 STD:{innerBull:.054,outerBull:.125,tripleInner:.560,tripleOuter:.638,doubleInner:.934},
 JMB:{innerBull:.043,outerBull:.101,tripleInner:.541,tripleOuter:.622,doubleInner:.916},
 NEO:{innerBull:.041,outerBull:.100,tripleInner:.554,tripleOuter:.624,doubleInner:.925}
};
const numbers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const f=n=>Number(n.toFixed(2));const point=(r,a)=>[f(250+r*Math.sin(a*Math.PI/180)),f(250-r*Math.cos(a*Math.PI/180))];
const arc=(inner,outer,a,b)=>{const A=point(outer,a),B=point(outer,b),C=point(inner,b),D=point(inner,a);return `M${A}A${f(outer)} ${f(outer)} 0 0 1 ${B}L${C}A${f(inner)} ${f(inner)} 0 0 0 ${D}Z`};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderSegment(code='STD',{colour='1',className='',holes=true,label=true}={}){
 const s=segmentTypes.find(x=>x.code===code)||segmentTypes[1],c=faceColours.find(x=>x.code===String(colour))||faceColours[0];
 const R=210*s.size/15.5;
 const pitch=R/39;
 const proportions=photographedProportions[s.code];
 const db=R*proportions.innerBull;
 const b=R*proportions.outerBull;
 const ti=R*proportions.tripleInner;
 const to=R*proportions.tripleOuter;
 const di=R*proportions.doubleInner;
 let wedges='',perforation='';
 const radialHoles=(inner,outer,rows,start,end)=>{let h='';for(let row=0;row<rows;row++){const r=inner+(outer-inner)*(row+.5)/rows,count=Math.max(1,Math.floor((end-start)*Math.PI/180*r/(pitch*1.1)));for(let j=0;j<count;j++){const [x,y]=point(r,start+(end-start)*(j+.5)/count);h+=`<circle cx="${x}" cy="${y}" r="${f(pitch*.25)}"/>`}}return h};
 for(let i=0;i<20;i++){
  const a=i*18-9,z=i*18+9,base=i%2?c.light:c.dark,ring=i%2?c.second:c.first;
  for(const [inner,outer,fill,zone] of [[b,ti,base,'single'],[ti,to,ring,'triple'],[to,di,base,'single'],[di,R,ring,'double']])wedges+=`<path d="${arc(inner,outer,a,z)}" fill="${fill}" stroke="${c.wire||'#080d10'}" stroke-width="1.2" data-zone="${zone}"/>`;
  if(holes){perforation+=radialHoles(b+pitch*.2,ti-pitch*.2,Math.max(1,Math.floor((ti-b)/pitch)),a+.7,z-.7);perforation+=radialHoles(ti,to,s.rows.t,a+.7,z-.7);perforation+=radialHoles(to+pitch*.2,di-pitch*.2,Math.max(1,Math.floor((di-to)/pitch)),a+.7,z-.7);perforation+=radialHoles(di,R,s.rows.d,a+.7,z-.7)}
 }
 if(holes){
  perforation+=radialHoles(db,b,s.rows.b,0,360);
  // The real inner bull has a central hole and rings of holes around it.
  const spacing=db/(s.rows.db+.3);
  const holeRadius=f(spacing*.38);
  perforation+=`<circle cx="250" cy="250" r="${holeRadius}"/>`;
  for(let ring=1;ring<s.rows.db;ring++){
   const count=ring*6;
   for(let hole=0;hole<count;hole++){
    const [x,y]=point(ring*spacing,(hole+(ring%2)*.5)*360/count);
    perforation+=`<circle cx="${x}" cy="${y}" r="${holeRadius}"/>`;
   }
  }
 }
 return `<svg class="target-segment ${escape(className)}" viewBox="0 0 500 500" role="img" aria-label="${s.code}: ${s.size}-inch target, double bull ${s.rows.db}, bull ${s.rows.b}, triple ${s.rows.t} and double ${s.rows.d} hole rows" data-segment="${s.code}"><title>${s.code} · ${s.size}-inch · ${c.name}</title><circle cx="250" cy="250" r="${f(R+30)}" fill="#181d20" stroke="#444d52" stroke-width="2"/>${wedges}<circle cx="250" cy="250" r="${f(b)}" fill="${c.outer}" stroke="${c.wire||'#101519'}" stroke-width="1.2"/><circle cx="250" cy="250" r="${f(db)}" fill="${c.bull}" stroke="${c.wire||'#101519'}" stroke-width="1.2"/>${holes?`<g fill="#080d10" opacity=".66">${perforation}</g>`:''}${label?numbers.map((n,i)=>{const [x,y]=point(R+17,i*18);return `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" fill="#edf0ed" font-size="17" font-family="Arial,sans-serif">${n}</text>`}).join(''):''}</svg>`;
}
export const renderSegmentFacts=(code='STD')=>{const s=segmentTypes.find(x=>x.code===code)||segmentTypes[1];return `<dl class="segment-facts"><div><dt>Segment face</dt><dd>${s.size}″</dd></div><div><dt>Throw distance</dt><dd>${s.distance.toFixed(2)} m</dd></div><div><dt>Double bull</dt><dd>${s.rows.db} rows</dd></div><div><dt>Bull</dt><dd>${s.rows.b} rows</dd></div><div><dt>Triple</dt><dd>${s.rows.t} rows</dd></div><div><dt>Double</dt><dd>${s.rows.d} rows</dd></div></dl>`};
