import * as THREE from "three";import {getDeviceProfile} from "./deviceProfile.js";import {makeMaterials} from "./materials.js";import {buildArena} from "./buildArena.js";import {createCameraRig} from "./cameraRig.js";export class SceneManager{constructor(stage,config,onHotspot){this.stage=stage;this.config=config;this.onHotspot=onHotspot;this.profile=getDeviceProfile();this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x111316);this.camera=new THREE.PerspectiveCamera(38,1,.1,100);this.camera.position.set(10,8,11);this.renderer=new THREE.WebGLRenderer({antialias:this.profile.antialias,alpha:false});this.renderer.setPixelRatio(this.profile.pixelRatio);this.renderer.shadowMap.enabled=this.profile.shadows;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;stage.appendChild(this.renderer.domElement);this.scene.add(new THREE.HemisphereLight(0xcbd8e8,0x24201c,2));const key=new THREE.DirectionalLight(0xffe4ce,3.2);key.position.set(4,9,5);key.castShadow=this.profile.shadows;key.shadow.mapSize.set(1024,1024);this.scene.add(key);const fill=new THREE.DirectionalLight(0x9bb8d5,1.5);fill.position.set(-7,5,-3);this.scene.add(fill);const rim=new THREE.DirectionalLight(0xff5a1f,1.2);rim.position.set(0,4,-7);this.scene.add(rim);this.materials=makeMaterials();this.arena=buildArena(this.scene,this.materials);this.rig=createCameraRig(this.camera,this.renderer,stage);this.clock=new THREE.Clock();this.elapsed=0;this.rafId=null;this.motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");this.running=true;this.lost=false;this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();this.pickables=[];this.makeHotspots();this.resize=new ResizeObserver(()=>this.onResize());this.resize.observe(stage);this.onResize();this.onClick=this.handleClick.bind(this);this.renderer.domElement.addEventListener("pointerup",this.onClick);this.onLost=e=>{e.preventDefault();this.lost=true;this.running=false;if(this.rafId!==null){cancelAnimationFrame(this.rafId);this.rafId=null}this.clock.stop();document.getElementById("scene-recovery").hidden=false};this.onRestored=()=>{this.lost=false;this.running=!document.hidden;document.getElementById("scene-recovery").hidden=true;this.onResize();if(this.running){this.clock.start();this.animate()}};this.renderer.domElement.addEventListener("webglcontextlost",this.onLost);this.renderer.domElement.addEventListener("webglcontextrestored",this.onRestored);this.visibility=()=>{this.running=!document.hidden&&!this.lost;if(this.running){this.clock.start();this.animate()}else{if(this.rafId!==null){cancelAnimationFrame(this.rafId);this.rafId=null}this.clock.stop()}};document.addEventListener("visibilitychange",this.visibility);this.animate()}
makeHotspots(){this.config.hotspots.forEach((h,i)=>{const g=new THREE.Group();g.position.set(...h.position);const ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.025,6,24),this.materials.orange);ring.rotation.x=Math.PI/2;g.add(ring);const dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),this.materials.ceramic);g.add(dot);g.userData.hotspot=h;this.scene.add(g);this.pickables.push(g)})}
handleClick(e){const r=this.renderer.domElement.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);const hits=this.raycaster.intersectObjects(this.pickables,true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.hotspot)o=o.parent;if(o)this.onHotspot(o.userData.hotspot)}}
onResize(){const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)}
animate(){if(!this.running||this.lost||this.rafId!==null)return;this.rafId=requestAnimationFrame(()=>{this.rafId=null;if(!this.running||this.lost)return;const delta=Math.min(this.clock.getDelta(),.05);this.elapsed+=delta;this.update(this.elapsed,delta);this.rig.update();this.renderer.render(this.scene,this.camera);this.animate()})}
update(elapsed,delta){
 const reduced=this.motionQuery.matches;
 this.arena.people.forEach(p=>{
  const data=p.userData;
  if(reduced){p.position.y=.12;data.legPivots.forEach(l=>l.rotation.x=0);data.armPivots.forEach(a=>a.rotation.x=0);return}
  const points=data.patrol.points;
  let target=points[data.waypointIndex],dx=target[0]-p.position.x,dz=target[1]-p.position.z;
  let distance=Math.hypot(dx,dz);
  if(distance<.045){data.waypointIndex=(data.waypointIndex+1)%points.length;target=points[data.waypointIndex];dx=target[0]-p.position.x;dz=target[1]-p.position.z;distance=Math.hypot(dx,dz)}
  if(distance>1e-5){
   const step=Math.min(data.speed*delta,distance),nx=dx/distance,nz=dz/distance;
   p.position.x=THREE.MathUtils.clamp(p.position.x+nx*step,-4.12,4.12);
   p.position.z=THREE.MathUtils.clamp(p.position.z+nz*step,-3.38,3.38);
   const desiredYaw=Math.atan2(nx,nz);
   const yawDelta=Math.atan2(Math.sin(desiredYaw-p.rotation.y),Math.cos(desiredYaw-p.rotation.y));
   p.rotation.y+=yawDelta*Math.min(1,delta*8);
  }
  const gait=elapsed*data.speed*7+data.phase;
  const swing=Math.sin(gait)*.43;
  data.legPivots[0].rotation.x=swing;
  data.legPivots[1].rotation.x=-swing;
  data.armPivots[0].rotation.x=-swing*.68;
  data.armPivots[1].rotation.x=swing*.68;
  p.position.y=.12+Math.abs(Math.sin(gait*2))*.025;
 });
 this.pickables.forEach((p,i)=>{p.position.y=1+Math.sin(elapsed*2+i)*.08;p.rotation.y=elapsed*.3});
}
setPreset(p){this.rig.setPreset(p)}
dispose(){this.running=false;if(this.rafId!==null){cancelAnimationFrame(this.rafId);this.rafId=null}this.clock.stop();document.removeEventListener("visibilitychange",this.visibility);this.resize.disconnect();this.renderer.domElement.removeEventListener("pointerup",this.onClick);this.renderer.domElement.removeEventListener("webglcontextlost",this.onLost);this.renderer.domElement.removeEventListener("webglcontextrestored",this.onRestored);this.rig.dispose();this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of(Array.isArray(o.material)?o.material:[o.material])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}});this.renderer.dispose();this.renderer.domElement.remove()}}