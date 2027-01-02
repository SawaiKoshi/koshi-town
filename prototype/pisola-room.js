// PISOLA's interior (#24, B2), rebuilt from photographs of the shop in the same box-built style as
// the town: the reception at the top of the entrance step, stone and timber floors, a white ceiling
// with red-brown beams, amber pendants, the curtained booths under a pergola with the fountain in
// front, the window seats, the drink bar and the back corridor with its water wall.
// It is its own scene: while the walker is inside only this is drawn, never the town. It uses
// Three.js parts alone and leaves town.js (materials, random numbers, batches) and the renderer's
// settings untouched. Local coordinates are metres with the floor at y=0; as in town.js the front
// wall, which holds the entrance, faces the positive Z axis. Nothing here carries text except the
// reception tablet's screen (#30), which names the wait-time demo it opens.
const pisolaRoom=(()=>{
const T=THREE;
// Inside measurements: 15 x 12m, wider and deeper than the 11 x 6m facade (the room is its own scene).
const left=-8,right=7,back=-6,front=6,ceiling=3.3;
// The entrance has the facade door's place and size (town.js: box(-.65,1.19,3.24,1.2,2.38,...)).
const door={x:-.65,width:1.2,height:2.38};
// The room's light, gathered here so the brightness is easy to compare and change.
const light={
 sky:0xffe6c6,ground:0x75583f,hemisphere:1.25,
 fill:0xffdcb4,fillStrength:.45,
 // Amber point lights under the pendants (no shadows), each reaching `reach` metres.
 pendant:0xffaa58,pendantStrength:5,reach:7.5,
 // Two more of the same light for the darker corners (#36): the window seats and the booths. They
 // reach less far, so the rest of the room keeps its light.
 cornerReach:5,
 // The curtained booths are a closed-in place, darker than the room (#36). Without shadows the
 // room's lights cannot be kept out of them, so their own blocks take only part of the light, the
 // nearer the seats the less: boothShade for the seats, floor and partitions; boothNear for the
 // faces of the posts and tied curtains turned into the booths; boothHigh for the pergola and the
 // ceiling above it; boothTable for the tables under the white pendants. Set below.
 boothShade:1,boothNear:1,boothHigh:1,boothTable:1
};
// How dark the booths are, chosen on the iPhone (#36): .55, .40 and .25 all still looked bright
// there, .15 looked right and a touch dark, so the seats, floor and partitions take .18 of the
// light. The rest follows from it: the faces near the seats a fifth of the way back to full light,
// the pergola and ceiling about a third, and the table 5.5 times the level (at most the 1.35 of the
// first choice), so it reads a little brighter than the benches around it without floating. The
// pendants' glow and the lights do not change.
{
 const level=.18;
 light.boothShade=level;
 light.boothNear=level+(1-level)*.2;
 light.boothHigh=level+(1-level)*.35;
 light.boothTable=Math.min(1.35,5.5*level);
}
// The room's own seeded random numbers, so the town's sequence is never disturbed.
let seed=2404;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pick=list=>list[Math.floor(rand()*list.length)];
const scene=new T.Scene();
scene.background=new T.Color('#231c18');
// Every block is collected and drawn at the end as a few instanced meshes: lit or glowing, box or
// round. As in town.js, the upper faces carry a little more reflected light.
const shapes={box:new T.BoxGeometry(1,1,1),round:new T.CylinderGeometry(.5,.5,1,10)};
for(const geometry of Object.values(shapes)){
 const points=geometry.getAttribute('position'),colors=[];
 for(let i=0;i<points.count;i++){
  const t=Math.min(1,Math.max(0,points.getY(i)+.5));
  colors.push(.84+t*.16,.82+t*.18,.85+t*.15);
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
}
const finishes={lit:new T.MeshLambertMaterial({vertexColors:true}),glow:new T.MeshBasicMaterial()};
const parts={};
// The shade the lit blocks being placed take: '' (full light), 'booth', 'near', 'high' or 'table'
// (light.boothShade, boothNear, boothHigh, boothTable). Glowing blocks are never shaded.
let shade='';
// Blocks that move (#43) go into instanced meshes of their own, so the still ones are never sent to
// the GPU again. While mover is a list, put() notes there where each block went.
let mover=null;
// A block standing on y0 (its bottom), centred on x and z: w across, h high, d deep.
function put(x,y0,z,w,h,d,color,{round=false,glow=false,rx=0,ry=0,rz=0}={}){
 const key=(round?'round':'box')+'@'+(glow?'glow':'lit')+(mover?'@'+shade+'@moving':shade&&!glow?'@'+shade:'');
 const length=(parts[key]??=[]).push([x,y0+h/2,z,w,h,d,rx,ry,rz,color]);
 mover?.push({key,index:length-1});
}
// Places the walker goes around: centre x, z and size w (across), d (deep).
const solids=[];
const solid=(x,z,w,d)=>solids.push({x,z,w,d});
const wood='#8f4c29',darkWood='#6e3a1f',table='#8b5a35',iron='#1f1f22';
const lightStone=['#d8cfbd','#cfc3ab','#e2d9c7','#c8b99c'],darkStone=['#55534f','#6a6660','#4a4845','#77716a'];
const leaves=['#2f6b35','#3f7d3c','#285a2e','#4f8a45'];

// --- Floor: beige stone in a random-length bond, red-brown boards around the booths and seats.
put((left+right)/2,-.1,0,right-left,.04,front-back,'#8f8170');
function stone(x0,x1,z0,z1){
 for(let z=z1;z>z0+.01;){
  const row=Math.min(pick([.4,.5,.6]),z-z0);
  for(let x=x0;x<x1-.01;){
   const tile=Math.min(pick([.4,.6,.8,.9]),x1-x);
   put(x+tile/2,-.06,z-row/2,tile-.016,.06,row-.016,pick(['#d9c7a8','#cdb595','#e3d6bc','#c9ab86']));
   x+=tile;
  }
  z-=row;
 }
}
const timberX=-.6,landingX=[-2.7,1.9],rail=3;
stone(left,right,back,-3.2);
stone(left,timberX,-3.2,rail);
stone(left,landingX[1],rail,front);
// The landing at the top of the entrance step ends in a dark stone edge.
put(-.4,0,rail+.06,landingX[1]-landingX[0],.012,.1,'#5f5b55');
for(let x=timberX;x<right-.01;x+=.2){
 const end=x>=landingX[1]?front:rail;
 for(let z=-3.2-rand()*1.6;z<end;){
  const from=Math.max(z,-3.2),length=1.2+rand()*1.2,to=Math.min(z+length,end);
  if(to-from>.05)put(x+.1,-.06,(from+to)/2,.19,.06,to-from-.012,pick(['#8a4f2e','#7f4729','#93573a','#86492b']));
  z+=length;
 }
}

// --- Walls, windows and the views beyond them.
const wall='#d6c5a6',t=.2,skirting='#5e3b26';
function wallX(x,z0,z1,y0,y1,color=wall){put(x+Math.sign(x)*t/2,y0,(z0+z1)/2,t,y1-y0,z1-z0,color)}
function wallZ(z,x0,x1,y0,y1,color=wall){put((x0+x1)/2,y0,z+Math.sign(z)*t/2,x1-x0,y1-y0,t,color)}
put((left+right)/2,ceiling,0,right-left+2*t,t,front-back+2*t,'#efe8dc');
wallZ(back,left,right,0,ceiling,'#bfae92');
// Windows: the left wall looks onto a lit garden, the right wall onto the street at night.
const windows={left:[-2.8,2.8],right:[-2.8,5.6]},sill=.55,head=2.75;
for(const [x,[z0,z1]] of [[left,windows.left],[right,windows.right]]){
 wallX(x,back,z0,0,ceiling);wallX(x,z1,front,0,ceiling);
 wallX(x,z0,z1,0,sill);wallX(x,z0,z1,head,ceiling);
 const s=Math.sign(x);
 // The frame stands 1mm proud of the wall's face and the sill stops at it, so neither shares a
 // plane with the wall and flickers (#36).
 for(let z=z0;z<=z1+.01;z+=(z1-z0)/Math.round((z1-z0)/1.4))put(x+s*.039,sill,z,.08,head-sill,.07,'#202224');
 put(x+s*.039,2.12,(z0+z1)/2,.08,.06,z1-z0,'#202224');
 put(x-s*.065,sill-.04,(z0+z1)/2,.13,.04,z1-z0,'#7a4a2c');
 // A rolled fabric shade at the head of the window.
 put(x-s*.06,head-.22,(z0+z1)/2,.07,.22,z1-z0,'#5c5e64');
}
// The garden outside the window seats: dark ground, shrubs and a few warm uplights.
put(-9.4,-.2,0,2.6,.4,7.4,'#2b3027');put(-10.75,-.2,0,.2,4,7.4,'#1d2420');put(-9.4,3.6,0,2.8,.2,7.4,'#151a1d');
for(let i=0;i<70;i++){
 const z=-3.2+rand()*6.4,x=-10.5+rand()*1.9,h=.4+rand()*2.4;
 put(x,h*.4,z,.25+rand()*.35,.18+rand()*.25,.25+rand()*.35,pick(['#2b4730','#355a37','#466b41','#203a27']),{ry:rand()*3});
}
for(const z of [-2.4,-.6,1.2,2.6])put(-8.9,.2,z,.08,.06,.08,'#ffd9a0',{glow:true});
// The street outside the right-hand window: a dark railing and scattered city lights.
put(8.3,-.2,1.4,2.4,.4,9.2,'#26282f');put(9.6,-.2,1.4,.2,4,9.2,'#1b2033');put(8.3,3.6,1.4,2.8,.2,9.2,'#12151d');
put(7.6,.95,1.4,.05,.05,8.6,'#3a3d44');
for(let z=-2.6;z<5.6;z+=1.1)put(7.6,0,z,.05,.95,.05,'#3a3d44');
// Each light sits 1mm further in from the far wall than the last, so overlapping ones never share
// a plane (#36). Moving them out instead would sink them into the wall.
for(let i=0;i<26;i++)put(9.48-i*.001,.9+rand()*2.4,-2.6+rand()*8,.04,.05+rand()*.12,.05+rand()*.14,pick(['#ffcf7a','#ff6a5a','#7fb4ff','#f4f0e6','#ffa24a']),{glow:true});
// The front wall is built around the doorway; the door itself is closed, lit glass above a panel.
const doorL=door.x-door.width/2,doorR=door.x+door.width/2;
wallZ(front,left,doorL,0,ceiling);wallZ(front,doorR,right,0,ceiling);wallZ(front,doorL,doorR,door.height,ceiling);
put(door.x,0,front+.02,door.width,door.height,.04,'#3f514d');
put(door.x,.99,front-.01,.88,1.29,.02,'#f2dcb0',{glow:true});
// Skirting boards mark where the walls meet the floor.
put((left+right)/2,0,back+.03,right-left,.12,.06,skirting);put((left+right)/2,0,front-.03,right-left,.12,.06,skirting);
put(left+.03,0,0,.06,.12,front-back,skirting);put(right-.03,0,0,.06,.12,front-back,skirting);

// --- Ceiling: thick red-brown beams across the room, a long beam over each aisle, downlights.
for(const z of [4.5,2.5,.5,-1.5,-3.6,-5.2])put((left+right)/2,2.98,z,right-left,.32,.26,'#7a3f22');
for(const x of [timberX,4.15])put(x,3.04,-.1,.22,.26,6.2,'#7a3f22');
for(const x of [-6.6,-3.6,-.6,2.4,5.4])for(const z of [3.5,1.5,-.5,-2.5,-4.5])put(x+.75,3.285,z,.16,.015,.16,'#fff1d0',{glow:true});

// --- Pieces used in several places.
function plant(x,y0,z,height,spread,count=46){
 put(x,y0,z,.05,height*.8,.05,'#6b5a45',{rz:(rand()-.5)*.1});
 // Branches leave the trunk at rising heights; the leaves gather around their tips and the top.
 const tips=[[x,y0+height*.85,z]],branches=4;
 for(let b=0;b<branches;b++){
  const a=b*2.4+rand(),y=y0+height*(.4+.4*b/branches),r=spread*(.55+.35*rand()),lift=.18+rand()*.2;
  const length=Math.hypot(r,lift),tilt=Math.atan2(lift,r);
  put(x+Math.cos(a)*r/2,y-.015+lift/2,z+Math.sin(a)*r/2,length,.03,.03,'#6b5a45',{ry:-a,rz:tilt});
  tips.push([x+Math.cos(a)*r,y+lift,z+Math.sin(a)*r]);
 }
 for(let i=0;i<count;i++){
  const [tx,ty,tz]=tips[i%tips.length],a=rand()*Math.PI*2,r=spread*.45*Math.sqrt(rand());
  put(tx+Math.cos(a)*r,ty+(rand()-.4)*height*.18,tz+Math.sin(a)*r,.24,.03,.13,pick(leaves),{ry:a+rand(),rx:(rand()-.5)*.7,rz:(rand()-.5)*.6});
 }
}
function pot(x,y0,z,size,height,color='#4b3426'){
 put(x,y0,z,size,height,size,color,{round:true});
 for(let i=1;i<4;i++)put(x,y0+height*i/4-.015,z,size+.02,.03,size+.02,'#3a281d',{round:true});
 put(x,y0+height-.02,z,size*.9,.03,size*.9,'#7a5a3a',{round:true});
}
function amber(x,z){
 put(x,2.75,z,.015,ceiling-2.75,.015,'#2a2420');put(x,2.7,z,.1,.07,.1,'#3a2c22',{round:true});
 put(x,2.38,z,.26,.32,.26,'#ffae48',{round:true,glow:true});put(x,2.35,z,.05,.05,.05,'#3a2c22');
}
function oval(x,z){
 put(x,2.48,z,.015,.16,.015,'#2a2420');
 put(x,2.2,z,.2,.28,.2,'#fff6e6',{round:true,glow:true});
}
function squareTable(x,z,size=.7){
 put(x,.72,z,size,.05,size,'#9a5c34');put(x,0,z,.07,.72,.07,iron);put(x,0,z,.4,.03,.4,iron);
}
// A timber chair with a beige seat; (bx, bz) points from the seat to its back.
function chair(x,z,bx,bz){
 put(x,.38,z,.5,.04,.5,'#9a5c34');put(x,.42,z,.46,.07,.46,'#cdb08a');
 for(const sx of [-1,1])for(const sz of [-1,1])put(x+sx*.21,0,z+sz*.21,.04,.38,.04,'#9a5c34');
 put(x+bx*.23,.45,z+bz*.23,bx?.05:.5,.36,bz?.05:.5,'#9a5c34',{rz:-bx*.12,rx:bz*.12});
 for(const s of [-1,1])put(x+(bz?s*.23:0),.45,z+(bx?s*.23:0),.04,.2,.04,'#9a5c34');
}
// Stacked dark stone around a core, as on the reception planter and the pillar bases.
function stack(x,z,w,d,height,{tones=darkStone,course=.14}={}){
 put(x,0,z,w-.04,height,d-.04,'#4c4a47');
 for(let y=0;y<height-.01;y+=course){
  const h=Math.min(course,height-y)-.012;
  for(const [along,across,face] of [[w,d,'z'],[d,w,'x']])for(const s of [-1,1]){
   for(let u=-along/2+rand()*.15-.15;u<along/2;){
    const len=.2+rand()*.22,a=Math.max(u,-along/2),b=Math.min(u+len,along/2),out=across/2-.03+rand()*.03;
    // The stones on the x faces are 2mm lower, so where they cross the others at a corner their tops
    // do not share a plane (#36).
    if(b-a>.04)face==='z'?put(x+(a+b)/2,y,z+s*out,b-a-.012,h,.06,pick(tones)):put(x+s*out,y,z+(a+b)/2,.06,h-.002,b-a-.012,pick(tones));
    u+=len;
   }
  }
 }
}

// --- 1. Entrance and reception: the landing, the black-barred handrail with a timber rail on top,
// the tablet on its stand and the sign beside it, the rubber plant and the stone planter.
function handrail(x0,z0,x1,z1){
 const length=Math.hypot(x1-x0,z1-z0),alongX=z0===z1,mx=(x0+x1)/2,mz=(z0+z1)/2;
 put(mx,.92,mz,alongX?length+.04:.09,.06,alongX?.09:length+.04,'#9a5a32');
 put(mx,.06,mz,alongX?length:.04,.04,alongX?.04:length,iron);
 put(mx,.86,mz,alongX?length:.04,.04,alongX?.04:length,iron);
 for(let u=0;u<=length+.001;u+=.12){
  const x=alongX?x0+u:x0,z=alongX?z0:z0+u,post=u<.01||u>length-.01||Math.round(u/.12)%5===0;
  put(x,0,z,post?.05:.022,.9,post?.05:.022,iron);
 }
}
handrail(-1.5,rail,.4,rail);handrail(landingX[0],rail,landingX[0],front);
solid(-.55,rail,1.9,.1);solid(landingX[0],(rail+front)/2,.1,front-rail);
// A low wall of the same dark stone closes the landing on the right.
stack(landingX[1],(rail+front)/2,.26,front-rail,1);put(landingX[1],1,(rail+front)/2,.32,.05,front-rail,'#9a5a32');
solid(landingX[1],(rail+front)/2,.26,front-rail);
// The reception tablet faces the entrance. Its screen (#30) is its own plate, not part of the
// batches: the same light colour with おまちどう's name and its reception caption, drawn once.
const tablet={x:-.75,z:3.35},tilt=-.4;
put(tablet.x,0,tablet.z,.32,.03,.32,iron);put(tablet.x,0,tablet.z,.04,1.02,.04,iron);
put(tablet.x,.98,tablet.z,.36,.27,.03,'#151517',{rx:tilt});
solid(tablet.x,tablet.z,.4,.4);
{
 const c=document.createElement('canvas');c.width=512;c.height=364;
 const g=c.getContext('2d');
 g.fillStyle='#cfe6ee';g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#25372f';g.textAlign='center';g.textBaseline='middle';
 g.font='bold 92px system-ui, sans-serif';g.fillText('おまちどう',256,150);
 g.font='44px system-ui, sans-serif';g.fillText('ご来店受付',256,262);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(.31,.22),new T.MeshBasicMaterial({map}));
 // The former screen block's centre, moved out to its front face (it was 0.01m thick).
 screen.position.set(tablet.x,1.115-.016*Math.sin(tilt),tablet.z+.016*Math.cos(tilt));
 screen.rotation.x=tilt;screen.translateZ(.0051);
 scene.add(screen);
}
// Where a tap or click on the tablet counts: its frame, a little enlarged for a finger.
const tabletFrame=new T.Object3D();
tabletFrame.position.set(tablet.x,.98+.135,tablet.z);tabletFrame.rotation.x=tilt;tabletFrame.updateMatrix();
const toFrame=tabletFrame.matrix.clone().invert(),frameBox=new T.Box3(new T.Vector3(-.2,-.155,-.03),new T.Vector3(.2,.155,.03));
// Returns the distance along the ray to the tablet, or null when the ray misses it.
function touchTablet(ray){
 const local=ray.clone().applyMatrix4(toFrame),hit=local.intersectBox(frameBox,new T.Vector3());
 return hit?hit.distanceTo(local.origin):null;
}
// The sign beside it: a blank board on a stand.
put(-.1,0,3.33,.04,.62,.04,iron);put(-.1,0,3.33,.32,.02,.26,iron);
put(-.1,.62,3.33,.44,.52,.03,'#2c2a28');put(-.1,.66,3.35,.4,.44,.01,'#f0ece4');
solid(-.1,3.33,.5,.3);
pot(-.75,0,2.55,.5,.55,'#3b3029');plant(-.75,.55,2.55,1.9,.55,60);solid(-.75,2.55,.5,.5);
const planter={x:.25,z:2.25,w:1.5,d:.7,h:.85};
stack(planter.x,planter.z,planter.w,planter.d,planter.h);
put(planter.x,planter.h,planter.z,planter.w+.08,.05,planter.d+.08,'#9a5a32');
for(let i=0;i<26;i++){
 const a=rand()*Math.PI*2;
 put(.55+Math.cos(a)*.18,.9+rand()*.12,2.25+Math.sin(a)*.14,.22,.03,.04,pick(['#8fa39a','#a3b5a8','#7d948a']),{ry:a,rz:.5+rand()*.5});
}
plant(-.2,.9,2.25,.45,.22,14);
solid(planter.x,planter.z,planter.w,planter.d);

// --- 5. The curtained booths: four rooms under a pergola, a pale stone wainscot front and back,
// curtains tied open on the sides, white leather benches, timber tables and white pendants.
const booth={x0:-4.6,x1:-.6,z0:-3.2,z1:.2,mx:-2.6,mz:-1.5};
// Only the inside is shaded, darkest near the seats (light.boothShade, boothNear, boothHigh): the
// floor's top, the inner face of the curtains above the wainscot, the benches, the tables and the
// partitions; the faces of the entrance posts and tied curtains turned into the booths; the pergola
// and the ceiling over the booths. The stone wainscot (behind the fountain and along the corridor),
// the floor's edges, the curtains' outer face and the outer faces of the entrance posts and tied
// curtains keep the room's light, so the booths look the same from outside except where one sees
// into them, up into the pergola or over the wainscot onto the benches' top edge. The floor and the
// curtains above the wainscot are each two blocks, outside and inside; the posts and tied curtains
// keep their blocks and get a thin shaded skin on their inner faces.
// The floor's block keeps the room's light all the way up its outer edge (to 12cm); the shaded top
// is a 4mm sheet on it, held 4mm in from every edge, so none of its sides shows on the outer edge.
put(booth.mx,0,booth.mz,booth.x1-booth.x0,.12,booth.z1-booth.z0,'#7a4326');
shade='booth';
put(booth.mx,.12,booth.mz,booth.x1-booth.x0-.008,.004,booth.z1-booth.z0-.008,'#7a4326');
shade='';
// A 4mm skin 2mm off a block's face, on the side dir (+-1) along the axis ('x' or 'z').
function skin(x,y0,z,w,h,d,color,axis,dir){
 if(axis==='x')put(x+dir*(w/2+.004),y0,z,.004,h,d,color);
 else put(x,y0,z+dir*(d/2+.004),w,h,.004,color);
}
const postsX=[booth.x0+.06,booth.mx,booth.x1-.06],postsZ=[booth.z0+.06,booth.mz,booth.z1-.06];
for(const x of postsX)for(const z of postsZ){
 // The corner posts stand in the wainscot's line, outside the curtains, and keep the room's light.
 // The middle post, between the four booths, is inside; the two entrance posts between a pair of
 // booths keep their outer face and get skins on the faces turned into the booths.
 // Each post stops under the pergola's beams (2.62m), so its faces never share a plane with a beam
 // of another shade and flicker. They are 1mm fuller on every side than their 12cm line, so their
 // faces stand just proud of the floor's edge, the wainscot, the rails, the curtains and the rods
 // that end on the same lines, instead of sharing those planes and flickering (#36).
 const middle=z===booth.mz;
 shade=middle&&x===booth.mx?'near':'';put(x,0,z,.122,2.62,.122,wood);
 if(middle&&x!==booth.mx){
  shade='near';
  for(const [axis,dir] of [['x',x<booth.mx?1:-1],['z',-1],['z',1]])skin(x,.12,z,.12,2.5,.12,wood,axis,dir);
 }
 shade='';
}
// The pergola over the booths, and a shaded sheet just under the ceiling above them.
shade='high';
for(const z of postsZ)put(booth.mx,2.62,z,booth.x1-booth.x0,.1,.12,wood);
for(const x of postsX)put(x,2.62,booth.mz,.12,.1,booth.z1-booth.z0,wood);
for(let z=booth.z0-.3;z<=booth.z1+.31;z+=.3)put(booth.mx,2.74,z,booth.x1-booth.x0+.6,.1,.06,darkWood);
for(let x=booth.x0-.3;x<=booth.x1+.31;x+=.6)put(x,2.84,booth.mz,.08,.1,booth.z1-booth.z0+.6,darkWood);
// The sheet stops 1mm short of the booths' ends, so it does not share the timber beam's face.
put(booth.mx,ceiling-.01,booth.mz,booth.x1-booth.x0,.004,booth.z1-booth.z0-.002,'#efe8dc');
shade='';
for(const [z,s] of [[booth.z1,1],[booth.z0,-1]]){
 put(booth.mx,.12,z-s*.07,booth.x1-booth.x0,.88,.1,'#c9bda6');
 for(let y=.12;y<.99;y+=.22)for(let x=booth.x0-rand()*.3;x<booth.x1;){
  const len=.35+rand()*.2,a=Math.max(x,booth.x0),b=Math.min(x+len,booth.x1);
  if(b-a>.05)put((a+b)/2,y,z+s*(.01+rand()*.015),b-a-.014,.21,.07,pick(lightStone));
  x+=len;
 }
 for(let i=0;i<5;i++)put(booth.mx,1.08+i*.16,z,booth.x1-booth.x0,.07,.05,'#9a5230');
 for(let x=booth.x0+.1;x<booth.x1;x+=.2){
  const cz=z-s*(.13+(Math.round(x*5)%2)*.03);
  put(x,1.06,cz+s*.0075,.2,1.5,.015,'#d5c7a8');
  shade='booth';put(x,1.06,cz-s*.0075,.2,1.5,.015,'#d5c7a8');shade='';
 }
}
for(const x of [booth.x0,booth.x1]){
 const s=x<booth.mx?-1:1;
 put(x,2.56,booth.mz,.03,.03,booth.z1-booth.z0,'#2a2420');
 for(const z of postsZ)for(const side of [-1,1]){
  const cz=z+side*.17;
  if(cz<booth.z0||cz>booth.z1)continue;
  const pieces=[[1.5,.14,1.06,.26,'#d9ccb0'],[1.18,.1,.32,.14,'#d1c3a6'],[.15,.13,1.03,.22,'#d9ccb0']];
  for(const [y0,w,h,d,color] of pieces){
   put(x-s*.02,y0,cz,w,h,d,color);
   // The faces turned into the booth: towards the partition and away from the post.
   shade='near';skin(x-s*.02,y0,cz,w,h,d,color,'x',-s);skin(x-s*.02,y0,cz,w,h,d,color,'z',side);shade='';
  }
  put(x+s*.03,1.27,cz,.04,.1,.16,'#b08a4a');
 }
}
shade='booth';
for(const [cx,openX] of [[(booth.x0+booth.mx)/2,booth.x0],[(booth.mx+booth.x1)/2,booth.x1]])for(const [z0,z1] of [[booth.z0,booth.mz],[booth.mz,booth.z1]]){
 const zc=(z0+z1)/2,len=1.7,bx=cx+(openX<cx?.08:-.08);
 for(const s of [-1,1]){
  const edge=s<0?z0:z1;
  put(bx,.12,edge-s*.3,len,.33,.44,'#ece5d6');
  // The back's top edge is shaded too (it showed as a bright line inside), though its top 3cm also
  // shows over the wainscot from outside.
  put(bx,.45,edge-s*.12,len,.58,.12,'#f2ece0');put(bx,.73,edge-s*.12,len-.002,.02,.125,'#cdc4b3');
 }
 shade='table';put(bx,.7,zc,1.25,.06,.6,table);shade='booth';put(bx,.12,zc,.08,.58,.08,iron);
 oval(bx,zc);
}
for(const zc of [(booth.z0+booth.mz)/2,(booth.mz+booth.z1)/2]){
 put(booth.mx,.12,zc,.06,2.5,1.6,'#4c3f33');
 for(let z=zc-.75;z<zc+.76;z+=.1)put(booth.mx,.12,z,.09,2.5,.02,'#6a5848');
}
// The same partition between the front and back booths (#43), behind the benches' backs, from the
// middle post to each entrance post, floor to beam, so that all four are rooms of their own. Its
// stripes are flat: a booth light hangs in this very plane, and the sides of raised ribs next to it
// would shine as bright lines. They stand side by side before a core 2mm further in, and end inside
// the posts; the benches' backs begin 2.75cm off its faces. The entrances on the aisles stay open.
for(const [from,to] of [[booth.x0+.1,booth.mx-.04],[booth.mx+.04,booth.x1-.1]]){
 put((from+to)/2,.12,booth.mz,to-from,2.5,.056,'#4c3f33');
 for(let x=from;x<to-.001;x+=.1){
  const dark=Math.min(.08,to-x),pale=Math.min(.02,to-x-dark);
  put(x+dark/2,.12,booth.mz,dark,2.5,.06,'#4c3f33');
  if(pale>.001)put(x+dark+pale/2,.12,booth.mz,pale,2.5,.06,'#6a5848');
 }
}
shade='';
solid(booth.mx,booth.mz,booth.x1-booth.x0,booth.z1-booth.z0);

// --- 6. The fountain before the booths: two stone frogs pour into a pool edged with weathered
// stone, a plant in a tall pot on each side. Violet light glows along the wainscot's foot.
const pool={x:-2.3,z:.7,w:2.4,d:1};
put(pool.x,0,pool.z,pool.w-.3,.06,pool.d-.1,'#2f3540');put(pool.x,.08,pool.z,pool.w-.3,.02,pool.d-.1,'#4d5e6c');
put(pool.x,0,pool.z+pool.d/2-.1,pool.w,.26,.2,'#6c665d');
for(const s of [-1,1])put(pool.x+s*(pool.w/2-.1),0,pool.z,.2,.26,pool.d,'#6c665d');
for(let i=0;i<8;i++)put(pool.x-pool.w/2+.15+i*.3,.26,pool.z+pool.d/2-.1+(rand()-.5)*.06,.28,.03,.2,pick(['#5f5a52','#77716a','#66615a']));
for(let x=pool.x-1;x<=pool.x+1.01;x+=.2)put(x,.14,pool.z+.32,.03,.03,.03,'#e2e7ff',{glow:true});
put(pool.x,.12,booth.z1+.03,pool.w-.4,.03,.03,'#b9a3e0',{glow:true});
put(pool.x,0,.45,.45,.4,.4,'#7d7a74');
// The statue (#26): two stone frogs, the upper one sitting up on the lower one's back with both front
// feet under its chin, the same on both sides; the lower one's eyes and the base are carved as
// swirls. Hand-placed 5cm voxels, 8 across, 7 deep and 23 high: one line per course from the top,
// each holding seven front views from the front slice back, one character per voxel ('.' is empty). All one stone: eyes, mouth and swirls are raised or cut in, and
// only the bottoms of the cuts are a little darker ('c'). Voxels of one tone side by side in a course share a box,
// one course high, so every course keeps the same light-to-dark shading as the town's boxes. The
// room's random numbers are not used here, so everything built after the fountain stays the same.
function voxels(rows,{x,y,z,size,tones}){
 rows.forEach((line,r)=>line.split(' ').forEach((slice,s)=>{
  for(let c=0;c<slice.length;){
   let end=c+1;
   while(end<slice.length&&slice[end]===slice[c])end++;
   if(slice[c]!=='.')put(x+(c+end)/2*size,y-(r+1)*size,z-(s+.5)*size,(end-c)*size,size,size,tones[slice[c]]);
   c=end;
  }
 }));
}
const frogs=[
 '.b....b. .b....b. ........ ........ ........ ........ ........',
 'bbb..bbb bbb..bbb bbb..bbb ........ ........ ........ ........',
 '........ cccbbccc bbbbbbbb bbbbbbbb bbbbbbbb .bbbbbb. ..bbbb..',
 '........ cbbbbbbc bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb .bbbbbb.',
 '........ ........ cccccccc bbbbbbbb bbbbbbbb bbbbbbbb .bbbbbb.',
 '.bb..bb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb.',
 '.bb..bb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb.',
 '........ .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb. .bbbbbb.',
 '........ bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'b......b bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bb....bb bbcbbcbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbccbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 '........ ........ cccccccc bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'b.b..b.b bcbbbbcb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 '........ cccccccc bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bb.bb.bb bbcbbcbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbccbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'b.b..b.b bcbbbbcb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb',
 'bbb..bbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb bbbbbbbb'
];
// Grey-green stone, darker than the wainscot behind, so the figure reads against it.
voxels(frogs,{x:pool.x-.2,y:1.55,z:.625,size:.05,tones:{b:'#7b8372',c:'#5c6256'}});
// The spout leaves the middle of the upper frog's mouth, from the back of the cut; the water falls
// straight from its tip into a bucket standing in the pool before the plinth.
const spout={x:pool.x,y:1.3125,z:.785};
put(spout.x,spout.y,(.51+spout.z)/2,.025,.025,spout.z-.51,'#8a8f93');
// The bucket (top at 0.26m) is a closed round block, so its water sits just above that top, a size
// smaller than the rim, and the falling water ends on it.
put(spout.x,.08,.77,.22,.18,.22,'#5b5249',{round:true});put(spout.x,.262,.77,.18,.006,.18,'#4d5e6c',{round:true});
put(spout.x,.268,.77,.025,spout.y-.268,.025,'#cfe0ec',{glow:true});
for(const x of [pool.x-.8,pool.x+.8]){put(x,0,pool.z,.4,.2,.4,'#d9d2c4');pot(x,.2,pool.z,.42,.5);plant(x,.7,pool.z,1.6,.5,44)}
solid(pool.x,pool.z,pool.w,pool.d);

// --- 7. Seats along the right-hand window: high-backed beige benches facing over timber tables,
// set at right angles to the glass, with timber pillars on dark stone bases.
for(const zc of [4.6,2.5,.4,-1.7]){
 for(const s of [-1,1]){
  put(5.65,0,zc+s*.66,2.6,.3,.5,wood);put(5.65,.3,zc+s*.66,2.6,.14,.5,'#c9b79a');
  // The back is 1mm short of the seat at each end, so their ends do not share a plane (#36).
  put(5.65,.3,zc+s*.96,2.598,.85,.14,'#c4b192');put(5.65,1.15,zc+s*.96,2.64,.05,.18,wood);
 }
 put(5.75,.72,zc,1.5,.06,.74,table);put(5.4,0,zc,.08,.72,.08,iron);
 amber(5.6,zc);
}
for(const z of [3.55,-.65]){stack(4.15,z,.45,.45,1.1);put(4.15,1.1,z,.42,2.2,.42,'#a0532c');for(let y=1.6;y<3.2;y+=.55)put(4.15,y,z,.43,.02,.43,'#6e3a1f')}
solid(5.465,1.45,3.07,8.2);
// Two square tables in the middle of the timber floor, a chair on each side.
// Each table and its two chairs is one solid, so the gap between the tables stays walkable.
for(const z of [-.2,-1.8]){squareTable(2.1,z);chair(1.6,z,-1,0);chair(2.6,z,1,0);solid(2.1,z,1.5,.7)}
for(const z of [1.3,-.6,-2.4])amber(.7,z);

// --- 8. Window seats: a long timber bench with a slatted back under the garden window, square
// tables, beige-seated chairs and, at the end, a painting of three red flowers.
put(-7.73,0,-.1,.5,.42,5.4,'#8a4f2c');put(-7.73,.42,-.1,.48,.06,5.3,'#9c8a70');
for(let i=0;i<3;i++)put(-7.95,.55+i*.15,-.1,.05,.07,5.4,'#a5642f');
for(let z=-2.75;z<2.66;z+=1.35)put(-7.95,0,z,.07,.95,.07,'#8a4f2c');
for(const z of [1.9,.6,-.7,-2]){squareTable(-7.05,z);chair(-6.42,z,1,0)}
solid(-7.05,-.1,1.9,5.4);
put(-7,0,-3.3,2,ceiling,.2,wall);solid(-7,-3.3,2,.2);
put(-7,1.3,-3.19,1.04,.68,.03,'#5a3d28');put(-7,1.33,-3.175,.98,.62,.01,'#9fb0be');put(-7,1.33,-3.17,.978,.18,.01,'#6b4a30');
for(const x of [-7.3,-7,-6.7]){
 put(x,1.64,-3.165,.17,.17,.01,'#e8603c');put(x,1.69,-3.16,.07,.07,.01,'#f2c04a');
 for(const [dx,dy] of [[-.1,0],[.1,0],[0,-.1],[0,.1]])put(x+dx,1.69+dy,-3.166,.06,.06,.01,'#c8402a');
}
put(-6.35,1.05,-3.15,.5,.04,.12,'#7a4a2c');put(-6.5,1.09,-3.15,.08,.14,.08,'#efe6d2');plant(-6.25,1.09,-3.13,.25,.12,8);
// Tufted brown booths along the front wall, left of the landing.
for(const [cx,w] of [[-6.7,2],[-4.4,1.9]]){
 put(cx,0,5.7,w,.45,.55,'#5e3d2c');put(cx,.45,5.9,w,.9,.14,'#6e4a35');
 for(let y=.6;y<1.3;y+=.2)for(let x=cx-w/2+.15;x<cx+w/2;x+=.25)put(x,y,5.83,.04,.04,.01,'#4a2f22');
 put(cx,.72,4.95,w-.3,.06,.75,table);put(cx,0,4.95,.08,.72,.08,iron);
 put(cx,0,4.22,w,.45,.5,'#5e3d2c');put(cx,.45,4.02,w,.9,.14,'#6e4a35');
 amber(cx,4.95);
}
solid(-5.6,4.95,4.6,2.1);
// A tall plant by the front wall, right of the landing.
pot(2.5,0,5.4,.55,.6);plant(2.5,.6,5.4,1.9,.55,50);solid(2.5,5.4,.6,.6);

// --- 9. The drink bar: timber planks laid in rows on the back wall, a stone-topped counter with
// brown doors, drink machines, jugs, cups and a wall-mounted screen (plain black).
for(let y=0;y<ceiling-.01;y+=.17)for(let x=-.2-rand()*.8;x<right;){
 const len=.7+rand()*.7,a=Math.max(x,-.2),b=Math.min(x+len,right);
 if(b-a>.05)put((a+b)/2,y,back+.02+rand()*.02,b-a-.02,.155,.04,pick(['#c98a3e','#d39a4c','#b97a35','#c48640','#a96d2e']));
 x+=len;
}
put(3,0,-5.65,5.6,.9,.62,'#6b4a33');
for(let x=.9;x<5.8;x+=.7)put(x,.05,-5.335,.015,.8,.01,'#4d3424');
put(3,.9,-5.63,5.7,.05,.7,'#d6c6a6');
put(.7,.95,-5.75,.6,.6,.42,'#e8e6e1');put(.55,1.06,-5.535,.24,.4,.02,'#2a3440');
for(let i=0;i<6;i++)put(.49+(i%2)*.1,1.12+Math.floor(i/2)*.1,-5.52,.05,.05,.01,'#56b8ff',{glow:true});
put(1.65,.95,-5.8,.95,.12,.26,'#7a4f2e');
for(let i=0;i<6;i++){const x=1.27+i*.15;put(x,1.07,-5.8,.1,.28,.1,'#f2efe8');put(x,1.07,-5.8,.105,.14,.105,pick(['#d86a2c','#b8452e','#e0a033','#9a3a28']))}
put(2.5,.95,-5.72,.2,.5,.38,'#1c1c1e');put(2.82,.95,-5.72,.42,.56,.4,'#c6c8ca');put(2.82,1.3,-5.515,.18,.12,.01,'#3b78c8',{glow:true});
put(2.82,1.51,-5.75,.4,.2,.3,'#efe9dc');
put(3.95,.95,-5.55,.55,.22,.55,'#161618',{round:true});put(3.95,1.17,-5.55,.45,.02,.45,'#9a9a9a',{round:true});
put(4.35,.95,-5.82,1,.15,.3,'#7a4f2e');put(4.35,1.1,-5.86,1,.15,.22,'#7a4f2e');
for(let i=0;i<8;i++)put(3.95+i*.11,1.1+(i%2)*.15,-5.8-(i%2)*.04,.08,.1,.08,'#2f3a33');
put(5.3,.95,-5.6,.8,.03,.5,'#a7a9ab');
for(let i=0;i<10;i++)put(5.0+(i%5)*.15,.98,-5.72+Math.floor(i/5)*.2,.11,.1,.11,pick(['#2d4a7a','#c9a646','#3a4f86']),{round:true});
put(2.9,1.6,-5.93,1.32,.78,.05,'#141517');
solid(3,-5.65,5.6,.7);

// --- 10. The back corridor: urn fountains in a low stone trough behind the booths, the water wall
// at the end and a flower stand on a stone column.
put(-2.7,0,-3.5,3.4,.32,.6,'#5f5b55');put(-2.7,.32,-3.5,3.2,.01,.45,'#4a5866');
for(const x of [-3.7,-1.8]){
 put(x,.32,-3.5,.44,.8,.44,'#4a4038',{round:true});
 for(let y=.42;y<1.1;y+=.12)put(x,.32+y-.32,-3.5,.46,.03,.46,'#3a3029',{round:true});
 put(x,1.12,-3.5,.3,.02,.3,'#cfe0ec',{round:true,glow:true});
}
plant(-2.7,.32,-3.5,.7,.25,20);
put(-2.7,.12,booth.z0-.03,3.398,.03,.03,'#b9a3e0',{glow:true});
solid(-2.7,-3.5,3.4,.6);
put(-7.88,0,-4.65,.24,2.6,1.5,'#4a4540');put(-7.75,.45,-4.65,.02,1.95,1.2,'#b9d3d6',{glow:true});
for(let i=0;i<11;i++)for(let j=0;j<10;j++){
 const z=-5.15+i*.1+Math.sin(j*.55+i*.3)*.06;
 put(-7.735,.5+j*.19,z,.01,.19,.015,'#e8f3f4',{glow:true});
}
put(-7.65,0,-4.65,.7,.45,1.498,'#8d8880');put(-7.62,.45,-4.65,.6,.01,1.4,'#6f8290');
solid(-7.65,-4.65,.7,1.5);
stack(-6.6,-5.4,.32,.32,.9,{tones:['#5a5853','#6c6862','#4f4d49']});
put(-6.6,.9,-5.4,.05,.55,.05,'#3f6b5c');put(-6.6,1.45,-5.4,.22,.03,.22,'#3f6b5c',{round:true});
for(let i=0;i<9;i++)put(-6.6+(rand()-.5)*.14,1.48+rand()*.25,-5.4+(rand()-.5)*.14,.06,.06,.06,pick(['#e0404a','#f2a03a','#f2d04a','#d8304a']));
solid(-6.6,-5.4,.4,.4);
// A sconce on the corridor wall.
put(-4.5,2.1,back+.08,.3,.32,.14,'#a0532c');put(-4.5,2.06,back+.08,.24,.04,.1,'#ffd9a0',{glow:true});

// --- 11. The guests (#39): every seat is taken, which is why there is a wait at the reception. They
// are plain blocks without faces, like the furniture, and nobody in particular. They only use put(),
// so they join the batches above and add no draw calls; those in the curtained booths take the
// benches' shade. They come last and leave the room's random numbers alone, so every block before
// them stays as it was, and they sit inside the furniture's own solids, so walking does not change.
const cloth={navy:'#4d5f78',slate:'#64788a',teal:'#4f7c7a',moss:'#5f7558',olive:'#7c7d52',ochre:'#b98f4a',rust:'#a35f3f',
 brick:'#8f4c40',plum:'#77546a',sand:'#bfa67e',cream:'#d8cbb2',grey:'#8d8a84',sage:'#a3b08c',sky:'#9db4c0',rose:'#c08f80'};
const trousers={ink:'#3f4650',coal:'#4a4745',denim:'#54606b',earth:'#6b5648',stone:'#80735f'};
const hairs={black:'#2b211d',dark:'#3d2b22',brown:'#5a3c28',tea:'#7a5334',grey:'#8c8781',white:'#c9c3b8'};
const skins=['#e3bb97','#dcae88','#cf9d76','#b98560'];
const foods={pasta:'#d9a441',tomato:'#b8482f',salad:'#6f8f45',pizza:'#cf7f36'};
// How the arms are held, and how far the upper body leans (forward is positive) and the head nods.
// Each hand is [across, up, forward] from the middle of the back at the seat's top: t is the table's
// top and e its edge seen from there, k the guest's size. An elbow is worked out unless it is given.
const poses={
 // Bringing a bite up from the plate, the other hand beside it.
 eat:(t,e)=>({lean:.16,nod:.24,right:{hand:[.05,t+.18,e+.02]},left:{hand:[.14,t+.05,e+.05],out:true}}),
 // Holding the glass before the chin.
 drink:(t,e,k)=>({lean:.03,nod:-.04,right:{hand:[.05,.53*k,.31]},left:{hand:[.12,t+.045,e+.04],out:true}}),
 // Turned to somebody at the table, one hand raised, the other in the lap.
 talk:(t,e)=>({lean:.06,nod:0,right:{hand:[.22,t+.14,e-.01]},left:{hand:[.07,.18,Math.min(.31,e-.06)]}}),
 // Leaning back, hands in the lap, short of the table.
 back:(t,e)=>({lean:-.13,hip:.07,nod:.03,right:{hand:[.05,.185,Math.min(.34,e-.05)]},left:{hand:[.08,.185,Math.min(.29,e-.08)]}}),
 // Both forearms folded on the table's edge.
 fold:(t,e)=>({lean:.12,nod:.05,right:{hand:[-.03,t+.045,e+.09],elbow:[.27,t+.05,e+.03]},left:{hand:[.03,t+.115,e+.06],elbow:[.27,t+.05,e+.0]}}),
 // Chin on one hand, that elbow on the table.
 chin:(t,e,k)=>({lean:.17,nod:.06,right:{hand:[.05,.57*k,.33],elbow:[.15,t+.05,e+.05]},left:{hand:[.1,t+.045,e+.04],out:true}})
};
const up=new T.Vector3(0,1,0),spin=new T.Euler(),turnOf=new T.Quaternion(),spot=new T.Vector3(),unit=new T.Vector3();
// A block given by its middle and size in a frame of its own (a matrix without scale).
function block(frame,u,y,v,w,h,d,color,turned){
 spot.set(u,y,v).applyMatrix4(frame);turnOf.setFromRotationMatrix(frame);
 if(turned)turnOf.multiply(turned);
 spin.setFromQuaternion(turnOf);
 put(spot.x,spot.y-h/2,spot.z,w,h,d,color,{rx:spin.x,ry:spin.y,rz:spin.z});
}
// A block of width w and thickness h from one point to another. Steep ones stand on their end, so the
// lighter upper edge stays on top.
function limb(frame,a,b,w,h,color){
 const along=b.clone().sub(a),length=along.length(),mid=a.clone().addScaledVector(along,.5);
 along.divideScalar(length);
 const stands=Math.abs(along.y)>.7;
 const turned=stands?new T.Quaternion().setFromUnitVectors(up,along.clone().multiplyScalar(Math.sign(along.y)))
  :new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(b,a,up));
 block(frame,mid.x,mid.y,mid.z,w,stands?length:h,stands?h:length,color,turned);
 // How it lies now: a moving arm turns on from here (#43) rather than choosing again, or its blocks
 // would flip over where the slope passes .7.
 return {along,turned,stands,w,h};
}
// The elbow of an arm from the shoulder to the hand, both halves 26cm for a full-sized guest: bent to
// the side the pole points to. The pole is used up.
const reach=new T.Vector3();
function elbowOf(from,grip,pole,k,bend){
 reach.copy(grip).sub(from);
 const half=reach.length()/2;
 pole.addScaledVector(reach,-pole.dot(reach)/reach.lengthSq()).normalize();
 return bend.copy(from).addScaledVector(reach,.5).addScaledVector(pole,Math.sqrt(Math.max(.002,(.26*k)**2-half*half)));
}
// The elbow drops, or points out over the table.
const dropped=s=>new T.Vector3(s*.45,-1,-.25),outward=s=>new T.Vector3(s,-.12,-.1);
// How far a guest in one seat turns the head towards another seat: at most .75.
function yawTo(seat,to){
 let yaw=Math.atan2(to.x-seat.x,to.z-seat.z)-seat.turn;
 yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
 return Math.max(-.75,Math.min(.75,yaw));
}
// Hair follows the head: a layer 3mm outside it, a thin rounding on the crown (a tall one looked like
// a cap), and the back of the cut.
function hair(head,cut,color){
 const bare=cut==='crop'?.05:0;
 block(head,0,.219,.01-bare/2,.206,.044,.216-bare,color);
 block(head,0,.247,.004-bare/2,.178,.014,.186-bare,color);
 if(cut==='shoulder')block(head,0,.065,-.045,.222,.28,.12,color);
 else block(head,0,cut==='crop'?.14:.125,-.05,.208,cut==='crop'?.13:.16,.1,color);
 if(cut==='bun')block(head,0,.17,-.135,.09,.085,.075,color);
 if(cut==='pony')block(head,0,.07,-.125,.06,.2,.05,color);
}
// One guest. The seat: x, z is the middle of the back, turn its heading (0 looks along +Z), S the
// seat's top, F the floor, knee and ankle, edge and top of the table. to is the seat they look at.
// What the movement below (#43) needs is returned: the upper body, the head, both arms and the glass in
// the hand, with where their blocks went. The legs and what stands on the table stay still.
function guest(seat,words,mirror,to){
 const {x,z,turn,S,F,knee,ankle,edge,top,seatShade='',tableShade=''}=seat;
 const [pose,cut,tone,skin,shirt,legs,size,dish,sleeve]=words.split(' '),k=+size,t=top-S;
 const mine={seat,pose,k,trunk:[],head:[],arms:[],glass:[]};
 const {lean,nod,hip=0,...arms}=poses[pose](t,edge,k),side=mirror?-1:1;
 const wear=cloth[shirt],bare=skins[skin],low=trousers[legs],small=(1+k)/2;
 const body=new T.Matrix4().makeRotationY(turn).setPosition(x,S,z);
 // The seat and thighs are the trousers' blocks, flat on the seat; the shirt leans from just above.
 const trunk=new T.Matrix4().makeRotationX(lean).setPosition(0,.03,.1+hip);
 const at=(u,y,v)=>new T.Vector3(u,y,v).applyMatrix4(trunk),inBody=body.clone().multiply(trunk);
 shade=seatShade;
 for(const s of [-1,1]){
  block(body,s*.084,.064,(.012+hip+knee+.045)/2,.168,.124,knee+.045-.012-hip,low);
  limb(body,new T.Vector3(s*.09,.03,knee),new T.Vector3(s*.09,F-S+.05,ankle),.11,.088,low);
  block(body,s*.09,F-S+.029,ankle+.04,.096,.058,.2,'#3a302a');
 }
 mover=mine.trunk;
 block(inBody,0,(.06+.53*k)/2,0,.36*k,.53*k-.06,.2*small,wear);
 block(inBody,0,.58*k,.004,.092,.1*k,.092,bare);
 // The head stays level however the body leans, and turns at most .75 towards the one looked at.
 const yaw=to?yawTo(seat,to):0,neck=at(0,.605*k,.012);
 const head=body.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(nod,yaw,0,'YXZ')).setPosition(neck));
 mover=mine.head;
 block(head,0,.1175*small,.01,.2,.235*small,.21,bare);
 hair(head.clone().multiply(new T.Matrix4().setPosition(0,.235*(small-1),0)),cut,hairs[tone]);
 for(const [name,s] of [['right',side],['left',-side]]){
  const {hand,elbow,out}=arms[name],from=at(s*.212*k,.5*k,0),grip=new T.Vector3(s*hand[0],hand[1],hand[2]);
  const bend=elbow?new T.Vector3(s*elbow[0],elbow[1],elbow[2]):elbowOf(from,grip,out?outward(s):dropped(s),k,new T.Vector3());
  const tip=grip.clone().addScaledVector(unit.copy(grip).sub(bend).normalize(),.07);
  const arm={s,hand:grip,elbow:elbow&&bend,out:out?1:0,parts:[]};
  mover=arm.parts;
  arm.limbs=[['from','bend',limb(body,from,bend,.092,.1,wear)]];
  if(sleeve)arm.limbs.push(['bend','tip',limb(body,bend,tip,.066,.066,bare)]);
  else arm.limbs.push(['bend','grip',limb(body,bend,grip,.078,.078,wear)],['grip','tip',limb(body,grip,tip,.064,.05,bare)]);
  mine.arms.push(arm);
 }
 // What stands before them: a dish of food and a glass, an emptied plate, or only a drink.
 mover=mine.glass;
 if(pose==='drink')block(body,side*.05,.53*k+.075,.375,.056,.1,.056,'#a9bfc2');
 mover=null;
 Object.assign(mine,{body,lean,hip,neck,small,yaw,nod,t,edge});
 shade=tableShade;
 // The booths' tables take almost full light, so what stands on them is darker there, to sit with the
 // guests rather than shine.
 const far=pose==='fold'?.1:0,tint=color=>tableShade?'#'+new T.Color(color).multiplyScalar(.5).getHexString():color;
 if(dish!=='drink'){
  // Far enough in to clear the hands and forearms.
  block(body,0,t+.013,edge+.205+far,.17,.022,.17,tint('#cfc2aa'));
  if(foods[dish])block(body,0,t+.043,edge+.205+far,.105,.038,.1,tint(foods[dish]));
 }
 if(pose!=='drink')block(body,side*.17,t+.052,edge+.2,.054,.1,.054,tint(dish==='drink'?'#8a5a3a':'#a9bfc2'));
 shade='';
 return mine;
}
// The tables and their guests, for the movement below (#43).
const tables=[];
// Seats at one table, then its guests in the same order. For each: pose, hair (cut, colour), skin,
// shirt, trousers, size, what is on the table, and "short" for short sleeves.
function company(seats,...guests){
 tables.push({guests:guests.map((words,i)=>{
  // Those talking or leaning back turn to the one beside them (or across a table for two); the rest
  // look across.
  const near=seats[i^1],facing=seats.length>2?seats[i^2]:near;
  return guest(seats[i],words,i%2===1,words.startsWith('talk')||words.startsWith('back')?near:facing);
 })});
}
// Two benches facing over a table: two seats on each, d from the table's middle.
const benches=(x0,x1,z,d0,d1,rest)=>[[x0,z-d0,0],[x1,z-d0,0],[x0,z+d1,Math.PI],[x1,z+d1,Math.PI]].map(([x,z,turn])=>({x,z,turn,...rest}));
// The high-backed seats along the right-hand window (7), from the entrance inwards.
const highBack={S:.442,F:.001,knee:.44,ankle:.46,edge:.42,top:.781};
const rightSeats=z=>benches(5.306,6.156,z,.79,.79,highBack);
company(rightSeats(4.6),'drink short brown 1 slate coal 1.02 salad','eat pony tea 0 rust ink .95 pizza short','back crop grey 2 cream earth 1.05 done','talk bun dark 1 teal stone .97 tomato short');
company(rightSeats(2.5),'eat short dark 1 navy earth 1.03 pasta','talk shoulder brown 0 cream denim .96 salad','chin bun black 0 ochre ink .97 done','drink crop white 1 moss coal 1 tomato');
company(rightSeats(.4),'fold pony brown 1 plum denim .98 drink','drink short tea 0 olive earth .84 pasta short','talk short black 2 brick coal 1.04 pizza','eat shoulder grey 1 sand ink .96 salad');
company(rightSeats(-1.7),'back short dark 2 grey ink 1.05 done','eat bun white 0 teal stone .95 tomato short','chin short brown 1 rust denim 1.01 drink','talk shoulder black 1 slate earth .97 pasta');
// The curtained booths (5), the pair by the window seats and the pair by the aisle. Lighter shirts,
// because their backs are against an almost black partition.
const boothBench={S:.452,F:.125,knee:.38,ankle:.4,edge:.35,top:.761,seatShade:'booth',tableShade:'table'};
const boothSeats=(x,z)=>benches(x-.42,x+.42,z,.65,.65,boothBench);
company(boothSeats(-3.52,-2.35),'talk short black 1 cream stone 1.04 pasta','eat shoulder brown 0 sky denim .95 pizza','back short grey 2 sand denim 1.02 done','fold bun tea 0 ochre stone .96 drink');
company(boothSeats(-3.52,-.65),'chin shoulder black 0 rose denim .96 done','fold crop white 1 sage stone 1.03 drink','drink short brown 1 sky denim 1 pizza','back pony dark 1 ochre stone .97 salad short');
company(boothSeats(-1.68,-2.35),'eat short brown 1 sage stone 1.01 salad','drink bun grey 0 cream denim .95 tomato short','talk shoulder tea 1 grey stone .97 drink','chin short dark 2 rose denim 1.05 done short');
company(boothSeats(-1.68,-.65),'back pony tea 0 sky stone .98 done','talk short black 1 sand denim 1.04 pizza','fold short grey 2 cream stone 1.02 drink','eat shoulder dark 0 rose stone .96 pasta short');
// The two tables in the middle (7): their feet stay short of the table's iron base.
const middleChair={S:.491,F:.001,knee:.52,ankle:.3,edge:.3,top:.771};
const middleSeats=z=>[{x:1.45,z,turn:Math.PI/2,...middleChair},{x:2.75,z,turn:-Math.PI/2,...middleChair}];
company(middleSeats(-.2),'talk short dark 1 slate earth 1.03 tomato','eat shoulder tea 0 ochre ink .95 salad');
company(middleSeats(-1.8),'back crop grey 1 moss coal 1.01 done','drink pony black 2 rust denim .97 pizza short');
// The window seats (8): one on the bench, one on the chair, feet short of the iron base here too.
const gardenSeats=z=>[{x:-7.82,z,turn:Math.PI/2,S:.481,F:.001,knee:.42,ankle:.42,edge:.42,top:.771},
 {x:-6.27,z,turn:-Math.PI/2,S:.491,F:.001,knee:.47,ankle:.42,edge:.43,top:.771}];
company(gardenSeats(1.9),'eat bun brown 0 brick ink .96 pasta short','talk short black 1 sand denim 1.04 done');
company(gardenSeats(.6),'drink short grey 2 navy stone 1.02 drink','fold shoulder dark 1 cream earth .95 salad');
company(gardenSeats(-.7),'talk pony tea 1 teal coal .98 pizza short','chin short brown 0 plum ink 1 drink');
company(gardenSeats(-2),'back crop white 1 grey earth 1.03 done','eat short dark 2 olive denim 1.05 tomato short');
// The tufted brown booths along the front wall (8).
const tufted={S:.451,F:.001,knee:.4,ankle:.42,edge:.43,top:.781};
const tuftedSeats=x=>benches(x-.45,x+.45,4.95,.8,.81,tufted);
company(tuftedSeats(-6.7),'talk shoulder dark 0 ochre ink .97 salad','back short black 1 navy coal 1.05 done','eat short tea 1 brick denim .84 pasta','drink pony brown 1 sage earth .98 pizza short');
company(tuftedSeats(-4.4),'fold short grey 1 moss denim 1.03 drink','eat bun black 2 cream coal .95 tomato short','chin shoulder tea 0 slate ink .96 done','talk short dark 1 rust stone 1.04 salad short');

// --- Build the instanced meshes.
const place=new T.Object3D();
const shades={booth:light.boothShade,near:light.boothNear,high:light.boothHigh,table:light.boothTable};
// One material for each shade, so what moves in the booths is as dark as what stands still there.
const shadedFinish={},movingMeshes={};
for(const [key,items] of Object.entries(parts)){
 const [shape,finish,shaded,moves]=key.split('@');
 const material=shaded?shadedFinish[shaded]??=new T.MeshLambertMaterial({vertexColors:true,color:new T.Color().setScalar(shades[shaded])}):finishes[finish];
 const mesh=new T.InstancedMesh(shapes[shape],material,items.length);
 mesh.name=key;
 items.forEach(([x,y,z,w,h,d,rx,ry,rz,color],i)=>{
  place.position.set(x,y,z);place.rotation.set(rx,ry,rz);place.scale.set(w,h,d);place.updateMatrix();
  mesh.setMatrixAt(i,place.matrix);mesh.setColorAt(i,new T.Color(color));
 });
 if(moves){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Three.js works the bounds out once, from where the blocks start; a hand reaches less than .6m.
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.6;
  movingMeshes[key]={mesh,still:mesh.instanceMatrix.array.slice()};
 }
 scene.add(mesh);
}

// --- 12. How the guests move (#43). update(seconds) puts them where they are after so many seconds of
// moving; 0 is the still arrangement above. walk.js calls it a few times a second and only while
// somebody can see it. What happens is worked out from a seed of its own, so it is the same each visit.
//
// Everybody sways a little all the time. On top of that somebody eats, drinks, speaks or looks at the
// others, and then pauses; the pauses are drawn anew each time, so that nobody repeats one movement like
// a machine. One person at a table speaks at a time, and the others turn to the speaker and nod. Only
// some of the guests make a gesture or turn at once, so that looking round does not make one dizzy;
// whoever would be one too many waits a moment.
const motion=(()=>{
 // How busy the room is: 1, or 2 with ?debug=1&lively=2, to compare on the phone. hands and all are
 // the shares of the guests who may use their arms at once, and up to which others may turn or nod. rest
 // is the pause of the arms, gap that before any next movement and quiet that between two speakers at
 // a table, in seconds; sway is the size of the constant swaying.
 const level=(()=>{
  const q=new URLSearchParams(location.search);
  return q.get('debug')==='1'&&q.get('lively')==='2'
   ?{hands:1/2,all:.7,rest:[.5,2],gap:[.2,1.2],quiet:[0,.8],sway:1.35}
   :{hands:1/3,all:.5,rest:[1,4],gap:[.5,2.5],quiet:[.5,2],sway:1};
 })();
 const crowd=tables.flatMap(table=>table.guests.map(g=>Object.assign(g,{table})));
 const most=Math.round(crowd.length*level.all),mostHands=Math.floor(crowd.length*level.hands);
 // How readily each takes the word; those eating or drinking leave it to the others.
 const speaks={talk:1,back:1,fold:.5,chin:.4};
 // What changes in a guest: the right hand (from the middle of the back, as in poses; out is 1 when
 // the elbow points out), the tilt of the glass, the head, the upper body (lean forward and roll to
 // the side, on top of the pose), and loose: how much of the swaying is let through.
 const fields=['across','up','ahead','out','tilt','yaw','nod','lean','roll','loose'];
 const point=new T.Vector3(),turned=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4(),angles=new T.Euler();
 const joints={from:new T.Vector3(),bend:new T.Vector3(),grip:new T.Vector3(),tip:new T.Vector3()},pole=new T.Vector3(),neck=new T.Vector3();
 const trunk=new T.Matrix4(),head=new T.Matrix4(),shoulders=[new T.Vector3(),new T.Vector3()];
 let dice=1177,last=0;
 const chance=()=>{dice=(Math.imul(dice,1664525)+1013904223)>>>0;return dice/4294967296};
 const between=(a,b)=>a+chance()*(b-a);
 // The upper body and the head in the guest's own frame; the head stays level however the body leans.
 const trunkOf=(g,lean,roll)=>trunk.makeRotationFromEuler(angles.set(g.lean+lean,0,roll,'ZXY')).setPosition(0,.03,.1+g.hip);
 const headOf=(yaw,nod)=>head.makeRotationFromEuler(angles.set(nod,yaw,0,'YXZ')).setPosition(neck);
 for(const g of crowd){
  const {t,edge:e}=g,[{s,hand,out}]=g.arms;
  g.still={across:s*hand.x,up:hand.y,ahead:hand.z,out,tilt:0,yaw:g.yaw,nod:g.nod,lean:0,roll:0,loose:1};
  // A chin resting on a hand turns less, and nods by lifting off the hand rather than into it.
  // The body moves less over elbows on the table.
  g.turns=g.pose==='chin'?.35:1.5;g.supple={chin:.25,eat:.6}[g.pose]??1;
  // Two slow waves for each way of swaying, different for everybody: leaning, rolling, turning, nodding.
  g.waves=[0,1,2,3].map(()=>[between(.7,1.2),between(0,6.28),between(1.5,2.3),between(0,6.28)]);
  neck.copy(g.neck);
  for(const [blocks,frame] of [[g.trunk,trunkOf(g,0,0)],[g.head,headOf(g.yaw,g.nod)]]){
   const back=g.body.clone().multiply(frame).invert();
   for(const part of blocks)part.local=back.clone().multiply(new T.Matrix4().fromArray(movingMeshes[part.key].still,part.index*16));
  }
  for(const arm of g.arms){arm.drop=dropped(arm.s);arm.wide=outward(arm.s);arm.lap=arm.hand.y<.2}
  // The elbow of an eating hand comes up a little, clear of the table as the body leans.
  if(g.pose==='eat')g.arms[0].wide.y=.3;
  // Sitting up from the bench's back, the elbow goes aside rather than back into it.
  if(g.pose==='back')g.arms[0].wide.set(g.arms[0].s*.8,-.8,0);
  // The mouth, 1cm before the face, with the body leaning and the head nodding that much more.
  const mouth=(lean,nod)=>new T.Vector3(0,.605*g.k,.012).applyMatrix4(trunkOf(g,lean,0))
   .add(new T.Vector3(0,.075*g.small,.125).applyEuler(angles.set(g.nod+nod,g.yaw,0,'YXZ')));
  const bite=mouth(.06,.08),sip=mouth(0,-.02);
  // Where the hand rests. The elbow stays low beside the neighbour's, but out over the table for
  // eating: passing between the two near the table, the forearm would go through its edge.
  g.rest={eat:{across:.15,up:t+.145,ahead:e-.05,out:.95},drink:{across:.1,up:t+.08,ahead:e-.01,out:.3},
   talk:{across:.14,up:t+.07,ahead:e-.02,out:.3},back:{across:.14,up:hand.y,ahead:Math.min(hand.z,e-.13),out:0}}[g.pose];
  g.plate={across:.06,up:t+.14,ahead:e+.05,out:.95};
  g.bite={across:.06,up:bite.y-.1,ahead:bite.z+.075,out:.95};
  g.sip={across:.05,up:sip.y-.15,ahead:sip.z+.085,out:.2};
  // Where the hand goes while speaking: over the table, or for those leaning back, who sit up for it,
  // just as far.
  g.wave=g.pose==='talk'?{across:[.18,.27],up:[t+.14,t+.28],ahead:[e-.06,e-.01],out:[.15,.3],roll:[-.02,.02]}
   :g.pose==='back'?{across:[.17,.26],up:[t+.15,t+.25],ahead:[e-.06,e-.02],out:[.8,1],lean:[.1,.15],roll:[-.02,.02]}:null;
  // On its way between the lap and there the hand passes before the table's edge.
  if(g.pose==='back')g.pass={across:.19,up:t+.1,ahead:e-.115,out:.8,lean:.07,roll:0};
 }
 // Each step of a movement starts and ends at rest, without a jerk.
 const ease=u=>u*u*u*(u*(u*6-15)+10);
 // Steps are [seconds, what it changes]; each begins where the one before ended. A hand with far to go
 // takes longer, so that no gesture is hasty.
 function act(g,time,...steps){
  g.keys=[{...g.now,at:time}];
  for(const [seconds,change] of steps){
   const from=g.keys[g.keys.length-1],to={...from,...change};
   to.at=from.at+Math.max(seconds,4.2*Math.hypot(to.across-from.across,to.up-from.up,to.ahead-from.ahead));
   g.keys.push(to);
  }
  g.until=g.keys[g.keys.length-1].at;
 }
 // Somebody with the first bite still before the face turns only a little.
 const held=(g,yaw)=>{
  const turns=g.pose==='eat'&&!g.now.out?.2:g.turns;
  return Math.max(-.75,Math.min(.75,Math.max(g.yaw-turns,Math.min(g.yaw+turns,yaw))));
 };
 // The farther the head turns, the longer it takes.
 const turnTime=(g,yaw)=>1.2+Math.abs(yaw-g.now.yaw)*1.8;
 const nod=(g,by)=>g.nod+(g.pose==='chin'?-.6*Math.abs(by):by);
 // What somebody does when their turn comes (g.due).
 function decide(g,time){
  let all=0,hands=0;
  for(const other of crowd)if(other.keys&&other.until>time){all++;if(other.gesture)hands++}
  const {table}=g,speech=table.speech&&time<table.speech.until?table.speech:null;
  const free=hands<mostHands,rested=time>=g.rested,others=table.guests.filter(other=>other!==g);
  const anyone=()=>held(g,yawTo(g.seat,others[Math.floor(chance()*others.length)].seat));
  // Bending towards the side one looks to.
  const towards=yaw=>-Math.sign(yaw)*lean(.01,.045);
  // Somebody with the first bite still before the face, or both hands still close in the lap, keeps
  // from leaning into them.
  const close=g.pose==='eat'?!g.now.out:g.pose==='back'&&g.now.across<.1,lean=(a,b)=>between(a,b)*(close?0:1);
  // The right hands of two on one bench are side by side: only one of them speaks with the hand at once.
  const beside=table.guests.length>2?table.guests[table.guests.indexOf(g)^1]:null;
  const room=!g.wave||free&&!(beside?.wave&&beside.gesture&&beside.until>time);
  g.gesture=false;
  if(rested&&free&&g.pose==='eat'&&(!speech||chance()<.6)){
   // The elbow starts low in the still arrangement. The first time the hand draws back from the table,
   // and the elbow comes out while the forearm is clear of its edge.
   act(g,time,...(g.now.out?[]:[[1.4,{across:.15,up:g.rest.up,ahead:g.rest.ahead-.02,yaw:g.yaw,nod:g.nod-.06,roll:0}],[1.4,{out:g.rest.out}]]),
    [Math.max(1.3,turnTime(g,g.yaw)),{...g.plate,yaw:g.yaw,nod:g.nod+.1,lean:.05,roll:0,loose:.3}],[between(.2,.5),{}],
    [between(1.4,1.8),{...g.bite,nod:g.nod+.08,lean:.06}],[between(.4,.9),{}],[between(1.5,2),{...g.rest,nod:g.nod,lean:between(0,.03),loose:1}]);
   g.gesture=true;
  }else if(rested&&free&&g.pose==='drink'&&(!speech||chance()<.6)){
   act(g,time,[Math.max(1.5,turnTime(g,g.yaw)),{...g.sip,yaw:g.yaw,nod:g.nod,lean:0,roll:0,loose:.15}],[between(.7,1),{tilt:-.85,nod:g.nod-.02}],
    [between(.5,1.2),{}],[between(.7,1),{tilt:0,nod:g.nod}],[between(1.6,2.1),{...g.rest,lean:between(0,.03),loose:1}]);
   g.gesture=true;
  }else if(rested&&room&&(speech?g.wave&&chance()<.6:time>=table.quiet&&chance()<speaks[g.pose]*(table.speech?.by===g?.4:1))){
   // While somebody else speaks, a shorter gesture in answer.
   const yaw=speech?held(g,yawTo(g.seat,speech.by.seat)):anyone(),steps=[];
   // A hand in the lap first draws back from under the table's edge.
   if(g.pose==='back'&&g.now.ahead>g.rest.ahead)steps.push([.9,g.rest]);
   if(g.pass)steps.push([1.5,g.pass]);
   for(let n=(speech?2:4)+Math.floor(chance()*(speech?2:3));n>0;n--){
    const change={nod:nod(g,between(-.02,.12)),yaw:held(g,yaw+between(-.1,.1)),lean:between(0,.06),roll:between(-.04,.04)};
    for(const f in g.wave)change[f]=between(...g.wave[f]);
    steps.push([steps.length?between(.9,1.5):Math.max(1.4,turnTime(g,yaw)),change]);
   }
   if(g.pass)steps.push([1.3,g.pass]);
   act(g,time,...steps,[between(1.5,2),{nod:g.nod,lean:between(0,.03),...(g.wave&&g.rest)}]);
   g.gesture=!!g.wave;
   if(!speech){
    table.speech={by:g,until:g.until};table.quiet=g.until+between(...level.quiet);
    // The others notice one after another.
    others.forEach((other,i)=>{const soon=time+.5+i*.5+between(0,.5);other.due=Math.min(other.due,Math.max(other.until,soon))});
   }
  }else{
   if(all>=most){g.due=time+between(.2,.7);return}
   if(speech&&speech.by!==g&&time<speech.until-1.5&&chance()<.85){
    const yaw=held(g,yawTo(g.seat,speech.by.seat));
    if(Math.abs(yaw-g.now.yaw)>.04)act(g,time,[turnTime(g,yaw),{yaw,nod:nod(g,.02),lean:lean(.01,.05),roll:towards(yaw)}]);
    else{
     const deep=between(.1,.17),once=[between(.7,.9),{nod:nod(g,deep)}],over=[between(.8,1.1),{nod:nod(g,.01)}];
     if(chance()<.5)act(g,time,once,over,[.8,{nod:nod(g,deep*.6)}],[1,{nod:nod(g,0)}]);
     else act(g,time,once,over);
    }
   }else{
    // Looking at somebody at the table, or a little to the side, and sitting a little differently.
    const yaw=chance()<.65?anyone():held(g,g.yaw+between(-.35,.35));
    act(g,time,[turnTime(g,yaw)+.2,{yaw,nod:nod(g,between(-.01,.07)),lean:lean(0,.05),roll:towards(yaw)}]);
   }
   g.due=g.until+between(...level.gap);
   return;
  }
  g.rested=g.until+between(...level.rest);g.due=g.until+between(...level.gap);
 }
 function lay(part){matrix.toArray(movingMeshes[part.key].mesh.instanceMatrix.array,part.index*16);movingMeshes[part.key].mesh.instanceMatrix.needsUpdate=true}
 function draw(g,time){
  const now=g.now,{from,bend,grip,tip}=joints,chin=g.pose==='chin';
  // The swaying, from nothing at the very start. The body only sways forward of its pose (behind it is
  // the bench), and a chin only up from its hand.
  const size=now.loose*level.sway*ease(Math.min(1,time/2)),wave=i=>{const [a,b,c,d]=g.waves[i];return .6*Math.sin(a*time+b)+.4*Math.sin(c*time+d)};
  trunkOf(g,g.supple*(now.lean+size*.0175*(1+wave(0))),g.supple*(now.roll+size*.03*wave(1)));
  neck.set(0,.605*g.k,.012).applyMatrix4(trunk);
  g.arms.forEach((arm,i)=>shoulders[i].set(arm.s*.212*g.k,.5*g.k,0).applyMatrix4(trunk));
  headOf(now.yaw+size*.07*wave(2),now.nod+size*(chin?-.015*(1+wave(3)):.03*wave(3)));
  for(const [blocks,frame] of [[g.trunk,trunk],[g.head,head]]){
   frame.premultiply(g.body);
   for(const part of blocks){matrix.multiplyMatrices(frame,part.local);lay(part)}
  }
  // The shoulders go with the body; the hands stay where they are put, but for the one under a chin.
  // The left arm first, so that the right hand is at hand for its glass afterwards.
  for(const side of [1,0]){
   const arm=g.arms[side];
   from.copy(shoulders[side]);
   if(side)grip.copy(arm.hand);else grip.set(arm.s*now.across,now.up,now.ahead);
   // Hands in the lap lie a little lighter, so that swaying does not press them into the legs.
   if(arm.lap)grip.y+=.01*ease(Math.min(1,time/2));
   if(chin&&!side)grip.add(neck).sub(g.neck);
   if(arm.elbow)bend.copy(arm.elbow);
   else elbowOf(from,grip,pole.copy(arm.drop).lerp(arm.wide,side?arm.out:now.out),g.k,bend);
   tip.copy(grip).addScaledVector(unit.copy(grip).sub(bend).normalize(),.07);
   arm.limbs.forEach(([a,b,{along,turned:first,stands,w,h}],i)=>{
    unit.copy(joints[b]).sub(joints[a]);
    const length=unit.length();
    turned.setFromUnitVectors(along,unit.divideScalar(length)).multiply(first);
    matrix.compose(point.copy(joints[a]).add(joints[b]).multiplyScalar(.5),turned,scale.set(w,stands?length:h,stands?h:length)).premultiply(g.body);
    lay(arm.parts[i]);
   });
  }
  for(const part of g.glass){
   turned.setFromEuler(angles.set(now.tilt,0,0,'YXZ'));
   matrix.compose(point.set(0,.075,.065).applyQuaternion(turned).add(grip),turned,scale.set(.056,.1,.056)).premultiply(g.body);
   lay(part);
  }
 }
 function reset(){
  dice=4303;last=0;
  for(const table of tables){table.speech=null;table.quiet=0}
  for(const g of crowd){g.now={...g.still};g.keys=null;g.gesture=false;g.until=0;g.due=between(.2,4);g.rested=g.due}
  for(const {mesh,still} of Object.values(movingMeshes)){mesh.instanceMatrix.array.set(still);mesh.instanceMatrix.needsUpdate=true}
 }
 reset();
 // Returns whether anybody moved, so that the room is drawn again only then: here somebody always does.
 function update(seconds){
  if(seconds===last)return false;
  if(seconds<last)reset();
  if(!(seconds>0))return true;
  function settle(g,time){
   if(!g.keys)return;
   const keys=g.keys;
   if(time>=g.until){for(const f of fields)g.now[f]=keys[keys.length-1][f];g.keys=null;return}
   let i=1;
   while(keys[i].at<=time)i++;
   const a=keys[i-1],b=keys[i],u=ease((time-a.at)/(b.at-a.at));
   for(const f of fields)g.now[f]=a[f]+(b[f]-a[f])*u;
  }
  // In the order things happen, so the outcome does not depend on how often this is called.
  for(;;){
   let next=null;
   for(const g of crowd)if(!next||g.due<next.due)next=g;
   if(!next||next.due>seconds)break;
   settle(next,next.due);decide(next,next.due);
  }
  for(const g of crowd){settle(g,seconds);draw(g,seconds)}
  last=seconds;
  return true;
 }
 return {update};
})();
// Warm room light. Nothing here casts a shadow: town.js draws the sun's shadow map once and turns
// automatic updates off, so a shadow-casting light here would never get its map drawn.
scene.add(new T.HemisphereLight(light.sky,light.ground,light.hemisphere));
const lamp=new T.DirectionalLight(light.fill,light.fillStrength);lamp.position.set(2,6,4);scene.add(lamp);
// The aisle, the right-hand seats, the fountain and the drink bar; then the window seats and the
// booths (#36). The booths' light hangs over the left pair, a metre from the partition and below
// the beams: closer to them, their faces next to it showed as bright lines. With the booths'
// blocks shaded (light.boothShade) it is what keeps their tables bright.
for(const [x,y,z,reach=light.reach] of [[.7,2.2,-.6],[5.6,2.2,1.4],[-2.3,2.3,1.8],[3,2.3,-4.6],
 [-6.9,2.2,0,light.cornerReach],[-3.6,2.3,-1.5,light.cornerReach]]){
 const bulb=new T.PointLight(light.pendant,light.pendantStrength,reach,2);bulb.position.set(x,y,z);scene.add(bulb);
}
// The same 0.24m clearance as walking outside.
const margin=.24;
function canWalk(x,z){
 if(x<left+margin||x>right-margin||z<back+margin||z>front-margin)return false;
 return !solids.some(s=>Math.abs(x-s.x)<s.w/2+margin&&Math.abs(z-s.z)<s.d/2+margin);
}
return {
 shop:'PISOLA',name:'PISOLAの店内',scene,canWalk,floor:0,
 // Eye height above the floor inside, lower than the 2.02m outside: chosen by comparing both on
 // the review page (#24), it sees the room as a standing visitor does in the photographs.
 eye:1.6,
 // Walking speed in m/s: 60% of the 4.7 outside.
 speed:2.8,
 // Straight in front of the reception tablet, 1m from it (1.7m inside the entrance), facing the
 // back and looking down 0.44 so the tablet sits near the middle of portrait and landscape
 // screens alike (#30, plan D). The doorway's "出る" is still offered here.
 spawn:[tablet.x,4.3,0,-.44],
 // The reception tablet (#30): its place on the floor and the test for a tap or click on it.
 tablet:{x:tablet.x,z:tablet.z,touch:touchTablet},
 // What walk.js moves while the visitor is inside (#43).
 motion,
 // "出る" is offered within 1.4m of this point just inside the door.
 exit:[door.x,front-.5]
};
})();
