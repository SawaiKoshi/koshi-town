// SISTER's interior, stage S1 (#40): only the room, the entrance, the counter, the three cutting
// chairs with their mirrors, the sofa and the back stairs with the closed door, as plain boxes. S2
// rebuilds the details. It is its own scene: while the walker is inside only this is drawn, never
// the town. Local coordinates are metres with the floor at y=0 and the origin in the middle of the
// room; as in town.js the front wall, which holds the entrance, faces the positive Z axis, so seen
// from the street the entrance is on the left (negative x).
const sisterRoom=(()=>{
const T=THREE;
// Every place and size is here: change a number and the boxes, the walking limits and the marks
// follow. x and z are a box's centre, w its size across (x), d its size deep (z), h its height. The
// shop has not been measured, so all of them are provisional.
const layout={
 // Inside measurements: wider than the 8m facade (the room is its own scene) to hold three full
 // cutting bays, the small mirror and basin, and the back stairs.
 room:{width:8.6,depth:5.4,ceiling:2.8},
 // The facade door's size and distance from the left wall (1.07m inside the 8m facade).
 door:{x:-3.23,width:1.35,height:2.38},
 // Where the walker comes in: metres from the front wall, turned right toward the chairs and stairs.
 spawn:{inside:1,yaw:-.68,pitch:-.12},
 // Its back end touches the back wall; the way through to the chairs is on the entrance side.
 counter:{x:-2.05,w:.5,d:2,h:1},
 // Its back to the left wall, facing right (0.9m deep across x, 2.3m wide along z).
 sofa:{x:-3.85,z:-.6,w:.9,d:2.3,h:.85,seat:.42},
 // One size for the three chairs, footrest included. They face the back wall; `foot` is how much of
 // d the footrest takes, on the mirror side.
 chair:{w:.7,d:1.1,h:1.05,seat:.5,foot:.4},
 chairs:[{x:-.85,z:-1.5},{x:.45,z:-1.5},{x:1.75,z:-1.5}],
 // On the back wall, from y0 up to y1. All three cutting mirrors share the same size. Plain plates.
 mirrors:[{x:-.85,w:1.1,y0:.6,y1:2.2},{x:.45,w:1.1,y0:.6,y1:2.2},{x:1.75,w:1.1,y0:.6,y1:2.2}],
 // Three wooden steps at the back-right corner leading up to the closed door on the back wall.
 // The walker cannot climb the steps.
 stairs:{x:3.85,w:.9,d:.9,steps:3,stepH:.16},
 // Always shut, set on the back wall at the top of the stairs.
 backDoor:{w:.8,h:2,d:.06},
 // Room kept for what S2 adds: a faint mark on the floor, walked over for now. The window and the
 // small mirror marks sit on the walls, and the TV mark sits on the countertop.
 reserved:{
  register:{x:-1.75,z:2.4,w:.6,d:.6},
  tools:{x:.55,z:2.475,w:3.4,d:.45},
  chair4:{x:3.45,z:1.5,w:.7,d:1.1},
  mirror4:{x:3.45,z:2.66,w:.8,d:.08},
  smallMirror:{x:2.85,z:-2.685,w:.7,d:.03,y0:.9,y1:1.9},
  basin:{x:2.85,z:-2.4,w:.6,d:.6},
  stoneShelf:{x:-3.3,z:-2.525,w:2,d:.35},
  window:{x:-4.3,z:-.6,w:.04,d:2,y0:1,y1:2},
  tv:{w:.4,d:.3} // Footprint on the back end of the countertop.
 }
};
const {room,door,counter,sofa,chair,stairs,backDoor,reserved}=layout;
const right=room.width/2,left=-right,front=room.depth/2,back=-front;
counter.z=back+counter.d/2;
stairs.z=back+stairs.d/2;
Object.assign(backDoor,{x:stairs.x,z:back,y0:stairs.steps*stairs.stepH});
Object.assign(reserved.tv,{x:counter.x,z:back+reserved.tv.d/2,y0:counter.h,y1:counter.h+.012});
const scene=new T.Scene();
scene.background=new T.Color('#2a2522');
// Boxes are collected here and drawn at the end as one instanced mesh.
const parts=[];
// A box standing on y0 (its bottom), centred on x and z: w across, h high, d deep.
const put=(x,y0,z,w,h,d,color)=>parts.push([x,y0+h/2,z,w,h,d,color]);
// Places the walker goes around: centre x, z and size w (across), d (deep).
const solids=[];
const solid=({x,z,w,d})=>solids.push({x,z,w,d});
// Measure clearance from the face of each wall fitting, including the glass and mirror frames.
function fitting(x,y0,z,w,h,d,color){
 put(x,y0,z,w,h,d,color);
 solid({x,z,w,d});
}

// --- The shell. The floor is in tiles of two tones, so that walking over it shows.
const across=Math.round(room.width/.6),deep=Math.round(room.depth/.6),tileW=room.width/across,tileD=room.depth/deep;
for(let i=0;i<across;i++)for(let j=0;j<deep;j++)
 put(left+(i+.5)*tileW,-.1,back+(j+.5)*tileD,tileW,.1,tileD,(i+j)%2?'#a9825f':'#b18a66');
const wall='#ddd2c4',wood='#8a5b3a',mark='#cdb089';
put(0,room.ceiling,0,room.width+.2,.1,room.depth+.2,'#eee8de');
for(const side of [-1,1]){
 put(side*(right+.05),0,0,.1,room.ceiling,room.depth+.2,wall);
 put(0,0,side*(front+.05),room.width,room.ceiling,.1,wall);
}
fitting(door.x,0,front,door.width,door.height,.06,wood);
fitting(door.x,.9,front-.03,door.width-.5,1.2,.02,'#d9dcd2');
// --- Back-right wooden stairs (unwalkable) and closed door on the back wall.
const stepD=stairs.d/stairs.steps;
for(let i=0;i<stairs.steps;i++){
 const h=(i+1)*stairs.stepH,sz=back+stairs.d-(i+.5)*stepD;
 put(stairs.x,0,sz,stairs.w,h-.025,stepD,'#8f613d');
 put(stairs.x,h-.025,sz,stairs.w,.025,stepD,i%2?'#a87750':'#b28159');
}
solid(stairs);
fitting(backDoor.x,backDoor.y0,backDoor.z,backDoor.w,backDoor.h,backDoor.d,'#764b2e');

// --- Counter and sofa.
put(counter.x,0,counter.z,counter.w,counter.h,counter.d,'#b9875a');solid(counter);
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
for(const {x,w,y0,y1} of layout.mirrors){
 fitting(x,y0-.04,back+.01,w+.08,y1-y0+.08,.02,wood);
 fitting(x,y0,back+.02,w,y1-y0,.02,'#c3d2d6');
}

// --- What S2 adds: marks only.
for(const {x,z,w,d,y0,y1} of Object.values(reserved)){
 if(y0===undefined)put(x,0,z,w,.012,d,mark);
 else put(x,y0,z,w,y1-y0,d,'#e9e1d5');
}

const place=new T.Object3D(),mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),parts.length);
parts.forEach(([x,y,z,w,h,d,color],i)=>{
 place.position.set(x,y,z);place.scale.set(w,h,d);place.updateMatrix();
 mesh.setMatrixAt(i,place.matrix);mesh.setColorAt(i,new T.Color(color));
});
scene.add(mesh);
// Plain, even light until S2. Nothing casts a shadow: town.js draws the sun's shadow map once and
// turns automatic updates off, so a shadow-casting light here would never get its map drawn.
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
 // For the plan on the review page, and for S2 and S3.
 layout
};
})();
