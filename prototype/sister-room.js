// SISTER's interior, stage S2 (#45), rebuilt from photographs of the shop in the same box-built style
// as the town. First part: the room, the mirrors, the back-right door with its turning steps, and a
// plain box where each of the other pieces will stand, so that the plan can be agreed before the
// details. It is its own scene: while the walker is inside only this is drawn, never the town. Local
// coordinates are metres with the floor at y=0 and the origin in the middle of the room; as in
// town.js the front wall, which holds the entrance, faces the positive Z axis, so seen from the
// street the entrance is on the left (negative x). Nothing here carries text.
const sisterRoom=(()=>{
const T=THREE;
// Every place and size is here: change a number and the boxes, the walking limits and the mirrors
// follow. x and z are a box's centre, w its size across (x), d its size deep (z), h its height, y0
// and y1 its bottom and top. The shop has not been measured, so all of them are provisional.
// "Not in the photographs" marks what was settled without one, to correct here once it is known.
const layout={
 // Inside measurements: wider than the 8m facade (the room is its own scene) to hold three full
 // cutting bays, the small mirror and basin, and the back steps. The ceiling is not in the photographs.
 room:{width:8.6,depth:5.4,ceiling:2.8},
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
 sofa:{x:-3.85,z:-.6,w:.9,d:2.3,h:.85,seat:.42},
 // One size for the three chairs, footrest included. They face the back wall; `foot` is how much of
 // d the footrest takes, on the mirror side.
 chair:{w:.7,d:1.1,h:1.05,seat:.5,foot:.4},
 chairs:[{x:-.85,z:-1.5},{x:.45,z:-1.5},{x:1.75,z:-1.5}],
 // The reflecting faces, for the shop's site in S3: x, y and z are the centre of the face itself, w
 // and h its size, and ry the turn of a plane that lies on it (a PlaneGeometry faces +z at 0). So a
 // picture 1mm in front of mirror m goes to x+sin(ry)*.001, y, z+cos(ry)*.001. `wall` sets z and ry
 // below, and chair is the seat in front (an index in chairs, or 'chair4'). The first four are one
 // size, as in the photographs; mirror 4 is not in them.
 mirrors:[
  {id:'mirror1',wall:'back',x:-.85,y:1.35,w:.75,h:1.1,chair:0},
  {id:'mirror2',wall:'back',x:.45,y:1.35,w:.75,h:1.1,chair:1},
  {id:'mirror3',wall:'back',x:1.75,y:1.35,w:.75,h:1.1,chair:2},
  {id:'small',wall:'back',x:2.85,y:1.35,w:.75,h:1.1,chair:null},
  {id:'mirror4',wall:'front',x:3.45,y:1.35,w:.8,h:1.1,chair:'chair4'}
 ],
 // How far the faces stand from the wall.
 mirrorDepth:.03,
 // The old-timber shelf under mirrors 1 to 3: w across, d deep, its top at y1.
 ledge:{w:.82,d:.2,h:.04,y1:.78},
 // Two wooden steps and the board in front of the door, turning round the back-right corner. They
 // fill x0 to the right wall and the back wall to z1, and cannot be climbed. `rise` is one step;
 // noses are the front edges, left end first, of the second step and of the door's board (the first
 // step fills the whole place).
 steps:{x0:3.25,z1:-1.6,rise:.16,noses:[[[3.25,-2.21],[4.3,-1.63]],[[3.7,-2.7],[4.15,-1.72]]]},
 // Always shut, on the right wall at the top of the steps. z is its middle; w is along the wall.
 backDoor:{z:-2.2,w:.8,h:1.95},
 // What stands on the floor and is walked round.
 pieces:{
  basin:{x:2.8,z:-2.4,w:.8,d:.6,h:.9}, // The white bowl, its stand and the white unit beside it.
  bamboo:{x:1.1,z:-2.55,w:.46,d:.3,h:.8},
  stool:{x:-1.52,z:-2.45,w:.4,d:.4,h:.6},
  rack:{x:4.125,z:-1.2,w:.35,d:.6,h:.8}, // Under the clock.
  register:{x:-1.75,z:2.4,w:.6,d:.6,h:.9}, // Not in the photographs.
  tools:{x:.25,z:2.475,w:1.4,d:.45,h:.85}, // This and the next are seen only in the mirrors.
  cupboard:{x:2.25,z:2.475,w:1.3,d:.45,h:2.5},
  chair4:{x:3.45,z:1.5,w:.7,d:1.1,h:1.05}, // Its direction is not certain from the photographs.
  cabinet:{x:-4.075,z:.875,w:.45,d:.55,h:1.9}, // A wall to its left in the photograph is left out.
  table:{x:-3.55,z:.85,w:.4,d:.4,h:.5},
  coat:{x:-4.05,z:-2.45,w:.4,d:.4,h:1.8}
 },
 // The stone wall behind the waiting place; d is how far its wooden shelves reach.
 stone:{x:-3.3,w:2,d:.25},
 // Windows: the bay over the sofa (left wall, `out` deep), the grid window beside the stone, and two
 // with blinds on the street side, seen only in the mirrors.
 windows:{
  bay:{wall:'left',at:-.6,w:2,y0:.9,y1:2,out:.35},
  grid:{wall:'back',at:-3.35,w:.9,y0:.9,y1:2.3},
  blind1:{wall:'front',at:-.85,w:.6,y0:.85,y1:2.2},
  blind2:{wall:'front',at:1.27,w:.5,y0:.85,y1:2.2}
 }
};
const {room,door,counter,tv,sofa,chair,steps,backDoor,pieces,stone}=layout;
const right=room.width/2,left=-right,front=room.depth/2,back=-front;
counter.z=back+counter.d/2;
Object.assign(tv,{x:counter.x,z:back+.08+tv.d/2,y0:counter.h});
Object.assign(backDoor,{x:right,y0:3*steps.rise});
stone.z=back+stone.d/2;
for(const m of layout.mirrors)
 Object.assign(m,m.wall==='back'?{z:back+layout.mirrorDepth,ry:0}:{z:front-layout.mirrorDepth,ry:Math.PI});
const scene=new T.Scene();
scene.background=new T.Color('#2a2522');
// Boxes are collected here and drawn at the end as one instanced mesh.
const parts=[];
// A box standing on y0 (its bottom), centred on x and z: w across, h high, d deep.
const put=(x,y0,z,w,h,d,color,{rx=0,ry=0,rz=0}={})=>parts.push([x,y0+h/2,z,w,h,d,rx,ry,rz,color]);
// Places the walker goes around: centre x, z and size w (across), d (deep).
const solids=[];
const solid=({x,z,w,d})=>solids.push({x,z,w,d});
// Measure clearance from the face of each wall fitting.
function fitting(x,y0,z,w,h,d,color){
 put(x,y0,z,w,h,d,color);
 solid({x,z,w,d});
}

// --- The shell. The floor is in tiles of two tones, so that walking over it shows.
const across=Math.round(room.width/.6),deep=Math.round(room.depth/.6),tileW=room.width/across,tileD=room.depth/deep;
for(let i=0;i<across;i++)for(let j=0;j<deep;j++)
 put(left+(i+.5)*tileW,-.1,back+(j+.5)*tileD,tileW,.1,tileD,(i+j)%2?'#a9825f':'#b18a66');
const wall='#ddd2c4',wood='#8a5b3a',pale='#e9e1d5',plain='#c9b191';
put(0,room.ceiling,0,room.width+.2,.1,room.depth+.2,'#eee8de');
for(const side of [-1,1]){
 put(side*(right+.05),0,0,.1,room.ceiling,room.depth+.2,wall);
 put(0,0,side*(front+.05),room.width,room.ceiling,.1,wall);
}
fitting(door.x,0,front,door.width,door.height,.06,wood);
fitting(door.x,.9,front-.03,door.width-.5,1.2,.02,'#d9dcd2');

// --- The back-right steps (unwalkable). Each level is laid in strips that stop short of its slanting
// front edge, and one board along the edge closes them.
{
 const {x0,z1,rise,noses}=steps,board=.07,tread='#8a5a3a',riser='#c98f55';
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
}
// --- The closed door on the right wall: a dark frame, frosted glass behind a slanting lattice above,
// a wooden panel below and the lever on the mirror side.
{
 const {x,y0,z,w,h}=backDoor,dark='#4f2f1c',leaf='#7a4a28',lead='#2b2a2c';
 put(x-.01,y0,z,.04,h+.07,w+.14,dark);
 fitting(x-.025,y0,z,.05,h,w,leaf);
 const glass={z,w:w-.24,y0:y0+.86,y1:y0+h-.12};
 put(x-.053,glass.y0,z,.01,glass.y1-glass.y0,glass.w,'#b9c6cf');
 put(x-.053,y0+.14,z,.01,.56,glass.w,'#6b3f22');
 // Lattice: two sets of lines, each `slope` up for 1 across, cut at the edges of the glass.
 const slope=1.7,gap=.19,mid=(glass.y0+glass.y1)/2,half=(glass.y1-glass.y0)/2,reach=half+slope*glass.w/2;
 for(const side of [-1,1])for(let c=-Math.floor(reach/gap)*gap;c<reach;c+=gap){
  // The line y = c + side*slope*u for u within the glass.
  const a=(-half-c)/(side*slope),b=(half-c)/(side*slope);
  const u0=Math.max(-glass.w/2,Math.min(a,b)),u1=Math.min(glass.w/2,Math.max(a,b));
  if(u1-u0<.01)continue;
  const u=(u0+u1)/2,v=c+side*slope*u,length=(u1-u0)*Math.hypot(1,slope);
  put(x-(side>0?.06:.063),mid+v-.006,z+u,.006,.012,length,lead,{rx:-side*Math.atan(slope)});
 }
 put(x-.06,y0+.84,z-w/2+.06,.02,.2,.05,'#b9b2a4');
 put(x-.09,y0+.96,z-w/2+.11,.02,.02,.13,'#d8d3c8');
}

// --- Counter and sofa.
put(counter.x,0,counter.z,counter.w,counter.h,counter.d,'#b9875a');solid(counter);
put(tv.x,tv.y0,tv.z,tv.w,tv.h,tv.d,'#242428');
put(sofa.x,0,sofa.z,sofa.w,sofa.seat,sofa.d,'#b98f8a');
put(sofa.x-sofa.w/2+.1,sofa.seat,sofa.z,.2,sofa.h-sofa.seat,sofa.d,'#a97d78');
solid(sofa);

// --- The cutting chairs: the footrest towards the mirror (back wall), the backrest away from it.
for(const {x,z} of layout.chairs){
 const rear=z+chair.d/2,seatD=chair.d-chair.foot,seatZ=rear-seatD/2;
 put(x,0,seatZ,chair.w*.7,chair.seat-.14,seatD*.7,'#3a3a3e');
 put(x,chair.seat-.14,seatZ,chair.w,.14,seatD,'#26262a');
 put(x,chair.seat,rear-.07,chair.w-.2,chair.h-chair.seat,.14,'#26262a');
 for(const side of [-1,1])put(x+side*(chair.w/2-.05),chair.seat,seatZ,.1,.2,seatD,'#2f2f34');
 put(x,.12,z-chair.d/2+chair.foot/2,chair.w*.6,.08,chair.foot,'#55555b');
 solid({x,z,w:chair.w,d:chair.d});
}
// --- The mirrors are frameless: a slightly larger backing, and the plate whose front is the face in
// layout.mirrors. The shelf under mirrors 1 to 3 touches the wall.
for(const {x,y,z,w,h,ry,chair:seat} of layout.mirrors){
 const inward=Math.cos(ry),deepest=layout.mirrorDepth;
 put(x,y-h/2-.01,z-inward*(deepest+.012)/2,w+.02,h+.02,deepest-.012,'#8d989b');
 put(x,y-h/2,z-inward*.01,w,h,.02,'#c3d2d6');
 solid({x,z:z-inward*deepest/2,w:w+.02,d:deepest});
 if(typeof seat==='number'){
  const {w:lw,d,h:lh,y1}=layout.ledge;
  fitting(x,y1-lh,back+d/2,lw,lh,d,'#9a7048');
 }
}

// --- Plain boxes for the pieces still to be made, and plates for the stone wall and the windows.
for(const p of Object.values(pieces)){put(p.x,0,p.z,p.w,p.h,p.d,p===pieces.basin?'#efeee9':plain);solid(p)}
put(stone.x,0,back+.02,stone.w,room.ceiling,.04,'#9c8a78');
solid(stone);
for(const {wall:side,at,w,y0,y1} of Object.values(layout.windows)){
 if(side==='left')put(left+.01,y0,at,.02,y1-y0,w,pale);
 else fitting(at,y0,side==='back'?back+.045:front-.01,w,y1-y0,side==='back'?.03:.02,pale);
}

const place=new T.Object3D(),mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),parts.length);
parts.forEach(([x,y,z,w,h,d,rx,ry,rz,color],i)=>{
 place.position.set(x,y,z);place.rotation.set(rx,ry,rz);place.scale.set(w,h,d);place.updateMatrix();
 mesh.setMatrixAt(i,place.matrix);mesh.setColorAt(i,new T.Color(color));
});
scene.add(mesh);
// Plain, even light until the two lightings are compared. Nothing casts a shadow: town.js draws the
// sun's shadow map once and turns automatic updates off, so a shadow-casting light here would never
// get its map drawn.
scene.add(new T.HemisphereLight(0xfffaf2,0xe6dccf,2.6));
const lamp=new T.DirectionalLight(0xfff0dc,.7);lamp.position.set(2,6,4);scene.add(lamp);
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
