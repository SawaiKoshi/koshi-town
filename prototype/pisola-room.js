// PISOLA's interior, a placeholder room (#20, B1). B2 rebuilds what is inside from photographs.
// It is its own scene: while the walker is inside only this is drawn, never the town. It uses
// Three.js parts alone and leaves town.js (materials, random numbers, batches) and the renderer's
// settings untouched. Local coordinates are metres with the floor at y=0; as in town.js the front
// wall, which holds the entrance, faces the positive Z axis.
const pisolaRoom=(()=>{
const T=THREE;
// Inside measurements, fitted to the 11 x 6m shell and 3.6m walls of the facade in town.js.
const width=10.4,depth=5.4,ceiling=3.3,front=depth/2;
// The entrance has the facade door's place and size (town.js: box(-.65,1.19,3.24,1.2,2.38,...)).
const door={x:-.65,width:1.2,height:2.38};
// Furniture the walker goes around: centre x, z and size w (across), d (deep). B2 adds to this list.
// The reception is provisional. In the shop the tablet reception stands straight ahead at the top of
// the entrance steps, before the handrail; B2 moves it there from the photographs.
const counter={x:-.15,z:-.3,w:1.4,d:.6,h:1};
const solids=[counter];
const scene=new T.Scene();
scene.background=new T.Color('#2a221d');
const cube=new T.BoxGeometry(1,1,1),materials={};
const lambert=color=>materials[color]??=new T.MeshLambertMaterial({color});
function box(x,y,z,w,h,d,color,material=lambert(color)){
 const mesh=new T.Mesh(cube,material);
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);scene.add(mesh);
}
// Floorboards run from the entrance to the back wall in three tones, so walking shows.
const boards=Math.round(width/.3),board=width/boards,tones=['#a8754a','#9c6a42','#b07c50'];
const floor=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),boards),place=new T.Object3D();
for(let i=0;i<boards;i++){
 place.position.set(-width/2+(i+.5)*board,-.05,0);place.scale.set(board-.012,.1,depth);place.updateMatrix();
 floor.setMatrixAt(i,place.matrix);floor.setColorAt(i,new T.Color(tones[(i*7)%3]));
}
scene.add(floor);
const wall='#e9dcc6',t=.2;
box(0,ceiling+t/2,0,width+2*t,t,depth+2*t,'#f3ece0');
box(0,ceiling/2,-front-t/2,width+2*t,ceiling,t,wall);
for(const side of [-1,1])box(side*(width/2+t/2),ceiling/2,0,t,ceiling,depth,wall);
// The front wall is built around the doorway; the door itself is closed, lit glass above a panel.
const left=door.x-door.width/2,right=door.x+door.width/2;
box((-width/2+left)/2,ceiling/2,front+t/2,left+width/2,ceiling,t,wall);
box((right+width/2)/2,ceiling/2,front+t/2,width/2-right,ceiling,t,wall);
box(door.x,(ceiling+door.height)/2,front+t/2,door.width,ceiling-door.height,t,wall);
box(door.x,door.height/2,front+.02,door.width,door.height,.04,'#3f514d');
box(door.x,1.63,front-.01,.88,1.29,.02,null,new T.MeshBasicMaterial({color:'#f2dcb0'}));
// Skirting boards mark where the walls meet the floor.
for(const side of [-1,1]){box(0,.06,side*(front-.03),width,.12,.06,'#7a5a40');box(side*(width/2-.03),.06,0,.06,.12,depth,'#7a5a40')}
// Reception: a counter with a tablet on a stand.
box(counter.x,counter.h/2,counter.z,counter.w,counter.h,counter.d,'#6e4a2f');
box(counter.x,counter.h+.02,counter.z,counter.w+.08,.04,counter.d+.08,'#d9c3a0');
box(counter.x-.35,counter.h+.2,counter.z,.05,.36,.05,'#2b2b2e');
box(counter.x-.35,counter.h+.42,counter.z+.03,.36,.26,.03,'#2b2b2e');
box(counter.x-.35,counter.h+.42,counter.z+.05,.32,.22,.01,null,new T.MeshBasicMaterial({color:'#bfe3e0'}));
// Warm room light. Nothing here casts a shadow: town.js draws the sun's shadow map once and turns
// automatic updates off, so a shadow-casting light here would never get its map drawn.
scene.add(new T.HemisphereLight(0xfff1dc,0xb39a80,1.7));
const lamp=new T.DirectionalLight(0xffe2bd,1.1);lamp.position.set(2,6,4);scene.add(lamp);
// The same 0.24m clearance as walking outside.
const margin=.24;
function canWalk(x,z){
 if(Math.abs(x)>width/2-margin||Math.abs(z)>front-margin)return false;
 return !solids.some(s=>Math.abs(x-s.x)<s.w/2+margin&&Math.abs(z-s.z)<s.d/2+margin);
}
return {
 shop:'PISOLA',name:'PISOLAの店内',scene,canWalk,floor:0,
 // Walking speed in m/s: 60% of the 4.7 outside, so the room is not crossed in two seconds.
 speed:2.8,
 // About 1m inside the entrance, facing into the shop and a little down to the reception.
 spawn:[door.x,front-1,0,-.12],
 // "出る" is offered within 1.4m of this point just inside the door.
 exit:[door.x,front-.5]
};
})();
