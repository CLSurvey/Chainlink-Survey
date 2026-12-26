// cogo-tests.js — regression checks for the 4.8.22–4.8.44 findings:
// dashed boundary lines read as arcs in COGO Area, spiral samples left in the
// old units, the grid CSF scaling elevation differences, the zenith angle
// saved as decimal degrees by Re-enter Raw Reading, NaN intersections saved
// as points, and the prorate shortage/excess labels.
// Runs the whole app in the compat sandbox (no browser).
//   node tests/cogo-tests.js [path/to/index.html]
'use strict';
const fs=require('fs'), path=require('path');
const {makeApp}=require('./compat/sandbox.js');
const APP=process.argv[2]||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(APP,'utf8');
let pass=0,fail=0;
const t=(name,ok,info)=>{console.log((ok?'ok   ':'FAIL ')+name+(ok||info===undefined?'':'  → '+JSON.stringify(info)));ok?pass++:fail++;};
const boot=()=>{const a=makeApp(html,{});if(a.loadError)throw a.loadError;a.run('loadData()');return a;};
const sr=(a,code)=>{try{return a.run(code);}catch(e){return 'ERR '+e.message;}};
const J=(a,code)=>{const r=sr(a,code);try{return JSON.parse(r);}catch(e){return r;}};
const near=(x,y,tol)=>typeof x==='number'&&Math.abs(x-y)<=tol;

console.log('— COGO Area: dashed boundary lines stay straight —');
{
  const RECT=style3=>`(function(){points=[
    {Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"Shot",Flag:""},
    {Point:2,Northing:5200,Easting:5000,Elevation:0,Type:"Shot",Flag:""},
    {Point:3,Northing:5200,Easting:5100,Elevation:0,Type:"Shot",Flag:""},
    {Point:4,Northing:5000,Easting:5100,Elevation:0,Type:"Shot",Flag:""}];
    plotConnections=[{from:1,to:2,style:"dashed"},{from:2,to:3,style:"dashed"},{from:3,to:4,style:"${style3}"},{from:4,to:1,style:"solid"}];
    const P=n=>points.find(p=>p.Point===n);return JSON.stringify(_computePolyArea([P(1),P(2),P(3),P(4)],[]));})()`;
  const a=boot();
  const r2=J(a,RECT('solid')), r3=J(a,RECT('dashed'));
  t('two dashed sides: 20,000 sq ft, no arc', near(r2.area,20000,1e-6)&&!r2.arcUsed, r2);
  t('three dashed sides: 20,000 sq ft, no arc', near(r3.area,20000,1e-6)&&!r3.arcUsed, r3);

  // Half of a circle R=100 from Generate Arc Points, closed by a solid chord
  const HALF=(tagged,type,prefix)=>`(function(){points=[];plotConnections=[];
    const n=8;for(let i=0;i<=n;i++){const ang=Math.PI*i/n;
      points.push({Point:10+i,Easting:5000+100*Math.cos(ang),Northing:5000-100*Math.sin(ang),Elevation:0,
        Type:"${type}",Flag:"",Description:"${prefix}"+(i===0?"_START":i===n?"_END":"_"+i)});}
    for(let i=0;i<n;i++)plotConnections.push(Object.assign({from:10+i,to:11+i,style:"dashed"},${tagged}?{gen:"arcpts"}:{}));
    plotConnections.push({from:10+n,to:10,style:"solid"});
    return JSON.stringify(_computePolyArea(points.slice(),[]));})()`;
  const half=Math.PI*100*100/2;
  const g=J(a,HALF(true,'COGO','ARC'));
  t('generated arc points still integrate as the arc', near(g.area,half,0.01)&&g.arcUsed, g);
  const l=J(a,HALF(false,'COGO','ARC'));
  t('arc points saved before 4.8.22 (untagged) still integrate as the arc', near(l.area,half,0.01)&&l.arcUsed, l);
  const s=J(a,HALF(false,'Shot','FENCE'));
  t('the same shape as plain dashed shots is chords', !s.arcUsed&&s.area<half-100, s);
  t('Generate Arc Points tags its lines', /style:"dashed",gen:"arcpts"[,}]/.test(html));
}

console.log('— Unit conversion carries the spiral samples —');
{
  const a=boot();
  const r=J(a,`(function(){points=[{Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"Shot",Flag:""}];plotConnections=[];
    const sp=_spiralSolve(5000,5000,45,200,600,"R","in");_storeSpiralConnection(points[0],sp,true);
    _convertLinearUnits(0.3048006096);const c=plotConnections[0],s=c.samples,z=s[s.length-1];
    return JSON.stringify({startE:c.startE,s0E:s[0].E,endE:c.endE,endN:c.endN,zE:z.E,zN:z.N,L:c.L,zs:z.s});})()`);
  t('first sample sits on the converted start', near(r.s0E,r.startE,1e-9), r);
  t('last sample sits on the converted end', near(r.zE,r.endE,1e-9)&&near(r.zN,r.endN,1e-9), r);
  t('sample stations converted with L', near(r.zs,r.L,1e-9), r);
}

console.log('— Grid CSF scales the horizontal, not the elevation —');
{
  const SHOT=csf=>`(function(){units="ft";surveyMode="3D";distMode="SD";hzMode="az";bearingMode="az";prismConstant=0;_ppmEnabled=false;combinedScaleFactor=${csf};
    points=[{Point:1,Northing:5000,Easting:5000,Elevation:100,Type:"Setup",Flag:"",ih:5}];pointCounter=2;plotConnections=[];currentPoint=points[0];
    showResult=function(){};takeShot=function(){};
    _processShot({pt:"2",az:"45.0000",dist:"300",va:"80.0000",ih:"5",th:"5",desc:"T",line:"none",offLat:"0",offVert:"0"},true,5,points[0]);
    const p=points.find(q=>q.Point===2);return JSON.stringify({Z:p.Elevation,HD:p.HorizDist,SD:p.SlopeDist});})()`;
  const a=boot();
  const one=J(a,SHOT(1)), g=J(a,SHOT(0.9996));
  const expZ=100+300*Math.cos(80*Math.PI/180), expHD=300*Math.sin(80*Math.PI/180);
  t('CSF 1: elevation from SD·cos(ZA)', near(one.Z,expZ,1e-9), one);
  t('CSF 0.9996: same elevation', near(g.Z,expZ,1e-9), g);
  t('CSF 0.9996: HD on the grid', near(g.HD,expHD*0.9996,1e-9), g);
  t('CSF 0.9996: slope distance kept as measured', near(g.SD,300,1e-9), g);
}

console.log('— Re-enter Raw Reading keeps the zenith angle in DDD.MMSS —');
{
  const a=boot();
  const r=J(a,`(function(){units="ft";surveyMode="3D";
    const za=92.5,sd=300;
    points=[{Point:1,Northing:5000,Easting:5000,Elevation:100,Type:"Setup",Flag:"",ih:5},
      {Point:2,Northing:5000,Easting:5000+sd*Math.sin(za*Math.PI/180),Elevation:100+5+sd*Math.cos(za*Math.PI/180)-5,
       Type:"Shot",Flag:"",From:1,InstReading:"90.0000",RawAz:"90°00'00\\"",TrueAz:"90°00'00\\"",
       HorizDist:sd*Math.sin(za*Math.PI/180),SlopeDist:sd,ZenithAngle:"92.3000",IH:5,TH:5}];
    plotConnections=[];
    const p=points[1], z0=p.Elevation;
    // accept every prompt's default, as a crew member re-checking the reading would
    calculatorInput=function(lbl,def,cb){cb(def);};
    showResult=function(){};
    const mkEl=()=>({classList:{add(){},remove(){}},style:{},appendChild(){},setAttribute(){}});
    const od=document; document=new Proxy({},{get:(t,k)=>k==='createElement'?mkEl:od[k],set:()=>true});
    let btns=[];
    openModal=function(fn){btns=[];fn({set innerHTML(v){btns=[];},get innerHTML(){return "";},appendChild(b){btns.push(b);},classList:{add(){}},style:{}},function(){});};
    const reenter=()=>{_pointDetail(p);const b=btns.find(x=>/Re-enter Raw Reading/.test(x.textContent||""));b.onclick();};
    reenter(); const za1=p.ZenithAngle, z1=p.Elevation;
    reenter(); const za2=p.ZenithAngle, z2=p.Elevation;
    return JSON.stringify({z0,z1,z2,za1,za2,zaParsed:parseDMS(za2)});})()`);
  t('zenith angle saved as typed', r.za1==='92.3000'&&r.za2==='92.3000', r);
  t('it still reads as 92°30\'', near(r.zaParsed,92.5,1e-9), r);
  t('re-entering twice leaves the elevation alone', near(r.z1,r.z0,1e-9)&&near(r.z2,r.z0,1e-9), r);
}

console.log('— Degenerate intersections are not saved as NaN points —');
{
  const a=boot();
  const r=J(a,`(function(){points=[{Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"Shot",Flag:""}];pointCounter=2;
    let asked=0;calculatorInput=function(){asked++;};
    _saveCogoPoint({Northing:NaN,Easting:5000,Elevation:0},1,null,"INT");
    return JSON.stringify({asked,n:points.length});})()`);
  t('_saveCogoPoint refuses NaN coordinates', r.asked===0&&r.n===1, r);
  // The 4.8.32 group below now exercises these two guards through the
  // real tool entry points instead of pattern-matching their implementation.
}

console.log('— Prorate labels an excess as an excess —');
{
  t('shortage/excess label', /shortfall<0\?"Shortage:":"Excess:"/.test(html));
  t('no unconditional "Your Loss"', !/lbl:"Your Loss:"/.test(html));
}

console.log('— 4.8.23: Angle at Point deflection is off the prolongation —');
{
  const DEF=(b)=>`(function(){points=[{Point:1,Easting:0,Northing:0,Elevation:0},{Point:2,Easting:0,Northing:100,Elevation:0},{Point:3,Easting:${b[0]},Northing:${b[1]},Elevation:0}];
    let rows=null;showResult=function(t,r){rows=r;};
    cogoDeflection();const h=window._connClickHandler;h(points[0]);h(points[1]);h(points[2]);
    const g=k=>(rows.find(x=>x.lbl.indexOf(k)===0)||{}).val;
    return JSON.stringify({defl:g("Deflection"),inAz:g("Az #1"),outAz:g("Az #2"),interior:g("Interior")});})()`;
  const a=boot();
  const st=J(a,DEF([0,200])), rt=J(a,DEF([50,150])), lf=J(a,DEF([-100,100]));
  t('straight line: 0° deflection', /^0°00'00"/.test(st.defl), st);
  t('NE turn off a north line: 45° R', rt.defl==="45°00'00\" R", rt);
  t('due-west turn: 90° L', lf.defl==="90°00'00\" L", lf);
  t('Az #1→#2 is the incoming line (north)', /^(0°00'00"|N ?0°00'00" ?E)/.test(rt.inAz), rt);
  t('Az #2→#3 is the outgoing line', /^(45°00'00"|N ?45°00'00" ?E)/.test(rt.outAz), rt);
  t('interior angle unchanged (135°)', rt.interior==="135°00'00\"", rt);
}

console.log('— 4.8.23: offsetting a closed polyline closes the offset —');
{
  const a=boot();
  const r=J(a,`(function(){points=[];plotConnections=[];pointCounter=1;
    _polylines=[{name:"LOT",verts:[{E:0,N:0},{E:0,N:100},{E:100,N:100},{E:100,N:0},{E:0,N:0}],segs:[{type:"line"},{type:"line"},{type:"line"},{type:"line"}]}];
    calculatorInput=function(l,d,cb){cb("-10");}; showResult=function(){};
    _offsetPolyline(_polylines[0],0); const o=_polylines[1];
    return JSON.stringify({first:o.verts[0],last:o.verts[o.verts.length-1],n:points.length,conns:plotConnections.map(c=>[c.from,c.to])});})()`);
  t('start corner mitered to (−10, −10)', near(r.first.E,-10,1e-9)&&near(r.first.N,-10,1e-9), r);
  t('offset ring closes on itself', near(r.last.E,r.first.E,1e-9)&&near(r.last.N,r.first.N,1e-9), r);
  t('one point per corner (4), last line ends on the first point', r.n===4&&r.conns[3][1]===r.conns[0][0], r);
  const open=J(a,`(function(){points=[];plotConnections=[];pointCounter=1;
    _polylines=[{name:"L",verts:[{E:0,N:0},{E:0,N:100},{E:100,N:100}],segs:[{type:"line"},{type:"line"}]}];
    calculatorInput=function(l,d,cb){cb("10");}; showResult=function(){};
    _offsetPolyline(_polylines[0],0); return JSON.stringify(_polylines[1].verts);})()`);
  t('an open polyline still has free ends', near(open[0].E,10,1e-9)&&near(open[0].N,0,1e-9)&&near(open[2].N,90,1e-9), open);
}

console.log('— 4.8.23: Edit Coords takes 0; a cancelled COGO save leaves no undo step —');
{
  const a=boot();
  const r=J(a,`(function(){points=[{Point:7,Northing:5000,Easting:5000,Elevation:100,Type:"Shot",Flag:"",Description:"X"}];plotConnections=[];
    const ans=["0","0","abc"];let i=0;calculatorInput=function(l,d,cb){cb(ans[i++]);};alphaInput=function(l,d,cb){cb("X");};
    const mkEl=()=>({classList:{add(){},remove(){}},style:{},appendChild(){},setAttribute(){}});
    const od=document; document=new Proxy({},{get:(t,k)=>k==='createElement'?mkEl:od[k],set:()=>true});
    let btns=[];openModal=function(fn){btns=[];fn({set innerHTML(v){btns=[];},get innerHTML(){return "";},appendChild(b){btns.push(b);},classList:{add(){}},style:{}},function(){});};
    const p=points[0];
    _pointDetail(p);btns.find(x=>/Edit Coords/.test(x.textContent)).onclick();
    const afterBad={N:p.Northing,E:p.Easting,Z:p.Elevation};
    ans.splice(0,3,"0","0","0");i=0;
    _pointDetail(p);btns.find(x=>/Edit Coords/.test(x.textContent)).onclick();
    const afterZero={N:p.Northing,E:p.Easting,Z:p.Elevation};
    const s0=_snapshots.length;
    calculatorInput=function(l,d,cb){cb(null);};
    _saveCogoPoint({Northing:1,Easting:1,Elevation:0},null,null,"T");
    return JSON.stringify({afterBad,afterZero,undoAdded:_snapshots.length-s0});})()`);
  t('bad elevation changes nothing', r.afterBad&&r.afterBad.N===5000&&r.afterBad.Z===100, r);
  t('0 / 0 / 0 is stored as typed', r.afterZero&&r.afterZero.N===0&&r.afterZero.E===0&&r.afterZero.Z===0, r);
  t('cancelled COGO save adds no undo step', r.undoAdded===0, r);
}

// shared DOM stubs for sheets driven through their buttons
const STUBS=`const mkEl=()=>({classList:{add(){},remove(){},toggle(){}},style:{},appendChild(){},setAttribute(){},addEventListener(){}});
  const od=document; document=new Proxy({},{get:(t,k)=>k==='createElement'?mkEl:od[k],set:()=>true});
  let btns=[];openModal=function(fn){btns=[];fn({set innerHTML(v){btns=[];},get innerHTML(){return "";},appendChild(b){btns.push(b);},classList:{add(){}},style:{}},function(){});};
  const click=re=>{const b=btns.find(x=>re.test(x.textContent||""));if(!b)throw new Error("no button "+re);b.onclick();};`;

console.log('— 4.8.24: CSV import reads the header row —');
{
  const IMP=(text,first)=>`(function(){points=[];plotConnections=[];pointCounter=1;${STUBS}
    confirmDialog=function(m,cb){cb(true);};showResult=function(){};
    ${first?`_csvColMap={pt:0,n:2,e:1,z:3,desc:4};`:``}
    _parseCSV(${JSON.stringify(text)},"t.csv");click(/^Import$/);
    const p=points.find(q=>q.Point===1);return JSON.stringify(p&&{N:p.Northing,E:p.Easting,Z:p.Elevation,D:p.Description});})()`;
  const a=boot();
  const penz=J(a,IMP("Point,Easting,Northing,Elevation,Description\n1,500,1000,10,IP\n"));
  t('P,E,N,Z,D header: N and E land right', penz&&penz.N===1000&&penz.E===500&&penz.Z===10&&penz.D==="IP", penz);
  const bom=J(a,IMP("﻿Point,Easting,Northing,Elevation,Description\r\n1,500,1000,10,IP\r\n"));
  t('Excel byte-order mark and CRLF', bom&&bom.N===1000&&bom.E===500, bom);
  const xy=J(a,IMP("ID,X,Y,Z,Code\n1,500,1000,10,IP\n"));
  t('X / Y headers read as Easting / Northing', xy&&xy.N===1000&&xy.E===500, xy);
  const pnez=J(a,IMP("Point,Northing,Easting,Elevation,Description\n1,1000,500,10,IP\n",true));
  t('a remembered P,E,N map is not forced onto a P,N,E header', pnez&&pnez.N===1000&&pnez.E===500, pnez);
  const nohdr=J(a,IMP("1,1000,500,10,IP\n"));
  t('no header: default P,N,E,Z,D', nohdr&&nohdr.N===1000&&nohdr.E===500, nohdr);
}

console.log('— 4.8.24: DXF arcs past 180° and mirrored (OCS) entities —');
{
  const a=boot();
  const b=Math.tan(270*Math.PI/180/4);
  const dxf=["0","SECTION","2","ENTITIES",
    "0","LWPOLYLINE","8","BULB","90","2","70","0","10","0","20","0","42",String(b),"10","100","20","0",
    "0","ARC","8","MIR","10","-200","20","0","30","0","40","50","50","0","51","90","210","0","220","0","230","-1",
    "0","LWPOLYLINE","8","MIRPL","90","2","70","0","10","-300","20","0","42","1","10","-400","20","0","210","0","220","0","230","-1",
    "0","ENDSEC","0","EOF"].join("\n");
  const r=J(a,`(function(){points=[];plotConnections=[];pointCounter=1;showResult=function(){};
    _importDXFText(${JSON.stringify(dxf)},"t.dxf",true);
    const P=(c,ang)=>[+(c.centerE+c.R*Math.cos(ang)).toFixed(6),+(c.centerN+c.R*Math.sin(ang)).toFixed(6)];
    return JSON.stringify(plotConnections.filter(c=>c.type==="arc").map(c=>({cE:c.centerE,cN:c.centerN,R:c.R,delta:c.delta,mid:P(c,(c.startAngle+c.endAngle)/2),s:P(c,c.startAngle),e:P(c,c.endAngle)})));})()`);
  const [bulb,mir,mpl]=r;
  t('270° bulge: center on the far side of the chord', bulb&&near(bulb.cE,50,1e-6)&&near(bulb.cN,-50,1e-6)&&near(bulb.delta,270,1e-6), bulb);
  t('270° bulge still runs from vertex to vertex', bulb&&near(bulb.s[0],0,1e-6)&&near(bulb.e[0],100,1e-6), bulb);
  t('mirrored ARC: X reversed (center E +200)', mir&&near(mir.cE,200,1e-6)&&near(mir.cN,0,1e-6), mir);
  t('mirrored ARC: same end points as in CAD', mir&&near(mir.s[0],150,1e-6)&&near(mir.e[1],50,1e-6), mir);
  t('mirrored LWPOLYLINE: semicircle from E300 to E400, X reversed (N unchanged)', mpl&&near(mpl.cE,350,1e-6)&&near(mpl.s[0],300,1e-6)&&near(mpl.mid[1],50,1e-6), mpl);
}

console.log('— 4.8.24: deleting a point from the map is undoable —');
{
  const a=boot();
  const r=J(a,`(function(){points=[{Point:1,Northing:0,Easting:0,Elevation:0,Type:"Setup",Flag:""},{Point:2,Northing:10,Easting:0,Elevation:0,Type:"Shot",Flag:"",From:1}];
    plotConnections=[{from:1,to:2,style:"solid"}];currentPoint=points[1];_snapshots=[];_redoStack=[];
    ${STUBS} confirmDialog=function(m,cb){cb(true);};
    _pointContextMenu(points[1]);click(/Delete Point/);
    const gone=!points.some(p=>p.Point===2), occ=currentPoint;
    undoFromCanvas();
    return JSON.stringify({gone,occAfterDelete:occ,back:points.some(p=>p.Point===2),conn:plotConnections.length});})()`);
  t('point deleted', r.gone, r);
  t('deleting the occupied point leaves nothing occupied', r.occAfterDelete===null, r);
  t('Undo brings the point and its line back', r.back&&r.conn===1, r);
}

console.log('— 4.8.24: undoing a unit conversion restores the anchor —');
{
  const a=boot();
  const r=J(a,`(function(){units="ft";points=[{Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"Shot",Flag:""}];plotConnections=[];_snapshots=[];_redoStack=[];
    geoAnchor={lat:34,lon:-86,E:5000,N:5000,m2u:3.2808333};
    _takeSnapshot("Convert ft→m",true);_convertLinearUnits(0.3048006096);units="m";
    undoFromCanvas(); const und=JSON.parse(JSON.stringify(geoAnchor));
    redoFromCanvas(); const red=JSON.parse(JSON.stringify(geoAnchor));
    // an ordinary step must not carry the anchor: setting one after a shot survives undoing the shot
    geoAnchor=null;_snapshots=[];_takeSnapshot("Shot Pt #2");points.push({Point:2,Northing:1,Easting:1,Elevation:0,Type:"Shot",Flag:""});
    geoAnchor={lat:34,lon:-86,E:1,N:1,m2u:1};undoFromCanvas();
    return JSON.stringify({und,red,kept:geoAnchor});})()`);
  t('undo: anchor back in feet', r.und&&r.und.E===5000&&near(r.und.m2u,3.2808333,1e-9), r);
  t('redo: anchor converted again', r.red&&near(r.red.E,1524.003048,1e-6), r);
  t('undoing a shot keeps an anchor set after it', r.kept&&r.kept.E===1, r);
}

console.log('— 4.8.24: Correct Shot keeps the CSF off the elevation —');
{
  const a=boot();
  const r=J(a,`(function(){units="ft";surveyMode="3D";combinedScaleFactor=0.9996;
    const S={Point:1,Northing:0,Easting:0,Elevation:100,Type:"Setup",Flag:"",ih:5};
    const za=80*Math.PI/180, sd=300, hdG=sd*Math.sin(za)*0.9996;
    const pt={Point:2,Northing:hdG,Easting:0,Elevation:100+sd*Math.cos(za),Type:"Shot",Flag:"",From:1,ZenithAngle:"80.0000",IH:5,TH:5,SlopeDist:sd};
    points=[S,pt];plotConnections=[];showResult=function(){};
    bearingInput=function(l,d,cb){cb(d);};calculatorInput=function(l,d,cb){cb(d);};
    _correctShot(pt,S);
    const r1={Z:pt.Elevation,SD:pt.SlopeDist};
    calculatorInput=function(l,d,cb){cb(/vertical angle/i.test(l)?"280.0000":d);};   // the same angle read on face 2
    pt.Elevation+=5;   // knocked off, so a refused reading would leave it wrong
    showResult=function(t,r,b){const u=(b||[]).find(x=>/Use the readings/.test(x.txt));if(u)u.fn();};   // 4.8.38 asks
    _correctShot(pt,S);
    return JSON.stringify({r1,Z2:pt.Elevation,expZ:100+sd*Math.cos(za)});})()`);
  // the prompts round the defaults to 0.001, hence the tolerance (4.8.23 was 0.021 off)
  t('accepting the defaults leaves the elevation alone', near(r.r1.Z,r.expZ,1e-3), r);
  t('slope distance stays the measured 300', near(r.r1.SD,300,1e-3), r);
  t('a reverse-face VA (280°) is folded, not refused', near(r.Z2,r.expZ,1e-3), r);
}

// records every HTML write, so a screen can be checked for raw markup
const HTMLREC=`window.__html=[];
  const mkR=()=>{const o={_h:"",classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},dataset:{},
    appendChild(c){return c},removeChild(){},remove(){},setAttribute(){},getAttribute(){return null},addEventListener(){},
    querySelector(){return mkR()},querySelectorAll(){return []},focus(){},
    set innerHTML(v){this._h=v;window.__html.push(String(v));},get innerHTML(){return this._h}};return o;};
  const odR=document; document=new Proxy({},{get:(t,k)=>(k==='createElement'||k==='getElementById'||k==='querySelector')?()=>mkR():odR[k],set:()=>true});`;
const PAY='<img src=x onerror=PWN>';

console.log('— 4.8.25: text from a job file is shown as text —');
{
  t('number pad puts its value in as text', /id="calcDisp"><\/div>`;[\s\S]{0,200}disp\(\)\.textContent=defaultVal==null\?"":String\(defaultVal\);/.test(html));
  t('text pad puts its value in as text', /id="alphaDisp"[^`]*><\/div>`;[\s\S]{0,200}disp\(\)\.textContent=defaultVal==null\?"":String\(defaultVal\);/.test(html));
  t('neither pad writes its value as HTML', !/\$\{defaultVal\|\|""\}/.test(html));
  const a=boot();
  const r=J(a,`(function(){${HTMLREC}
    const P=${JSON.stringify(PAY)};
    points=[{Point:1,Northing:0,Easting:0,Elevation:0,Type:"Setup",Flag:""},
      {Point:2,Northing:10,Easting:0,Elevation:0,Type:P,Flag:"",Description:P,From:1,InstReading:P,TrueAz:P,ZenithAngle:P,HorizDist:10,SlopeDist:10,LatOffset:P}];
    currentPoint=points[0];plotConnections=[];
    _pointDetail(points[1]);_pointContextMenu(points[1]);
    calculatorInput(P,P,function(){});alphaInput(P,P,function(){});
    return JSON.stringify(window.__html.filter(h=>h.indexOf(P)>=0).map(h=>h.slice(Math.max(0,h.indexOf(P)-60),h.indexOf(P)+30)));})()`);
  t('point detail, point menu and both pads escape stored text', Array.isArray(r)&&r.length===0, r);

  const evil='Point,Northing,Easting,Elevation,Description,Type,Flag\n1,1000,500,10,IP,Shot,\n2,1010,500,10,IR,Shot,\n#CHAINLINK:'+JSON.stringify({
    connections:[{from:'<b>1</b>',to:2,style:'<i>x</i>'},{from:1,to:2,style:'dashed'},{type:'arc',centerE:'x<y',centerN:0,R:1,startAngle:0,endAngle:1}],
    surveyMode:'<svg>',units:'m',raw:{1:{Point:'<img>',Northing:'<b>',InstReading:'90.0000'}}})+'\n';
  const c=J(a,`(function(){showResult=function(){};confirmDialog=function(m,cb){cb(true);};
    _parseCSV(${JSON.stringify(evil)},"evil.csv");
    return JSON.stringify({pts:points.map(p=>[p.Point,p.Northing,p.InstReading]),conns:plotConnections,surveyMode});})()`);
  t('raw data cannot overwrite a point\'s number or coordinates', c.pts&&c.pts[0][0]===1&&c.pts[0][1]===1000&&c.pts[0][2]==='90.0000', c);
  t('connections with non-numeric ends or arc values are dropped', c.conns&&c.conns.length===1&&c.conns[0].style==='dashed', c);
  t('survey mode from a file is 2D or 3D only', c.surveyMode==='2D', c);
}

console.log('— 4.8.25: a second open copy cannot erase this one\'s work —');
{
  const a=boot();
  const r=J(a,`(function(){confirmDialog=function(m,cb){cb(false)};atmosphericSetup=function(){};_folderStep=function(){};
    let note="";_notify=function(m){note=m;};
    _startNewJob("SHARED",5000,5000,0);
    const id=_activeJobId;
    // another copy saves the job with a shot this copy has not seen
    const blob=JSON.parse(localStorage.getItem(_jobBlobKey(id)));
    blob.points.push({Point:2,Northing:5100,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"IRON PIN FOUND",From:1});
    localStorage.setItem(_jobBlobKey(id),JSON.stringify(blob));localStorage.setItem(_jobRevKey(id),"othercopy:1:1");
    // this copy, still on the old version, saves something
    showLabels=!showLabels;saveData();
    const after=JSON.parse(localStorage.getItem(_jobBlobKey(id))).points.map(p=>p.Description);
    const ram=points.map(p=>p.Description);
    // and once caught up, its own saves go through again
    points.push({Point:3,Northing:5200,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"FENCE",From:1});saveData();
    const later=JSON.parse(localStorage.getItem(_jobBlobKey(id))).points.map(p=>p.Description);
    return JSON.stringify({after,ram,later,note:!!note});})()`);
  t('the other copy\'s shot is still saved', r.after&&r.after.includes('IRON PIN FOUND'), r);
  t('this copy loaded it and said so', r.ram&&r.ram.includes('IRON PIN FOUND')&&r.note, r);
  t('after catching up, this copy saves normally', r.later&&r.later.includes('FENCE')&&r.later.includes('IRON PIN FOUND'), r);
}

console.log('— 4.8.25: KML batches, NGS marks and folder-copy names are per job —');
{
  const a=boot();
  const IMP=name=>`(function(){showResult=function(){};
    if(!geoAnchor){ const z=_SPC_ZONES.find(z=>/AL East/.test(z.name)); const f=_projForward(34,-86,z); _setAnchor(34,-86,z,f.E*_m2u(),f.N*_m2u()); }
    _kmlDoImport([{name:"${name}",coords:[{lat:34,lon:-86},{lat:34.001,lon:-86.001}],closed:false}],[],0,"${name}.kml",false);
    saveData(); return "ok";})()`;
  sr(a,IMP("CREEK"));
  const b=makeApp(html,a.store); b.run('loadData()');
  sr(b,IMP("FENCE"));
  const bt=J(b,`JSON.stringify(_polylines.map(p=>p.kmlBatch))`);
  t('an import after reopening gets its own batch', Array.isArray(bt)&&bt.length===2&&bt[0]!==bt[1], bt);

  const n=J(a,`(function(){confirmDialog=function(m,cb){cb(false)};atmosphericSetup=function(){};_folderStep=function(){};
    _stageNewJob();_startNewJob("A",5000,5000,0);_ngsMarks=[{pid:"AB1234",name:"MON",lat:34,lon:-86,E:5100,N:5100}];saveData();
    _stageNewJob();_startNewJob("B",10000,10000,0);return JSON.stringify(_ngsMarks);})()`);
  t('a new job starts with no NGS marks', Array.isArray(n)&&n.length===0, n);

  const nm=J(a,`(function(){confirmDialog=function(m,cb){cb(false)};atmosphericSetup=function(){};_folderStep=function(){};
    const nj=n=>{_stageNewJob();_startNewJob(n,5000,5000,0);};   // as Job Manager → New job does
    nj("Smith");const one=_csvCopyName();
    nj("Lot 7");const solo=_csvCopyName();
    nj("Smith");const two=_csvCopyName();
    return JSON.stringify({one,two,solo});})()`);
  t('a unique job name keeps its plain file name', nm.solo==="Lot_7.csv", nm);
  t('two jobs named the same get different folder copies', nm.two!==nm.one||!/^Smith_/.test(nm.two), nm);
  t('the second "Smith" is told apart by its id', /^Smith_[a-z0-9]{1,6}\.csv$/.test(nm.two), nm);
}

console.log('— 4.8.26: area labels keep their curves through Rotate / Translate / Scale and unit changes —');
{
  const SETUP=`units="ft";showResult=function(){};
    points=[{Point:1,Easting:5100,Northing:5000,Elevation:0,Type:"Shot",Flag:""},{Point:2,Easting:5000,Northing:4900,Elevation:0,Type:"Shot",Flag:""},
            {Point:3,Easting:5000,Northing:5000,Elevation:0,Type:"Shot",Flag:""}];
    plotConnections=[_buildArcConn(5000,5000,100,90,180,"cw","solid")];_areaLabels=[];
    const P=n=>points.find(p=>p.Point===n);const poly=[P(1),P(2),P(3)];
    _drawAreaLabel(poly,_computePolyArea(poly,[plotConnections[0]]).area,"ft",[_areaCurveSignature(plotConnections[0])]);`;
  const q=(Math.PI*100*100/4/43560).toFixed(4)+" ac";
  const a=boot();
  const tr=sr(a,`(function(){${SETUP}
    const dN_=100;points.forEach(p=>{p.Northing+=dN_;});_cogoXformExtras(q=>({E:q.E,N:q.N+dN_}),0);
    plotConnections.forEach(c=>{if(c.type==="arc")c.centerN+=dN_;});_recomputeAreaLabels();return _areaLabels[0].label;})()`);
  t('after Translate the label is still the curved area ('+q+')', tr===q, tr);
  const rot=sr(a,`(function(){${SETUP}
    const deg=30,c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);
    points.forEach(p=>{const z=_rotateEN(p.Easting,p.Northing,4000,4000,c,s);p.Easting=z.E;p.Northing=z.N;});
    _cogoXformExtras(z=>_rotateEN(z.E,z.N,4000,4000,c,s),deg);
    plotConnections.forEach(k=>{if(k.type==="arc"){const z=_rotateEN(k.centerE,k.centerN,4000,4000,c,s);k.centerE=z.E;k.centerN=z.N;k.startAngle-=deg*Math.PI/180;k.endAngle-=deg*Math.PI/180;}});
    _recomputeAreaLabels();return _areaLabels[0].label;})()`);
  t('after Rotate 30° about another point it is still the curved area', rot===q, rot);
  const cv=sr(a,`(function(){${SETUP}_convertLinearUnits(0.3048006096);units="m";_recomputeAreaLabels();return _areaLabels[0].label;})()`);
  t('after ft→m it reads the curved area in hectares', cv===(Math.PI*100*100/4*0.3048006096**2/10000).toFixed(4)+" ha", cv);
  const old=sr(a,`(function(){units="ft";
    points=[{Point:1,Easting:5100,Northing:5100,Elevation:0},{Point:2,Easting:5000,Northing:5000,Elevation:0},{Point:3,Easting:5000,Northing:5100,Elevation:0}];
    plotConnections=[_buildArcConn(5000,5100,100,90,180,"cw","solid")];
    _areaLabels=[{E:5030,N:5070,label:"0.1148 ac",ptNums:[1,2,3],u:"ft",arcSigs:[{type:"arc",cx:5000,cy:5000,R:100}]}];
    _recomputeAreaLabels();return _areaLabels[0].label;})()`);
  t('a label left behind by an older version finds its arc again', old===q, old);
}

console.log('— 4.8.27: stations, NGS cards, XML exports and CSV records —');
{
  const a=boot();
  const st=J(a,`(function(){units="ft";const f=[1299.999,150.996,99.995,1250,-0.6].map(_fmtSta);units="m";f.push(_fmtSta(0.9999));return JSON.stringify(f);})()`);
  t('stations round as a whole: 1299.999 → 13+00.00', st[0]==="13+00.00", st);
  t('150.996 → 1+51.00, 99.995 → 1+00.00', st[1]==="1+51.00"&&st[2]==="1+00.00", st);
  t('negative and metric stations', st[3]==="12+50.00"&&st[4]==="-0+00.60"&&st[5]==="0+001.00", st);

  const P='<img src=x onerror=PWN>';
  const ng=J(a,`(function(){${HTMLREC}const P=${JSON.stringify(P)};
    const z=_SPC_ZONES.find(z=>/AL East/.test(z.name)); const f=_projForward(34,-86,z); _setAnchor(34,-86,z,f.E*_m2u(),f.N*_m2u());
    _ngsSave=function(){};
    _ngsCard({pid:P,name:P,lat:34.001,lon:-86.001,cond:P,condDate:P,posDatum:P,posOrder:P,monType:P,stamping:P,setting:P,stability:P,spcZone:P,spcN:P,spcE:P,toReach:P});
    return JSON.stringify(window.__html.filter(h=>h.indexOf(P)>=0).length);})()`);
  t('NGS card escapes every field', ng===0, ng);

  const xml=J(a,`(function(){requirePro=function(){return true};showResult=function(){};const got={};
    _deliverFile=function(b,name){got[name.split(".").pop()]=b;};
    Blob=function(p){this.t=p.join("");};
    jobName="Smith--Lot 4 & <Co>";units="ft";
    points=[{Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"Setup",Flag:"",Description:"IR & CAP \\u0001 (FOUND)"},
            {Point:2,Northing:5100,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"PK",From:1}];
    plotConnections=[{from:1,to:2,style:"solid"}];
    const z=_SPC_ZONES.find(z=>/AL East/.test(z.name)); const f=_projForward(34,-86,z); _setAnchor(34,-86,z,f.E*_m2u(),f.N*_m2u());
    exportSVG();exportKML();exportLandXML();
    const out={};for(const k in got){const t=got[k].t;out[k]={ctl:/[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F]/.test(t),dashComment:/<!--(?:(?!-->)[\\s\\S])*--(?!>)/.test(t)};}
    return JSON.stringify(out);})()`);
  t('SVG, KML and LandXML carry no control characters', xml&&xml.svg&&!xml.svg.ctl&&!xml.kml.ctl&&!xml.xml.ctl, xml);
  t('SVG comment has no "--" from the job name', xml&&xml.svg&&!xml.svg.dashComment, xml);

  const rt=J(a,`(function(){units="ft";showResult=function(){};confirmDialog=function(m,cb){cb(true)};
    points=[{Point:1,Northing:5000,Easting:5000,Elevation:0,Type:"KML",Flag:"",Description:"OLD FENCE\\nNORTH SIDE"},
            {Point:2,Northing:5100,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"5/8\\" IR, CAP",From:1}];
    plotConnections=[];const csv=_buildCSV();_jobFileAsNew=true;_parseCSV(csv,"copy.csv");
    return JSON.stringify(points.map(p=>[p.Point,p.Type,p.Description]));})()`);
  t('a description with a line break survives the CSV copy', rt&&rt[0]&&rt[0][1]==="KML"&&rt[0][2]==="OLD FENCE\nNORTH SIDE", rt);
  t('and so does one with an inch mark and a comma', rt&&rt[1]&&rt[1][2]==='5/8" IR, CAP', rt);
  const sp=J(a,`JSON.stringify(_splitCSVLine('1,1000,500,10,5/8" IR,EXTRA'))`);
  t('an unquoted 5/8" IR does not swallow the next field', sp&&sp.length===6&&sp[4]==='5/8" IR'&&sp[5]==="EXTRA", sp);
}

console.log('— 4.8.28: deed fractions and plat curve shorthand —');
{
  const a=boot();
  const D=txt=>J(a,`(function(){const c=parseDeedText(${JSON.stringify(txt)});const comp=computeDeed(c,0,0,0);const v=comp.verts,p=v[v.length-2]||{E:0,N:0},q=v[v.length-1]||{E:0,N:0};
    return JSON.stringify({types:c.map(x=>x.type),dist:(c.find(x=>x.type==="line")||{}).dist,ch:Math.hypot(q.E-p.E,q.N-p.N),az:((Math.atan2(q.E-p.E,q.N-p.N)*180/Math.PI)+360)%360});})()`);
  const h=D("thence N 10 E 1/2 chain"), q=D("thence S 0 W 3/4 of a chain to a stake");
  t('"1/2 chain" is 33 ft (it read 132)', near(h.dist,33,1e-9), h);
  t('"3/4 of a chain" is 49.5 ft', near(q.dist,49.5,1e-9), q);
  const ali=sr(a,`_deedNormalize("THE SE 1/4 OF THE NW 1/4 OF SECTION 12, A 1/2 INCH REBAR")`);
  t('section fractions and a 1/2 inch rebar are left alone', ali==="THE SE 1/4 OF THE NW 1/4 OF SECTION 12, A 1/2 INCH REBAR", ali);
  for(const txt of [`thence along a curve to the right (R=500.00', L=100.00', CB=S 45°00'00" W, CD=99.83')`,
                    `thence along a curve to the right, R=500.00', L=100.00', CB=S 45°00'00" W, CD=99.83'`,
                    `thence along a curve to the right having R=500.00 feet, L=100.00 feet, Ch. Brg. S 45°00'00" W, Ch. 99.83 feet`]){
    const r=D(txt);
    t('curve shorthand: '+txt.slice(36,70)+'… is one curve, chord S45°W 99.83', r.types.length===1&&r.types[0]==="curve"&&near(r.ch,99.83,0.01)&&near(r.az,225,1e-6), r);
  }
}

console.log('— 4.8.29: deed wording —');
{
  const a=boot();
  const L=txt=>J(a,`(function(){const c=parseDeedText(${JSON.stringify(txt)});const l=c.find(x=>x.type==="line")||c[0]||{};
    return JSON.stringify({n:c.length,types:c.map(x=>x.type),az:l.bearing?_deedBearingToAz(l.bearing):(l.compassAz!=null?l.compassAz:null),dist:l.dist});})()`);
  const cases=[["thence North Forty-Seven Degrees East 100 feet",47,100,"written-out bearing (was due North)"],
    ["thence South Eighty Nine Degrees Thirty Minutes West 200 feet",269.5,200,"written-out degrees and minutes"],
    ["thence N45W 100 feet",315,100,"bearing with no spaces"],["thence N 10 E 1/4 mile",10,1320,"a quarter mile"],
    ["thence N 10 E one-half chain",10,33,"a fraction in words"],["thence N 0-0-0 E 45,5 metres to a point",0,149.2779,"a decimal comma"],
    ["thence NORTHEAST 10 poles to a stake",45,165,"a bare point of the compass"]];
  for(const [txt,az,d,nm] of cases){const r=J(a,`(function(){const c=parseDeedText(${JSON.stringify(txt)});const l=c.find(x=>x.type==="line")||{};return JSON.stringify({az:l.bearing?_deedBearingToAz(l.bearing):(l.compassAz!=null?l.compassAz:null),dist:l.dist});})()`);
    t(nm+': '+txt.slice(7), near(r.az,az,1e-6)&&near(r.dist,d,1e-3), r);}
  const corner=J(a,`JSON.stringify(parseDeedText("thence to the Northeast corner of said lot, 100 feet").map(x=>x.type))`);
  t('"the Northeast corner" is not read as a bearing', Array.isArray(corner)&&corner[0]==="partial", corner);
  const pima=J(a,`JSON.stringify(parseDeedText("thence N 28 W 67.99 feet to a point on a curve from which the radius bears S 39°23'41\\" E, a distance of 614.58 feet; thence continue along the arc of said curve northeasterly concave to the southeast having a radius of 614.58 feet, a central angle of 25°14'35\\", an arc distance of 270.77 feet").map(x=>[x.type,x.dist||x.radius]))`);
  t('the course before "to a point on a curve" is kept (it was dropped)', pima&&pima.length===2&&pima[0][0]==="line"&&near(pima[0][1],67.99,1e-9)&&pima[1][0]==="curve"&&pima[1][1]===614.58, pima);
  const chord=J(a,`(function(){const c=parseDeedText("thence S 45°00'00\\" W along a curve to the right, R=500.00', 99.83' (chord)");const g=computeDeed(c,0,0,0),v=g.verts,q=v[v.length-1];return JSON.stringify({types:c.map(x=>x.type),E:q.E,N:q.N});})()`);
  t('"S 45° W along a curve …, 99.83\' (chord)" ends S45°W 99.83 ft', chord&&chord.types.length===1&&near(Math.hypot(chord.E,chord.N),99.83,0.01)&&near(chord.E,chord.N,1e-6), chord);
  const dec=J(a,`(function(){const c=parseDeedText("thence N 0°00'00\\" E 100 feet; thence along a curve to the right having a radius of 500.00 feet and a central angle of 11.4592 degrees");const cv=c.find(x=>x.type==="curve");return JSON.stringify(cv&&cv.delta);})()`);
  t('a decimal central angle is read', near(dec,11.4592,1e-9), dec);
  const berea=J(a,`(function(){const f=parseDeedFigures("A lot beginning at a point in the North line of Berea Street which is 316 feet west of the west line of College Street, and from said point of beginning run in a northerly direction and at right angles to the north line of Berea Street a distance of 185 feet to a point, thence deflecting to the left at an angle of 96 degrees 00 minutes and run in a westerly direction a distance of 150 feet to a point; thence in a southerly direction a distance of 190 feet to a point; thence in an easterly direction a distance of 155 feet to the point of beginning.")[0];
    return JSON.stringify(f.calls.filter(c=>!c.tie&&c.type!=="partial").map(c=>c.dist));})()`);
  t('Berea St (Gadsden): the course in the beginning sentence is read — 185, 150, 190, 155', Array.isArray(berea)&&berea.join()==="185,150,190,155", berea);
}

console.log('— 4.8.30: field tools —');
{
  const a=boot();
  // prism constant goes on along the line of sight: an SD shot and the same shot as HD land on one point
  const SH=(mode,dist)=>J(a,`(function(){units="ft";surveyMode="3D";distMode="${mode}";hzMode="az";bearingMode="az";prismConstant=-0.0984;_ppmEnabled=false;combinedScaleFactor=1;
    points=[{Point:1,Northing:5000,Easting:5000,Elevation:100,Type:"Setup",Flag:"",ih:5}];pointCounter=2;plotConnections=[];currentPoint=points[0];showResult=function(){};takeShot=function(){};
    _processShot({pt:"2",az:"0.0000",dist:"${dist}",va:"60.0000",ih:"5",th:"5",desc:"T",line:"none",offLat:"0",offVert:"0"},true,5,points[0]);
    const p=points.find(q=>q.Point===2);return JSON.stringify({N:p.Northing,Z:p.Elevation});})()`);
  const sd=SH("SD",300), hd=SH("HD",(300*Math.sin(Math.PI/3)).toFixed(9));
  t('prism constant: HD-mode shot lands where the SD shot does', near(sd.N,hd.N,1e-6)&&near(sd.Z,hd.Z,1e-6), {sd,hd});

  // one cascade for both shot corrections
  const CASC=re=>J(a,`(function(){units="ft";surveyMode="2D";combinedScaleFactor=1;
    points=[{Point:1,Northing:0,Easting:0,Elevation:0,Type:"Setup",Flag:""},
      {Point:2,Northing:100,Easting:0,Elevation:0,Type:"Shot",Flag:"",From:1,InstReading:"0.0000",TrueAz:"0°00'00\\"",HorizDist:100},
      {Point:3,Northing:100,Easting:100,Elevation:0,Type:"Shot",Flag:"",From:2,InstReading:"90.0000",TrueAz:"90°00'00\\"",HorizDist:100}];
    plotConnections=[];let btns=[];showResult=function(t,r,acts){btns=acts||[];};
    const ans=["10.0000","100.000"];let i=0;bearingInput=function(l,d,cb){cb(ans[i++]);};calculatorInput=function(l,d,cb){cb(ans[i++]);};
    _correctShot(points[1],points[0]);const b=btns.find(x=>${re}.test(x.txt));if(!b)return JSON.stringify(btns.map(x=>x.txt));b.fn();
    return JSON.stringify({E:points[2].Easting,N:points[2].Northing,az:points[2].TrueAz});})()`);
  const rot=CASC("/^Rotate/"), sh=CASC("/^Shift/");
  t('Correct Shot → rotate & shift: the next leg turns 10° with it', near(rot.E,115.84559,1e-4)&&near(rot.N,81.11595,1e-4)&&rot.az==="100°00'00\"", rot);
  t('Correct Shot → shift only: the next leg keeps its bearing', near(sh.E,117.36482,1e-4)&&near(sh.N,98.48078,1e-4)&&sh.az==="90°00'00\"", sh);
  t('Re-enter Raw Reading offers the same three choices', /Rotate & shift chain \(backsighted along this leg\)[\s\S]{0,1200}Shift chain only[\s\S]{0,600}No — This Point Only/.test(html));

  // open traverse closing on a known point
  const tv=J(a,`(function(){units="ft";showResult=function(t,r,acts){window.__acts=acts;};confirmDialog=function(m,cb){cb(true)};
    points=[{Point:1,Northing:0,Easting:0,Elevation:0,Type:"Setup",Flag:""},{Point:2,Northing:100,Easting:0.06,Elevation:0,Type:"Shot",Flag:"",From:1},
      {Point:3,Northing:200,Easting:0.12,Elevation:0,Type:"Shot",Flag:"",From:2},{Point:9,Northing:200,Easting:0,Elevation:0,Type:"Control",Flag:""}];
    const P=n=>points.find(p=>p.Point===n);const poly=[P(1),P(2),P(3)];
    _bowditchAdjust(poly,0,0.12,200,P(9));   // applies at once
    return JSON.stringify({p3:[P(3).Easting,P(3).Northing],p2:[P(2).Easting,P(2).Northing]});})()`);
  t('open traverse: the closing station is held to the known point', tv&&tv.p3&&near(tv.p3[0],0,1e-6)&&near(tv.p3[1],200,1e-6), tv);
  t('open traverse: the error is spread by distance (mid station half)', tv&&tv.p2&&near(tv.p2[0],0,1e-6), tv);
  t('Traverse Correction offers "Close on another known point…"', /Close on another known point…/.test(html));

  // DXF circles
  const dxf=["0","SECTION","2","ENTITIES","0","CIRCLE","8","MH","10","500","20","600","30","0","40","2.5","0","ENDSEC","0","EOF"].join("\n");
  const ci=J(a,`(function(){points=[];plotConnections=[];showResult=function(){};_importDXFText(${JSON.stringify(dxf)},"t.dxf",true);
    const c=plotConnections[0];let out="";_deliverFile=function(b){};Blob=function(p){out=p.join("");};requirePro=function(){return true};
    try{exportDXF();}catch(e){}const dx=out;out="";try{exportLandXML();}catch(e){}
    return JSON.stringify({cE:c&&c.centerE,R:c&&c.R,delta:c&&c.delta,dxfCircle:dx.indexOf("\\nCIRCLE\\n")>=0,dxfArc:dx.indexOf("\\nARC\\n")>=0,xmlCurves:(out.match(/<Curve /g)||[]).length});})()`);
  t('DXF CIRCLE imports as a full circle', ci&&ci.cE===500&&ci.R===2.5&&near(ci.delta,360,1e-9), ci);
  t('… exports back to DXF as a CIRCLE, not a zero-length ARC', ci&&ci.dxfCircle&&!ci.dxfArc, ci);
  t('… and to LandXML as two half curves', ci&&ci.xmlCurves===2, ci);

  // lat/lon paste
  const LL=x=>J(a,`JSON.stringify(_parseLatLon(${JSON.stringify(x)}))`);
  const pre=LL("N 34 00 44.3 W 86 02 44.2"), cm=LL("34,0123, -86,0456"), sw=LL("-86.0456, 34.0123"), ps=LL("34.0123,86.0456");
  t('hemisphere letters written first, with spaces', pre&&near(pre.lat,34.0123056,1e-6)&&near(pre.lon,-86.0456111,1e-6), pre);
  t('decimal commas', cm&&near(cm.lat,34.0123,1e-9)&&near(cm.lon,-86.0456,1e-9), cm);
  t('lon-first is kept as typed but named', sw&&sw.lat===-86.0456&&/pasted first/.test(sw.note||""), sw);
  t('a US longitude without its minus is named', ps&&ps.lon===86.0456&&/minus/.test(ps.note||""), ps);

  // a stale second copy keeps its new point
  const tc=J(a,`(function(){confirmDialog=function(m,cb){cb(false)};atmosphericSetup=function(){};_folderStep=function(){};let note="";_notify=function(m){note=m;};
    _stageNewJob();_startNewJob("SHARED",5000,5000,0);const id=_activeJobId;
    const blob=JSON.parse(localStorage.getItem(_jobBlobKey(id)));
    blob.points.push({Point:2,Northing:5100,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"THEIRS",From:1});
    localStorage.setItem(_jobBlobKey(id),JSON.stringify(blob));localStorage.setItem(_jobRevKey(id),"othercopy:1:1");
    points.push({Point:2,Northing:5000,Easting:5100,Elevation:0,Type:"Shot",Flag:"",Description:"MINE",From:1});
    plotConnections.push({from:1,to:2,style:"solid"});saveData();
    const saved=JSON.parse(localStorage.getItem(_jobBlobKey(id)));
    return JSON.stringify({d:saved.points.map(p=>p.Point+":"+p.Description),conns:saved.connections||saved.plotConnections,note});})()`);
  t('stale copy: the other copy\'s point and this copy\'s new point both saved', tc&&tc.d&&tc.d.includes("2:THEIRS")&&tc.d.some(x=>/^3:MINE$/.test(x)), tc);
  t('… the new point was renumbered (#2→#3) and said so', tc&&/#2→#3/.test(tc.note||""), tc);
  t('legacy survey mode is 2D or 3D only', /surveyMode=_lsGet\("cl_surveyMode"\)==="3D"\?"3D":"2D"/.test(html));
}

console.log('— 4.8.31: international feet and polyline offsets —');
{
  const a=boot();
  // a published international-foot SPC coordinate anchors exactly where the monument is
  const RT=fk=>J(a,`(function(){units="ft";footKind="${fk}";showResult=function(){};
    const z=_SPC_ZONES.find(q=>/^SC/.test(q.name)); const lat=34.0, lon=-81.0;
    const g=_projForward(lat,lon,z), f=${fk==="intl"?"1/0.3048":"3937/1200"};
    points=[{Point:1,Northing:g.N*f,Easting:g.E*f,Elevation:0,Type:"Control",Flag:""}];currentPoint=points[0];
    _anchorFromGrid(z,"test"); const b=_gpsToJob(lat,lon);
    return JSON.stringify({off:Math.hypot(b.N-g.N*f,b.E-g.E*f),m2u:geoAnchor.m2u});})()`);
  const ri=RT("intl"), ru=RT("us");
  t('intl-ft grid anchor: GPS on the monument lands on its published coordinate', ri&&near(ri.off,0,0.001)&&near(ri.m2u,1/0.3048,1e-12), ri);
  t('US-ft grid anchor is unchanged', ru&&near(ru.off,0,0.001)&&near(ru.m2u,3937/1200,1e-12), ru);
  // an intl-ft job anchored before 4.8.31 is named once, and nothing moves
  const W=()=>J(a,`(function(){let note="";_notify=function(m){note=m;};units="ft";footKind="intl";_activeJobId="ftjob1";
    points=[{Point:1,Northing:788303.868,Easting:2000000,Elevation:0,Type:"Control",Flag:""}];
    geoAnchor={lat:34,lon:-81,E:2000000,N:788303.868,mx:0,my:0,conv:0,zoneName:"SC (3900)",m2u:3937/1200};
    const r=_anchorAudit("open");return JSON.stringify({warn:!!r.footMismatch,note,kept:!!geoAnchor&&geoAnchor.m2u===3937/1200&&geoAnchor.E===2000000});})()`);
  const w1=W(), w2=W();
  t('old intl-ft anchor: named on open, anchor untouched', w1&&w1.warn&&/international feet/.test(w1.note)&&w1.kept, w1);
  t('… only once per job', w2&&!w2.warn&&w2.kept, w2);

  // a repeated vertex no longer breaks the offset corner
  const OF=verts=>J(a,`(function(){units="ft";points=[];plotConnections=[];pointCounter=1;showResult=function(){};alphaInput=(l,d,cb)=>cb(d);confirmDialog=(m,cb)=>cb(true);
    calculatorInput=function(l,d,cb){cb("10");};
    const v=${JSON.stringify(verts)};_polylines=[{name:"L",verts:v,segs:v.slice(1).map(()=>({type:"line"}))}];
    _offsetPolyline(_polylines[0],0);const o=_polylines[1];
    return JSON.stringify({v:o.verts.map(p=>[p.E,p.N]),n:points.length});})()`);
  const dup=OF([{E:0,N:0},{E:0,N:100},{E:0,N:100},{E:100,N:100}]);
  const cln=OF([{E:0,N:0},{E:0,N:100},{E:100,N:100}]);
  t('offset across a repeated vertex: corner mitered at (10, 90)', dup&&dup.v.length===3&&near(dup.v[1][0],10,1e-9)&&near(dup.v[1][1],90,1e-9), dup);
  t('… same polyline and points as without the repeat', dup&&cln&&dup.n===cln.n&&dup.v.every((p,i)=>near(p[0],cln.v[i][0],1e-9)&&near(p[1],cln.v[i][1],1e-9)), {dup,cln});
}

console.log('— 4.8.32: degenerate geometry and scale-aware tangencies —');
{
  const a=boot();
  // Run the actual tool entry points, replacing only input/display and the
  // final store callback. Execute each offered save action to inspect the
  // exact coordinates it would pass to the existing save pipeline.
  const run=(tool,coords,inputs,picks=[])=>J(a,`(function(){
    points=${JSON.stringify(coords)}.map((p,i)=>({Point:i+1,Easting:p[0],Northing:p[1],Elevation:0}));
    tempGeom=[];tempIntersections=[];
    const inputs=${JSON.stringify(inputs.map(String))},picks=${JSON.stringify(picks)};
    const alerts=[],actions=[],saved=[];let title="",rows=[],preview=[],zoom=[],asked=0;
    alert=m=>alerts.push(String(m));
    calculatorInput=(l,d,cb)=>{asked++;cb(inputs.shift());};
    _pickPoint=(l,cb)=>cb(points[picks.shift()-1]);
    plotPoints=function(){};
    zoomToPoints=p=>{zoom=p;};
    showResult=(t,r,acts)=>{title=t;rows=r;actions.push(...(acts||[]).filter(x=>x.txt!=="Cancel").map(x=>x.fn));};
    const doc=document;
    document=new Proxy({}, {get:(_,k)=>k==="createElement"?(()=>({})):doc[k]});
    openModal=cb=>cb({innerHTML:"",appendChild(b){if(b.textContent!=="Cancel"&&b.onclick)actions.push(b.onclick);}},()=>{});
    _saveCogoPoint=p=>saved.push([p.Easting,p.Northing]);
    _promptSaveInt=(E,N)=>saved.push([E,N]);_resectSave=(N,E)=>saved.push([E,N]);
    try {
      ${tool}
      preview=tempIntersections.slice();
      const n=actions.length;actions.slice().forEach(fn=>fn());
      return JSON.stringify({alerts,title,rows,n,saved,preview,zoom,asked});
    } finally {document=doc;}
  })()`);
  const offset=(coords,picks)=>run('cogoOffsetPoint()',coords,[50,20],picks);
  const invalid=(r,re)=>r&&r.n===0&&r.saved.length===0&&r.preview.length===0&&r.alerts.some(m=>re.test(m));
  const baseline=[[10000,10000],[10000,10000]];
  const o=offset(baseline,[1,2]),same=offset(baseline,[1,1]);
  t('offset rejects coincident coordinates before prompting/saving',invalid(o,/zero length/)&&o.asked===0,o);
  t('offset rejects the same point selected twice',invalid(same,/zero length/)&&same.asked===0,same);
  const normal=offset([[10000,10000],[10000,10100]],[1,2]);
  t('valid offset remains +20 east, +50 north',normal.n===1&&near(normal.saved[0][0],10020,1e-8)&&near(normal.saved[0][1],10050,1e-8),normal);

  const r0=run('_resection2ptDistOnly()',baseline,[1,100,2,100]);
  const rs=run('_resection2ptDistOnly()',baseline,[1,100,1,100]);
  t('distance resection rejects distinct controls at the same coordinates',invalid(r0,/same center/),r0);
  t('distance resection rejects the same control number twice',invalid(rs,/same center/),rs);
  const def=(coords)=>run('cogoDeflection();const h=window._connClickHandler;points.forEach(p=>h(p));',coords,[]);
  const da=def([[0,0],[0,0],[100,100]]),db=def([[0,0],[50,50],[50,50]]);
  t('deflection rejects coincident vertex and first point',invalid(da,/vertex coincides/),da);
  t('deflection rejects coincident vertex and third point',invalid(db,/vertex coincides/),db);
  const four=run('intFourPoint()',[[0,0],[0,0],[-10,5],[10,5]],[],[1,2,3,4]);
  t('four-point intersection distinguishes a zero-length line from parallel lines',invalid(four,/zero length/),four);
  const shared=run('intFourPoint()',[[0,0],[0,100],[100,0]],[],[1,2,1,3]);
  t('four-point intersection still permits two lines sharing an endpoint',shared.n===1&&near(shared.saved[0][0],0,1e-9)&&near(shared.saved[0][1],0,1e-9),shared);

  const z=boot();
  const bounds=J(z,`(function(){const calls=[];zoomToWorldBounds=(...a)=>calls.push(a);
    zoomToPoints([{E:12,N:34},{E:NaN,N:Infinity},{E:18,N:28}]);
    zoomToPoints([{E:NaN,N:0},{E:0,N:-Infinity}]);
    return JSON.stringify(calls);})()`);
  t('zoom ignores non-finite coordinates and does nothing when none are valid',JSON.stringify(bounds)===JSON.stringify([[12,18,28,34,0.3]]),bounds);

  const circles=(name,coords,r1,r2)=>name==='intDistDist'?
    run('intDistDist()',coords,[r1,r2],[1,2]):run(name+'()',coords,[1,r1,2,r2]);
  const one=(r,e,n,tol=1e-7)=>r&&r.n===1&&r.alerts.length===0&&r.saved.length===1&&near(r.saved[0][0],e,tol)&&near(r.saved[0][1],n,tol)&&r.preview.length<=1;
  const two=(r,expected,tol=1e-7)=>r&&r.n===2&&r.alerts.length===0&&r.saved.length===2&&expected.every(([e,n])=>r.saved.some(p=>near(p[0],e,tol)&&near(p[1],n,tol)));
  for(const name of ['intDistDist','intArcArc','_resection2ptDistOnly']){
    const ext=circles(name,[[0,0],[100,0]],50,50);
    const inn=circles(name,[[0,0],[30,0]],50,20);
    const rev=circles(name,[[0,0],[30,0]],20,50);
    t(name+': external tangent offers one valid save',one(ext,50,0),ext);
    t(name+': internal tangent offers one valid save',one(inn,50,0),inn);
    t(name+': internal tangent with larger second radius',one(rev,-20,0),rev);
    const cross=circles(name,[[0,0],[80,0]],50,50);
    t(name+': two real intersections remain distinct',two(cross,[[40,30],[40,-30]]),cross);
    const gap=circles(name,[[0,0],[100.00001,0]],50,50);
    const contained=circles(name,[[0,0],[29.99999,0]],50,20);
    t(name+': real separation and containment are rejected',invalid(gap,/intersect|apart/) && invalid(contained,/inside|intersect/),{gap,contained});
    const dx=99.99999, h=Math.sqrt((50-dx/2)*(50+dx/2));
    const close=circles(name,[[0,0],[dx,0]],50,50);
    t(name+': close but distinct crossings are not collapsed',two(close,[[dx/2,h],[dx/2,-h]]),close);
    // Rotated exact tangencies, both on assumed and State Plane-sized
    // coordinates; unequal radii and both internal tangent orientations.
    let bad=null;
    for(const [base,scale] of [[0,0.01],[10000,1],[2000000,1000]]){
      for(let i=0;i<32;i++){
        const ang=(i+0.37)*Math.PI/16,ux=Math.cos(ang),uy=Math.sin(ang);
        for(const [r1,r2,d,radial] of [[50,20,70,50],[50,20,30,50],[20,50,30,-20]]){
          const p=[[base,base],[base+d*scale*ux,base+d*scale*uy]];
          const r=circles(name,p,r1*scale,r2*scale);
          if(!one(r,base+radial*scale*ux,base+radial*scale*uy,1e-7)){bad={base,scale,i,r1,r2,d,r};break;}
        }
        if(bad)break;
      }
      if(bad)break;
    }
    t(name+': 288 rotated external/internal tangencies at three scales',!bad,bad);
  }

  const line=(coords,R)=>run('intArcLine()',coords,[1,R,2,3]);
  const zeroLine=line([[0,0],[100,50],[100,50]],50);
  const concentric=circles('intArcArc',[[0,0],[0,0]],50,50);
  t('Arc–Line guards a zero-length line',invalid(zeroLine,/same point/),zeroLine);
  t('Arc–Arc guards concentric circles',invalid(concentric,/same center/),concentric);
  const tl=line([[0,0],[-100,50],[100,50]],50);
  t('arc–line tangent has one save',one(tl,0,50),tl);
  const sec=line([[0,0],[-100,30],[100,30]],50);
  t('arc–line secant preserves both solutions',two(sec,[[-40,30],[40,30]]),sec);
  const miss=line([[0,0],[-100,50.00001],[100,50.00001]],50);
  const cc=line([[0,0],[-100,49.99999],[100,49.99999]],50);
  const hh=Math.sqrt((50-49.99999)*(50+49.99999));
  t('arc–line real miss rejected, near-tangent secant stays two',invalid(miss,/misses/)&&two(cc,[[-hh,49.99999],[hh,49.99999]]),{miss,cc});
  let bad=null;
  for(const [base,scale] of [[0,0.01],[10000,1],[2000000,1000]]){
    for(let i=0;i<32;i++){
      const ang=(i+0.37)*Math.PI/16,ux=Math.cos(ang),uy=Math.sin(ang);
      const e=base-50*scale*uy,n=base+50*scale*ux;
      const r=line([[base,base],[e-100*scale*ux,n-100*scale*uy],[e+200*scale*ux,n+200*scale*uy]],50*scale);
      if(!one(r,e,n,1e-7)){bad={base,scale,i,r};break;}
    }
    if(bad)break;
  }
  t('arc–line: 96 rotated exact tangencies at three scales',!bad,bad);
}


console.log('— 4.8.33: inverse display and weak intersection geometry —');
{
  const a=boot();
  const run=(tool,coords)=>J(a,`(function(){
    points=${JSON.stringify(coords.map(([Easting,Northing,Elevation=0],i)=>({Point:i+1,Easting,Northing,Elevation})))};
    let rows=[],buttons=[],alerts=[];
    _pickPoints=(n,prompt,cb)=>cb(points.slice(0,n));
    showResult=(title,r,b)=>{rows=r;buttons=b.map(x=>x.txt);};
    alert=m=>alerts.push(m);plotPoints=()=>{};zoomToPoints=()=>{};
    ${tool}();
    return JSON.stringify({rows,buttons,alerts});
  })()`);
  const val=(r,k)=>(r.rows.find(x=>x.lbl===k)||{}).val;
  for(const z of [20,-20,0]){
    const r=run('cogoInverse',[[10000,10000,100],[10000,10000,100+z]]);
    t('zero horizontal inverse, delta Z '+z,val(r,'Azimuth:')==='—'&&val(r,'Grade:')==='—'&&parseFloat(val(r,'Slope D:'))===Math.abs(z)&&r.buttons.includes('Save Midpoint'),r);
  }
  const normal=run('cogoInverse',[[0,0,0],[0,100,10]]);
  t('ordinary inverse retains azimuth and grade',val(normal,'Azimuth:')!=='—'&&val(normal,'Grade:')==='10.00%',normal);
  for(const scale of [1,1000]){
    for(const reverse of [false,true]){
      const c=[0,10*scale],d=[100*scale,11*scale];
      const r=run('intFourPoint',[[0,0],[100*scale,0],...(reverse?[d,c]:[c,d])]);
      t('weak angle warning, scale '+scale+' reversed '+reverse,/Weak intersection angle/.test(val(r,'⚠ Check:'))&&near(parseFloat(val(r,'E:')),-1000*scale,1e-4)&&r.buttons.includes('Save as Point'),r);
    }
  }
  const good=run('intFourPoint',[[0,0],[100,0],[50,-50],[50,50]]);
  t('right angle intersection has no warning',!val(good,'⚠ Check:')&&parseFloat(val(good,'E:'))===50,good);
  const parallel=run('intFourPoint',[[0,0],[100,0],[0,10],[100,10]]);
  t('parallel lines still rejected',parallel.alerts.some(x=>/parallel/.test(x))&&parallel.rows.length===0,parallel);
}


console.log('— 4.8.34: two-point deed fit preview, record scope and stale-job guard —');
{
  const a=boot();
  // Deed 1: 100 ft square from (5000,5000); Deed 2: 50 ft square from (6000,5000). Measured: corner #100 held
  // on pt 1, corner #101 (record 100.000 ft due north) toward pt 2 at 100.300 ft, 2° clockwise.
  const A=[5010.123,5020.456],th=2*Math.PI/180,B=[A[0]+100.3*Math.sin(th),A[1]+100.3*Math.cos(th)];
  const SETUP=`(function(){units="ft";points=[];plotConnections=[];pointCounter=100;_deedPlot=null;_snapshots=[];undoStack=[];
    confirmDialog=(m,cb)=>cb(true);alphaInput=(l,d,cb)=>cb(d);
    _deedSet(parseDeedText("Beginning; thence North 100 feet; thence East 100 feet; thence South 100 feet; thence West 100 feet to the beginning."),5000,5000);
    _deedPlot.figures[0].recordId="deed-1";_deedPlot.figures[0].recordName="Deed 1";_deedPlot.figures[0].recordRot=0;
    _deedPlot.figures.push({kind:"boundary",name:"Boundary",calls:parseDeedText("Beginning; thence North 50 feet; thence East 50 feet; thence South 50 feet; thence West 50 feet to the beginning."),
      pobE:6000,pobN:5000,ptNums:[],statedAcres:null,recordId:"deed-2",recordName:"Deed 2",recordRot:0});
    _deedRecompute();
    points.push({Point:1,Easting:${A[0]},Northing:${A[1]},Elevation:0,Type:"Control",Flag:""},{Point:2,Easting:${B[0]},Northing:${B[1]},Elevation:0,Type:"Control",Flag:""},
                {Point:3,Easting:${A[0]},Northing:${A[1]},Elevation:0,Type:"Control",Flag:""});
    saveData();return "ok";})()`;
  const ST=`JSON.stringify(_deedPlot.figures.map(f=>({rec:f.recordId,pob:[f.pobE,f.pobN],rot:f.recordRot||0,v:f.computed.verts.map(v=>[v.E,v.N])})).concat([{rot:_deedPlot.rot||0}]))`;
  const CAP=`JSON.stringify(_jobCapture(),(k,v)=>k==="updatedAt"?undefined:v)`;
  const FIT=ans=>`(function(){let q=${JSON.stringify(ans)};window.__res=null;window.__al=null;
    calculatorInput=(l,d,cb)=>cb(q.length?q.shift():d);showResult=(t,r,b)=>{window.__res={t,rows:(r||[]).map(x=>x.lbl+" "+x.val),btns:b||[]}};alert=m=>{window.__al=String(m)};
    _deedFitTwoPoint();return JSON.stringify({rows:window.__res&&window.__res.rows,apply:!!(window.__res&&window.__res.btns.some(b=>/Apply/.test(b.txt))),al:window.__al});})()`;
  const APPLY=`(function(){const b=(window.__res&&window.__res.btns||[]).find(x=>/Apply/.test(x.txt));if(!b)return JSON.stringify({noApply:true});window.__al=null;b.fn();return JSON.stringify({al:window.__al});})()`;

  sr(a,SETUP); const s0=sr(a,ST), c0=sr(a,CAP);
  const pv=J(a,FIT(["100","1","101","2"]));
  t('deed fit: preview offers Apply and changes nothing', pv&&pv.apply&&sr(a,CAP)===c0&&sr(a,ST)===s0, pv);
  t('… preview reports 2° rotation and the 0.300 ft residual', pv&&pv.rows&&pv.rows.some(r=>/Rotation: 2\.0000°/.test(r))&&pv.rows.some(r=>/Residual at #101: 0\.300/.test(r)), pv);
  const ap=J(a,APPLY), s1=J(a,ST);
  const f1=s1&&s1[0], P0=f1&&f1.v[0], P1=f1&&f1.v[1];
  t('deed fit applied: held corner lands exactly on the measured point', !ap.al&&!ap.noApply&&P0&&near(P0[0],A[0],1e-9)&&near(P0[1],A[1],1e-9), {ap,P0});
  const along=P1&&Math.hypot(P1[0]-A[0],P1[1]-A[1]), off=P1&&((B[0]-A[0])*(P1[1]-A[1])-(B[1]-A[1])*(P1[0]-A[0]))/100.3, gap=P1&&Math.hypot(P1[0]-B[0],P1[1]-B[1]);
  t('… second corner on the measured line, record distance held, gap = reported residual', near(along,100,1e-9)&&near(off,0,1e-9)&&near(gap,0.3,1e-9), {along,off,gap});
  t('… the other deed record did not move', s1&&JSON.stringify(s1[1])===JSON.stringify(J(a,s0)[1]), s1&&s1[1]);
  sr(a,'undo()');
  t('… undo restores the deed', sr(a,ST)===s0);

  sr(a,SETUP); let s=sr(a,ST);
  const cr=J(a,FIT(["100","1","105","2"]));
  t('deed fit: corners from two different records are refused', /same deed record/.test(cr.al||"")&&sr(a,ST)===s, cr);
  sr(a,SETUP); s=sr(a,ST);
  const co=J(a,FIT(["100","1","101","3"]));
  t('deed fit: two measured points at the same spot are refused', /distinct, finite/.test(co.al||"")&&sr(a,ST)===s, co);

  sr(a,SETUP); s=sr(a,ST);
  J(a,FIT(["100","1","101","2"])); sr(a,'(function(){points.push({Point:9,Easting:1,Northing:1,Elevation:0,Type:"Shot",Flag:""});return 1})()');
  const ch=J(a,APPLY);
  t('deed fit: a job change between preview and Apply is refused, deed unchanged', /Job changed/.test(ch.al||"")&&JSON.stringify(J(a,ST))===JSON.stringify(J(a,s)), ch);
  sr(a,SETUP); s=sr(a,ST);
  sr(a,'(function(){_activeJobId=_activeJobId||"fitjob";_jobRamLive=true;_jobPendingNew=false;_jobRevSeen="mine:1";localStorage.setItem(_jobRevKey(_activeJobId),"mine:1");return 1})()');
  J(a,FIT(["100","1","101","2"])); sr(a,'(function(){localStorage.setItem(_jobRevKey(_activeJobId),"othercopy:2");return 1})()');
  const oc=J(a,APPLY);
  t('deed fit: another copy saving in between is refused, deed unchanged', /Job changed/.test(oc.al||"")&&sr(a,ST)===s, oc);

  // one record: the fit turns the deed's swing, so the panel reads it and a typed swing keeps it
  sr(a,SETUP);
  sr(a,'(function(){_deedPlot.figures.splice(1);points=points.filter(p=>p.Type!=="Deed"||[100,101,102,103].includes(p.Point));_deedRecompute();_jobRevSeen=_lsGet(_jobRevKey(_activeJobId));return 1})()');
  J(a,FIT(["100","1","101","2"])); const sa=J(a,APPLY);
  const AZ='(function(){const v=_deedPlot.figures[0].computed.verts;return JSON.stringify(((Math.atan2(v[1].E-v[0].E,v[1].N-v[0].N)*180/Math.PI)+360)%360)})()';
  const sw=J(a,'JSON.stringify({rot:_deedPlot.rot||0,az:'+AZ+'})');
  t('deed fit, one record: the deed swing reads the 2° turn', !sa.al&&near(sw.rot,2,1e-9)&&near(+sw.az,2,1e-9), {sa,sw});
  sr(a,'(function(){const bp=_deedPlot.figures[0];_deedRotateAbout(bp.pobE,bp.pobN,2-(_deedPlot.rot||0));return 1})()');
  const sw2=J(a,'JSON.stringify({rot:_deedPlot.rot||0,az:'+AZ+'})');
  t('… typing swing 2° afterwards keeps the deed at 2°', near(sw2.rot,2,1e-9)&&near(+sw2.az,2,1e-9), sw2);
}

console.log('— 4.8.36: offsets on re-entry, vertical HD, ΔZ preview, Check Shot prism, repeated control —');
{
  const a=boot();
  // Small stand-in DOM that keeps children and handlers, so the real buttons can be tapped
  sr(a,`(function(){
    const mk=()=>({children:[],style:{},dataset:{},className:"",textContent:"",_h:"",
      classList:{add(){},remove(){},toggle(){},contains(){return false}},
      get innerHTML(){return this._h}, set innerHTML(v){this._h=String(v);this.children=[];this._q={};},
      appendChild(x){this.children.push(x);return x}, setAttribute(){}, getAttribute(){return null}, addEventListener(){}, focus(){}, remove(){},
      querySelector(s){this._q=this._q||{};return s==="h2"||s===".sf-dz"||s===".sf-val.active"?(this._q[s]=this._q[s]||mk()):null}, querySelectorAll(){return []}});
    const d0=document;
    document=new Proxy({},{get:(t,k)=>k==="createElement"?mk:d0[k],set:()=>true});
    window.__all=n=>[n].concat(...(n.children||[]).concat(n._q&&n._q.h2||[]).map(window.__all));
    window.__tap=re=>{const b=window.__all(window.__m).find(x=>x.onclick&&re.test(x.textContent));if(!b)throw new Error("no button "+re);b.onclick();};
    openModal=b=>{const m=mk();window.__m=m;b(m,()=>{});};
    closeAllModals=()=>{}; plotPoints=()=>{}; updateStatus=()=>{}; zoomToPoints=()=>{}; takeShot=()=>{}; confirmDialog=(m,cb)=>cb(true);
    return 1;})()`);
  // One job per case: station #1 at E/N 10000, Z 100. answers: prompt label → typed value; anything else takes the default.
  const JOB=(o={})=>`units="ft";surveyMode="${o.mode||'3D'}";distMode="${o.dist||'SD'}";hzMode="${o.hz||'az'}";bearingMode="az";rapidShots=false;
    prismConstant=${o.prism||0};_ppmEnabled=${!!o.ppm};_ppmValue=${o.ppm||0};combinedScaleFactor=${o.csf||1};
    points=[{Point:1,Easting:10000,Northing:10000,Elevation:100,Type:"Control",Flag:"",ih:5,_hiSet:true},{Point:50,Easting:10000,Northing:9900,Elevation:100,Type:"Control",Flag:""}];
    plotConnections=[];recentShots=[];_snapshots=[];undoStack=[];currentPoint=points[0];pointCounter=2;_lastTHValue=5;
    window.__al=[];alert=m=>{window.__al.push(String(m))};window.__res=[];showResult=(t,r,b)=>{window.__res.push({t,rows:(r||[]).map(x=>x.lbl+" "+x.val),b:b||[]})};
    window.__ask=[];const ans=${JSON.stringify(o.ans||[])};
    const pick=(l,d)=>{window.__ask.push(l);const h=ans.find(x=>new RegExp(x[0]).test(l));return h?h[1]:d;};
    calculatorInput=(l,d,cb)=>cb(pick(l,d));bearingInput=(l,d,cb)=>cb(pick(l,d));
    if(hzMode==="ar"){currentPoint.bsPt=50;}`;
  const F=o=>JSON.stringify(Object.assign({pt:'2',desc:'X',az:'0.0000',dist:'100',va:'90.0000',th:'5',ih:'5',line:'none',offLat:'0',offVert:'0'},o));
  const SHOOT=(o,m)=>`(function(){const f=${F(o)};if(hzMode==="ar")f._ar=true;_processShot(f,surveyMode==="3D",5,currentPoint);})();`;
  const PT=n=>`(function(){const p=points.find(q=>q.Point===${n});return p?[p.Easting,p.Northing,p.Elevation]:null})()`;
  const same=(p,q,tol=1e-9)=>Array.isArray(p)&&Array.isArray(q)&&p.every((v,i)=>near(v,q[i],tol));

  // ── Re-enter Raw Reading keeps the offsets ──
  const REENTER=(job,shot,extra='',after='')=>J(a,`(function(){${JOB(job)}${SHOOT(shot)}${extra}
    const before=${PT(2)},kid0=${PT(3)};window.__res=[];_pointDetail(points.find(p=>p.Point===2));window.__tap(/Re-enter Raw Reading/);
    ${after}const p=points.find(q=>q.Point===2);return JSON.stringify({before,after:${PT(2)},kid0,kid:${PT(3)},off:[p.LatOffset,p.VertOffset],al:window.__al});})()`);
  let r=REENTER({},{offLat:'3',offVert:'2'});
  t('re-enter with nothing changed: a 3 right / 2 up shot stays put', same(r.after,[10003,10100,102])&&same(r.before,r.after)&&r.off[0]===3&&r.off[1]===2, r);
  r=REENTER({prism:-0.098,ppm:12.5,csf:0.9998},{az:'123.4530',va:'78.3015',dist:'412.377',offLat:'-2.5',offVert:'-1.25'});
  t('… left / down, with prism, PPM and CSF', same(r.after,r.before)&&!r.al.length, r);
  r=REENTER({dist:'HD',prism:-0.098},{az:'301.1005',va:'97.1540',dist:'88.41',offLat:'1.2',offVert:'0.4'});
  t('… entered as HD', same(r.after,r.before)&&!r.al.length, r);
  r=REENTER({mode:'2D'},{az:'210.3000',dist:'75.25',offLat:'-4'});
  t('… 2D shot with a lateral offset', same(r.after,r.before)&&!r.al.length, r);
  r=REENTER({hz:'ar'},{az:'95.3000',offLat:'3',offVert:'2'});
  t('… angle-right shot', same(r.after,r.before)&&!r.al.length, r);
  r=REENTER({},{va:'80.0000'});
  t('… a shot without offsets still stays put', same(r.after,r.before)&&!r.al.length, r);
  r=REENTER({ans:[['Inst reading','90.0000']]},{offLat:'3',offVert:'2'});
  t('azimuth 0° → 90°: the offset turns with the shot', same(r.after,[10100,9997,102]), r);
  r=REENTER({},{offLat:'3',offVert:'2'},'Object.assign(points.find(p=>p.Point===2),{Easting:10000,Northing:10100,Elevation:100});',"const u=window.__res[0]&&window.__res[0].b.find(b=>/Use the readings/.test(b.txt));if(u)u.fn();");
  t('a point that already lost its offsets gets them back', same(r.after,[10003,10100,102]), r);
  const KID='points.push({Point:3,Easting:10013,Northing:10120,Elevation:110,Type:"Shot",Flag:"",From:2,TrueAz:"26°33\'54\\"",HorizDist:22.36});';
  const CHAIN=re=>`window.__res[0].b.find(b=>${re}.test(b.txt)).fn();`;
  r=REENTER({},{offLat:'3',offVert:'2'},KID,CHAIN('/Rotate/'));
  t('downstream shot does not move when nothing changed', same(r.kid,[10013,10120,110])&&same(r.after,r.before), r);
  r=REENTER({ans:[['Inst reading','90.0000']]},{offLat:'3',offVert:'2'},KID,CHAIN('/Rotate/'));
  t('0° → 90° with a chain: it turns 90° about the corrected point', same(r.after,[10100,9997,102])&&same(r.kid,[10120,9987,110],1e-6), r);
  r=REENTER({ans:[['Inst reading','90.0000']]},{offLat:'3',offVert:'2'},KID,CHAIN('/Shift/'));
  t('… shift only: it slides by the same amount', same(r.kid,[10110,10017,110]), r);

  // ── HD with a vertical sight ──
  const VERT=(job,f)=>J(a,`(function(){${JOB(job)}const f=${F(f)};const c=_shotFormCheck(f,true,currentPoint,false);
    const tf=_twoFaceParse(Object.assign({},f),true,currentPoint);_processShot(f,true,5,currentPoint);
    return JSON.stringify({c,tf,p:${PT(2)},al:window.__al,hi:currentPoint.ih});})()`);
  for(const va of ['0.0000','180.0000']){
    r=VERT({dist:'HD'},{va});
    t('HD at VA '+parseInt(va)+'° is refused on the form, nothing stored', r.c&&r.c.field==='va'&&/horizontal distance/.test(r.c.msg)&&r.p===null&&r.al.length===1, r);
    t('… and in a two-face shot', r.tf===null, r);
  }
  r=VERT({},{va:'0.0000'});
  t('slope distance straight up is still a good shot', r.c===null&&same(r.p,[10000,10000,200])&&r.tf&&near(r.tf.sd,100,1e-12), r);
  r=VERT({dist:'HD'},{va:'2.0000'});
  t('HD on a steep sight still stores its HD', r.c===null&&r.p&&near(r.p[1],10100,1e-9)&&near(r.p[2],100+100/Math.tan(2*Math.PI/180),1e-7), r);

  // ── ΔZ on the real shot form = the stored elevation change ──
  const FORM=(job,f,store)=>J(a,`(function(){${JOB(job)}_shotForm("","none",${store||'undefined'});
    const val=re=>window.__all(window.__m).map(x=>x._h||"").filter(h=>re.test(h)).pop();
    const field=lbl=>{const box=window.__all(window.__m).find(x=>(x._h||"").includes(lbl)&&x.children.length);if(!box)throw new Error("no field "+lbl);box.children[0].onclick();};
    const key=s=>{const pad=window.__all(window.__m).find(x=>x.className==="sf-numpad");for(const ch of s)pad.children.find(b=>b.textContent===ch).onclick();};
    const f=${JSON.stringify(f)};
    field("Dist ("+units+")");key(f.dist);field("Vertical Angle (VA)");key(f.va);
    if(f.offVert){window.__tap(/^Offsets/);field("Vert Offset");key(f.offVert);}
    const live=window.__m.querySelector(".sf-dz").textContent;
    field("Vertical Angle (VA)");const drawn=(/class="sf-dz"[^>]*>([^<]*)</.exec(val(/sf-dz/))||[])[1];
    return JSON.stringify({live,drawn});})()`);
  const STORED=(job,f)=>{const q=J(a,`(function(){${JOB(job)}${SHOOT(f)}return JSON.stringify(${PT(2)});})()`);return Array.isArray(q)?q[2]-100:null;};
  const TXT=z=>'ΔZ '+(z>=0?'+':'')+z.toFixed(3);
  r=FORM({dist:'HD'},{dist:'100',va:'60.0000'});
  t('ΔZ preview: HD 100 at 60° reads +57.735, typed and redrawn', r.live==='ΔZ +57.735'&&r.drawn==='ΔZ +57.735', r);
  for(const [name,job,f] of [
    ['HD with prism, PPM and vertical offset',{dist:'HD',prism:-0.098,ppm:40},{dist:'812.44',va:'71.2030',offVert:'1.75'}],
    ['SD with prism, PPM and vertical offset',{prism:-0.098,ppm:40},{dist:'812.44',va:'71.2030',offVert:'1.75'}],
    ['HD, reverse face, CSF',{dist:'HD',csf:0.9996},{dist:'250',va:'285.0000'}]]){
    r=FORM(job,f); const z=TXT(STORED(job,f));
    t('ΔZ preview = stored: '+name, r.live===z&&r.drawn===z, {r,z});
  }
  r=FORM({},{dist:'100',va:'60.0000'});
  t('ΔZ preview: plain slope distance unchanged (+50.000)', r.live==='ΔZ +50.000'&&r.drawn==='ΔZ +50.000', r);
  r=FORM({dist:'HD'},{dist:'100',va:'0.0000'});
  t('ΔZ preview: no number for an HD straight up', r.live==='ΔZ —'&&r.drawn==='ΔZ —', r);
  r=FORM({},{dist:'100',va:'60.0000',offVert:'2'},'function(){}');
  t('ΔZ preview: a two-face form counts its vertical offset too', r.live==='ΔZ +52.000'&&r.drawn==='ΔZ +52.000', r);

  // ── Check Shot against a point stored from the same reading ──
  const CHECK=(job,f)=>J(a,`(function(){${JOB(Object.assign({},job,{ans:[['Known Point','2'],['Instrument reading','0.0000'],['Measured HD|Slope distance',f.dist],['Vertical angle',f.va]]}))}
    ${SHOOT(f)}window.__res=[];window.__ask=[];checkShot();const x=window.__res.slice(-1)[0];return JSON.stringify({rows:x&&x.rows,ask:window.__ask,al:window.__al});})()`);
  const zero=q=>!!q.rows&&q.rows.some(x=>/^HD Error: [+-]0\.000 ft$/.test(x));
  r=CHECK({dist:'HD',prism:0.1},{dist:'100',va:'30.0000'});
  t('Check Shot, HD 100 at 30° with a +0.100 prism: no error against its own shot', zero(r)&&r.rows.some(x=>/Measured HD: 100\.050/.test(x)), r);
  r=CHECK({dist:'HD',prism:-0.098,ppm:40,csf:0.9996},{dist:'612.5',va:'310.0000'});
  t('… reverse face, PPM and CSF', zero(r), r);
  r=CHECK({dist:'HD',prism:0.1},{dist:'100',va:'0.0000'});
  t('… straight up is refused', !r.rows&&r.al.some(x=>/horizontal distance/.test(x)), r);
  r=CHECK({dist:'HD'},{dist:'100',va:'30.0000'});
  t('… no prism constant: no extra question', zero(r)&&!r.ask.some(x=>/Vertical angle/.test(x)), r);
  r=CHECK({mode:'2D',prism:0.1},{dist:'100'});
  t('… 2D unchanged', zero(r)&&!r.ask.some(x=>/Vertical angle/.test(x)), r);
  r=CHECK({prism:0.1},{dist:'100',va:'30.0000'});
  t('… 3D slope distance unchanged', zero(r), r);

  // ── Correct Shot: offsets kept, and the record still reads back ──
  // CORRECT runs the tool on #2 with the answers in job.ans, then again: follow-up code sees the result as `mid`
  const CORRECT=(job,shot,extra='',after='')=>J(a,`(function(){${JOB(job)}${SHOOT(shot)}${extra}
    const before=${PT(2)};window.__res=[];_correctShot(points.find(p=>p.Point===2),points[0]);
    const mid=${PT(2)};ans.length=0;${after}const p=points.find(q=>q.Point===2);
    return JSON.stringify({before,mid,after:${PT(2)},off:[p.LatOffset,p.VertOffset],rec:[p.InstReading,p.RawAz,p.TrueAz,p.HorizDist],ask:window.__ask,al:window.__al});})()`);
  const REDO='_pointDetail(points.find(p=>p.Point===2));window.__tap(/Re-enter Raw Reading/);';
  for(const [name,job,shot] of [
    ['3 right / 2 up, level',{},{offLat:'3',offVert:'2'}],
    ['left / down, prism, PPM, CSF',{prism:-0.098,ppm:12.5,csf:0.9998},{az:'123.4530',va:'78.3015',dist:'412.377',offLat:'-2.5',offVert:'-1.25'}],
    ['HD, reverse face',{dist:'HD',prism:-0.098},{az:'301.1005',va:'262.4500',dist:'88.41',offLat:'1.2',offVert:'0.4'}],
    ['angle right',{hz:'ar'},{az:'95.3000',va:'85.0000',offLat:'3',offVert:'2'}],
    ['2D',{mode:'2D'},{az:'210.3000',dist:'75.25',offLat:'-4'}],
    ['no offsets, 1 mile out',{},{az:'33.1217',va:'88.1530',dist:'5280.377'}]]){
    r=CORRECT(job,shot,'',REDO);
    t('Correct Shot with nothing changed stays put: '+name, same(r.mid,r.before,1e-8), r);
    t('… and so does Re-enter Raw Reading after it', same(r.after,r.before,1e-8)&&!r.al.length, r);
  }
  r=CORRECT({ans:[['Corrected azimuth','90.0000']]},{offLat:'3',offVert:'2'});
  t('Correct Shot 0° → 90°: the offsets turn with the sight', same(r.mid,[10100,9997,102]), r);
  r=CORRECT({ans:[['Corrected horiz dist','200']]},{offLat:'3',offVert:'2'});
  t('Correct Shot 100 → 200 ft: the offsets stay the same size', same(r.mid,[10003,10200,102])&&near(r.rec[3],200,1e-9), r);
  r=CORRECT({ans:[['Corrected azimuth','10.0000']]},{},'',REDO);
  t('re-entry does not undo an azimuth set by Correct Shot', same(r.after,r.mid)&&near(r.mid[0],10000+100*Math.sin(Math.PI/18),1e-9), r);
  r=CORRECT({hz:'ar',ans:[['Corrected azimuth','280.0000']]},{az:'95.3000',offLat:'3'},'',REDO);
  t('… angle right: the reading follows too (100° from the 180° backsight)', same(r.after,r.mid)&&r.rec[0]==='100.0000', r);
  r=REENTER({},{offLat:'3',offVert:'2'},'delete points.find(p=>p.Point===2).ShotAz;Object.assign(points.find(p=>p.Point===2),{TrueAz:"1°43\'06\\"",HorizDist:100.045,SlopeDist:100.045});');
  t('a record left by the old Correct Shot does not get its offset twice', same(r.after,r.before,1e-8), r);

  r=REENTER({hz:'ar'},{az:'95.3000'},'delete points.find(p=>p.Point===2).ShotAz;Object.assign(points.find(p=>p.Point===2),{TrueAz:"280°00\'00\\"",Easting:10000+100*Math.sin(280*Math.PI/180),Northing:10000+100*Math.cos(280*Math.PI/180)});');
  t('an angle-right shot corrected by the old Correct Shot stays where it was put', same(r.after,r.before,1e-8), r);
  r=REENTER({hz:'ar'},{az:'95.3000'},'points[1].Easting=10007;points.find(p=>p.Point===2).BSAz=azimuth(points[0],points[1]);{const p=points.find(q=>q.Point===2),z=p.BSAz+95.5;delete p.ShotAz;p.TrueAz=toDMS(z);p.Easting=10000+100*Math.sin(z*Math.PI/180);p.Northing=10000+100*Math.cos(z*Math.PI/180);}'+KID.replace('10013','15013').replace('10120','15120'),CHAIN('/Rotate/'));
  t('a chain is not turned by the rounding of a backsight azimuth', same(r.kid,r.kid0,1e-8)&&same(r.after,r.before,1e-8), r);

  // ── A shot turned with its chain keeps its direction on re-entry ──
  const TURNED=(answers)=>J(a,`(function(){${JOB()}${SHOOT({})}currentPoint=points.find(p=>p.Point===2);currentPoint.ih=5;
    _processShot(${F({pt:'3',az:'45.0000'})},true,5,currentPoint);ans.push(["Inst reading","90.0000"]);window.__res=[];
    ${REDO}window.__res[0].b.find(b=>/Rotate/.test(b.txt)).fn();const turned=${PT(3)};ans.length=0;ans.push(...${JSON.stringify(answers)});window.__ask=[];
    _pointDetail(points.find(p=>p.Point===3));window.__tap(/Re-enter Raw Reading/);const p=points.find(q=>q.Point===3);
    return JSON.stringify({turned,after:${PT(3)},rec:[p.InstReading,p.TrueAz],ask:window.__ask[0],al:window.__al});})()`);
  const c45=100*Math.SQRT1_2;
  r=TURNED([]);
  t('a shot turned 90° with its chain stays put when re-entered unchanged', same(r.turned,[10100+c45,10000-c45,100],1e-6)&&same(r.after,r.turned,1e-8)&&r.rec[0]==='45.0000', r);
  t('… the prompt offers its azimuth now, and says so', /^Azimuth now 135°00'00"/.test(r.ask)&&/read as 45\.0000/.test(r.ask), r.ask);
  r=TURNED([['Azimuth now','136.0000']]);
  t('… a new azimuth is taken as typed', near(r.after[0],10100+100*Math.sin(136*Math.PI/180),1e-6)&&r.rec[1]==='136°00\'00"', r);

  // ── Readings typed as quadrant bearings ──
  for(const mode of ['quad','az']){
    const Q=(ans)=>J(a,`(function(){${JOB({ans})}bearingMode="quad";const f=${F({offLat:'3'})};f.az=fmtBrg(135.504166);f._azDec=135.504166;_processShot(f,true,5,currentPoint);
      bearingMode="${mode}";const before=${PT(2)};${REDO}const p=points.find(q=>q.Point===2);bearingMode="az";
      return JSON.stringify({before,after:${PT(2)},ir:p.InstReading,al:window.__al});})()`);
    r=Q([]);
    t('quadrant reading re-entered unchanged, '+(mode==='quad'?'quadrant':'azimuth')+' display', same(r.after,r.before,1e-3)&&r.ir==='S44°29\'45"E'&&!r.al.length, r);
    r=Q([['Inst reading',mode==='quad'?'N45.0000E':'45.0000']]);
    t('… and corrected to 45°', near(r.after[0],10000+c45+3*Math.SQRT1_2,1e-9)&&near(r.after[1],10000+c45-3*Math.SQRT1_2,1e-9)&&!r.al.length, r);
  }

  // ── Two-Face Shot stores its offsets ──
  const TWOFACE=(job,f1,f2)=>J(a,`(function(){${JOB(job)}const o=currentPoint,d=surveyMode==="3D";window._twoFaceDesc="TF";
    _twoFaceReduce(o,d,_twoFaceParse(${F(f1)},d,o),_twoFaceParse(${F(f2)},d,o));const rows=window.__res[0].rows;window.__res[0].b[0].fn();
    const p=points.find(q=>q.Point===2);return JSON.stringify({p:${PT(2)},off:[p.LatOffset,p.VertOffset],rows});})()`);
  r=TWOFACE({},{offLat:'3',offVert:'2'},{az:'180.0000',va:'270.0000',offLat:'3',offVert:'2'});
  t('two-face shot, 3 right / 2 up: stored where a single shot would be', same(r.p,[10003,10100,102])&&r.off[0]===3&&r.off[1]===2&&r.rows.includes('Lat Off: R 3.000 ft')&&r.rows.includes('Vert Off: U 2.000 ft'), r);
  r=TWOFACE({mode:'2D'},{az:'90.0000',offLat:'-3'},{az:'270.0000',offLat:'-3'});
  t('… 2D, 3 left', same(r.p,[10100,10003,100])&&r.off[0]===-3, r);
  r=TWOFACE({},{},{az:'180.0000',va:'270.0000'});
  t('… without offsets nothing is added to the record', same(r.p,[10000,10100,100])&&r.off[0]==null&&r.off[1]==null, r);

  // The two forms themselves: Face 2 opens with the Face 1 offsets and TH, and a new HI keeps what was typed
  r=J(a,`(function(){${JOB()}_twoFaceCapture(currentPoint,true);
    const val=lbl=>window.__all(window.__m).find(x=>(x._h||"").includes(lbl)&&x.children.length).children[0];
    const key=s=>{const pad=window.__all(window.__m).find(x=>x.className==="sf-numpad");for(const ch of s)pad.children.find(b=>b.textContent===ch).onclick();};
    const put=(lbl,v)=>{val(lbl).onclick();key(v);};
    const form=window.__m;put("Azimuth","0.0000");put("Dist ("+units+")","100");put("Vertical Angle (VA)","90.0000");put("Target Ht","6.5");
    window.__tap(/^Offsets/);put("Lat Offset","3");put("Vert Offset","2");
    ans.push(["Instrument Height IH","5.5"]);_changeIH();
    const kept=window.__m===form&&val("Dist ("+units+")").textContent==="100"&&val("Lat Offset").textContent==="3";
    window.__tap(/STORE SHOT/);window.__tap(/Take Face 2/);
    const f2=["Lat Offset","Vert Offset","Target Ht"].map(l=>val(l).textContent);
    put("Azimuth","180.0000");put("Dist ("+units+")","100");put("Vertical Angle (VA)","270.0000");window.__tap(/STORE SHOT/);
    const x=window.__res.slice(-1)[0];if(x)x.b[0].fn();
    return JSON.stringify({kept,f2,t:x&&x.t,n:points.length,p:${PT(2)},al:window.__al});})()`);
  t('two-face form: a new HI keeps the readings and the two-face shot', r.kept===true&&r.t==='Two-Face Result'&&r.n===3, r);
  t('… Face 2 opens with the Face 1 offsets and target height', JSON.stringify(r.f2)==='["3","2","6.5"]', r);
  t('… stored with the new HI and the offsets', same(r.p,[10003,10100,100+5.5-6.5+2]), r);

  // ── Stake to Line: same distance reduction as a stored shot ──
  const STAKE=(job,f)=>J(a,`(function(){${JOB(Object.assign({},job,{ans:[['reading to rodman',f.az||'0.0000'],['to rodman \\(',f.dist],['Vertical angle',f.va]]}))}
    ${SHOOT(f)}const c0=_stlCompute;let hd=null;_stlCompute=(g,az,d)=>{hd=d};window.__ask=[];_stlMeasure({kind:"line",pA:points[0],pB:points[1]});_stlCompute=c0;
    return JSON.stringify({hd,stored:points.find(p=>p.Point===2)?points.find(p=>p.Point===2).HorizDist:null,ask:window.__ask,al:window.__al});})()`);
  r=STAKE({dist:'HD',prism:0.1},{dist:'100',va:'30.0000'});
  t('Stake to Line, HD 100 at 30° with a +0.100 prism: 100.050, as stored', near(r.hd,100.05,1e-9)&&near(r.hd,r.stored,1e-9), r);
  for(const [name,job,f] of [['no prism constant: no extra question',{dist:'HD'},{dist:'100',va:'30.0000'}],['2D',{mode:'2D',prism:0.1},{dist:'100'}]]){
    r=STAKE(job,f); t('… '+name, near(r.hd,r.stored,1e-9)&&!r.ask.some(x=>/Vertical angle/.test(x)), r);
  }
  r=STAKE({prism:0.1,csf:0.9998,ppm:20},{dist:'100',va:'30.0000'});
  t('… 3D slope distance unchanged', near(r.hd,r.stored,1e-9)&&r.ask.some(x=>/Slope distance/.test(x)), r);

  // ── Azimuth + distance resection needs two controls ──
  const RESECT=(b,az2,d2,more='')=>J(a,`(function(){${JOB({mode:'2D',ans:[['Known Point 1','1'],['Known Point 2',b],['Azimuth to #1:','0.0000'],['Azimuth to',az2],['to #1 ','100'],['Horizontal Dist',d2]]})}
    ${more}_resection2pt();const x=window.__res[0];return JSON.stringify({rows:x&&x.rows,al:window.__al});})()`);
  r=RESECT('1','0.0000','100');
  t('az + distance resection: the same control twice is refused', !r.rows&&r.al.some(x=>/two different known points/.test(x)), r);
  r=RESECT('60','0.0000','100','points.push({Point:60,Easting:10000.0004,Northing:10000,Elevation:0,Type:"Control",Flag:""});');
  t('… and a second number on the same position', !r.rows&&r.al.some(x=>/two different known points/.test(x)), r);
  r=RESECT('61','90.0000','300','points.push({Point:61,Easting:10300,Northing:9900,Elevation:0,Type:"Control",Flag:""});');
  t('… two real controls still solve', r.rows&&r.rows.includes('Station N: 9900.0000')&&r.rows.includes('Station E: 10000.0000')&&!r.al.length, r);

  // ── Inverse: a distance that reads 0.000 ──
  const INV=dE=>J(a,`(function(){${JOB()}points[1]={Point:50,Easting:10000+${dE},Northing:10000,Elevation:103.5,Type:"Shot",Flag:""};_pickPoints=(n,l,cb)=>cb([points[0],points[1]]);cogoInverse();return JSON.stringify(window.__res[0].rows);})()`);
  r=INV(0.0004);
  t('Inverse: 0.0004 ft reads 0.000, so no azimuth or grade', r.includes('Azimuth: —')&&r.includes('Grade: —')&&r.includes('Horiz D: 0.000 ft'), r);
  r=INV(0.0006);
  t('… 0.0006 ft reads 0.001 and keeps them', r.includes('Azimuth: 90°00\'00"')&&r.includes('Horiz D: 0.001 ft')&&!r.includes('Grade: —'), r);
  console.log('— 4.8.37: corrections across edits, occupations, rotations and scale changes —');
  const run37=(job,shot,body)=>J(a,`(function(){${JOB(job)}${SHOOT(shot)}
    const p=points.find(q=>q.Point===2),xyz=q=>[q.Easting,q.Northing,q.Elevation];
    const raw=(q=p)=>{window.__res=[];_pointDetail(q);window.__tap(/Re-enter Raw Reading/);};
    const correct=()=>{window.__res=[];_correctShot(p,points[0]);};
    const last=()=>window.__res[window.__res.length-1],rotate=()=>last().b.find(b=>/^Rotate/.test(b.txt)).fn();
    const out=(()=>{${body}})();return JSON.stringify({out,al:window.__al});})()`);
  const off={offLat:'3',offVert:'2'}, steep={...off,va:'60.0000'};
  const cycle=(job,f,answer)=>run37(job,f,`ans.push(${JSON.stringify(answer)});raw();const one=xyz(p),rec=[p.HorizDist,p.SlopeDist];ans.length=0;correct();const two=xyz(p);raw();return [one,two,xyz(p),rec];`);
  const stable=(x,want,hd,sd)=>x.out&&!x.al.length&&x.out.slice(0,3).every(q=>same(q,want,1e-8))&&same(x.out[3],[hd,sd],1e-8);
  const h120=60*Math.sqrt(3);
  let u=cycle({},steep,['Slope Dist','120']);
  t('SD only: new HD and Z survive Correct Shot and raw re-entry',stable(u,[10003,10000+h120,162],h120,120),u);
  u=cycle({dist:'HD'},steep,['Horiz Distance','120']);
  t('HD only: new SD and Z survive both follow-ups',stable(u,[10003,10120,102+120/Math.sqrt(3)],120,240/Math.sqrt(3)),u);
  u=cycle({},off,['Vertical angle','300.0000']);
  t('VA only on an SD shot: reverse face keeps slope, updates HD',stable(u,[10003,10000+50*Math.sqrt(3),152],50*Math.sqrt(3),100),u);
  u=cycle({dist:'HD'},off,['Vertical angle','60.0000']);
  t('VA only on an HD shot: keeps HD, updates SD',stable(u,[10003,10100,102+100/Math.sqrt(3)],100,200/Math.sqrt(3)),u);
  for(const [why,values] of [
    ['impossible minutes',[['Vertical angle','90.6000']]],
    ['out of range VA',[['Vertical angle','361.0000']]],
    ['zero SD',[['Slope Dist','0']]],
    ['negative SD',[['Slope Dist','-2']]],
    ['invalid height',[['Target Height','-']]],
    ['conflicting distances',[['Horiz Distance','115'],['Slope Dist','120']]]]){
    u=run37({ans:values},steep,'const prev=JSON.stringify(p);raw();return prev===JSON.stringify(p);');
    t('raw edit refuses '+why+' before mutation',u.out===true&&u.al.length===1,u);
  }
  u=run37({},off,'currentPoint=points[1];points.shift();raw();return xyz(p);');
  t('deleted original station never falls back to current occupation',same(u.out,[10003,10100,102])&&u.al.some(m=>/original|occupation/i.test(m)),u);
  u=run37({}, {},`${SHOOT({pt:'3',az:'90.0000',...off})}
    ans.push(['Pivot','1'],['Second point','2'],['New azimuth','90.0000']);cogoRotateAlign();ans.length=0;
    const q=points.find(z=>z.Point===3),before=xyz(q);raw(q);return [before,xyz(q),window.__ask.at(-6)];`);
  t('COGO Rotate/Align: offset point remains aligned on re-entry',u.out&&same(u.out[0],[9997,9900,102])&&same(u.out[0],u.out[1])&&!u.al.length,u);
  u=run37({}, {},`currentPoint=p;p.ih=5;${SHOOT({pt:'3',dist:'3000'})}
    ans.push(['Corrected azimuth','0.0001']);correct();rotate();ans.length=0;
    const q=points.find(z=>z.Point===3),before=xyz(q);raw(q);return [before,xyz(q)];`);
  t('a one-second chain rotation survives unchanged re-entry',u.out&&u.out[0][0]>10000.014&&same(u.out[0],u.out[1])&&!u.al.length,u);
  u=run37({hz:'ar'},{az:'210.0000'},`${KID}raw();return last().rows;`);
  t('BS 180 plus AR 210: unchanged preview omits false full turn',Array.isArray(u.out)&&u.out.some(x=>/No change/.test(x))&&!u.out.some(x=>/Az change/.test(x)),u);
  u=run37({hz:'ar'},{az:'30.0000'},`p.BSAz=90+0.2/3600;ans.push(['Corrected azimuth','90.0000']);correct();
    ans.length=0;raw();return [xyz(p),parseDMS(p.InstReading)];`);
  t('corrected angle right just below 360 stays valid at full precision',u.out&&near(u.out[1],360-0.2/3600,1e-10)&&same(u.out[0],[10100,10000,100],1e-8)&&!u.al.length,u);
  u=run37({}, {...steep,dist:'1000'},'combinedScaleFactor=0.9996;correct();return xyz(p);');
  t('later CSF change does not change stored elevation',u.out&&near(u.out[2],602,1e-9),u);
  for(const legacy of [false,true]){
    u=run37({csf:0.9996},steep,`if(${legacy})delete p.ShotCSF;combinedScaleFactor=1;ans.push(['Corrected horiz','199.92']);correct();return [p.Elevation,p.SlopeDist];`);
    t((legacy?'legacy':'current')+' shot edited with its original CSF',same(u.out,[102+200/Math.sqrt(3),400/Math.sqrt(3)],1e-8),u);
  }
  u=run37({}, {...steep,va:'60.00004',dist:'3000'},'const before=xyz(p);correct();correct();raw();return [before,xyz(p),p.ZenithAngle];');
  t('two corrections retain fractional VA seconds',u.out&&same(u.out[0],u.out[1],1e-8)&&u.out[2]==='60.00004',u);
  u=run37({},off,`ans.push(['Corrected horiz','0']);correct();return xyz(p);`);
  t('zero corrected HD cannot destroy the sight behind a lateral offset',same(u.out,[10003,10100,102])&&u.al.length===1,u);
  u=run37({},off,`ans.push(['Corrected azimuth','90.0000']);correct();ans[0][1]='180.0000';correct();
    return [p.OriginalInstReading,p.InstReading,JSON.stringify(_jobCapture()).includes('OriginalInstReading'),_buildCSV().includes('OriginalInstReading')];`);
  t('first instrument reading survives two edits in job and backup',u.out&&u.out.join()==='0.0000,180.0000,true,true',u);
  u=run37({}, {},`window.__res=[];const o=currentPoint;_twoFaceReduce(o,true,_twoFaceParse(${F(off)},true,o),
    _twoFaceParse(${F({...off,az:'180',va:'270',th:'6'})},true,o));return !last();`);
  t('two-face reduction refuses different target heights',u.out===true&&u.al.some(m=>/target height/i.test(m)),u);
  u=run37({}, {},`const o=currentPoint;_twoFaceReduce(o,true,_twoFaceParse(${F({...steep,dist:'3000',th:'6'})},true,o),
    _twoFaceParse(${F({...off,az:'180',va:'300',dist:'3000',th:'6'})},true,o));last().b[0].fn();
    const q=points.at(-1);_correctShot(q,o);_correctShot(q,o);return [q.IH,q.TH,q.Elevation];`);
  t('two-face heights and elevation survive repeated corrections',same(u.out,[5,6,1601],1e-8),u);
  u=run37({},steep,`surveyMode="2D";ans.push(['Corrected horiz','120']);correct();return [p.HorizDist,p.SlopeDist,p.Elevation];`);
  t('3D shot corrected after switching to 2D keeps a consistent SD and elevation',same(u.out,[120,240/Math.sqrt(3),102+120/Math.sqrt(3)],1e-8),u);
  console.log('— 4.8.38: readings against coordinates, scale factors, turned and scaled jobs —');
  // PICK answers the question the tools ask; Q is its title (undefined: nothing was asked)
  const run38=(job,shot,body)=>run37(job,shot,`const S=points[0],PICK=re=>{const x=last(),y=x&&x.b.find(z=>re.test(z.txt));if(y)y.fn();return !!y;},Q=()=>last()&&last().t,
    say=(...a)=>{ans.length=0;ans.push(...a);},rot=(az)=>{say(['Pivot','1'],['Second point','50'],['New azimuth',az]);cogoRotateAlign();ans.length=0;},r6=v=>+v.toFixed(6);${body}`);
  const r6=v=>+v.toFixed(6);
  const USE='/Use the readings/', LEAVE='/Leave it there/', z80=100+100*Math.cos(80*Math.PI/180);
  for(const [tool,go] of [['Re-enter Raw Reading','raw()'],['Correct Shot','correct()']]){
    u=run38({},{va:'80.0000'},`S.Elevation=105;${go};const q=Q(),b=p.Elevation;PICK(${USE});return [q,b,p.Elevation];`);
    t('benchmark corrected 100 → 105, '+tool+': asks, then the shot follows it',u.out&&/Off Its Readings/.test(u.out[0])&&near(u.out[1],z80,1e-9)&&near(u.out[2],z80+5,1e-9),u);
    u=run38({},{va:'80.0000'},`S.Elevation=105;say(['[Tt]arget [Hh]eight','6']);${go};PICK(${LEAVE});return p.Elevation;`);
    t('… left there, TH 5 → 6: it drops by 1.000 and no more',near(u.out,z80-1,1e-9),u);
    u=run38({},{az:'90.0000',va:'60.0000'},`S.Easting=10005;say(['reading|azimuth','91.0000']);${go};PICK(${USE});return [xyz(p),p.HorizDist,p.SlopeDist];`);
    const hd=100*Math.sin(Math.PI/3), az=91*Math.PI/180;
    t('station moved 5 ft, azimuth 90° → 91°, '+tool+': the measured distances stay',u.out&&same(u.out[0],[10005+hd*Math.sin(az),10000+hd*Math.cos(az),150],1e-8)&&near(u.out[1],hd,1e-9)&&near(u.out[2],100,1e-9),u);
    u=run38({},{az:'90.0000',va:'60.0000'},`S.Easting=10005;const b=xyz(p);${go};PICK(${LEAVE});const c=xyz(p);say(['reading|azimuth|Azimuth','91.0000']);${go};PICK(${LEAVE});return [b,c,p.HorizDist,p.SlopeDist,r6(dist2D(S,p))];`);
    t('… left there: nothing moves, and a new azimuth does not overwrite the measured HD',u.out&&same(u.out[0],u.out[1],0)&&near(u.out[2],hd,1e-9)&&near(u.out[3],100,1e-9)&&near(u.out[4],r6(hd-5),1e-5),u);
  }
  u=run38({},{},`currentPoint=p;p.ih=5;${SHOOT({pt:'3',az:'90.0000'})}say(['Corrected horiz','110']);correct();PICK(/This Point Only/);
    const q=points.find(z=>z.Point===3);say();raw(q);const t1=Q();PICK(${USE});return [t1,xyz(q)];`);
  t('station corrected with "This Point Only": its shot can be recomputed',u.out&&/Off Its Readings/.test(u.out[0])&&same(u.out[1],[10100,10110,100],1e-9),u);
  u=run38({},{va:'80.0000',offLat:'3',offVert:'2'},`p.Easting=10000;p.Elevation-=2;correct();PICK(${USE});return xyz(p);`);
  t('Correct Shot gives back both lost offsets, not one',same(u.out,[10003,10000+100*Math.sin(80*Math.PI/180),z80+2],1e-9),u);

  // HD corrected without its SD by an older Re-enter Raw Reading: HD 86.603 → 90, SD still 100, VA 60°
  const HALF="p.HorizDist=90;p.Northing=10090;delete p.ShotCSF;delete p.ShotInput;", t60=Math.tan(Math.PI/3);
  u=run38({},{va:'60.0000'},`${HALF}say(['Corrected horiz','95']);correct();const q=Q();PICK(/^HD 90\\.000/);return [q,p.Elevation,p.SlopeDist,p.ShotCSF];`);
  t('HD and SD that disagree are asked about, not called a scale factor',u.out&&/HD and SD Disagree/.test(u.out[0])&&near(u.out[1],100+95/t60,1e-8)&&near(u.out[2],95/Math.sin(Math.PI/3),1e-8)&&u.out[3]===1,u);
  u=run38({},{va:'60.0000'},`${HALF}raw();PICK(/^SD 100\\.000/);return [xyz(p),p.HorizDist];`);
  t('… SD is right: the point goes back to its slope distance',u.out&&same(u.out[0],[10000,10000+100*Math.sin(Math.PI/3),150],1e-8)&&near(u.out[1],100*Math.sin(Math.PI/3),1e-8),u);
  u=run38({},{va:'60.0000'},`p.HorizDist=95;p.Northing=10095;p.SlopeDist=95/1.0392304845413265/Math.sin(Math.PI/3);p.ShotCSF=1.0392304845413265;p.Elevation=100+p.SlopeDist/2;raw();const q=Q();PICK(/^HD 95/);return [q,p.Elevation];`);
  t('a scale of 1.039 saved by 4.8.37 is questioned and can be put right',u.out&&/Disagree/.test(u.out[0]||'')&&near(u.out[1],100+95/t60,1e-8),u);
  u=run38({},{},"p.HorizDist=101;p.Northing=10101;delete p.ShotCSF;raw();return Q();");
  t('level sight, HD 101 and SD 100: not a scale of 1.01',/Disagree/.test(u.out||''),u);
  u=run38({csf:0.9997},{va:'60.0000'},`delete p.ShotCSF;combinedScaleFactor=1;const b=xyz(p);raw();const q=Q();say(['Corrected horiz','90']);correct();return [q===undefined,b,p.SlopeDist];`);
  t('a real earlier scale factor is still recognised without asking',u.out&&u.out[0]===true&&near(u.out[2],90/0.9997/Math.sin(Math.PI/3),1e-8),u);
  u=run38({csf:0.9997},{},`delete p.ShotCSF;combinedScaleFactor=1;const b=xyz(p);raw();const y=PICK(/^Both/);window.__res=[];raw();return [y,p.ShotCSF,Q()===undefined,b,xyz(p)];`);
  t('… on a lone level shot it asks once, and "both" settles it',u.out&&u.out[0]&&near(u.out[1],0.9997,1e-12)&&u.out[2]&&same(u.out[3],u.out[4],1e-9),u);

  // Inverted rod
  for(const [tool,go] of [['Re-enter Raw Reading',"say(['Target Height','-5']);raw()"],['Correct Shot',"say(['Target height','-5']);correct()"]]){
    u=run38({},{va:'80.0000',th:'-4'},`const b=p.Elevation;${go};return [b,p.Elevation,p.TH];`);
    t('inverted rod, TH −4 → −5 in '+tool,u.out&&near(u.out[0],100+9+100*Math.cos(80*Math.PI/180),1e-9)&&near(u.out[1],u.out[0]+1,1e-9)&&u.out[2]===-5&&!u.al.length,u);
  }

  // A CSV copy keeps four decimals: that is not a turn
  u=run38({hz:'ar'},{az:'95.3000',dist:'150.3',va:'70.0000'},`hzMode='az';${SHOOT({pt:'3',az:'33.1217',dist:'212.37',va:'84.1530',offLat:'-2.5',offVert:'1'})}jobName='T';_jobPendingNew=false;_jobRamLive=true;_activeJobId=_activeJobId||'csv38';
    const csv=_buildCSV();_jobFileAsNew=true;_parseCSV(csv,'T.csv');surveyMode='3D';const o=[];
    for(const n of [2,3]){const q=points.find(z=>z.Point===n),b=xyz(q);window.__ask=[];raw(q);o.push(window.__ask[0],JSON.stringify(b)===JSON.stringify(xyz(q)));}return o;`);
  t('shots from a CSV copy are offered as they were read',u.out&&/^Angle right .*was 95\.3000/.test(u.out[0])&&/^Inst reading .*was 33\.1217/.test(u.out[2])&&u.out[1]&&u.out[3],u);

  // Turning the job turns the records
  u=run38({hz:'ar'},{az:'95.3000'},`rot('270.0000');const b=xyz(p);window.__ask=[];raw();const q=window.__ask[0],c=xyz(p);say(['Angle right','96.3000']);raw();return [q,b,c,r6(Math.hypot(p.Easting-b[0],p.Northing-b[1])),p.TrueAz,p.BSAz];`);
  t('Rotate / Align 90°, angle right corrected by 1°: it moves 1.745 ft, not 140',u.out&&/^Angle right .*was 95\.3000/.test(u.out[0])&&same(u.out[1],u.out[2],1e-9)&&near(u.out[3],r6(200*Math.sin(Math.PI/360)),1e-5)&&near(u.out[5],270,1e-9),u);
  u=run38({},{az:'45.0000'},`rot('270.0000');return [p.TrueAz,p.InstReading];`);
  t('… the azimuth kept with a shot turns, the reading stays as read',u.out&&u.out[0]==='135°00\'00"'&&u.out[1]==='45.0000',u);
  u=run38({hz:'ar'},{az:'90.0000'},`delete S.bsPt;S.bsAz=180;rot('270.0000');${SHOOT({pt:'3',az:'90.0000'})}const v=S.bsAz;undo();undo();return [r6(dist2D(p,points.find(z=>z.Point===3)||p)),v,points[0].bsAz];`);
  const TB=run38({hz:'ar'},{az:'90.0000'},`delete S.bsPt;S.bsAz=180;rot('270.0000');${SHOOT({pt:'3',az:'90.0000'})}return [r6(dist2D(p,points.find(z=>z.Point===3))),S.bsAz];`);
  t('typed backsight azimuth: the same angle after Rotate / Align hits the same point',TB.out&&TB.out[0]===0&&near(TB.out[1],270,1e-9),TB);
  t('… and undo puts the backsight azimuth back',u.out&&near(u.out[1],270,1e-9)&&u.out[2]===180,u);
  u=run38({hz:'ar'},{az:'95.3000'},`delete p.ShotAz;for(const z of points){const dE=z.Easting-10000,dN=z.Northing-10000;z.Easting=10000+dN;z.Northing=10000-dE;}
    const b=xyz(p);window.__ask=[];raw();const q=window.__ask[0];say(['Angle right','96.3000']);raw();return [q,r6(Math.hypot(p.Easting-b[0],p.Northing-b[1])),r6(p.BSAz)];`);
  t('a job turned by an older version: the angle right still holds',u.out&&/^Angle right .*was 95\.3000/.test(u.out[0])&&near(u.out[1],r6(200*Math.sin(Math.PI/360)),1e-5)&&near(u.out[2],270,1e-6),u);
  for(const lock of [true,false]){
    u=run38({hz:'ar'},{az:'95.3000'},`S.bsAz=180;_jobAdjustStart(true);_jobRotateAbout(10000,10000,20);_jobRotateAbout(10000,10000,10);_jobAdjustEnd(${lock});return [p.BSAz,S.bsAz,p.TrueAz];`);
    const w=lock?[210,210,'305°30\'00"']:[180,180,'275°30\'00"'];
    t('Slide and rotate 30°, '+(lock?'locked: the records turn with it':'cancelled: they stay'),u.out&&near(u.out[0],w[0],1e-9)&&near(u.out[1],w[1],1e-9)&&u.out[2]===w[2],u);
  }
  u=run38({hz:'ar'},{},`delete S.bsPt;hzMode='az';p.bsAz=180;p.ih=5;currentPoint=p;hzMode='ar';${SHOOT({pt:'3',az:'90.0000'})}currentPoint=p;say(['Corrected azimuth','10.0000']);correct();rotate();
    ${SHOOT({pt:'4',az:'90.0000'})}return [r6(dist2D(points.find(z=>z.Point===3),points.find(z=>z.Point===4)))];`);
  t('leg corrected and its chain rotated: the next angle right joins the turned ones',u.out&&u.out[0]===0,u);

  // Scaling the job
  u=run38({},{dist:'1000',offLat:'3'},`say(['Scale factor','0.9996'],['Scale about','1']);cogoScale();say();const b=xyz(p);raw();correct();const c=xyz(p);say(['Slope Dist','1001']);raw();return [b,c,p.HorizDist,p.SlopeDist,Q()];`);
  t('scaled by 0.9996: unchanged stays, SD 1000 → 1001 gives HD 1000.5996',u.out&&same(u.out[0],u.out[1],1e-9)&&near(u.out[2],1001*0.9996,1e-8)&&u.out[3]===1001,u);

  console.log('— 4.8.39: shot corrections after moves, mixed records and undo —');
  const run39=(job,f,body)=>run38(job,f,`
    const use=()=>PICK(/Use the readings/), stay=()=>PICK(/Leave it there/),
      hd=()=>PICK(/^HD /), sd=()=>PICK(/^SD /), saved=()=>[p.HorizDist,p.SlopeDist,p.Elevation],
      north=()=>{S.Northing+=5};
    ${body}`);
  const north60={va:'60.0000'}, rad60=Math.sqrt(3)/2;
  u=run39({hz:'ar'},{az:'180'},`
    delete S.bsPt;S.bsAz=180;S.Easting+=0.2;say(['Angle right','181']);raw();
    const asked=use();return [asked,p.BSAz,p.Easting,p.Northing];`);
  t('sideways station edit asks before AR 181 and keeps BS 180',u.out&&u.out[0]&&same(u.out.slice(1),[180,10000.2+100*Math.sin(Math.PI/180),10000+100*Math.cos(Math.PI/180)],1e-8),u);
  u=run39({hz:'ar'},{az:'180'},`
    delete S.bsPt;S.bsAz=180;S.Easting+=0.2;S.Elevation+=5;correct();
    const rows=last().rows;use();return [rows,p.BSAz,...xyz(p)];`);
  t('raised and shifted station shows the full horizontal gap',u.out&&u.out[0].some(s=>s.includes('0.200 ft'))&&same(u.out.slice(1),[180,10000.2,10100,105],1e-8),u);
  u=run39({}, {},`p.Easting=10100;p.Northing=10000;raw();return [use(),...xyz(p)];`);
  t('manually edited point at the same radius can return to its readings',u.out&&u.out[0]&&same(u.out.slice(1),[10000,10100,100]),u);
  u=run39({}, {},`currentPoint=p;p.ih=5;${SHOOT({pt:'3'})}
    _bowditchAdjust([S,p,points.find(q=>q.Point===3)],0,-.4,200,{Point:90});
    say(['Horiz Distance','110']);raw();const asked=use();PICK(/This Point Only/);return [asked,p.Easting,p.Northing];`);
  t('Bowditch cross-track adjustment is not mistaken for a turn',u.out&&u.out[0]&&same(u.out.slice(1),[10000,10110]),u);
  for(const go of ['raw','correct']){
    u=run39({},{dist:'3000'},`rot('180.0001');north();${go}();use();return xyz(p);`);
    t(go+': keep a one-second rotation after moving the station',same(u.out,[10000+3000*Math.sin(Math.PI/648000),10005+3000*Math.cos(Math.PI/648000),100],1e-8),u);
    u=run39({},{dist:'3000'},`rot('180.00006');rot('180.00012');north();${go}();use();return xyz(p);`);
    t(go+': retain fractional seconds through two rotations',same(u.out,[10000+3000*Math.sin(1.2*Math.PI/648000),10005+3000*Math.cos(1.2*Math.PI/648000),100],1e-8),u);
    u=run39({},north60,`${HALF} ${go}();const picked=hd();say(['[Vv]ertical angle','45']);raw();return [picked,p.ShotInput,...saved()];`);
    t(go+': HD selected as measured stays fixed through a later VA change',u.out&&u.out[0]&&u.out[1]==='HD'&&same(u.out.slice(2),[90,90*Math.SQRT2,190],1e-8),u);
    for(const choice of ['hd','sd']){
      u=run39({},north60,`${HALF} north();${go}();stay();const picked=${choice}();const a=[picked,p.ShotInput,...xyz(p),...saved()];
        raw();stay();return [a,!/Disagree/.test(Q()||'')];`);
      const want=choice==='hd'?[90,90/rad60,150]:[100*rad60,100,150];
      t(go+': keep current position and repair '+choice.toUpperCase()+' conflict once',u.out&&u.out[1]&&u.out[0][0]&&u.out[0][1]===choice.toUpperCase()&&same(u.out[0].slice(2),[10000,10090,150,...want],1e-8),u);
    }
    u=run39({},north60,`delete p.HorizDist;north();${go}();const ok=use();return [ok,p.Northing,...saved()];`);
    t(go+': missing HD recovered from SD before station comparison',u.out&&u.out[0]&&same(u.out.slice(1),[10005+100*rad60,100*rad60,100,150],1e-8),u);
    u=run39({},north60,`say(['Scale factor','1.02'],['Scale about','1']);cogoScale();say();const b=xyz(p);
      ${go}();return [!last()?.t.includes('Disagree'),...saved(),...b];`);
    t(go+': a single intentionally scaled shot keeps the 1.02 factor',u.out&&u.out[0]&&same(u.out.slice(1),[102*rad60,100,150,10000,10000+102*rad60,150],1e-8),u);
    u=run39({},{va:'30.0000'},`delete p.ShotCSF;delete p.ShotInput;p.HorizDist=50.25;p.Northing=10050.25;
      say(['Horiz Distance|Corrected horiz','51']);${go}();const picked=hd();return [picked,p.ShotCSF,p.Elevation];`);
    t(go+': old typed HD 50.25 is not proof of scale 1.005',u.out&&u.out[0]&&same(u.out.slice(1),[1,100+51*Math.sqrt(3)],1e-8),u);
  }
  for(const th of [5,-4]){
    u=run39({},{...north60,th:String(th)},`north();say(['Target height',String(${th}+1)]);correct();stay();const a=saved();say();raw();stay();return [a,Q()];`);
    t('Leave + TH '+th+' to '+(th+1)+' changes Z by one foot only',u.out&&same(u.out[0],[100*rad60,100,154-th],1e-8)&&!/Disagree/.test(u.out[1]),u);
  }
  u=run39({}, {},`currentPoint=p;p.ih=5;${SHOOT({pt:'3',...north60})}
    say(['Corrected horiz','105']);correct();PICK(/This Point Only/);const q=points.find(z=>z.Point===3);
    say(['Target height','6']);_correctShot(q,p);stay();return [q.Elevation,q.HorizDist,q.SlopeDist];`);
  t('This Point Only then Leave keeps the child distances',same(u.out,[149,100*rad60,100],1e-8),u);
  u=run39({dist:'HD'},north60,`north();say(['Vertical angle','45']);raw();stay();return saved();`);
  t('Leave then VA change holds measured HD on an HD shot',same(u.out,[100,100*Math.SQRT2,200],1e-8),u);
  for(const va of [0,180]){
    u=run39({},{...off,va:String(va)},`S.Elevation+=5;correct();use();return [p.Easting,p.Northing,p.Elevation,p.SlopeDist];`);
    t('Correct Shot accepts vertical SD with offsets at VA '+va,same(u.out,[10003,10000,va?7:207,100],1e-8)&&!u.al.length,u);
  }
  u=run39({},north60,`delete p.SlopeDist;say(['Target Height','6']);raw();return saved();`);
  t('missing SD is recovered from HD and VA, never copied from HD',same(u.out,[100*rad60,100,149],1e-8),u);
  u=run39({hz:'ar'},{az:'20'},`delete p.BSAz;const prev=JSON.stringify(p);say(['Corrected azimuth','40']);correct();return prev===JSON.stringify(p);`);
  t('Correct Shot stops on a missing AR backsight',u.out===true&&u.al.some(s=>/backsight/i.test(s)),u);
  u=run39({},north60,`delete p.SlopeDist;delete p.HorizDist;const before=JSON.stringify(p);say(['Target Height','6']);raw();return before===JSON.stringify(p);`);
  t('both distances missing stops the edit without overwriting a shot',u.out===true&&u.al.length===1,u);
  u=run39({}, {},`for(let i=0;i<20;i++){const f=${F({})};f.pt=String(i+3);_processShot(f,true,5,S);}
    const n=points.length;_jobAdjustStart(true);_jobRotateAbout(10000,10000,10);_jobAdjustEnd(false);undo();
    const after=points.length;redo();return [n-after,points.length-n];`);
  t('cancel at full undo depth preserves the previous shot and redo history',same(u.out,[1,0]),u);

  u=run39({hz:'ar'},{az:'0'},`S.Easting+=.2;say(['Angle right','1']);raw();const asked=use();return [asked,p.BSAz,p.Easting];`);
  t('a shot on the point backsight cannot prove a job rotation',u.out&&u.out[0]&&same(u.out.slice(1),[180,10000.2-100*Math.sin(Math.PI/180)],1e-8),u);
  u=run39({},{offLat:'3'},`rot('270');S.Northing-=3;correct();const asked=use();return [asked,...xyz(p)];`);
  t('station shift by exactly the offset after a turn still asks',u.out&&u.out[0]&&same(u.out.slice(1),[10100,9994,100],1e-8),u);
  u=run39({},north60,`say(['Scale factor','1.02'],['Scale about','1']);cogoScale();say();
    _jobFileAsNew=true;_parseCSV(_buildCSV(),'Scale.csv');const q=points.find(x=>x.Point===2);
    say(['Slope Dist','101']);raw(q);return [q.HorizDist,q.Elevation];`);
  t('deliberate scale survives a CSV restore and SD edit',same(u.out,[101*1.02*rad60,150.5],1e-8),u);
  for(const [h,cache] of [[50.123456,false],[50.25,true]]){
    u=run39({},{va:'30'},`delete p.ShotInput;delete p.ShotCSF;p.HorizDist=${h};p.Northing=10000+${h};
      if(${cache})p.ShotCSF=${h}/50;say(['Corrected horiz','51']);correct();const asked=hd();return [asked,p.Elevation];`);
    t('legacy HD '+h+' without trustworthy scale asks before correction',u.out&&u.out[0]&&near(u.out[1],100+51*Math.sqrt(3),1e-8),u);
  }
  for(const field of ['SlopeDist','HorizDist']){
    u=run39({},north60,`delete p.ShotCSF;delete p.${field};combinedScaleFactor=.9996;
      const before=JSON.stringify(p);say(['Target Height','6']);raw();return before===JSON.stringify(p);`);
    t('missing '+field+' with no corroborated scale stops safely',u.out===true&&u.al.length===1,u);
  }

  u=run39({csf:1.02},north60,`combinedScaleFactor=1;say(['Slope Dist','101']);raw();return saved();`);
  t('an explicitly entered shot scale of 1.02 survives a job factor change',same(u.out,[101*1.02*rad60,101,150.5],1e-8),u);
  u=run39({},north60,`${HALF}raw();hd();_jobFileAsNew=true;_parseCSV(_buildCSV(),'Choice.csv');
    const q=points.find(x=>x.Point===2);say(['Corrected vertical','45']);_correctShot(q,points[0]);return [q.ShotInput,q.HorizDist,q.Elevation];`);
  t('chosen HD survives CSV reload and Correct Shot VA edit',u.out&&u.out[0]==='HD'&&same(u.out.slice(1),[90,190],1e-4),u);

  console.log('— 4.8.40: jobs rotated by an older version, unreadable VA, whole-second azimuths —');
  // Rotate / Align up to 4.8.37 turned the points 90° and left the records alone
  const OLDTURN="for(const z of points){const dE=z.Easting-10000,dN=z.Northing-10000;z.Easting=10000+dN;z.Northing=10000-dE;}for(const z of points)delete z.ShotAz;";
  for(const go of ['raw','correct']){
    u=run39({},{az:'45.0000',va:'80.0000'},`${OLDTURN}const b=xyz(p);${go}();const x=last(),rows=x.rows.join('|'),t=x.b.map(z=>z.txt);x.b[0].fn();return [rows,t,b,xyz(p)];`);
    t(go+': job rotated by an older version: the question says so and the first button moves nothing',u.out&&/rotated/.test(u.out[0])&&/90°00/.test(u.out[0])&&/^Job was rotated/.test(u.out[1][0])&&u.out[1].some(z=>/^Use the readings/.test(z))&&u.out[1].some(z=>/^Leave it there/.test(z))&&same(u.out[2],u.out[3],0),u);
    u=run39({},{az:'45.0000',va:'60.0000'},`${OLDTURN}say(['Horiz Dist|Corrected horiz','90']);${go}();const y=PICK(/^Job was rotated/);say();window.__res=[];raw();return [y,xyz(p),p.TrueAz,Q()===undefined];`);
    t(go+': … HD 90 then follows the rotated direction, and it does not ask again',u.out&&u.out[0]&&same(u.out[1],[10000+90*Math.SQRT1_2,10000-90*Math.SQRT1_2,100+90/Math.sqrt(3)],1e-8)&&u.out[2]==='135°00\'00"'&&u.out[3],u);
  }
  u=run39({hz:'ar'},{az:'95.3000'},`delete S.bsPt;delete p.BSPt;S.bsAz=180;${OLDTURN}const b=xyz(p);window.__ask=[];say(['Angle right','96.3000']);raw();const y=PICK(/^Job was rotated/);return [y,window.__ask[0],r6(Math.hypot(p.Easting-b[0],p.Northing-b[1])),p.BSAz];`);
  t('typed backsight in a rotated old job: AR 95°30\' → 96°30\' moves 1.745 ft, not 140',u.out&&u.out[0]&&/was 95\.3000/.test(u.out[1])&&near(u.out[2],r6(200*Math.sin(Math.PI/360)),1e-5)&&near(u.out[3],270,1e-6),u);
  u=run39({},{},`north();raw();const x=last();return [x.rows.join('|'),x.b[0].txt,x.b.some(z=>/^Job was/.test(z.txt))];`);
  t('station corrected along the line: no rotation offered, readings first, the wording covers rotated jobs',u.out&&/if the job was rotated, scaled or adjusted/.test(u.out[0])&&/^Use the readings/.test(u.out[1])&&u.out[2]===false,u);
  for(const go of ['raw','correct']){
    u=run39({},{...off,va:'90.0000'},`p.ZenithAngle='90.6000';const b=JSON.stringify(p);${go}();const kept=b===JSON.stringify(p),n=window.__al&&window.__al.length;say(['[Vv]ertical angle','91.0000']);${go}();return [kept,p.ZenithAngle,...xyz(p)];`);
    t(go+': a saved VA of 90.6000 can be typed again, and left alone changes nothing',u.out&&u.out[0]&&u.out[1]==='91.0000'&&same(u.out.slice(2),[10003,10000+100*Math.sin(91*Math.PI/180),102+100*Math.cos(91*Math.PI/180)],1e-8),u);
  }
  // A chain turned by an older version kept its azimuth to the whole second
  u=run39({},{az:'40.0000',dist:'3000'},`const r=(40+10/3600+0.4/3600)*Math.PI/180;p.Easting=10000+3000*Math.sin(r);p.Northing=10000+3000*Math.cos(r);p.TrueAz='40°00\\'10"';delete p.ShotAz;
    say(['Horiz Dist','3010']);raw();return [Q()===undefined,p.Easting-(10000+3010*Math.sin(r)),p.Northing-(10000+3010*Math.cos(r))];`);
  t('whole-second azimuth from an older version: a new distance stays on the line of the point',u.out&&u.out[0]&&same(u.out.slice(1),[0,0],1e-8),u);

  console.log('— 4.8.41: station edits, old rotations and the scale behind a correction —');
  const typedBS='delete S.bsPt; delete p.BSPt; S.bsAz=180;';
  const scaledOld='for(const q of points){q.Easting=10000+(q.Easting-10000)*.9996;q.Northing=10000+(q.Northing-10000)*.9996;}delete p.ShotAz;';
  const scale41="say(['Scale factor','0.9996'],['Scale about','1']);cogoScale();say();";
  for(const go of ['raw','correct']){
    for(const bs of ['typed','point']){
      u=run39({hz:'ar'},{az:'180.0000'},`${bs==='typed'?typedBS:''}S.Easting+=.2;
        say(['[Tt]arget [Hh]eight','6']);${go}();const x=last();x.b[0].fn();
        return [x.b[0].txt,x.rows.join('|'),p.BSAz,...xyz(p)];`);
      t(go+' '+bs+' BS: sideways 0.2 ft, first choice and TH edit preserve BS and XY',u.out&&/^Leave it there/.test(u.out[0])&&/backsight/i.test(u.out[1])&&same(u.out.slice(2),[180,10000,10100,99]),u);

      u=run39({hz:'ar'},{az:'180.0000',...off},`${bs==='typed'?typedBS:''}${OLDTURN}S.Northing+=4;S.Easting+=2;S.Elevation+=5;
        say(['Job rotation','90.0000']);${go}();const ok=PICK(/^Use rotated readings/);say();raw();
        return [ok,p.BSAz,p.InstReading,Q()===undefined,...xyz(p)];`);
      t(go+' '+bs+' BS: known old turn plus corrected station uses both, keeps AR',u.out&&u.out[0]&&u.out[1]===270&&u.out[2]==='180.0000'&&u.out[3]&&same(u.out.slice(4),[10102,10001,107]),u);
    }
    u=run39({hz:'ar'},{az:'95.3000',...off},`${typedBS}${OLDTURN}const before=JSON.stringify(p);
      ${go}();const ok=PICK(/^Job was rotated/),after=JSON.stringify(p),v=p.BSAz;undo();
      const read=()=>JSON.stringify(points.find(q=>q.Point===2));const back=read()===before;redo();
      const again=read()===after;raw(points.find(q=>q.Point===2));return [ok,v,back,again,Q()===undefined];`);
    t(go+': confirming the old turn alone saves the shot direction once and supports Undo/Redo',u.out&&u.out[0]&&near(u.out[1],270,1e-9)&&u.out.slice(2).every(Boolean),u);

    u=run39({},{az:'45',va:'80'},`${OLDTURN}north();const before=JSON.stringify(p);
      say(['Job rotation','90.6000']);${go}();return [PICK(/^Use rotated readings/),before===JSON.stringify(p)];`);
    t(go+': invalid old turn leaves the entire shot alone',u.out&&u.out[0]&&u.out[1]&&u.al.length===1,u);

    u=run39({},{az:'45',va:'80'},`${OLDTURN}north();say(['Job rotation','90']);${go}();
      return [PICK(/^Use rotated readings/),...xyz(p)];`);
    const d80=100*Math.sin(80*Math.PI/180)*Math.SQRT1_2;
    t(go+': old 90° turn then north 5 ft follows azimuth 135°, not 45°',u.out&&u.out[0]&&same(u.out.slice(1),[10000+d80,10005-d80,z80],1e-8),u);

    for(const pre37 of [true,false]){
      u=run39({csf:0.9999},{az:'45',va:'80',...off},`${scaledOld}${pre37?'delete p.ShotCSF;delete p.ShotInput;':''}
        const b=xyz(p);say(['Old job scale','0.9996']);${go}();const ok=PICK(/^Apply old scale/);const c=xyz(p);say(['Slope Dist','110']);raw();
        return [ok,b,c,p.ShotCSF,p.LatOffset,...xyz(p)];`);
      const h=110*Math.sin(80*Math.PI/180)*.9999*.9996,l=3*.9996;
      t(go+' in '+(pre37?'pre-.37':'.37')+': confirm old scale, then SD 110 uses both factors and scaled offset',u.out&&u.out[0]&&same(u.out[1],u.out[2],0)&&same(u.out.slice(3),[.9999*.9996,l,10000+(h+l)*Math.SQRT1_2,10000+(h-l)*Math.SQRT1_2,102+110*Math.cos(80*Math.PI/180)],1e-8),u);
    }
    for(const keep of ['hd','sd']){
      u=run39({},north60,`${HALF}${scale41}${go}();const picked=${keep}();return [picked,p.ShotCSF,...saved(),p.Northing];`);
      const h=keep==='hd'?90:100*rad60,s=h/rad60;
      t(go+': disagree then scale, keep '+keep.toUpperCase()+' uses 0.9996',u.out&&u.out[0]&&same(u.out.slice(1),[.9996,h*.9996,s,100+s/2,10000+h*.9996],1e-8),u);
    }
  }
  u=run39({},north60,`${HALF}${scale41}${scale41}combinedScaleFactor=1.01;
    _jobFileAsNew=true;_parseCSV(_buildCSV(),'Conflict.csv');const q=points.find(z=>z.Point===2);
    raw(q);const picked=sd();say(['Slope Dist','110']);raw(q);return [picked,q.HorizDist,q.SlopeDist,q.Elevation];`);
  t('two scales, job CSF change and CSV while unresolved: SD still uses the original combined factor',u.out&&u.out[0]&&same(u.out.slice(1),[110*rad60*.9996**2,110,155],1e-8),u);
  u=run39({}, {},`p.HorizDist=100.04;p.Northing=10100.04;delete p.ShotCSF;delete p.ShotInput;
    ${scale41}raw();return [sd(),p.HorizDist];`);
  t('a scale that nearly hides a previous disagreement must still ask',u.out&&u.out[0]&&near(u.out[1],99.96,1e-8),u);
  u=run39({},{az:'45',va:'80'},`${scaledOld}say(['Old job scale','0.9996'],['Slope Dist','110']);raw();return [PICK(/^Apply old scale/),...xyz(p)];`);
  const e110=110*Math.sin(80*Math.PI/180)*Math.SQRT1_2*.9996;
  t('old scaled job: SD 110 entered during the repair gives E 10076.569',u.out&&u.out[0]&&same(u.out.slice(1),[10000+e110,10000+e110,100+110*Math.cos(80*Math.PI/180)],1e-8),u);

  u=run39({}, {},`${SHOOT({pt:'3'})}
    const q=points.find(z=>z.Point===3);q.HorizDist=99.96;q.Northing=10099.96;
    delete q.ShotCSF;delete q.ShotInput;${scale41}raw(q);return [sd(),q.HorizDist];`);
  t('the previous point in the scale loop cannot turn a distance conflict into a second scale',u.out&&u.out[0]&&near(u.out[1],99.96,1e-8),u);
  for(const go of ['raw','correct']){
    u=run39({hz:'ar'},{az:'180',va:'0',...off},`${typedBS}${OLDTURN}say(['[Vv]ertical angle','60']);
      ${go}();return [PICK(/^Job was rotated/),p.BSAz,...xyz(p)];`);
    t(go+': vertical old sight turned 90° retains right 3 when VA changes',u.out&&u.out[0]&&same(u.out.slice(1),[270,10000+100*rad60,9997,152],1e-8),u);
    u=run39({hz:'ar'},{az:'180'},`${typedBS}${OLDTURN}S.Northing+=2;say(['Job rotation','-270']);${go}();
      const ok=PICK(/^Use rotated readings/);_jobFileAsNew=true;_parseCSV(_buildCSV(),'Turn.csv');
      const q=points.find(z=>z.Point===2);say(['Angle right','181']);raw(q);return [ok,q.BSAz,...xyz(q)];`);
    t(go+': negative turn plus station correction, CSV and next AR use the same backsight',u.out&&u.out[0]&&same(u.out.slice(1),[270,10000+100*Math.cos(Math.PI/180),10002-100*Math.sin(Math.PI/180),100],1e-8),u);
  }

  for(const go of ['raw','correct']){
    u=run39({hz:'ar'},{az:'180'},`${typedBS}S.Easting+=.2;${go}();const x=last();return [x.b.map(b=>b.txt),use(),p.BSAz,p.Easting];`);
    t(go+': a new shot cannot have a pre-.38 job turn, no offer to change the BS',u.out&&!u.out[0].some(x=>/^Job was rotated|^Use rotated/.test(x))&&u.out[1]&&same(u.out.slice(2),[180,10000.2]),u);
  }
  u=run39({hz:'ar'},{az:'180'},`${typedBS}delete p.ShotAz;S.Easting+=.2;S.Northing+=100-Math.sqrt(100**2-.2**2);
    say(['Target Height','6']);raw();const x=last();x.b[0].fn();return [x.b.map(b=>b.txt),p.BSAz,...xyz(p)];`);
  t('old AR, exactly equal radii: the first choice leaves BS and XY alone, rotation stays available',u.out&&/^Leave/.test(u.out[0][0])&&u.out[0].some(x=>/^Job was rotated/.test(x))&&same(u.out.slice(1),[180,10000,10100,99]),u);

  for(const factor of ['0.9996','1.01']){
    u=run39({},{az:'45',dist:'3'},`${scaledOld}_jobFileAsNew=true;_parseCSV(_buildCSV(),'Short.csv');
      const q=points.find(z=>z.Point===2),old=JSON.stringify(q);
      say(['Old job scale','${factor}'],['Slope Dist','300']);raw(q);return [PICK(/^Apply old scale/),q.HorizDist,old===JSON.stringify(q)];`);
    if(factor==='0.9996')t('3 ft old CSV shot: SD 300 uses the entered factor, never a rounded estimate',u.out&&u.out[0]&&near(u.out[1],299.88,1e-8),u);
    else t('an old factor that does not fit is rejected before changing a record',u.out&&u.out[0]&&u.out[2]&&u.al.length===1,u);
  }
  u=run39({},{az:'45',va:'80'},`${OLDTURN}north();const old=JSON.stringify(p);raw();last().b[0].fn();return old===JSON.stringify(p);`);
  t('possible old turn plus station move: first choice never undoes the turn',u.out===true,u);

  u=run39({},{az:'45.0000'},`delete p.ShotAz;S.Northing+=5;raw();const x=last();return x.rows.join('|');`);
  t('4.8.42: a corrected station under an older shot is asked about as a corrected station',u.out&&/Station moved\?/.test(u.out)&&/Use the readings/.test(u.out)&&!/Old turn/.test(u.out),u);

  // Last: this one replaces openModal
  const pin=J(a,`(function(){${JOB()}const imgs=[],ends=[];let done=0;
    satOn=true;satBasemap='esri';geoAnchor={E:0,N:0,conv:0,m2u:3937/1200,lat:34,mx:100,my:100};
    _viewTransform=()=>({scale:1,offX:0,offY:0});
    const doc=document;document=new Proxy({},{get:(t,k)=>k==='getElementById'?id=>id==='plotCanvas'?{clientWidth:393,clientHeight:851}:null:doc[k]});
    navigator.serviceWorker.controller={postMessage:m=>{if(!m.on)ends.push(done)}};
    Image=class{constructor(){imgs.push(this)}};openModal=()=>({close(){}});
    cacheAreaOffline();const n=imgs.length;for(const im of imgs){done++;if(done<=3)im.onerror();else im.onload();}
    const first=ends.slice();ends.length=0;cacheAreaOffline();cacheAreaOffline();
    for(const im of imgs.slice(n)){done++;im.onload();}
    return JSON.stringify({n,ends:first,overlap:ends});})()`);
  t('offline: three tile errors count once and pinning ends only after the last callback',pin.n>3&&pin.ends.length===1&&pin.ends[0]===pin.n,pin);
  t('offline: overlapping downloads stay pinned until both finish',pin.n>0&&pin.overlap.length===1&&pin.overlap[0]===3*pin.n,pin);

}

(async()=>{
  console.log('— 4.8.42: work built as 4.8.35 — two open windows, full storage, folder copy, arc layout —');
  const start=`confirmDialog=(m,cb)=>cb(false);atmosphericSetup=_folderStep=()=>{};
    _stageNewJob();_startNewJob("Ridge",5000,5000,100);
    const id=_activeJobId;let note="";_notify=m=>{note=m};`;
  const conflict=(edit,action,remote='')=>J(boot(),`(()=>{
    ${start}
    const b=_jobReadBlob(id);b.points[0].Description="REMOTE";
    ${remote}
    localStorage.setItem(_jobBlobKey(id),JSON.stringify(b));
    localStorage.setItem(_jobRevKey(id),"other:1");
    ${edit}
    ${action}
    const row=_jobIndex().find(j=>j.id!==id);
    const backup=row&&_jobReadBlob(row.id), saved=_jobReadBlob(id);
    return JSON.stringify({backup,saved,active:_activeJobId,ram:points[0]?.Description,note});
  })()`);
  const local='points[0].Description="LOCAL";prismConstant=0.125;plotConnections=[];';
  for(const action of ['saveData()','_jobReloadFromStorage("other")','_jobCommitActive()']){
    const x=conflict(local,action);
    t('reopen both versions after '+action,x.backup?.points[0].Description==="LOCAL"&&x.backup.prismConstant===0.125&&
      x.saved.points[0].Description==="REMOTE"&&x.active===x.saved.id&&x.note.includes(x.backup.name),x.note);
  }
  for(const key of ['cl_job_','cl_jobs']){
    const x=conflict(local,`const set=localStorage.setItem;localStorage.setItem=(k,v)=>{
      if(k.startsWith("${key}"))throw Error("full");set(k,v)};
      alert=m=>{note=m};saveData();_stageNewJob();`);
    t('failed recovery keeps edits in RAM and blocks switching on '+key,x.ram==="LOCAL"&&!x.backup&&
      x.saved.points[0].Description==="REMOTE"&&/export/i.test(x.note),x.note);
  }
  const two='points.push({Point:2,Easting:5030,Northing:5000,Elevation:100,From:1,Type:"Shot"},{Point:3,Easting:5050,Northing:5000,Elevation:100,From:2,BSPt:2,Type:"Shot"});plotConnections=[{from:2,to:3,style:"solid"}];';
  const moved=conflict(two,'saveData()','b.points[0].Easting+=100;');
  t('a moved control keeps local shots separate',moved.saved?.points.length===1&&moved.backup?.points.length===3,moved.note);
  const chain=conflict(two,'saveData()','b.points.push({Point:2,Easting:5000,Northing:5100,Elevation:100});');
  const child=chain.saved?.points.find(p=>p.Easting===5050),parent=chain.saved?.points.find(p=>p.Easting===5030);
  t('renumbered shot stays linked to its occupation and backsight',parent&&child&&child.From===parent.Point&&child.BSPt===parent.Point&&
    chain.saved.plotConnections.some(c=>c.from===parent.Point&&c.to===child.Point),chain.note);
  const del=conflict(local,'localStorage.removeItem(_jobRevKey(id));localStorage.removeItem(_jobBlobKey(id));_jobIndexSet([]);saveData();');
  t('a deleted job stays deleted while local edits survive separately',!del.saved&&del.backup?.points[0].Description==="LOCAL"&&del.active===del.backup.id,del.note);

  const arc=(start,end,dir,interval)=>J(boot(),`(()=>{
    points=[];plotConnections=[];pointCounter=100;let msg="";
    showResult=saveData=()=>{};calculatorInput=(m,d,cb)=>cb("1");alphaInput=(m,d,cb)=>cb("ARC");
    alert=m=>{msg=m};
    _generateArcPoints({Easting:1800000,Northing:1200000,Elevation:9},10,${start},${end},"${dir}",${interval});
    const pts=points.map(p=>[p.Easting-1800000,p.Northing-1200000]);
    const last=plotConnections[plotConnections.length-1];
    return JSON.stringify({pts,n:points.length,closed:last?.to===1,edges:plotConnections.length,
      tagged:plotConnections.every(c=>c.gen==="arcpts"&&c.style==="dashed"),pointCounter,msg,
      area:points.length>=3&&points.length<100?_computePolyArea(points,[]):null});
  })()`);
  for(const dir of ["cw","ccw"]){
    const sign=dir==="cw"?1:-1;
    const p=arc(0,sign===1?90:270,dir,7);
    t(dir+' quarter arc stays under 7 and preserves the high next number',p.n===4&&p.pointCounter===100&&p.tagged&&
      p.pts.every(([e,n],i)=>near(e,sign*10*Math.sin(i*Math.PI/6),1e-8)&&near(n,10*Math.cos(i*Math.PI/6),1e-8)),p.n);
    const ring=arc(30,30,dir,8);
    t(dir+' closes with eight unique vertices and a tagged last edge',ring.closed&&ring.n===8&&ring.edges===8&&ring.tagged&&
      new Set(ring.pts.map(p=>p.join())).size===8,ring.n);
    t(dir+' full ring integrates as a circle on grid coordinates',ring.area?.arcUsed&&near(ring.area.area,100*Math.PI,1e-6)&&
      near(ring.area.perimeter,20*Math.PI,1e-7),ring.area);
  }
  const coarse=arc(0,360,'cw',100);
  t('0 and 360 close with at least three vertices',coarse.closed&&coarse.n===3,coarse.n);
  const huge=arc(0,90,'cw',0.0015);
  t('too many points rejected before storage',huge.n===0&&!!huge.msg,huge.n);

  // 90.00003 ft at 10 ft is nine spans, not ten
  t('an arc a hair over a whole number of intervals keeps that number',(()=>{const p=arc(0,90,'cw',10*Math.PI/6-0.000001);return p.n===4;})());

  // Folder copy: a slow first write must not finish after a newer one
  const folder=boot();
  const files=await folder.run(`(async()=>{
    ${start}
    const disk={};let fail=false,banner=false,aborted=0,n=0;
    _folderBanner=()=>{banner=true};
    _dirHandle={name:"Test",getFileHandle:async f=>({getFile:async()=>({size:0}),createWritable:async()=>{let data;const slow=n++===0?6:0;return {write:async v=>{data=v;},
      close:async()=>{for(let k=0;k<slow*20;k++)await null;if(fail)throw Error("full");disk[f]=data;},abort:async()=>{aborted++}};}})};
    points[0].Description="JOB1";const a=_autoSaveWrite();points[0].Description="JOB2";const b=_autoSaveWrite();await a;await b;
    const last=disk["Ridge.csv"].match(/JOB./)[0];
    fail=true;points[0].Description="JOB3";await _autoSaveWrite();const kept=disk["Ridge.csv"].match(/JOB./)[0];
    fail=false;points[0].Description="JOB4";await _autoSaveWrite();_dirHandle=null;
    return {last,kept,banner,aborted,now:disk["Ridge.csv"].match(/JOB./)[0],names:Object.keys(disk).join()};
  })()`);
  t('folder copy: writes land in order, one file per job',files.last==="JOB2"&&files.names==="Ridge.csv",files);
  t('folder copy: a failed write is abandoned, the last good copy stays, the next one works',files.kept==="JOB2"&&files.banner&&files.aborted===1&&files.now==="JOB4",files);

  // Storage full: the shot on screen is the only copy there is
  const full=(todo,key='cl_job')=>J(boot(),`(()=>{
    ${start}
    const first=id;_stageNewJob();_startNewJob("Second",100,100,0);const second=_activeJobId;
    let told=[],list=0,shown=0;alert=m=>{told.push(m)};_jobRenderList=()=>{list++};showResult=()=>{shown++};
    const set=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith("${key}"))throw Error("full");set(k,v)};
    surveyMode="2D";hzMode="az";_processShot({pt:"2",desc:"ONLY COPY",az:"45.0000",dist:"100",line:"none",offLat:"0",offVert:"0",th:"5",ih:"5"},false,5,points[0]);
    ${todo}
    const ram=points.map(p=>p.Description||"").join();const active=_activeJobId===second;
    localStorage.setItem=set;saveData();
    return JSON.stringify({ram,active,told,list,shown,saved:_jobReadBlob(second).points.map(p=>p.Description||"").join(),jobs:_jobIndex().length});
  })()`);
  for(const [n,todo] of [['opening another job','_jobOpen(first);'],['Start New Job','jobNew();'],['Load Job from File','jobLoad();'],['Settings','jobSettings();']]){
    const x=full(todo);
    t('storage full: '+n+' keeps the unsaved shot, and it saves once there is room',x.active&&/ONLY COPY/.test(x.ram)&&/ONLY COPY/.test(x.saved)&&x.jobs===2&&(n==='Settings'||x.told.some(m=>/stays open/.test(m))),x);
  }
  let x=full('_showJobScreen();');
  t('storage full: Job Manager still opens so a job can be deleted, and the shot result still shows',x.list>0&&x.shown===1&&/ONLY COPY/.test(x.ram),x);
  x=full('','cl_jobs');
  t('a save that stopped halfway is not taken for another window: no recovery job, no doubled shot',x.jobs===2&&x.saved.split('ONLY COPY').length===2,x);
  {
    // … and when the other window saves in between, the shot is not added a second time
    const left=boot(),right=boot();
    left.run(`(()=>{${start}})()`);
    right.ctx.localStorage=left.ctx.localStorage;right.run('loadData()');
    const n=left.run(`(()=>{const set=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==="cl_jobs")throw Error("full");set(k,v)};
      points.push({Point:2,Easting:5050,Northing:5000,Elevation:100,From:1,Type:"Shot",Flag:"",Description:"HALF"});alert=()=>{};saveData();localStorage.setItem=set;return points.length})()`);
    right.run('_jobReloadFromStorage("other");points.push({Point:3,Easting:5070,Northing:5000,Elevation:100,From:1,Type:"Shot",Flag:"",Description:"RIGHT"});saveData()');
    const d=left.run('saveData();JSON.stringify(_jobReadBlob(_activeJobId).points.map(p=>p.Description||"").sort())');
    t('half-saved shot and a save from the other window: each shot is there once',n===2&&JSON.parse(d).filter(z=>z==='HALF').length===1&&JSON.parse(d).filter(z=>z==='RIGHT').length===1,d);
  }

  // Two separate VMs share one localStorage. Interrupt the first writer
  // between its job data write and its revision stamp.
  {
    const left=boot(),right=boot();
    left.run(`(()=>{${start}})()`);
    right.ctx.localStorage=left.ctx.localStorage;
    right.run('loadData();points[0].Description="RIGHT"');
    left.run('points[0].Description="LEFT";saveData()');
    const both=right.run('saveData();_jobIndex().map(j=>_jobReadBlob(j.id).points[0].Description).sort().join()');
    t('two open apps preserve competing edits to the same existing point',both==="LEFT,RIGHT",both);
    const mid=left.run(`(()=>{
      const id=_activeJobId,blob=_jobReadBlob(id);blob.points[0].Description="PARTIAL";
      localStorage.setItem(_jobBlobKey(id),JSON.stringify(blob));
      points[0].Description="LAST";saveData();
      return _jobIndex().map(j=>_jobReadBlob(j.id).points[0].Description).sort().join();
    })()`);
    t('job data changed before the revision stamp is protected',mid==="LAST,PARTIAL,RIGHT",mid);
  }
  console.log('— 4.8.43: first saves, concurrent jobs, Undo, folder order and generated arcs —');
  const setup43=`${start}
    const make=name=>{if(_stageNewJob()!==false)_startNewJob(name,5000,5000,100)};
    const fire=d=>_processShot({pt:String(pointCounter),desc:d,az:"45",dist:"100",line:"solid",offLat:"0",offVert:"0"},false,0,currentPoint);
    const ids=()=>points.map(p=>p.Description).join(), rows=()=>_jobIndex().map(j=>_jobReadBlob(j.id));
    const set=localStorage.setItem,fail=k=>{localStorage.setItem=(name,v)=>{if(name.startsWith(k))throw Error("full");set(name,v)}};
    surveyMode="2D";hzMode="az";rapidShots=false;showResult=takeShot=_jobRenderList=()=>{};`;
  const check43=s=>J(boot(),`(()=>{${setup43}return JSON.stringify((()=>{${s}})())})()`);
  for(const op of ['_jobOpen(id)','jobSettings()','jobNew()','jobLoad()','_jobDelete(id)']){
    const r=check43(`fail("cl_job_");make("B");fire("ONLY");confirmDialog=(m,cb)=>cb(true);
      const later=setTimeout;loadFromFile=()=>{};setTimeout=(fn,ms)=>ms===200?fn():later(fn,ms);${op};setTimeout=later;
      const held=ids();localStorage.setItem=set;saveData();undo();const u=ids();redo();
      return [held,u,ids(),rows().filter(b=>b.name==="B"&&b.points[1]?.Description==="ONLY").length];`);
    t('new job failed its very first save: '+op+' preserves the shot and its Undo/Redo',r?.join?.('|')==='Start,ONLY|Start|Start,ONLY|1',r);
  }
  for(const key of ["cl_jobs","cl_activeJob"]){
    const r=check43(`fail("${key}");make("B");fire("ONCE");localStorage.setItem=set;saveData();
      let count=0;for(let i=0;i<localStorage.length;i++)if(localStorage.key(i).startsWith("cl_job_"))count++;
      return [count,rows().length,rows().filter(j=>j.name==="B"&&j.points.length===2).length];`);
    t('first write interrupted on '+key+': retries use one slot and leave no unlisted jobs',r?.join?.()==='2,2,1',r);
  }
  const import43=check43(`fire("OLD");const csv=_buildCSV().replace("OLD","IMPORTED");
    fail("cl_job_");_jobFileAsNew=true;_parseCSV(csv,"B.csv");fire("NEW");localStorage.setItem=set;_showJobScreen();
    const b=_activeJobId;_jobOpen(id);const before=ids();_jobOpen(b);const after=ids();return [before,after,rows().length];`);
  t('failed CSV first save then Job Manager never writes B into the original slot',import43?.join?.('|')==='Start,OLD|Start,IMPORTED,NEW|2',import43);
  const read43=check43(`make("B");const read=localStorage.getItem;
    localStorage.getItem=k=>{if(k==="cl_jobs")throw Error("unreadable");return read(k)};
    fire("WAIT");localStorage.getItem=read;saveData();return [rows().length,ids()];`);
  t('a temporary job-list read failure cannot erase the other saved jobs',read43?.join?.('|')==='2|Start,WAIT',read43);
  const blocked43=check43(`const read=localStorage.getItem;
    localStorage.getItem=k=>{if(k===_jobBlobKey(id))throw Error("unreadable");return read(k)};
    fire("WAIT");localStorage.getItem=read;saveData();undo();const u=ids();redo();
    return [_activeJobId===id,rows().length,u,ids()];`);
  t('a blocked job read keeps the same job and Undo until the shot can be saved',blocked43?.join?.('|')==='true|1|Start|Start,WAIT',blocked43);
  for(const op of ["jobNew()","jobLoad()","_stageNewJob();_jobAbortNew()"]){
    const current=check43(`make("B");fire("MINE");const b=_activeJobId;
      localStorage.setItem("cl_activeJob",id);loadFromFile=alphaInput=()=>{};
      const later=setTimeout;setTimeout=(fn,ms)=>ms===200?fn():later(fn,ms);${op};setTimeout=later;
      return [_activeJobId===b,ids()];`);
    t('other window switched jobs: '+op+' keeps this window on B',current?.join?.('|')==='true|Start,MINE',current);
  }
  const del43=check43(`fire("first");fire("second");undo();confirmDialog=(m,cb)=>cb(true);_jobDelete(id);redo();undo();return [rows().length,_snapshots.length,_redoStack.length];`);
  t('Undo and Redo cannot recreate a permanently deleted last job',del43?.join?.()==='0,0,0',del43);
  const denied43=check43(`const remove=localStorage.removeItem;localStorage.removeItem=k=>{if(k===_jobBlobKey(id))throw Error("blocked");remove(k)};
    confirmDialog=(m,cb)=>cb(true);_jobDelete(id);return [rows().length,_activeJobId===id];`);
  t('failed delete leaves the job listed and active',denied43?.join?.()==='1,true',denied43);
  const depth43=check43(`for(let i=1;i<=21;i++)fire("S"+i);for(let i=0;i<21;i++)undo();
    return [ids(),plotConnections.length,undoStack.length,_redoStack.length];`);
  t('after twenty Undos there is no extra stale shot undo',depth43?.join?.('|')==='Start,S1|1|0|20',depth43);
  for(const late of [false,true]){
    const a=boot(),b=boot();a.run(`(()=>{${setup43}window.fire43=fire})()`);
    b.ctx.localStorage=a.ctx.localStorage;b.run('loadData();showResult=takeShot=()=>{};rapidShots=false;');
    b.ctx.other43=()=>a.run('fire43("LEFT")');
    const r=J(b,`(()=>{
      if(${late}){const capture=_jobCapture;let once=true;
        _jobCapture=()=>{const x=capture();if(once){once=false;other43()}return x};}
      else other43();
      _processShot({pt:"2",desc:"RIGHT",az:"90",dist:"100",line:"solid",offLat:"0",offVert:"0"},false,0,currentPoint);
      const snap=()=>points.map(p=>p.Description).join()+"/"+plotConnections.length;
      const both=snap();undo();const one=snap();redo();return JSON.stringify([both,one,snap()]);
    })()`);
    t('two windows: '+(late?'save during capture':'same point number')+' keeps both shots, Undo removes only mine, Redo restores it',
      r?.join?.('|')==='Start,LEFT,RIGHT/2|Start,LEFT/1|Start,LEFT,RIGHT/2',r);
  }
  const restored43=await boot().run(`(async()=>{${setup43}
    const history={},pending=[];
    _undoStore=async fn=>fn({put:(v,k)=>history[k]=JSON.parse(JSON.stringify(v)),delete:k=>delete history[k]});
    _fsDb=async()=>({transaction:()=>({objectStore:()=>({get:k=>{const q={result:history[k]};pending.push(q);return q}})})});
    const settle=async()=>{for(let i=0;i<8;i++)await null;pending.splice(0).forEach(q=>q.onsuccess());for(let i=0;i<8;i++)await null};
    fire("first");make("B");const b=_activeJobId;_jobOpen(id);fire("second");_jobOpen(b);await settle();
    _jobOpen(id);await settle();undo();const u=ids();redo();return [u,ids()];
  })()`);
  t('rapid switch while Undo is still loading preserves the newest step',restored43.join('|')==='Start,first|Start,first,second',restored43);
  const slow43=await boot().run(`(async()=>{
    let release,began;const writes=[],gate=new Promise(r=>release=r),started=new Promise(r=>began=r);
    const dir={getFileHandle:async()=>({createWritable:async()=>{let data;return {write:async v=>data=v,
      close:async()=>{if(data==="old"){began();await gate}writes.push(data)}}}})};
    const old=_csvWriteCopy(dir,"A.csv","old");await started;const fresh=_csvWriteCopy(dir,"A.csv","new");
    // The compat sandbox caps each timeout at 5 ms, including the old 15-second queue timeout.
    await new Promise(done=>setTimeout(done,16000));release();await Promise.all([old,fresh]);return writes.join();
  })()`);
  t('a stalled CSV close cannot land after a newer save when its timer expires',slow43==="old,new",slow43);
  {
    // Simulate the browser's shared FIFO lock and two independent local queues.
    const a=boot(),b=boot(),writes=[];
    let release,started,queue=Promise.resolve();
    const gate=new Promise(r=>release=r),opening=new Promise(r=>started=r);
    const locks={request:(key,fn)=>queue=queue.then(fn)};
    const dir={getFileHandle:async()=>({createWritable:async()=>{let data;return {write:async v=>data=v,
      close:async()=>{if(data==="1"){started();await gate}writes.push(data)}}}})};
    for(const app of [a,b]){app.ctx.navigator.locks=locks;app.ctx.dir43=dir;}
    const write=(app,v)=>app.run(`_csvWriteCopy(dir43,"Same.csv","${v}")`);
    const first=write(a,1);await opening;
    const second=write(a,2),last=write(b,3);
    await new Promise(r=>setImmediate(r));release();await Promise.all([first,second,last]);
    t('queued folder copies in two windows land in request order',writes.join()==='1,2,3',writes);
  }
  const arc43=body=>check43(`points=[];plotConnections=[];pointCounter=1;saveData=()=>true;
    calculatorInput=(m,d,cb)=>cb(d);alphaInput=(m,d,cb)=>cb("ARC");const c={Easting:5000,Northing:5000};
    const measure=p=>_computePolyArea(p,[]).area;
    ${body}`);
  const space43=arc43('_generateArcPoints(c,200.08*2/Math.PI,0,90,"cw",100);return points.length;');
  t('200.08 ft arc: a 100 ft maximum requires three spans, not two of 100.04',space43===4,space43);
  for(const dir of ['cw','ccw']){
    const r=arc43(`_generateArcPoints(c,10,0,0,"${dir}",7);return measure([...points,points[0]]);`);
    t(dir+' full circle with closing point number typed again has circle area',near(r,100*Math.PI,1e-6),r);
    const old=arc43(`_generateArcPoints(c,10,0,0,"${dir}",7);points.push({...points[0],Point:10});plotConnections.at(-1).to=10;
      return points.map((_,k)=>measure(points.slice(k).concat(points.slice(0,k))));`);
    t(dir+' older circle with a separate closing point gives the same area from every start',Array.isArray(old)&&old.every(x=>near(x,100*Math.PI,1e-6)),old);
    const segment=arc43(`_generateArcPoints(c,10,0,${dir==='cw'?90:270},"${dir}",7);
      return points.map((_,k)=>measure(points.slice(k).concat(points.slice(0,k))));`);
    const mid=arc43(`_generateArcPoints(c,10,0,${dir==='cw'?90:270},"${dir}",7);
      return measure([...points.slice(1),points[0],points[1]]);`);
    t(dir+' closing on a repeated point inside a quarter arc retains the segment',near(mid,25*Math.PI-50,1e-6),mid);
    t(dir+' a quarter arc and its chord give the same area starting mid-curve',Array.isArray(segment)&&segment.every(x=>near(x,25*Math.PI-50,1e-6)),segment);
  }
  const grid43=arc43(`_generateArcPoints({Easting:1800000,Northing:3000000},10,20,92,"cw",3);return measure(points);`);
  t('72° arc and its chord on a large grid retain segment area',near(grid43,50*(0.4*Math.PI-Math.sin(0.4*Math.PI)),1e-6),grid43);
  const three43=arc43(`const a=[0,3,6].map(t=>({Easting:1800000+10*Math.sin(t*Math.PI/180),Northing:3000000+10*Math.cos(t*Math.PI/180)}));
    let radius;_storeDrawArc=(c,r)=>{radius=r};_arc3PointCompute(...a,true);return radius;`);
  t('three-point arc at grid coordinates retains the 10 ft radius over 6°',near(three43,10,1e-6),three43);

  console.log('— 4.8.44: curve areas by the points typed, a damaged job list, a slow save folder —');
  for(const dir of ['cw','ccw']){
    // PC and PT are set first and keep their own numbers; the curve is generated on top of them
    const own=arc43(`const put=(n,b)=>points.push({Point:n,Easting:5000+100*Math.sin(b*Math.PI/180),Northing:5000+100*Math.cos(b*Math.PI/180),Elevation:0,Type:"Shot",Flag:""});
      const end=${dir==='cw'?90:270};points.push({Point:1,Easting:5000,Northing:5000,Elevation:0,Type:"Control",Flag:""});put(2,0);put(3,end);pointCounter=4;
      _generateArcPoints(c,100,0,end,"${dir}",50);const g=points.slice(3),P=n=>points.find(p=>p.Point===n);
      const ring=[P(1),P(2),...g.slice(1,-1),P(3)];const a=_computePolyArea(ring,[]);return [a.area,a.perimeter,measure(ring.slice(2).concat(ring.slice(0,2)).reverse())];`);
    t(dir+' curve between a set PC and PT: their own numbers give the curve area, from any start and either way',Array.isArray(own)&&near(own[0],2500*Math.PI,1e-6)&&near(own[1],200+50*Math.PI,1e-6)&&near(own[2],2500*Math.PI,1e-6),own);
    // R 100 for 60°, then R 200 for 30° from the same tangent
    const two=arc43(`const s=${dir==='cw'?1:-1},r=Math.PI/180,m=x=>((x%360)+360)%360;_generateArcPoints(c,100,0,m(60*s),"${dir}",30);
      const c2={Easting:5000-100*Math.sin(60*s*r),Northing:5000-100*Math.cos(60*s*r)};const n=points.length;_generateArcPoints(c2,200,m(60*s),m(90*s),"${dir}",30);
      const all=[{Point:900,Easting:5000,Northing:5000},...points];return [measure(all),measure(all.filter((p,i)=>i!==n+1)),measure(all.filter((p,i)=>i!==n))];`);
    const tri=Math.abs((()=>{const r=Math.PI/180,p=[0,0],q=[-100*Math.sin(60*r)+200,-100*Math.cos(60*r)],e=[100*Math.sin(60*r),100*Math.cos(60*r)];return (e[0]*q[1]-q[0]*e[1])/2;})());
    const want=100*100*(Math.PI/3)/2+tri+200*200*(Math.PI/6-Math.sin(Math.PI/6))/2;
    t(dir+' compound curve: same area with both numbers at the PCC, or either one',Array.isArray(two)&&two.every(x=>near(x,want,1e-6)),{two,want});
  }
  const list44=check43(`make("Second");const n=_jobIndex().length;localStorage.setItem("cl_jobs",'[{"id":"brok');let told="";alert=m=>{told=m};
    points[0].Description="AFTER";const ok=saveData();return {n,now:_jobIndex().length,ok,told,names:_jobIndex().map(j=>j.name).sort().join()};`);
  t('a damaged job list is rebuilt from the saved jobs, and saving works',list44.n===2&&list44.now===2&&list44.ok===true&&list44.told==="",list44);
  const slow44=await boot().run(`(async()=>{${setup43}
    let open=null,said="";const wrote=[];_folderBanner=m=>{said=m};
    _dirHandle={name:"Drive",getFileHandle:async()=>({createWritable:async()=>{let d;return {write:async v=>{d=v},close:()=>new Promise(r=>{open=()=>{wrote.push(d.match(/N\\d+/)[0]);open=null;r()}}),abort:async()=>{}}}})};
    const all=[];for(let k=1;k<=9;k++){points[0].Description="N"+k;all.push(_autoSaveWrite());for(let j=0;j<30;j++)await null;}
    await new Promise(r=>setTimeout(r,20));const waiting=said;
    for(let k=0;k<400&&wrote.length<9;k++){if(open)open();await null;}
    await Promise.all(all);_dirHandle=null;return {wrote:wrote.join(),waiting};})()`);
  t('slow folder: the copy in hand finishes, then only the newest one is written',slow44.wrote==='N1,N9',slow44);
  t('a folder that does not answer is reported',/not answering/.test(slow44.waiting),slow44);

  console.log('— 4.8.25: the folder copy gets the last change before a job switch —');
  const a=boot();
  sr(a,`(function(){confirmDialog=function(m,cb){cb(false)};atmosphericSetup=function(){};_folderStep=function(){};
    window.__files={};
    _dirHandle={name:"F",getFileHandle:async function(n){return {getFile:async()=>({size:0}),createWritable:async function(){let buf="";return {write:async function(x){buf+=x;},close:async function(){window.__files[n]=buf;}};}};}};
    _startNewJob("OLD JOB",5000,5000,0);
    points.push({Point:2,Northing:5100,Easting:5000,Elevation:0,Type:"Shot",Flag:"",Description:"LAST SHOT",From:1});saveData();
    _stageNewJob&&_stageNewJob();   // switch away inside the 1.5 s debounce
  })()`);
  await new Promise(r=>setTimeout(r,60));
  const f=J(a,`JSON.stringify(Object.keys(window.__files).map(k=>[k,window.__files[k].indexOf("LAST SHOT")>=0]))`);
  t('the old job\'s copy was written with its last shot', Array.isArray(f)&&f.some(([k,has])=>/^OLD_JOB/.test(k)&&has), f);

  const v=[...html.matchAll(/APP_VERSION = "([^"]+)"|content="ChainLink-v([^"]+)"|<title>ChainLink Survey v([^<]+)<\/title>/g)].map(m=>m[1]||m[2]||m[3]);
  t('all three version sites agree', v.length===3&&v.every(x=>x===v[0]), v);

  console.log('\n'+pass+' passed, '+fail+' failed');
  process.exit(fail?1:0);
})();
