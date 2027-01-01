// SISTER's interior, stage S2 (#45), rebuilt from photographs of the shop in the same box-built style
// as the town: the cutting chairs and mirrors along the back wall, the waiting place by the bay
// window on the left, the cupboards on the street side and the turning steps at the back right. It is
// its own scene: while the walker is inside only this is drawn, never the town. Local coordinates are
// metres with the floor at y=0 and the origin in the middle of the room; as in town.js the front
// wall, which holds the entrance, faces the positive Z axis, so seen from the street the entrance is
// on the left (negative x). Nothing here carries text: signs, bottles and boxes are plain.
const sisterRoom=(()=>{
const T=THREE;
// Every place and size is here: change a number and the boxes, the walking limits and the mirrors
// follow. x and z are a box's centre, w its size across (x), d its size deep (z), h its height, y0
// and y1 its bottom and top. The shop has not been measured, so all of them are provisional.
// "Not in the photographs" marks what was settled without one, to correct here once it is known.
const layout={
 // Inside measurements: wider than the 8m facade (the room is its own scene) to hold two cutting
 // bays, the washbasin's place at the third mirror, and the back steps. The ceiling is not in the
 // photographs: it is flat and plain, and a lamp on it would be a row {x,z,w,d} in ceilingLamps.
 room:{width:8.6,depth:5.4,ceiling:2.8},
 ceilingLamps:[],
 // The facade door's size and distance from the left wall (1.07m inside the 8m facade). Its inside
 // is not in the photographs.
 door:{x:-3.23,width:1.35,height:2.38},
 // Where the walker comes in: metres from the front wall, turned right toward the chairs.
 spawn:{inside:1,yaw:-.68,pitch:-.12},
 // Its back end touches the back wall; the way through to the chairs is on the entrance side. Only a
 // corner of it is in the photographs.
 counter:{x:-2.05,w:.5,d:2,h:1},
 // On the back end of the countertop, its screen to the front. Only its edge is in the photographs.
 tv:{w:.46,d:.08,h:.3},
 // Its back to the left wall, facing right (0.9m deep across x, 2.3m wide along z).
 sofa:{x:-3.85,z:-.6,w:.9,d:2.3,h:.97,seat:.43},
 // One size for the two cutting chairs, footrest included. They face the back wall; `foot` is how
 // much of d the footrest takes, on the mirror side. The second is the seat of S3.
 chair:{w:.7,d:1.1,h:1.08,seat:.5,foot:.4},
 chairs:[{x:-.75,z:-1.5},{x:.65,z:-1.5}],
 // The reflecting faces, for the shop's site in S3: x, y and z are the centre of the face itself, w
 // and h its size, and ry the turn of a plane that lies on it (a PlaneGeometry faces +z at 0). So a
 // picture 1mm in front of mirror m goes to x+sin(ry)*.001, y, z+cos(ry)*.001. `wall` sets z and ry
 // below, and chair is the seat in front (an index in chairs, or 'chair4'; null at mirror 3, which
 // has the washbasin before it). The first three are one size, as in the photographs; mirror 4 is
 // not in them.
 mirrors:[
  {id:'mirror1',wall:'back',x:-.75,y:1.35,w:.75,h:1.1,chair:0},
  {id:'mirror2',wall:'back',x:.65,y:1.35,w:.75,h:1.1,chair:1},
  {id:'mirror3',wall:'back',x:2.05,y:1.35,w:.75,h:1.1,chair:null},
  {id:'mirror4',wall:'front',x:2.8,y:1.35,w:.8,h:1.1,chair:'chair4'}
 ],
 // How far the faces stand from the wall.
 mirrorDepth:.03,
 // The old-timber shelf under mirrors 1 and 2: w across, d deep, its top at y1.
 ledge:{w:.82,d:.2,h:.04,y1:.78},
 // The oval lamps on the back wall, one in each gap between the mirrors: x and the height of the middle.
 wallLamps:[{x:-.05,y:1.6},{x:1.35,y:1.6}],
 // The dark beam over the mirrors, from the counter's end to 3cm short of the right wall, where the
 // door's frame is. Small lamps are spread evenly under it. The photographs show only its stretch
 // right of mirror 3: the rest of it, and the lamps' shape, number and places, are provisional. The
 // lamps only look lit; no light comes from them.
 beam:{x0:-2.3,x1:4.27,y0:2.3,h:.18,d:.14,lamps:8},
 // The orange panelling under the mirrors, from the counter to the steps.
 panelling:{x0:-1.8,x1:3.25,h:.74},
 // Two wooden steps and the board in front of the door, turning round the back-right corner. They
 // fill x0 to the right wall and the back wall to z1, and cannot be climbed. `rise` is one step;
 // noses are the front edges, left end first, of the second step and of the door's board (the first
 // step fills the whole place). Which way they turn is read from a partly hidden corner.
 steps:{x0:3.25,z1:-1.6,rise:.16,noses:[[[3.25,-2.21],[4.3,-1.63]],[[3.7,-2.7],[4.15,-1.72]]]},
 // Always shut, on the right wall at the top of the steps. z is its middle; w is along the wall.
 backDoor:{z:-2.2,w:.8,h:1.95},
 clock:{z:-1.02,y:1.95,size:.32},
 // What stands on the floor and is walked round.
 pieces:{
  basin:{x:2.1,z:-2.4,w:.8,d:.6,h:.9}, // The white bowl, its stand and the white unit beside it.
  bamboo:{x:-.05,z:-2.525,w:.46,d:.3,h:.8},
  stool:{x:-1.5,z:-2.45,w:.4,d:.4,h:.6},
  rack:{x:4.125,z:-1.2,w:.35,d:.6,h:.8}, // Under the clock.
  // The rest of the street side is seen only in the mirrors. The till is the black box on the tools.
  tools:{x:0,z:2.475,w:1.4,d:.45,h:.85},
  // The large shelf of dyes and papers on the right wall, its front to the room (so w is its depth
  // and d its length). Its length and its end toward the back wall are provisional.
  cupboard:{x:4.075,z:.05,w:.45,d:1.6,h:2.5},
  // The washing chair faces mirror 4. In the photographs it looks turned to the room, but it swivels.
  chair4:{x:2.8,z:1.35,w:.7,d:1.1,h:1.05},
  // The white bowl on a low wooden stand between it and mirror 4, kept below the mirror.
  bowl4:{x:2.8,z:2.5,w:.8,d:.4,h:.74},
  cabinet:{x:-4.075,z:.875,w:.45,d:.55,h:1.9},
  table:{x:-3.55,z:.85,w:.4,d:.4,h:.5},
  coat:{x:-4.05,z:-2.45,w:.4,d:.4,h:1.8}
 },
 // The photographs show a wall to the left of the cabinet, perhaps a screen before the entrance. It
 // is not built: a length w above 0 puts one out from the left wall, its middle at z.
 partition:{z:1.2,w:0,d:.08,h:2.8},
 // The stone wall behind the waiting place; d is how far its wooden shelves reach.
 stone:{x:-3.3,w:2,d:.25},
 // Windows, `at` along their wall: the bay over the sofa (`out` deep), the grid window beside the
 // stone, and two with blinds on the street side, seen only in the mirrors.
 windows:{
  bay:{wall:'left',at:-.6,w:2,y0:.9,y1:2,out:.35},
  grid:{wall:'back',at:-3.8,w:.9,y0:.9,y1:2.3,out:.18},
  blind1:{wall:'front',at:-1.1,w:.6,y0:.85,y1:2.2,out:.1},
  blind2:{wall:'front',at:1.02,w:.5,y0:.85,y1:2.2,out:.1}
 }
};
// The room's light follows the photographs: white daylight from the windows, the lamps faint. sky,
// ground and fill light the whole room; window is the light from the bay, bulb the lamps' light.
// Only what the windows show (view: sky, street and green; bay; glass: the blinds and the entrance)
// leans toward the town's evening sky outside. It glows by itself and does not tint the room.
const light={
 sky:0xfffcf8,ground:0xe9dccd,hemisphere:2.5,fill:0xfff6ea,fillStrength:.7,
 window:0xf1f5ff,windowStrength:1.5,bulb:0xffd59a,bulbStrength:.1,
 lampFace:'#fff1cf',lampEdge:'#eccb8e',doorGlass:'#b4c3ce',
 view:['#f6d3bd','#e3cfc8','#a9b18d'],glass:'#fbdcc4',
 bay:['#e6cdcb','#c9b9c9','#f5d9c4','#b3a7bb','#dfbdbf']
};

const {room,door,counter,tv,sofa,chair,ledge,beam,panelling,steps,backDoor,clock,pieces,partition,stone,windows}=layout;
const right=room.width/2,left=-right,front=room.depth/2,back=-front;
counter.z=back+counter.d/2;
Object.assign(tv,{x:counter.x,z:back+.08+tv.d/2,y0:counter.h});
Object.assign(backDoor,{x:right,y0:3*steps.rise});
stone.z=back+stone.d/2;
for(const m of layout.mirrors)
 Object.assign(m,m.wall==='back'?{z:back+layout.mirrorDepth,ry:0}:{z:front-layout.mirrorDepth,ry:Math.PI});
// The room's own seeded random numbers, so the town's sequence is never disturbed.
let seed=4512;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pick=list=>list[Math.floor(rand()*list.length)];
const scene=new T.Scene();
scene.background=new T.Color('#2a2522');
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
// The walls are `even`: they are built in pieces around the windows, and each piece fading upwards on
// its own would show where they meet.
const finishes={lit:new T.MeshLambertMaterial({vertexColors:true}),even:new T.MeshLambertMaterial(),glow:new T.MeshBasicMaterial()};
const parts={};
// A block standing on y0 (its bottom), centred on x and z: w across, h high, d deep.
function put(x,y0,z,w,h,d,color,{round=false,glow=false,even=false,rx=0,ry=0,rz=0}={}){
 (parts[(round?'round':'box')+'@'+(glow?'glow':even?'even':'lit')]??=[]).push([x,y0+h/2,z,w,h,d,rx,ry,rz,color]);
}
// Places the walker goes around: centre x, z and size w (across), d (deep).
const solids=[];
const solid=({x,z,w,d})=>solids.push({x,z,w,d});
// A block on a wall: u is its middle along the wall (x on the back and front walls, z on the sides),
// `out` how far its back stands from the wall's face into the room (negative is inside the wall), w
// its size along the wall, d how far it reaches. `turn` tilts it in the plane of the wall. Whatever
// stands out within reach of a person is walked round.
function mount(side,u,y0,out,w,h,d,color,{turn=0,glow=false,even=false}={}){
 const mid=out+d/2,along=Math.abs(w*Math.cos(turn))+Math.abs(h*Math.sin(turn)),sides=side==='left'||side==='right';
 const x=side==='left'?left+mid:side==='right'?right-mid:u,z=side==='back'?back+mid:side==='front'?front-mid:u;
 if(sides)put(x,y0,z,d,h,w,color,{glow,even,rx:turn});
 else put(x,y0,z,w,h,d,color,{glow,even,rz:turn});
 if(out+d>.001&&y0<2.1)solid(sides?{x,z,w:d,d:along}:{x,z,w:along,d});
}
const wall='#e3d3c4',wood='#8a5b3a',orange='#d99a54',darkWood='#4f2f1c',black='#1d1e22',white='#f1f0ec',skirting='#6b4a35';
const leaves=['#3f6b3a','#55804a','#2f5733','#6c8f58'];

// --- Floor: terracotta tiles in close tones, with darker joints.
{
 const across=Math.round(room.width/.36),deep=Math.round(room.depth/.36),w=room.width/across,d=room.depth/deep;
 put(0,-.1,0,room.width+.2,.085,room.depth+.2,'#8f6b4c');
 for(let i=0;i<across;i++)for(let j=0;j<deep;j++)
  put(left+(i+.5)*w,-.05,back+(j+.5)*d,w-.012,.05,d-.012,pick(['#bb8d62','#b28358','#c29669','#ad7c52','#b88960']));
 // The metal rim of the hatch in the floor, behind chair 2 and to its right.
 const hatch={x:1.8,z:-.35,w:.75,d:.75};
 for(const s of [-1,1]){
  put(hatch.x+s*hatch.w/2,0,hatch.z,.02,.004,hatch.d+.02,'#a9a296');
  put(hatch.x,0,hatch.z+s*hatch.d/2,hatch.w-.02,.004,.02,'#a9a296');
 }
 put(hatch.x,0,hatch.z-.2,.1,.004,.03,'#8d877c');
}
// --- Walls, built around the windows; each opening gets a lining `out` deep.
for(const side of ['left','right','back','front']){
 const sides=side==='left'||side==='right',end=(sides?front:right),t=.1,holes=Object.values(windows).filter(o=>o.wall===side).sort((a,b)=>a.at-b.at);
 let from=sides?-end-t:-end;
 for(const {at,w,y0,y1,out} of holes){
  const u0=at-w/2,u1=at+w/2;
  mount(side,(from+u0)/2,0,-t,u0-from,room.ceiling,t,wall,{even:true});
  mount(side,at,0,-t,w,y0,t,wall,{even:true});mount(side,at,y1,-t,w,room.ceiling-y1,t,wall,{even:true});
  const inner=side==='back'?'#d9c39c':'#e3e4da';
  mount(side,at,y0,-out,w,.02,out,inner);mount(side,at,y1-.02,-out,w,.02,out,inner);
  for(const s of [-1,1])mount(side,at+s*(w/2-.01),y0+.02,-out,.02,y1-y0-.04,out,inner);
  from=u1;
 }
 const last=sides?end+t:end;
 mount(side,(from+last)/2,0,-t,last-from,room.ceiling,t,wall,{even:true});
}
put(0,room.ceiling,0,room.width+.2,.1,room.depth+.2,'#f3ede4',{even:true});
for(const l of layout.ceilingLamps)put(l.x,room.ceiling-.03,l.z,l.w,.03,l.d,light.lampFace,{glow:true});
if(partition.w>0){
 const p={x:left+partition.w/2,z:partition.z,w:partition.w,d:partition.d};
 put(p.x,0,p.z,p.w,partition.h,p.d,wall,{even:true});solid(p);
}
// Skirting boards.
mount('left',0,0,0,room.depth,.085,.006,skirting);
mount('right',(steps.z1+front)/2,0,0,front-steps.z1,.085,.006,skirting);
for(const [x0,x1] of [[left+.006,door.x-door.width/2],[door.x+door.width/2,right-.006]])mount('front',(x0+x1)/2,0,0,x1-x0,.085,.006,skirting);
mount('front',door.x,0,-.03,door.width,door.height,.06,wood);
mount('front',door.x,.9,.03,door.width-.5,1.2,.01,light.glass,{glow:true});

// --- The back-right steps (unwalkable). Each level is laid in strips that stop short of its slanting
// front edge, and one board along the edge closes them.
{
 const {x0,z1,rise,noses}=steps,board=.07,tread='#7d5233',riser='#d29a5c';
 put((x0+right)/2,0,(back+z1)/2,right-x0,rise-.025,z1-back,riser);
 put((x0+right)/2,rise-.025,(back+z1)/2,right-x0,.025,z1-back,tread);
 noses.forEach(([[xa,za],[xb,zb]],level)=>{
  const y=(level+1)*rise,slant=(zb-za)/(xb-xa);
  // A strip from x to end, reaching from the back wall to z.
  const lay=(x,end,z)=>{
   if(end-x<.001||z-back<.001)return;
   put((x+end)/2,y,(back+z)/2,end-x,rise-.025,z-back,riser);
   put((x+end)/2,y+rise-.025,(back+z)/2,end-x,.025,z-back,tread);
  };
  // Steeper edges take narrower strips, so that the board always covers their ends. From the edge's
  // right end the level runs straight on to the right wall.
  const count=Math.ceil((xb-xa)*Math.max(1,Math.abs(slant))/.05),wide=(xb-xa)/count;
  for(let i=0;i<count;i++)lay(xa+i*wide,xa+(i+1)*wide,za+slant*i*wide);
  lay(xb,right,zb);
  // The board lies inside the edge; its top stands 1mm proud so that it shares no plane.
  const length=Math.hypot(xb-xa,zb-za),ry=-Math.atan2(zb-za,xb-xa);
  const nx=(zb-za)/length*board/2,nz=-(xb-xa)/length*board/2;
  put((xa+xb)/2+nx,y,(za+zb)/2+nz,length,rise-.025,board,riser,{ry});
  put((xa+xb)/2+nx,y+rise-.025,(za+zb)/2+nz,length,.026,board,tread,{ry});
 });
 solid({x:(x0+right)/2,z:(back+z1)/2,w:right-x0,d:z1-back});
 // Over the steps: the end post of the mirror wall, two shelves with plain packs, the coats.
 mount('back',x0+.022,rise,0,.04,2.3-rise,.14,orange);
 for(const y of [1.72,2.12])mount('back',x0+.36,y,0,.64,.03,.22,orange);
 for(const [u,w,h,c] of [[.16,.1,.24,'#c9ccd0'],[.28,.09,.27,'#aeb3b8'],[.4,.12,.22,'#d5d7d9']])mount('back',x0+u,1.75,.05,w,h,.1,c);
 for(const [u,y,w,h,out,c] of [[.18,1.0,.2,.62,.04,black],[.32,.92,.2,.68,.07,'#26262b'],[.45,1.12,.14,.46,.05,'#18191d'],[.1,.95,.07,.4,.16,'#6fb0c9'],[.1,1.3,.08,.12,.17,'#c9cf5a']])mount('back',x0+u,y,out,w,h,.08,c);
}
// --- The closed door on the right wall: a dark frame, frosted glass behind a slanting lattice above,
// a wooden panel below and the lever on the mirror side.
{
 const {y0,z,w,h}=backDoor,leaf='#7a4a28',lead='#2b2a2c';
 mount('right',z,y0,0,w+.14,h+.07,.03,darkWood);
 mount('right',z,y0,.03,w,h,.02,leaf);
 const glass={w:w-.24,y0:y0+.86,y1:y0+h-.12};
 mount('right',z,glass.y0,.05,glass.w,glass.y1-glass.y0,.006,light.doorGlass,{glow:true});
 mount('right',z,y0+.14,.05,glass.w,.56,.006,'#6b3f22');
 // Lattice: two sets of lines, each `slope` up for 1 across, cut at the edges of the glass.
 const slope=1.7,gap=.19,mid=(glass.y0+glass.y1)/2,half=(glass.y1-glass.y0)/2,reach=half+slope*glass.w/2;
 for(const side of [-1,1])for(let c=-Math.floor(reach/gap)*gap;c<reach;c+=gap){
  // The line y = c + side*slope*u for u within the glass.
  const a=(-half-c)/(side*slope),b=(half-c)/(side*slope);
  const u0=Math.max(-glass.w/2,Math.min(a,b)),u1=Math.min(glass.w/2,Math.max(a,b));
  if(u1-u0<.01)continue;
  const u=(u0+u1)/2,v=c+side*slope*u,length=(u1-u0)*Math.hypot(1,slope);
  put(right-(side>0?.06:.063),mid+v-.006,z+u,.006,.012,length,lead,{rx:-side*Math.atan(slope)});
 }
 // The darker diamond in the middle of the glass, behind the lattice.
 for(const [dw,dh] of [[.05,.3],[.1,.2],[.15,.1]])mount('right',z,mid-dh/2,.056,dw,dh,.001+dw*.02,'#7f8f98');
 mount('right',z-w/2+.06,y0+.84,.05,.05,.2,.012,'#b9b2a4');
 mount('right',z-w/2+.11,y0+.96,.07,.13,.02,.02,'#d8d3c8');
 // Beyond the steps: the upright hand rail, the dark coat on it and the switches.
 const rail=steps.z1+.06;
 put(right-.07,.98,rail,.035,.62,.035,'#c08a52',{round:true});
 for(const y of [1.04,1.5])mount('right',rail,y,0,.05,.05,.1,black);
 mount('right',rail-.13,.66,.03,.16,.78,.07,'#232a44');
 mount('right',-1.38,1.22,0,.13,.12,.012,'#e4dcc4');
 for(const du of [-.03,.03])for(const dy of [.02,.05,.08])mount('right',-1.38+du,1.22+dy,.012,.025,.018,.004,white);
}
// --- The round red-rimmed clock on the right wall: marks, no numbers.
{
 const disc=(out,size,thick,color)=>put(right-out-thick/2,clock.y-thick/2,clock.z,size,thick,size,color,{round:true,rz:Math.PI/2});
 disc(0,clock.size,.04,'#8e2b34');disc(.04,clock.size*.84,.004,white);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,r=clock.size*.35;
  mount('right',clock.z+Math.sin(a)*r,clock.y+Math.cos(a)*r-.01,.044,.02,.02,.003,'#33302e');
 }
 mount('right',clock.z,clock.y-.005,.047,.012,.1,.003,'#33302e');mount('right',clock.z+.03,clock.y-.006,.05,.07,.012,.003,'#33302e');
 solid({x:right-.027,z:clock.z,w:.054,d:clock.size});
}

// --- Pieces used in several places.
// A plant with a thin stem; its leaves spread sx and sz to each side between `low` of its height and the top.
function plant(x,y0,z,height,{sx=.1,sz=.16,count=14,leaf=.1,low=.35,tones=leaves}={}){
 put(x,y0,z,.018,height*.9,.018,'#6b5a45');
 for(let i=0;i<count;i++){
  const a=i*2.4+rand(),v=low+(1-low)*(i+.5)/count,r=.45+.55*rand();
  // Each leaf stands on its stalk, leaning outwards, its flat side more or less to the room.
  put(x+Math.cos(a)*sx*r,y0+height*v-leaf/2,z+Math.sin(a)*sz*r,.014,leaf,leaf*.56,pick(tones),{rx:Math.sin(a)*.95,ry:(rand()-.5)*.9,rz:-Math.cos(a)*.5});
 }
}
function pot(x,y0,z,size,height,color){
 put(x,y0,z,size,height,size,color,{round:true});
 put(x,y0+height,z,size*.86,.008,size*.86,'#5a4636',{round:true});
}
// Leaves hanging down from y over `length`.
function trail(x,y,z,length,count,spread=.07,tones=leaves){
 for(let i=0;i<count;i++)
  put(x+(rand()-.5)*spread*2,y-length*(i+.5)/count,z+(rand()-.5)*spread*2,.07,.05,.014,pick(tones),{ry:rand()*3,rz:(rand()-.5)*.9});
}
// A plain bottle with its cap; no label.
function bottle(x,y0,z,size,height,color,cap=white){
 put(x,y0,z,size,height*.78,size,color);put(x,y0+height*.78,z,size*.5,height*.22,size*.5,cap);
}

// --- The mirror wall: pale paper, orange panelling with its cap and the yellow-green strips to the
// right of each shelf.
{
 const {x0,x1,h}=panelling,mid=(x0+x1)/2,w=x1-x0;
 mount('back',mid,h,0,w,room.ceiling-h,.004,'#e6e4e0',{even:true});
 mount('back',mid,h,.004,w,.12,.002,'#dbe2ec',{even:true});
 mount('back',mid,.08,0,w,h-.1,.016,'#e0954f');
 mount('back',mid,h-.02,0,w,.02,.03,'#8a5332');
 mount('back',mid,0,0,w,.08,.022,skirting);
 for(const m of layout.mirrors)if(typeof m.chair==='number')mount('back',m.x+ledge.w/2+.08,.08,.016,.15,h-.1,.003,'#c9bd7c');
 for(const u of [-.85,.55,2.65])mount('back',u,.5,.016,.07,.11,.008,'#ece3c8');
 // The dark beam with its small lamps, and the plant hanging from it at mirror 3.
 mount('back',(beam.x0+beam.x1)/2,beam.y0,.004,beam.x1-beam.x0,beam.h,beam.d,darkWood);
 for(let i=0;i<beam.lamps;i++){
  const u=beam.x0+(i+.5)*(beam.x1-beam.x0)/beam.lamps;
  mount('back',u,beam.y0-.015,.03,.12,.015,.09,'#3a2a20');
  mount('back',u,beam.y0-.045,.04,.1,.03,.07,light.lampFace,{glow:true});
 }
 trail(1.85,2.32,back+.17,.36,18,.07,['#a9b78a','#8fa274','#bcc69d']);
}
// --- The mirrors are frameless: a slightly larger backing, and the plate whose front is the face in
// layout.mirrors, in three close tones. The shelf under mirrors 1 and 2 touches the wall.
for(const {x,y,z,w,h,ry,chair:seat} of layout.mirrors){
 const inward=Math.cos(ry),deepest=layout.mirrorDepth,bottom=y-h/2;
 put(x,bottom-.01,z-inward*(deepest+.012)/2,w+.02,h+.02,deepest-.012,'#8d989b');
 [[0,.3,'#b9c6c8'],[.3,.34,'#c4d1d3'],[.64,.36,'#cfdadb']].forEach(([from,share,tone])=>put(x,bottom+h*from,z-inward*.01,w,h*share,.02,tone));
 solid({x,z:z-inward*deepest/2,w:w+.02,d:deepest});
 if(typeof seat!=='number')continue;
 const top=ledge.y1,zc=back+ledge.d/2;
 mount('back',x,top-ledge.h,0,ledge.w,ledge.h-.012,ledge.d-.01,'#6f4c30');
 for(const [s,tone] of [[0,'#a67c50'],[1,'#96703f'],[2,'#ac8357']])mount('back',x,top-.012,s*ledge.d/3,ledge.w,.012,ledge.d/3-.002,tone);
 // On it: a white mug with a small plant, a brown bottle with two sticks, a pair of dark red stands.
 put(x-.3,top,zc,.075,.08,.075,white,{round:true});
 for(let i=0;i<6;i++)put(x-.3+Math.cos(i*2.4)*.035,top+.08+i*.016,zc+Math.sin(i*2.4)*.035,.05,.035,.03,pick(seat===1?['#5c6a86','#737f9b']:leaves),{ry:i*1.3,rz:.3});
 put(x-.19,top,zc+.02,.055,.1,.055,'#6d3518',{round:true});put(x-.19,top+.1,zc+.02,.03,.025,.03,'#3d2415',{round:true});
 for(const s of [-1,1])put(x-.19+s*.014,top+.115,zc+.02,.007,.15,.007,'#c99a63',{rz:-s*.14});
 for(const s of [0,1]){put(x+.2+s*.09,top,zc-.02+s*.05,.07,.012,.07,'#3d1a18');put(x+.2+s*.09,top+.012,zc-.02+s*.05,.05,.1,.035,'#5d2422',{rx:-.12})}
}
// --- The oval lamps: a glowing shell on a brass plate, with the metal tips at both ends.
for(const {x,y} of layout.wallLamps){
 mount('back',x,y-.07,.004,.07,.14,.04,'#c9a564');
 for(const [w,h,out,color] of [[.2,.38,.045,light.lampEdge],[.15,.3,.085,light.lampFace]])
  put(x,y-.02,back+out+.02,w,.04,h,color,{round:true,glow:true,rx:Math.PI/2});
 for(const s of [-1,1])mount('back',x+s*.02,y+s*.165-.02,.07,.05,.04,.02,'#a08a56',{turn:-.6});
 solid({x,z:back+.065,w:.2,d:.13});
}

// The chairs are drawn below at one size and fitted to the size in layout. across, ys and zs are
// pairs [as drawn, in layout] of the matching places along each axis; between two places the parts
// stretch evenly. Round parts stay round.
function fitted(x,z,across,ys,zs){
 const map=(v,[from,to])=>{
  let i=1;while(i<from.length-1&&v>from[i])i++;
  return to[i-1]+(v-from[i-1])*(to[i]-to[i-1])/(from[i]-from[i-1]);
 };
 return (dx,y0,dz,w,h,d,color,more={})=>{
  const k=across[1]/across[0],low=map(y0,ys),high=map(y0+h,ys),rear=map(dz-d/2,zs),fore=map(dz+d/2,zs);
  let wide=w*k,deep=fore-rear;
  if(more.round)wide=deep=Math.min(wide,deep);
  put(x+dx*k,low,z+(rear+fore)/2,wide,high-low,deep,color,more);
 };
}
// --- The cutting chairs: black leather on a round foot, the back toward +z. Drawn 0.70 x 1.10 x 1.08m
// with the seat at 0.5 and the footrest in the first 0.4 of the depth.
function cuttingChair(x,z){
 const {w,d,h,seat,foot}=chair,soft='#2a2c31';
 const at=fitted(x,z,[.7,w],[[0,.5,1.08],[0,seat,h]],[[-.55,-.15,.55],[-d/2,foot-d/2,d/2]]);
 at(0,0,.16,.58,.045,.58,'#15161a',{round:true});at(0,.045,.16,.44,.02,.44,'#4b4e54',{round:true});
 at(0,.065,.16,.2,.22,.2,'#26272b',{round:true});
 at(0,.28,.14,.48,.12,.56,black);at(0,.4,.12,.44,.1,.58,'#33363a');
 for(const s of [-1,1]){
  at(s*.285,.34,.155,.1,.26,.58,black);
  at(s*.285,.6,.13,.12,.055,.62,soft,{rx:.07});
  at(s*.34,.42,.2,.006,.1,.26,'#5b5140');
 }
 at(0,.52,.42,.54,.43,.13,'#24262c',{rx:.13});at(0,.55,.36,.44,.36,.05,soft,{rx:.13});
 at(0,.95,.45,.34,.12,.12,soft,{rx:.13});
 at(-.17,.6,.505,.07,.17,.012,'#4a4d54',{rx:.13});
 at(0,.16,-.4,.34,.05,.26,'#2b2c31');at(0,.2,-.22,.12,.07,.2,'#3a3c41');
}
for(const {x,z} of layout.chairs){cuttingChair(x,z);solid({x,z,w:chair.w,d:chair.d})}
// The older chair 4, for washing: blue-black with thin arms, its back to the room. Drawn 0.70 x 1.10 x 1.05m.
{
 const {x,z,w,d,h}=pieces.chair4,at=fitted(x,z,[.7,w],[[0,1.05],[0,h]],[[-.55,.55],[-d/2,d/2]]),hide='#3c4653',arm='#1b1c20';
 at(0,0,-.08,.52,.04,.52,'#8b8e92',{round:true});at(0,.04,-.08,.1,.3,.1,'#9a9da1',{round:true});
 at(0,.34,-.04,.54,.12,.54,hide);at(0,.46,-.02,.48,.03,.48,'#465160');
 at(0,.52,-.33,.5,.26,.12,hide,{rx:-.14});at(0,.78,-.37,.48,.24,.11,'#465160',{rx:-.14});at(0,.86,-.31,.24,.1,.05,hide,{rx:-.14});
 for(const s of [-1,1]){at(s*.31,.68,-.04,.06,.04,.46,arm);at(s*.31,.4,.12,.05,.28,.05,arm);at(s*.31,.4,-.24,.05,.28,.05,arm)}
 at(0,.16,.4,.34,.04,.2,'#8b8e92');at(0,.18,.24,.06,.18,.2,'#8b8e92');
 solid(pieces.chair4);
}
// The white bowl before mirror 4, on a low wooden stand with a few towels on its lower board.
{
 const p=pieces.bowl4,timber='#a06a3c',bw=p.w*.6,bd=p.d-.06,sides=.17,top=p.h-sides;
 put(p.x,top-.035,p.z,p.w,.035,p.d,'#b87c45');
 for(const sx of [-1,1])for(const sz of [-1,1])put(p.x+sx*(p.w/2-.035),0,p.z+sz*(p.d/2-.035),.045,top-.035,.045,timber);
 put(p.x,.14,p.z,p.w-.02,.025,p.d-.02,timber);put(p.x,top-.1,p.z-p.d/2+.03,p.w-.115,.065,.02,timber);
 for(let i=0;i<3;i++)put(p.x-.16,.165+i*.045,p.z,.24-i*.008,.04,.24-i*.008,i%2?'#dfe3e2':'#ece6d6');
 put(p.x,top,p.z,bw-.06,.03,bd-.06,'#dcdedb');
 for(const s of [-1,1]){put(p.x+s*(bw/2-.015),top,p.z,.03,sides,bd,white);put(p.x,top,p.z+s*(bd/2-.015),bw-.06,sides,.03,white)}
 put(p.x,top+.03,p.z,.06,.006,.06,'#8d9196',{round:true});
 solid(p);
}
// The stool on castors.
{
 const {x,z}=pieces.stool;
 put(x,.5,z,.34,.07,.34,black,{round:true});put(x,.14,z,.045,.36,.045,'#b9bcc0',{round:true});
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5;
  // The legs cross in the middle, each 1mm above the last.
  put(x+Math.cos(a)*.09,.08+i*.001,z+Math.sin(a)*.09,.18,.03,.03,'#a9acb0',{ry:-a});put(x+Math.cos(a)*.165,0,z+Math.sin(a)*.165,.045,.08,.045,black,{ry:-a});
 }
 solid(pieces.stool);
}
// --- The bamboo stand between mirrors 1 and 2, with the coloured glass lamp and a green bottle.
{
 const {x,z,w,d,h}=pieces.bamboo,cane='#7a4526',slat='#94643a';
 for(const sx of [-1,1])for(const sz of [-1,1]){
  put(x+sx*(w/2-.015),0,z+sz*(d/2-.015),.026,h+.05,.026,cane);
  for(const y of [.2,.45,.7])put(x+sx*(w/2-.015),y,z+sz*(d/2-.015),.032,.014,.032,'#5d331b');
 }
 for(const y of [.24,.5,h-.03]){
  for(let i=0;i<4;i++)put(x,y,z+(i-1.5)*(d-.06)/4,w-.05,.016,(d-.06)/4-.006,i%2?slat:'#87582f');
  for(const s of [-1,1])put(x,y+.02,z+s*(d/2-.015),w-.05,.018,.018,cane);
 }
 const lx=x-.06,top=h-.014;
 for(const s of [-1,1])put(lx+s*.13,top,z,.014,.24,.03,'#3a2c26',{rz:-s*.3});
 put(lx,top+.25,z,.34,.014,.03,'#3a2c26');put(lx,top+.19,z,.008,.06,.008,'#3a2c26');
 [[.2,'#5fae94'],[.16,'#7cc3a0'],[.1,'#d9c070']].forEach(([size,color],i)=>put(lx,top+.07+i*.04,z,size,.04,size,color,{round:true,glow:true}));
 put(lx,top,z,.09,.07,.09,'#4c3a30',{round:true});
 for(let i=0;i<9;i++)put(lx+Math.cos(i*2.4)*.11,top+.012+(i%3)*.02,z+Math.sin(i*2.4)*.08,.06,.03,.04,pick(['#8fb07c','#a9c294','#6f9a68']),{ry:i});
 put(x+.14,top,z,.06,.15,.06,'#3f8f57',{round:true});put(x+.14,top+.15,z,.028,.08,.028,'#3f8f57',{round:true});
 put(x+.19,top,z+.07,.05,.06,.03,black);
 solid(pieces.bamboo);
}
// --- The washbasin before mirror 3: a white bowl on a leaning beige stand, and the white unit beside it.
{
 const p=pieces.basin,x=p.x-.17,z=p.z+.02,w=.44,d=.52,rim=p.h;
 put(x,0,z-.03,.32,.05,.4,'#b9a98c');put(x,.02,z-.01,.28,.71,.3,'#d8c9ad',{rx:.14});
 put(x,rim-.2,z,w-.04,.05,d-.04,white);
 for(const s of [-1,1]){put(x+s*(w/2-.02),rim-.19,z,.04,.19,d,white);put(x,rim-.19,z+s*(d/2-.02),w-.08,s<0?.19:.13,.04,white)}
 for(const s of [-1,0,1])put(x+s*.09,rim-.08,z-.15,.07,.09,.1,black);
 put(x+.1,.5,z+.17,.05,.05,.05,'#c3c6c9');
 const u=p.x+.27;
 put(u,0,p.z,.22,.1,.34,'#dcdcd8');put(u,.1,p.z,.2,.6,.26,white);put(u,.16,p.z+.14,.1,.26,.03,black);
 put(u,.7,p.z,.25,.18,.34,white);put(u,.88,p.z,.2,.06,.26,white);put(u,.94,p.z+.02,.15,.02,.18,black);
 for(const s of [-1,0,1])put(u+s*.07,.5,p.z+.155,.014,.3,.014,'#b6b8b6');
 solid(p);
}
// --- The small wooden rack under the clock: plain files, towels and a few plain bottles.
{
 const p=pieces.rack,timber='#a06a3c',face=p.x-p.w/2;
 // The boards stand 4mm out past the posts, so that they share no face.
 for(const sx of [-1,1])for(const sz of [-1,1])put(p.x+sx*(p.w/2-.019),0,p.z+sz*(p.d/2-.019),.03,p.h-.02,.03,timber);
 for(const y of [.06,.42,p.h-.02])put(p.x,y,p.z,p.w,.02,p.d,timber);
 ['#cfd3d6','#8fa6c4','#e7e4da','#b9bfc4','#4d6a9a','#e0d67e','#2b2c30'].forEach((c,i)=>put(p.x,.44,p.z-.24+i*.036,p.w-.08,.25+(i%3)*.02,.028,c));
 for(let i=0;i<4;i++)put(p.x,.44+i*.04,p.z+.15,p.w-.08,.036,.22,i===3?'#e9d27c':'#ece6d6');
 put(p.x,.08,p.z-.03,p.w-.06,.3,.34,'#4a4643');put(p.x,.08,p.z+.2,.2,.24,.06,'#2f8f86');
 bottle(p.x,p.h,p.z+.02,.06,.22,white);bottle(p.x+.02,p.h,p.z+.2,.07,.2,'#4f8fc9');bottle(face+.1,p.h,p.z+.12,.06,.1,white,'#d8d8d2');put(p.x,p.h,p.z-.16,.1,.05,.16,'#5aa6d6');
 solid(p);
}

// --- The street side, as the mirrors in the photographs show it. Its fronts face -z.
{
 // The low cupboard: drawers, an open shelf and doors, with a dark stand of bottles on top.
 const p=pieces.tools,face=p.z-p.d/2,body=(x,y0,w,h,inset,color)=>put(x,y0,face+inset+(p.d-inset)/2,w,h,p.d-inset,color);
 const l=p.x-p.w/2,cut=l+p.w*.62,mid=(l+cut)/2,wide=cut-l;
 body(p.x,0,p.w-.04,.06,.05,darkWood);
 body(mid,.06,wide,.34,.012,orange);body((cut+p.x+p.w/2)/2,.06,p.w-wide,p.h-.09,.012,orange);
 body(mid,.4,wide,.19,.3,'#8a5c33');body(mid,.59,wide,p.h-.62,.012,orange);
 put(l+.01,.4,face+.16,.02,.19,.28,orange);
 put(p.x,p.h-.03,p.z,p.w,.03,p.d,'#e0a661');
 const front1=(x,y0,w,h)=>put(x,y0,face+.006,w,h,.012,'#dfa35d');
 front1(l+wide*.25,.61,wide/2-.02,.18);front1(l+wide*.75,.61,wide/2-.02,.18);front1(mid,.08,wide-.02,.3);
 front1((cut+p.x+p.w/2)/2,.08,p.w-wide-.02,.3);front1((cut+p.x+p.w/2)/2,.4,p.w-wide-.02,.39);
 put(mid-.1,.4,face+.18,.3,.1,.16,'#2f3c56');put(mid+.25,.4,face+.18,.22,.06,.16,'#d6d3cc');
 for(const s of [-1,1])put(l+.4+s*.34,p.h,p.z+.08,.03,.33,.2,'#4a3a30');
 put(l+.4,p.h+.33,p.z+.08,.72,.03,.22,'#5a4638');put(l+.4,p.h+.18,p.z+.16,.66,.05,.02,'#5a4638');
 ['#dfe3e4','#26303c','#5a3a24','#33261f','#b5562a'].forEach((c,i)=>bottle(l+.12+i*.085,p.h+.36,p.z+.06,.065,.2,c,black));
 put(l+.64,p.h+.36,p.z+.08,.22,.14,.02,black,{rx:.25});
 [['#1f2227',.2],['#cfd2d2',.12],['#b0402c',.18],['#2c2d31',.2],['#7d7f83',.13]].forEach(([c,h],i)=>put(l+.14+i*.13,p.h,p.z-.02,.06,h,.06,c));
 // The till: a plain black box.
 put(p.x+.42,p.h,p.z+.04,.42,.13,.26,'#232327',{rz:-.06});
 solid(p);
 // Above it: the picture of pressed leaves and the dark board of cards, both without writing.
 const art=p.x-.1,y=1.55;
 mount('front',art,y,0,.56,.74,.015,'#b9a78d');mount('front',art,y+.03,.015,.5,.68,.003,'#e9ece8');
 for(const [du,dy,n] of [[-.13,.42,4],[.12,.42,5],[-.13,.1,3],[.12,.1,3]]){
  mount('front',art+du,y+dy,.018,.012,.2,.002,'#4e6c86');
  for(let i=0;i<n;i++)for(const s of [-1,1])mount('front',art+du+s*.035,y+dy+.05+i*.15/n,.018,.055,.03,.003+i%2*.001,i%2?'#5d7f9c':'#46657f',{turn:-s*.5});
 }
 mount('front',p.x+.44,1.4,0,.3,.44,.015,'#2c2f3a');
 for(const [du,dy,w,h,c] of [[-.06,.32,.16,.08,'#d9e3e6'],[.02,.17,.17,.11,'#5d9fbd'],[-.09,.04,.07,.09,'#9c3a3a'],[.07,.04,.08,.09,'#9c3a3a'],[.1,.33,.06,.07,'#c9c2b2']])mount('front',p.x+.44+du,1.4+dy,.015,w,h,.003,c);
}
{
 // The large shelf on the right wall, its front facing -x: doors above and below, and three open
 // shelves between, with plain bottles on the street side and dark paper trays on the other. a and b
 // are places along the wall (z), `in0` and `in1` how far behind the front a part starts and ends.
 const p=pieces.cupboard,face=p.x-p.w/2,a0=p.z-p.d/2,b0=p.z+p.d/2,cut=a0+p.d*.38,tone='#d39550',door1='#dba15b';
 const part=(a,b,y0,h,in0,in1,color)=>put(face+(in0+in1)/2,y0,(a+b)/2,in1-in0,h,b-a,color);
 part(a0,b0,0,1.1,.012,p.w,tone);part(a0,b0,1.9,p.h-1.9,.012,p.w,tone);
 part(a0,b0,1.1,.8,p.w-.04,p.w,'#a8713a');
 for(const u of [a0+.015,cut,b0-.015])part(u-.015,u+.015,1.1,.8,.012,p.w-.04,tone);
 const shelves=[1.1,1.37,1.64],half=(cut+b0)/2;
 for(const y of shelves.slice(1))for(const [a,b] of [[a0+.03,cut-.015],[cut+.015,b0-.03]])part(a,b,y-.02,.02,.02,p.w-.04,tone);
 const tones=[['#d9793a','#e9e4da','#cf5a34','#dca56a','#dfe2e0','#dfe2e0','#5f9b57','#8d7fb5','#e9e4da','#d9793a','#c8cdc9'],['#c8cdc9','#6a6f72','#2a2b2f','#e3cfc9','#8e2f47','#8e2f47','#dfe2e0','#dfe2e0','#b9a13f'],['#e6e6e1','#e6e6e1','#2f6fae','#2f6fae','#a9c4b6','#2a2b2f','#e6e6e1','#cf5a34','#cf5a34']];
 shelves.forEach((y,r)=>{
  const list=tones[r],step=(b0-cut-.1)/list.length;
  list.forEach((c,i)=>{const u=cut+.04+(i+.5)*step;part(u-step*.36,u+step*.36,y,.14+((i*7+r)%3)*.025,.1,.18,c)});
  const wide=(cut-a0-.085)/2;
  for(const s of [0,1])for(let i=0;i<3;i++){const u=a0+.04+s*(wide+.01);part(u,u+wide-.01,y+i*.07,.05,.06,.3,(i+s)%2?'#3f4146':'#26272b')}
 });
 const leafDoor=(a,b,y0,h)=>part(a+.006,b-.006,y0+.008,h-.016,0,.012,door1);
 for(const [a,b] of [[a0,cut],[cut,half],[half,b0]]){leafDoor(a,b,1.92,p.h-1.94);leafDoor(a,b,.06,.7)}
 leafDoor(a0,cut,.78,.3);leafDoor(cut,b0,.78,.3);
 solid(p);
 // Old brick over the second blind, and dried flowers hanging between mirror 4 and the right wall
 // (their place is provisional).
 const b=windows.blind2,dried=3.62;
 for(let r=0;r<4;r++)for(let i=0;i<3;i++)mount('front',b.at-.2+i*.2+(r%2?.03:-.03),b.y1+.09+r*.115,0,.185,.1,.02,pick(['#a58a72','#93785f','#b39a82']));
 mount('front',dried,1.75,.01,.02,.3,.02,'#8a7350');
 for(let i=0;i<8;i++)mount('front',dried+((i%3)-1)*.03,1.42+i*.045,.012+(i%2)*.022,.035,.06,.02,pick(['#8a7458','#a58f74','#6f5b46']),{turn:((i%3)-1)*-.3});
}

// --- Windows. Blinds on the street side: bright glass behind white slats.
for(const key of ['blind1','blind2']){
 const {at,w,y0,y1,out}=windows[key],h=y1-y0,count=15;
 mount('front',at,y0,-out-.02,w,h,.02,light.glass,{glow:true});
 mount('front',at,y0+.02,-out,.03,h-.04,.03,'#3a3c40');
 for(let i=0;i<count;i++)mount('front',at,y0+.05+i*(h-.14)/count,-.045,w-.05,.045,.008,'#eef0ee');
 mount('front',at,y1-.07,-.06,w-.045,.05,.05,'#e9e3d2');
 for(const s of [-1,1])mount('front',at+s*(w/2+.02),y0-.04,0,.04,h+.08,.012,'#c9a477');
 mount('front',at,y1,0,w,.04,.012,'#c9a477');mount('front',at,y0-.04,0,w,.04,.02,'#c9a477');
}
// The bay over the sofa: two sashes of patterned glass in black lead, a grey frame, and the plants.
{
 const {at,w,y0,y1,out}=windows.bay,g=-out,frame='#8f9490',bottom=y0+.02,top=y1-.02,h=top-bottom,cols=4,rows=[0,.3,.58,.86,1];
 for(const s of [-1,1]){
  const sw=w/2-.02,mid=at+s*(w/4-.01);
  for(let i=0;i<cols;i++)for(let j=0;j<rows.length-1;j++)
   mount('left',mid+(i+.5-cols/2)*sw/cols,bottom+rows[j]*h,g,sw/cols,(rows[j+1]-rows[j])*h,.01,light.bay[(i*2+j*3+(s>0?1:0))%light.bay.length],{glow:true});
  for(let i=1;i<cols;i++)mount('left',mid+(i-cols/2)*sw/cols,bottom+.04,g+.01,.012,h-.08,.006,black);
  for(const row of rows.slice(1,-1))mount('left',mid,bottom+row*h-.006,g+.016,sw-.04,.012,.004,black);
 }
 for(const u of [at-w/2+.04,at,at+w/2-.04])mount('left',u,bottom,g+.01,.045,h,.03,frame);
 mount('left',at,bottom,g+.012,w-.13,.04,.023,frame);mount('left',at,top-.04,g+.012,w-.13,.04,.023,frame);
 // The thin trim on the wall around the opening.
 for(const s of [-1,1])mount('left',at+s*(w/2+.02),y0,0,.04,y1-y0+.04,.012,'#cda17c');
 mount('left',at,y1,0,w,.04,.012,'#cda17c');
 // Plants from the cabinet's side (larger z) to the corner, and two plain boards among them.
 const x=left-.16,sill=bottom;
 const along=u=>at+w/2-u*w;
 pot(x,sill,along(.1),.17,.17,'#c08a55');plant(x,sill+.17,along(.1),.3,{count:16,sx:.11,sz:.15,leaf:.085});
 pot(x+.02,sill,along(.23),.13,.19,'#b9b4aa');plant(x+.02,sill+.19,along(.23),.62,{count:13,sx:.1,sz:.14,leaf:.15,low:.2,tones:['#4c6b38','#637f45','#5a4d33','#3c5c34']});
 pot(x-.04,sill,along(.34),.12,.22,'#a9aaa8');plant(x-.04,sill+.22,along(.37),.34,{count:15,sx:.1,sz:.2,leaf:.09,low:.5});
 pot(x,sill,along(.46),.15,.1,'#2b2c2e');plant(x,sill+.1,along(.46),.12,{count:10,sx:.1,sz:.13,leaf:.08,low:.2});
 pot(x,sill,along(.66),.16,.13,'#3a3b38');plant(x,sill+.13,along(.66),.1,{count:8,sx:.08,sz:.11,leaf:.07,low:.2});
 pot(x,sill,along(.8),.19,.24,'#e6e1d6');plant(x,sill+.24,along(.8),.56,{count:22,sx:.11,sz:.19,leaf:.055,low:.25,tones:['#2f5733','#3f6b3a','#274a2c']});
 pot(x-.03,sill,along(.92),.16,.18,'#8f8d86');plant(x-.03,sill+.18,along(.92),.6,{count:6,sx:.08,sz:.09,leaf:.13,low:.6,tones:['#8fb05a','#7a9f4c']});
 put(left-.25,sill,along(.68),.012,.24,.34,'#7f2b2c');put(left-.05,sill,along(.55),.03,.1,.62,'#5a3d28');
 // The old beam above, with ivy over it in two places.
 mount('left',at-.1,y1+.28,0,2.3,.18,.13,darkWood);
 for(const u of [at-.75,at+.25]){trail(left+.15,y1+.5,u,.5,18,.07);put(left+.07,y1+.46,u,.16,.03,.2,leaves[0])}
}
// The grid window beside the stone wall: sky, a pale street and green close to the glass.
{
 const {at,w,y0,y1,out}=windows.grid,h=y1-y0,[sky,street,green]=light.view;
 // The view is a closed box behind the opening, its sides in the same bands, so that from any side
 // no dark background shows past its edge.
 const reach=.5,side=w/2+.6;
 for(const [a,b,color] of [[y0-.4,y0+.45,green],[y0+.45,y0+.8,street],[y0+.8,y1+.4,sky]]){
  mount('back',at,a,-out-reach,side*2,b-a,.02,color,{glow:true});
  for(const s of [-1,1])mount('back',at+s*(side+.01),a,-out-reach,.02,b-a,reach,color,{glow:true});
 }
 mount('back',at,y0-.42,-out-reach,side*2,.02,reach,green,{glow:true});mount('back',at,y1+.4,-out-reach,side*2,.02,reach,sky,{glow:true});
 // A shrub outside: thin stems, the leaves thicker toward the bottom.
 for(const [du,lean,tall] of [[-.25,.15,.75],[-.05,-.1,.9],[.2,.12,.6]])put(at+du,y0,back-out-.2,.014,tall,.014,'#7d7a5c',{rz:lean});
 for(let i=0;i<34;i++){const v=rand();put(at+(rand()-.5)*w,y0+.02+v*v*.9,back-out-.08-rand()*.2,.11,.06,.016,pick(['#7f9f4f','#a3ba62','#5f8048','#8fab7a']),{rz:rand()*3,ry:(rand()-.5)})}
 for(const s of [-1,1])mount('back',at+s*(w/2-.045),y0+.02,-out,.05,h-.04,.04,black);
 for(const y of [y0+.02,y1-.07])mount('back',at,y,-out,w-.14,.05,.04,black);
 for(let i=1;i<5;i++)mount('back',at-w/2+.07+i*(w-.14)/5,y0+.07,-out+.01,.012,h-.14,.012,black);
 for(let i=1;i<7;i++)mount('back',at,y0+.07+i*(h-.14)/7,-out+.022,w-.14,.012,.008,black);
 // The rolled white shade and its chain, and the pale wooden trim.
 mount('back',at,y1-.3,-.06,w-.05,.28,.02,'#efece2');mount('back',at,y1-.33,-.065,w-.05,.03,.03,'#dcd5c4');
 mount('back',at+w/2-.06,y0+.35,-.03,.008,h-.7,.008,'#d9cfae');
 for(const s of [-1,1])mount('back',at+s*(w/2+.025),y0-.05,0,.05,h+.1,.05,'#cda06c');
 mount('back',at,y1,0,w,.05,.05,'#cda06c');mount('back',at,y0-.05,0,w,.05,.08,'#dcc294');
}
// --- The stone wall around that window, laid in courses, with two wooden shelves and the large one above.
{
 const {at,w,y0,y1}=windows.grid,l=stone.x-stone.w/2,r=stone.x+stone.w/2,open=[at-w/2-.05,at+w/2+.05];
 const tones=['#ad9781','#9a8571','#bba690','#8f7b68','#a8917a','#b09c8a'];
 const clear=(a,b)=>a[1]-a[0]>.01&&mount('back',(a[0]+a[1])/2,b[0],0,a[1]-a[0],b[1]-b[0],.012,'#5f5347');
 clear([l,open[0]],[0,room.ceiling]);clear([open[1],r],[0,room.ceiling]);clear(open,[0,y0-.05]);clear(open,[y1+.05,room.ceiling]);
 for(let y=.01,n=0;y<room.ceiling-.04;n++){
  const h=Math.min([.17,.1,.2,.13,.08,.18][n%6],room.ceiling-y),inWindow=y+h>y0-.05&&y<y1+.05;
  for(const [a,b] of inWindow?[[l,open[0]],[open[1],r]]:[[l,r]]){
   for(let u=a;u<b-.01;){
    let end=Math.min(u+.16+rand()*.36,b);if(b-end<.12)end=b;
    // Uneven stones: each a little lower and shorter than its place, by its own amount.
    const less=.01+rand()*.022;
    mount('back',(u+end)/2,y+less/3,.012,end-u-.01-less*.6,h-less,.014+rand()*.026,pick(tones));
    u=end;
   }
  }
  y+=h;
 }
 const s0=open[1],room1=r-s0,board='#c9803f';
 const shelf=(u0,u1,y,d)=>{
  mount('back',(u0+u1)/2,y,0,u1-u0,.035,d,board);
  for(const u of [u0+.08,u1-.08])mount('back',u,y-.1,0,.04,.1,d*.6,'#a9662f');
 };
 // 1.155: clear of the courses, whose stones start at up to 1.151 here.
 shelf(s0+.05,s0+.67,1.155,.2);shelf(s0+.22,r-.04,1.5,.2);
 mount('back',(s0+r)/2+.03,2.12,.012,room1-.066,.04,stone.d-.012,board);mount('back',(s0+r)/2+.03,2.16,.012,room1-.066,.34,stone.d-.032,'#d39550');
 const on=(u,y,w,h,c)=>mount('back',s0+u,y,.06,w,h,.07,c);
 // Lower shelf: a plain dark plate, tubes and a box. Upper: a plain cream plate and plain bottles.
 mount('back',s0+.2,1.19,.07,.28,.025,.09,white);mount('back',s0+.17,1.215,.1,.2,.12,.012,black);
 on(.35,1.19,.045,.2,'#2c2d31');on(.42,1.19,.045,.2,'#2c2d31');on(.53,1.19,.06,.18,'#45474c');
 mount('back',s0+.32,1.56,.045,.3,.18,.012,'#d9cfae');mount('back',s0+.41,1.585,.057,.03,.12,.002,'#b5603f');
 for(const [u,h,c] of [[.53,.17,'#9fd0bd'],[.59,.18,'#9fd0bd'],[.65,.19,'#9fd0bd'],[.72,.19,'#5d1f28'],[.8,.2,'#b9b4b6'],[.87,.21,'#b9b4b6']]){on(u,1.535,.045,h*.78,c);mount('back',s0+u,1.535+h*.78,.08,.02,h*.22,.025,'#e4e2dc')}
 trail(s0+.1,2.1,back+.16,.5,10,.025,['#b4bba6','#c6ccb8']);
 solid(stone);
}

// --- Counter: the wooden desk, the dark screen on its back end and a small tray.
{
 const {x,z,w,d,h}=counter;
 put(x,.06,z,w-.02,h-.1,d-.02,'#b87c45');put(x,0,z,w-.08,.06,d-.08,darkWood);put(x,h-.04,z,w,.04,d,'#c98d52');
 for(const s of [-1,1])for(let i=0;i<4;i++)put(x+s*(w/2-.006),.1,z+(i-1.5)*(d-.06)/4,.008,h-.18,(d-.06)/4-.02,'#c2864c');
 put(x,.1,z+d/2-.006,w-.08,h-.18,.008,'#c2864c');
 put(tv.x,h,tv.z,.2,.015,.12,black);put(tv.x,h+.015,tv.z,.05,.05,.04,black);
 put(tv.x,h+.06,tv.z,tv.w,tv.h,tv.d-.03,'#17181b');put(tv.x,h+.08,tv.z+(tv.d-.03)/2+.001,tv.w-.04,tv.h-.04,.002,'#2b3138');
 put(x,h,z-.45,.3,.018,.14,'#2c2d31');
 solid(counter);
}

// --- Waiting place: the three-seat sofa in a wooden frame. Its cloth is cream with a green band and
// orange lines, and small flowers and leaves in a row between them.
{
 const {x,z,w,d,h,seat}=sofa,frame='#b5692f',cream='#ece0bd',green='#4f8266',gold='#e0bd62',rust='#d1814b',rear=x-w/2,nose=x+w/2;
 for(const s of [-1,1]){
  const u=z+s*(d/2-.04);
  put(x,.56,u,w,.05,.075,frame);put(nose-.06,0,u,.07,.56,.06,frame);put(rear+.08,0,u,.07,.56,.06,frame);put(x,.26,u,w-.16,.06,.05,frame);
 }
 put(x,.22,z,w-.14,.07,d-.16,frame);
 const wide=(d-.16)/3;
 // The cloth's pattern for one cushion of the given length. print(v,du,level,l,w,color,turn,round)
 // lays one thin piece: v is its middle along the stripes, du across them, l its length along them,
 // and a higher level lies on top.
 const pattern=(length,print)=>{
  const count=3,step=length/count;
  print(length/2,0,0,length,.14,green);
  for(const s of [-1,1]){
   print(length/2,s*.1,0,length,.022,rust);print(length/2,s*.315,0,length,.016,rust);
   print(length/2,s*.208,0,length,.008,green);
  }
  for(let j=0;j<count;j++){
   const v=(j+.5)*step;
   // On the green band a pale round patch with an orange bud over two leaves.
   print(v,0,1,.112,.112,gold,0,true);print(v+.016,0,2,.04,.026,rust);
   for(const s of [-1,1])print(v-.016,s*.021,3,.042,.016,green,s*.75);
   // On each stem a flower of four petals, two crossed pieces, with a yellow middle, and a leaf
   // below it, left and right in turn.
   for(const s of [-1,1]){
    const side=s*(j%2?-1:1);
    print(v+.02,s*.208,1,.078,.028,green);print(v+.02,s*.208,2,.028,.078,green);print(v+.02,s*.208,3,.026,.026,gold);
    print(v-.052,s*.208+side*.034,1,.062,.028,green,side*.75);
   }
  }
 };
 for(let i=0;i<3;i++){
  const u=z+(i-1)*wide,cw=wide-.015,bx=rear+.2,sx=(rear+.28+nose-.04)/2,sd=nose-.04-rear-.28;
  // Back cushion, rounded at the top; the cloth's pattern stands a few millimetres proud.
  put(bx,seat-.06,u,.16,h-seat,cw,cream);put(bx,h-.06,u,.15,.03,cw-.06,cream);put(bx,h-.03,u,.14,.02,cw-.16,cream);put(bx,h-.01,u,.13,.01,cw-.3,cream);
  const face=bx+.08,bh=h-seat-.09;
  pattern(bh,(v,du,level,l,w,color,turn=0,round=false)=>{
   const out=face+.0015+level*.0015,y=seat+.02+v;
   if(round)put(out,y-.0015,u+du,l,.003,w,color,{round,rz:Math.PI/2});
   else put(out,y-l/2,u+du,.003,l,w,color,{rx:turn});
  });
  // Seat cushion, the same stripes running to the front.
  put(sx,.29,u,sd,seat-.29,cw,cream);
  pattern(sd-.02,(v,du,level,l,w,color,turn=0,round=false)=>
   put(sx+sd/2-.01-v,seat+level*.0015,u+du,l,.003,w,color,{round,ry:turn}));
  put(nose-.039,.3,u,.003,seat-.31,.14,green);
  for(const s of [-1,1])put(nose-.039,.3,u+s*.1,.003,seat-.31,.022,rust);
 }
 solid(sofa);
}
// The glass cabinet: a wooden frame with open sides, a dark back, pale shelves and small plain things.
{
 const p=pieces.cabinet,timber='#a3602f',l=p.x-p.w/2,r=p.x+p.w/2;
 put(p.x,0,p.z,p.w,.1,p.d,timber);put(p.x,p.h-.1,p.z,p.w,.07,p.d,timber);put(p.x+.0,p.h-.03,p.z,p.w-.06,.03,p.d-.06,'#8a4d24');
 put(l+.01,.1,p.z,.02,p.h-.2,p.d-.02,'#6d5240');
 for(const sz of [-1,1]){put(r-.02,.1,p.z+sz*(p.d/2-.02),.04,p.h-.2,.04,timber);put(l+.04,.1,p.z+sz*(p.d/2-.02),.04,p.h-.2,.04,timber)}
 put(r-.018,.72,p.z,.03,.09,p.d-.08,timber);put(r-.002,.755,p.z,.003,.02,.12,'#4b3a22');
 const shelves=[.1,.42,.81,1.12,1.45];
 for(const y of shelves.slice(1))put(p.x,y-.012,p.z,p.w-.09,.012,p.d-.05,'#bcd0cc');
 const things=[['#d9dcd8','#e4c64f','#e9e6de'],['#a9c64f','#e9e6de','#d9dcd8'],['#33353a','#7fb9c4','#e9e6de'],['#b5433a','#e0b23e','#4f7fae'],['#b9a13f','#d98f7f','#6a4a34']];
 shelves.forEach((y,i)=>things[i].forEach((c,j)=>put(p.x+(j%2?.05:-.02),y,p.z+(j-1)*.14,.07,i===3?.05:.1+((i+j)%3)*.05,i===3?.1:.07,c)));
 solid(p);
}
// The round table with a white mug.
{
 const p=pieces.table;
 put(p.x,p.h-.03,p.z,p.w,.03,p.d,'#33211c',{round:true});put(p.x,.03,p.z,.05,p.h-.06,.05,'#33211c',{round:true});put(p.x,0,p.z,.26,.03,.26,'#33211c',{round:true});
 put(p.x-.05,p.h,p.z+.03,.1,.11,.1,white,{round:true});put(p.x-.05,p.h+.11,p.z+.03,.1,.008,.1,'#2c3350',{round:true});
 solid(p);
}
// The coat stand in the corner: a turned post with pegs at two heights.
{
 const p=pieces.coat,timber='#c98a45';
 put(p.x,.05,p.z,.05,p.h-.13,.05,timber,{round:true});
 for(const [y,size] of [[.5,.07],[.95,.065],[1.3,.07],[p.h-.1,.085]])put(p.x,y,p.z,size,.05,size,timber,{round:true});
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.5,c=Math.cos(a),s=Math.sin(a);
  put(p.x+c*.1,.03,p.z+s*.1,.2,.035,.035,timber,{ry:-a,rz:-.18});
  put(p.x+c*.08,1.52+(i%2)*.08,p.z+s*.08,.17,.024,.024,timber,{ry:-a,rz:.5});
  put(p.x+c*.06,.72,p.z+s*.06,.12,.022,.022,timber,{ry:-a,rz:.3});
 }
 solid(p);
}
// The stand with the plain colour boards, in front of the grid window.
{
 const u=windows.grid.at+.15,z=back+.19;
 for(const s of [-1,1]){put(u+s*.16,0,z,.018,.62,.018,black);put(u+s*.16,.62,z-.02,.25,.36,.014,white,{rx:-.12})}
 put(u,.6,z+.01,.4,.025,.05,'#b5692f');
 for(const s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++)put(u+s*.16-.075+i*.05,.7+j*.085,z-.012-(j-1)*.01,.026,.045,.006,['#2b2422','#4a3428','#6b4a34'][j],{rx:-.12});
}

// --- Build the instanced meshes.
const place=new T.Object3D();
for(const [key,items] of Object.entries(parts)){
 const [shape,finish]=key.split('@'),mesh=new T.InstancedMesh(shapes[shape],finishes[finish],items.length);
 mesh.name=key;
 items.forEach(([x,y,z,w,h,d,rx,ry,rz,color],i)=>{
  place.position.set(x,y,z);place.rotation.set(rx,ry,rz);place.scale.set(w,h,d);place.updateMatrix();
  mesh.setMatrixAt(i,place.matrix);mesh.setColorAt(i,new T.Color(color));
 });
 scene.add(mesh);
}
// Nothing here casts a shadow: town.js draws the sun's shadow map once and turns automatic updates
// off, so a shadow-casting light here would never get its map drawn.
scene.add(new T.HemisphereLight(light.sky,light.ground,light.hemisphere));
const lamp=new T.DirectionalLight(light.fill,light.fillStrength);lamp.position.set(-3,6,4);scene.add(lamp);
// Three point lights at most: the bay window and two wall lamps.
for(const [color,strength,x,y,z,reach] of [
 [light.window,light.windowStrength,left+.9,1.7,windows.bay.at,4.5],
 ...layout.wallLamps.slice(0,2).map(l=>[light.bulb,light.bulbStrength,l.x,l.y,back+.45,4])
]){const bulb=new T.PointLight(color,strength,reach,2);bulb.position.set(x,y,z);scene.add(bulb)}
// The same 0.24m clearance as walking outside.
const margin=.24;
function canWalk(x,z){
 if(x<left+margin||x>right-margin||z<back+margin||z>front-margin)return false;
 return !solids.some(s=>Math.abs(x-s.x)<s.w/2+margin&&Math.abs(z-s.z)<s.d/2+margin);
}
return {
 shop:'SISTER',name:'SISTERの店内',scene,canWalk,floor:0,
 // Eye height and walking speed (m/s) as in PISOLA.
 eye:1.6,speed:2.8,
 spawn:[door.x,front-layout.spawn.inside,layout.spawn.yaw,layout.spawn.pitch],
 // "出る" is offered within 1.4m of this point just inside the door.
 exit:[door.x,front-.5],
 // For the plan on the review page, and for the mirrors in S3.
 layout
};
})();
