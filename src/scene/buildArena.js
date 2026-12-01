import * as THREE from "three";export function buildArena(scene,m){const root=new THREE.Group();scene.add(root);const box=(w,h,d,mat,x,y,z,group=root)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o};const cyl=(r1,r2,h,mat,x,y,z,group=root)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,20),mat);o.position.set(x,y,z);o.castShadow=true;group.add(o);return o};box(9,.18,7.5,m.floor,0,-.12,0);for(let x of [-4.45,4.45]){box(.12,1.3,7.5,m.wall,x,.55,0);for(let z of [-3.4,3.4])box(.3,3,.3,m.steel,x,1.5,z)}for(let z of [-3.7,3.7])box(9,1.1,.12,m.wall,0,.5,z);for(let x of [-3,0,3]){box(2.2,.025,.025,m.orange,x,2.9,-.2);const l=new THREE.PointLight(0xffc69f,35,6);l.position.set(x,2.7,0);scene.add(l)}
// Reception counter
box(2,.9,.65,m.black,3.15,.45,2.7);box(2,.08,.7,m.orange,3.15,.93,2.7);box(1.6,.06,.03,m.steel,3.15,.7,2.36);
// deadlift platform, bar and plates
box(2.7,.12,2.2,m.black,-2.8,.02,1.7);box(2.65,.035,2.15,m.steel,-2.8,.1,1.7);box(2.4,.04,1.9,m.rubber,-2.8,.13,1.7);cyl(.035,.035,2.2,m.steel,-2.8,.45,1.7,root).rotation.z=Math.PI/2;for(let x of [-3.85,-1.75]){cyl(.42,.42,.13,m.orange,x,.45,1.7).rotation.z=Math.PI/2;cyl(.31,.31,.14,m.black,x+.12,.45,1.7).rotation.z=Math.PI/2}
// power rack
for(let x of [1.1,2.7])for(let z of [-1.3,.2]){box(.09,2.35,.09,m.steel,x,1.18,z);for(let y of [.5,1,1.5,2])box(.11,.035,.12,m.orange,x,y,z)}box(1.7,.1,.1,m.steel,1.9,1.9,-1.3);box(1.3,.18,.55,m.black,1.9,.55,-.6);box(1.2,.08,.45,m.orange,1.9,.68,-.6);
// dumbbell tiers
for(let y of [.42,.9]){box(1.8,.08,.4,m.black,.1,y,-2.5);for(let i=0;i<6;i++){let x=-.65+i*.3;cyl(.09,.09,.13,m.black,x,y+.16,-2.5);box(.24,.035,.035,m.steel,x,y+.16,-2.5)}}
// cable tower
for(let x of [-1.15,-.35]){box(.09,2.2,.12,m.steel,x,1.1,-.5);box(.1,.1,.5,m.black,x,2.1,-.5);box(.09,.09,.12,m.orange,x,.15,-.5)}box(.9,.12,.12,m.steel,-.75,2.15,-.5);
// cardio row
for(let i=0;i<3;i++){let x=-3.6+i*.9,z=-2.7;box(.62,.12,1.35,m.black,x,.25,z);box(.55,.04,.95,m.steel,x,.34,z);box(.08,1.15,.08,m.black,x,.85,z-.52);box(.75,.06,.08,m.steel,x,1.4,z-.52);cyl(.18,.18,.08,m.orange,x,.75,z+.35)}
// entry posts
for(let x of [3.8,4.2]){cyl(.08,.08,.85,m.steel,x,.42,1.5);cyl(.12,.12,.06,m.orange,x,.86,1.5)}
// Geometric members patrol four clear floor lanes; waypoint routes avoid equipment footprints.
const patrols=[
 {points:[[-3.85,3.2],[1.55,3.2]],speed:.58},
 {points:[[-1.0,.92],[.82,.92]],speed:.48},
 {points:[[3.05,-2.05],[3.05,1.35]],speed:.52},
 {points:[[1.35,-3.15],[3.8,-3.15],[3.8,-1.85],[1.35,-1.85]],speed:.62}
];
const people=[];
for(let i=0;i<patrols.length;i++){
 const patrol=patrols[i],g=new THREE.Group(),ceramic=i%2===0?m.ceramic:m.black;
 g.position.set(patrol.points[0][0],.12,patrol.points[0][1]);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.48,4,8),ceramic);
 torso.position.y=.85;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),i%2?m.ceramic:m.orange);
 head.position.y=1.25;g.add(head);
 const legPivots=[],armPivots=[];
 for(const side of [-1,1]){
  const legPivot=new THREE.Group();legPivot.position.set(side*.1,.53,0);g.add(legPivot);
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.42,3,7),m.black);leg.position.y=-.27;legPivot.add(leg);legPivots.push(legPivot);
  const armPivot=new THREE.Group();armPivot.position.set(side*.22,1.02,0);g.add(armPivot);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.34,3,7),ceramic);arm.position.y=-.22;armPivot.add(arm);armPivots.push(armPivot);
 }
 g.userData={patrol,waypointIndex:1,speed:patrol.speed,legPivots,armPivots,phase:i*1.45};
 root.add(g);people.push(g);
}
const grid=new THREE.GridHelper(9,18,0x51565c,0x34383d);grid.position.y=-.015;root.add(grid);return{root,people,hotspotAnchors:[[-3,1,1.8],[2,1,-.5],[-2.7,1,-2.4],[3.5,1,2.6]]};}