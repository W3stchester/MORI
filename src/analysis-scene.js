import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function makeAnalysis(){
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#03070d');
  scene.fog=new THREE.FogExp2('#03070d',.033);
  const steel=new THREE.MeshStandardMaterial({color:'#263440',roughness:.42,metalness:.67});
  const dark=new THREE.MeshStandardMaterial({color:'#111b26',roughness:.66,metalness:.40});
  const glass=new THREE.MeshStandardMaterial({color:'#183244',roughness:.26,metalness:.78});
  const floorMat=new THREE.MeshStandardMaterial({color:'#17212b',roughness:.54,metalness:.62});
  const rim=new THREE.MeshStandardMaterial({color:'#617d91',emissive:'#6b97ae',emissiveIntensity:.29,roughness:.45,metalness:.35});
  const warm=new THREE.MeshStandardMaterial({color:'#9e8f74',emissive:'#c9ae76',emissiveIntensity:.18,roughness:.5});
  const box=(size,position,material)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
    mesh.position.set(...position);scene.add(mesh);return mesh;
  };
  box([54,.18,66],[0,-.12,-13],floorMat);
  box([54,.24,66],[0,8.1,-13],dark);
  box([54,8.1,.32],[0,4,-45],dark);
  for(const side of [-1,1]){
    box([.28,8,66],[side*12.8,4,-13],dark);
    for(let level=0;level<10;level++){
      const z=10-level*5.3;
      box([.38,7.8,.52],[side*11.9,4,z],steel);
      box([.12,7.1,.05],[side*11.66,4,z],rim);
      box([.22,5.8,4.6],[side*12.32,3.9,z-2.6],glass);
      box([.12,.08,4.5],[side*12.14,1.0,z-2.6],steel);
      box([.12,.08,4.5],[side*12.14,6.8,z-2.6],steel);
      box([.08,.012,5.1],[side*10.5,.005,z-2.65],rim);
    }
  }
  for(let level=0;level<9;level++){
    const z=8-level*5.6;
    box([25.0,.35,.6],[0,7.55,z],steel);
    box([17.2,.055,.12],[0,7.33,z],rim);
    box([25,.045,.06],[0,.012,z],steel);
  }
  for(let index=-5;index<=5;index++)box([.026,.012,53],[2*index,.006,-17],steel);
  const frame= new THREE.Group();
  const frameBox=(size,position,material)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
    mesh.position.set(...position);frame.add(mesh);
  };
  for(let index=0;index<4;index++){
    const z=-3-index*4.7,span=7.8+index*.5;
    for(const side of [-1,1]){
      frameBox([.19,5.2,.25],[side*span/2,3.0,z],steel);
      frameBox([.04,4.55,.035],[side*(span/2-.13),3,z+.14],rim);
    }
    frameBox([span,.20,.27],[0,5.59,z],steel);
    frameBox([span,.16,.3],[0,.39,z],steel);
  }
  frame.position.x=-3.4;
  scene.add(frame);
  for(let index=0;index<5;index++){
    const z=-3.5-index*3.9;
    box([1.25,2.0,1.05],[-8.4,1,z],dark);
    box([1.14,1.72,.04],[-8.4,1,z+.545],glass);
    for(let slot=0;slot<7;slot++){
      box([.85,.034,.025],[-8.4,.34+slot*.21,z+.575],steel);
      box([.06,.027,.03],[-8.06,.34+slot*.21,z+.59],slot%3===0?warm:rim);
    }
  }
  box([5.55,.22,2.30],[-4.2,.13,-5.2],steel);
  box([4.91,.085,1.80],[-4.2,.29,-5.2],glass);
  box([4.75,.027,.042],[-4.2,.335,-4.24],rim);
  scene.updateMatrixWorld(true);
  const materialGroups=new Map(),parts=[];
  scene.traverse(object=>{
    if(!object.isMesh)return;
    const geometry=object.geometry.applyMatrix4(object.matrixWorld);
    if(!materialGroups.has(object.material))materialGroups.set(object.material,[]);
    materialGroups.get(object.material).push(geometry);
    parts.push(object);
  });
  for(const part of parts)part.removeFromParent();
  for(const [material,geometries] of materialGroups){
    const geometry=mergeGeometries(geometries);
    scene.add(new THREE.Mesh(geometry,material));
    for(const original of geometries)original.dispose();
  }
  scene.add(new THREE.HemisphereLight('#91adc6','#131319',1.4));
  const key=new THREE.DirectionalLight('#7da2c1',2.25);
  key.position.set(-9,12,6);scene.add(key);
  const fill=new THREE.PointLight('#9fb4bd',260,33,2);
  fill.position.set(-5,6.2,-10);scene.add(fill);
  const back=new THREE.PointLight('#a58e68',92,22,2);
  back.position.set(-7,2.8,-26);scene.add(back);
  return {scene};
}
