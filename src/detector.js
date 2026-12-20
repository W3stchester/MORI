import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, smoothstep, monotoneSlopes, hermite } from './timeline.js';
import { makeDeepSky } from './visuals.js';
import { makeAnalysis } from './analysis-scene.js';

const lerp = THREE.MathUtils.lerp;
const color = value => new THREE.Color(value);
const ease = (value, start, end) => smoothstep((value-start)/(end-start));
const vector = value => new THREE.Vector3(...value);
const PI = Math.PI;

export function detectorRoute(progress, reduced = false) {
  const p = Math.max(0, progress);
  const transitions = [
    { from:'star', to:'earth', start:9.17, end:9.46 },
    { from:'earth', to:'site', start:9.68, end:9.94 },
    { from:'site', to:'tube', start:11.29, end:11.79 },
    { from:'tube', to:'analysis', start:13.23, end:13.72 },
    { from:'analysis', to:'star', start:19.19, end:19.80 },
  ];
  let stage='star', transition=null, dissolve=0;
  for (const cut of transitions) {
    if (p < cut.start) break;
    if (p < cut.end) {
      const phase=(p-cut.start)/(cut.end-cut.start);
      stage=phase<.5?cut.from:cut.to;
      if(!reduced){
        dissolve=phase<.5?smoothstep(phase*2):smoothstep((1-phase)*2);
        transition={from:cut.from,to:cut.to,blend:smoothstep(phase)};
      }
      break;
    }
    stage=cut.to;
  }
  return { stage, transition, dissolve, progress:p, departure:p<19?ease(p,9.045,9.47):0, final:stage==='star'&&p>19 };
}

const poseTracks=new WeakMap();
function poseAt(anchors, progress) {
  const last = anchors.length-1;
  if (progress <= anchors[0][0]) return { position:vector(anchors[0][1]), target:vector(anchors[0][2]), fov:anchors[0][3] };
  if (progress >= anchors[last][0]) return { position:vector(anchors[last][1]), target:vector(anchors[last][2]), fov:anchors[last][3] };
  let index=0;
  while (anchors[index+1][0]<progress) index++;
  if(!poseTracks.has(anchors)){
    const times=anchors.map(anchor=>anchor[0]);
    const samples=anchors.map(anchor=>{
      const delta=vector(anchor[1]).sub(vector(anchor[2])),distance=delta.length(),direction=delta.normalize();
      return [...anchor[2],direction.x,direction.y,direction.z,Math.log(distance),anchor[3]];
    });
    poseTracks.set(anchors,samples[0].map((_,key)=>{
      const values=samples.map(sample=>sample[key]);
      return {values,slopes:monotoneSlopes(times,values)};
    }));
  }
  const span=anchors[index+1][0]-anchors[index][0],phase=(progress-anchors[index][0])/span;
  const values=poseTracks.get(anchors).map(({values,slopes})=>hermite(values[index],values[index+1],slopes[index],slopes[index+1],phase,span));
  const target=new THREE.Vector3(...values.slice(0,3));
  const position=new THREE.Vector3(...values.slice(3,6)).normalize().multiplyScalar(Math.exp(values[6])).add(target);
  return {position,target,fov:values[7]};
}

function createWaveSheet(size, amplitude, opacity, direction, wavelength) {
  const geometry = new THREE.PlaneGeometry(size,size,96,96);
  geometry.rotateX(-PI/2);
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    uniforms:{ uTime:{value:0}, uAmplitude:{value:amplitude}, uOpacity:{value:opacity}, uDirection:{value:new THREE.Vector2(...direction).normalize()}, uWavelength:{value:wavelength}, uSize:{value:size} },
    vertexShader:`
      uniform float uTime,uAmplitude,uWavelength;
      uniform vec2 uDirection;
      varying vec2 vUv;
      varying vec2 vPlane;
      varying float vWave;
      void main() {
        vUv=uv; vPlane=position.xz;
        float phase=6.2831853*(dot(position.xz,uDirection)/uWavelength-uTime*.54);
        vec3 p=position;
        float pulse=sin(phase);
        p.y+=uAmplitude*pulse;
        p.xz+=uDirection*uAmplitude*.3*cos(phase)*sin(position.z*.25);
        vWave=pulse;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float uOpacity,uSize;
      varying vec2 vUv;
      varying vec2 vPlane;
      varying float vWave;
      void main(){
        vec2 q=vUv*42.;
        vec2 edge=abs(fract(q-.5)-.5)/max(fwidth(q),vec2(.001));
        float line=1.-min(min(edge.x,edge.y),1.);
        float rim=smoothstep(0.,.13,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
        float crest=pow(max(0.,vWave),7.);
        float alpha=(line*(.28+.72*crest)+crest*.13)*rim*uOpacity;
        gl_FragColor=vec4(mix(vec3(.42,.51,.62),vec3(.89,.91,.94),crest),alpha);
      }`,
  });
  const mesh = new THREE.Mesh(geometry,material);
  mesh.renderOrder=3;
  return mesh;
}

function makeEarth(surfaceUrl, cloudsUrl, requestFrame) {
  const scene = new THREE.Scene();
  scene.background = color('#01030a');
  const sky = makeDeepSky();
  scene.add(sky);
  const group = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const load = url => {
    const texture=loader.load(url,requestFrame);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;
    return texture;
  };
  const surfaceMap=load(surfaceUrl), cloudMap=load(cloudsUrl);
  surfaceMap.anisotropy=8;
  cloudMap.anisotropy=8;
  const sunDirection=new THREE.Vector3(-.62,.43,.76).normalize();
  const earthVertex=`
    varying vec2 vUv;varying vec3 vN,vWorld;
    void main(){
      vUv=uv;vN=normalize(mat3(modelMatrix)*normal);
      vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`;
  const sphere = new THREE.SphereGeometry(3,160,106);
  const globe = new THREE.Mesh(sphere,new THREE.ShaderMaterial({
    uniforms:{surfaceMap:{value:surfaceMap},cloudMap:{value:cloudMap},sun:{value:sunDirection}},
    vertexShader:earthVertex,
    fragmentShader:`
      uniform sampler2D surfaceMap,cloudMap;
      uniform vec3 sun;
      varying vec2 vUv;varying vec3 vN,vWorld;
      void main(){
        vec3 N=normalize(vN),V=normalize(cameraPosition-vWorld);
        vec3 surface=texture2D(surfaceMap,vUv).rgb;
        float ndl=dot(N,sun),day=smoothstep(-.11,.14,ndl);
        float diffuse=.11+.96*max(0.,ndl);
        float cloud=texture2D(cloudMap,vUv+vec2(.004,-.002)).a;
        float ocean=smoothstep(.01,.09,surface.b-surface.r)*smoothstep(-.02,.075,surface.b-surface.g);
        float spec=pow(max(dot(N,normalize(sun+V)),0.),70.)*day*ocean*(1.-cloud*.8);
        float limb=pow(1.-max(dot(N,V),0.),3.7);
        vec3 daylight=surface*diffuse*(1.-cloud*.18)*vec3(1.03,1.,.945)
          +vec3(.88,.91,.96)*spec*.60;
        vec3 skyHaze=vec3(.045,.136,.30)*(.15+.85*limb)*day;
        vec3 blueHour=vec3(.025,.037,.066)*surface;
        vec3 lit=mix(blueHour,daylight,day)+skyHaze;
        lit+=vec3(.17,.072,.028)*pow(max(0.,1.-abs(ndl)*8.),2.)*limb*.30;
        gl_FragColor=vec4(lit,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(3.022,160,106),new THREE.ShaderMaterial({
    uniforms:{cloudMap:{value:cloudMap},sun:{value:sunDirection}},
    transparent:true,depthWrite:false,
    vertexShader:earthVertex,
    fragmentShader:`
      uniform sampler2D cloudMap;uniform vec3 sun;
      varying vec2 vUv;varying vec3 vN,vWorld;
      void main(){
        vec3 N=normalize(vN),V=normalize(cameraPosition-vWorld);
        float alpha=texture2D(cloudMap,vUv).a;
        float ndl=dot(N,sun),day=smoothstep(-.16,.07,ndl);
        float limb=pow(1.-max(dot(N,V),0.),3.);
        vec3 white=vec3(.85,.89,.95)*(.26+.82*max(0.,ndl));
        vec3 tint=mix(vec3(.011,.017,.035),white,day)+vec3(.065,.13,.22)*limb*day;
        gl_FragColor=vec4(tint,alpha*.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  clouds.renderOrder=1;
  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(3.105,144,96),new THREE.ShaderMaterial({
    side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{sun:{value:sunDirection}},
    vertexShader:`
      varying vec3 vN,vV,vW;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz);vW=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 vN,vV,vW;uniform vec3 sun;
      void main() {
        float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),4.);
        float day=smoothstep(-.27,.42,dot(normalize(vW),sun));
        vec3 tint=mix(vec3(.04,.13,.31),vec3(.22,.49,.82),day);
        gl_FragColor=vec4(tint,rim*(.13+.66*day));
      }`,
  }));
  atmosphere.renderOrder=2;
  group.add(globe,clouds,atmosphere);
  group.rotation.z=-.15;
  scene.add(group);
  const wave=createWaveSheet(30,.21,.44,[1,.35],4.1);
  wave.rotation.x=.15;
  wave.position.y=-1.5;
  wave.position.z=1;
  scene.add(wave);
  return { scene, sky, group, globe, clouds, wave };
}

function skyDome() {
  return new THREE.Mesh(new THREE.SphereGeometry(450,40,24),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 vP;
      void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec3 vP;
      void main(){
        vec3 d=normalize(vP);
        vec3 horizon=vec3(.60,.55,.46);
        vec3 zenith=vec3(.12,.21,.35);
        float y=pow(clamp(d.y,0.,1.),.72);
        vec3 sky=mix(horizon,zenith,y);
        const vec3 sun=vec3(-.651,.235,.722);
        float s=max(dot(normalize(sun),d),0.);
        sky+=vec3(.30,.19,.09)*pow(s,13.);
        sky+=vec3(.48,.26,.10)*pow(s,230.);
        gl_FragColor=vec4(sky,1.);
      }`,
  }));
}

function terrainHeight(x,z) {
  const flat=1-ease(Math.max(Math.abs(x-27),Math.abs(z-27)),43,100);
  const hills=.9*Math.sin(x*.058+z*.072)+.6*Math.cos(z*.105-x*.058)+.23*Math.sin(x*.47+z*.28);
  const ridge=5.5*Math.exp(-(((z+101)/23)**2))*(1+.55*Math.sin(x*.045)+.2*Math.sin(x*.15));
  return hills*(1-flat)+ridge*(1-flat)-.055;
}

function makeTerrain() {
  const geometry=new THREE.PlaneGeometry(365,365,205,205);
  geometry.rotateX(-PI/2);
  const position=geometry.attributes.position;
  const colors=new Float32Array(position.count*3);
  const dark=color('#6e6450'), sand=color('#a89979'), bright=color('#b7a88e'), shrubs=color('#737a5b');
  for(let index=0;index<position.count;index++){
    const x=position.getX(index),z=position.getZ(index);
    position.setY(index,terrainHeight(x,z));
    const broad=(Math.sin(x*.21+z*.11)+Math.sin(x*.12-z*.31)+2)*.25;
    const fine=(Math.sin(x*2.89+z*1.68)*Math.cos(z*3.2-x*2.74)+1)*.5;
    const soil=dark.clone().lerp(sand,broad*.62+fine*.25).lerp(bright,Math.max(0,fine-.65)*.55)
      .lerp(shrubs,Math.max(0, Math.sin(x*.4-z*.72)*Math.sin(z*.21+x*.18)-.28)*.48);
    soil.toArray(colors,index*3);
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEarthPos;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvEarthPos=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec3 vEarthPos;
      float gravel(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
      float dirt(vec2 q){
        vec2 grid=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(gravel(grid),gravel(grid+vec2(1.,0.)),f.x),mix(gravel(grid+vec2(0.,1.)),gravel(grid+vec2(1.,1.)),f.x),f.y);
      }`)
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 pos=vEarthPos.xz;
        float grain=dirt(pos*8.)*.55+dirt(pos*26.)*.31+dirt(pos*75.)*.14;
        float patches=dirt(pos*.29)*.75+dirt(pos*1.9)*.25;
        diffuseColor.rgb*=.73+.38*grain+.24*patches;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.68,.85,.66),smoothstep(.57,.78,patches)*.46);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float bump=(dirt(vEarthPos.xz*19.)-.5)*.037;
        normal=normalize(normal+vec3(-dFdx(bump),-dFdy(bump),0.));`);
  };
  const ground=new THREE.Mesh(geometry,material);
  ground.receiveShadow=true;
  return ground;
}

function weathered(value,metalness=0,roughness=.85,grain=.12,scale=11) {
  const material=new THREE.MeshStandardMaterial({color:value,metalness,roughness});
  material.onBeforeCompile=shader=>{
    shader.uniforms.detailScale={value:scale};
    shader.uniforms.detailAmount={value:grain};
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vDetail;')
      .replace('#include <project_vertex>',`
        vec4 detailPos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          detailPos=instanceMatrix*detailPos;
        #endif
        vDetail=(modelMatrix*detailPos).xyz;
        #include <project_vertex>`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec3 vDetail;uniform float detailScale,detailAmount;
      float wear(vec3 cell){return fract(sin(dot(cell,vec3(13.19,71.89,37.17)))*43758.5453);}
      `).replace('#include <color_fragment>',`
        #include <color_fragment>
        float chip=wear(floor(vDetail*detailScale));
        float broad=wear(floor(vDetail*detailScale*.095));
        diffuseColor.rgb*=1.+detailAmount*(chip-.5)+detailAmount*.42*(broad-.5);
      `);
  };
  return material;
}

function batchBoxes(scene, spec, material, shadowed=true) {
  if (!spec.length) return;
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,spec.length);
  const dummy=new THREE.Object3D();
  spec.forEach(([x,y,z,w,h,d,turn],index)=>{
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,turn||0,0);dummy.updateMatrix();
    mesh.setMatrixAt(index,dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
  mesh.computeBoundingSphere();
  mesh.castShadow=shadowed;
  mesh.receiveShadow=true;
  scene.add(mesh);
  return mesh;
}

function archCovers(scene, length, material) {
  const count=Math.ceil((length-5)/.93);
  const pitch=(length-5)/count;
  const geo=new THREE.CylinderGeometry(.76,.76,pitch-.028,28,1,true,0,PI);
  geo.rotateZ(PI/2);
  const mesh=new THREE.InstancedMesh(geo,material,count*2);
  const dummy=new THREE.Object3D();
  for(let arm=0;arm<2;arm++)for(let index=0;index<count;index++){
    const center=3.5+pitch*(index+.5);
    dummy.position.set(arm===0?center:0,.38,arm===0?0:center);
    dummy.rotation.set(0,arm===0?0:PI/2,0);
    dummy.updateMatrix();
    mesh.setMatrixAt(arm*count+index,dummy.matrix);
    mesh.setColorAt(arm*count+index,color('#efefea').lerp(color('#a8aca3'),.10+.20*Math.abs(Math.sin(index*15.11+arm*2.7))));
  }
  mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;
  scene.add(mesh);
}

function makeSite() {
  const scene=new THREE.Scene();
  scene.background=color('#677380');
  scene.fog=new THREE.FogExp2('#a39a86',.0046);
  scene.add(skyDome(),makeTerrain(),new THREE.HemisphereLight('#b7c6df','#88765e',1.35));
  const sun=new THREE.DirectionalLight('#fff1da',2.65);
  sun.position.set(-65,52,85);sun.target.position.set(23,0,23);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:190});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.047;
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
  scene.add(sun,sun.target);
  const m=weathered;
  const road=[], concrete=[], buildings=[], roofs=[], glass=[], dark=[], white=[], shadow=[], vents=[], fences=[], siding=[], rails=[];
  const box=(arr,...args)=>arr.push(args);
  const L=64;
  for (const axis of ['x','z']) {
    const along=(u,y,v,w,h,d,arr)=>axis==='x'?box(arr,u,y,v,w,h,d):box(arr,v,y,u,d,h,w);
    along(L/2,.015,0,L,.095,4.5,concrete);
    along(L/2,.028,-3.8,L,.06,2.8,road);
    along(L/2,.008,3.3,L,.045,1.35,shadow);
    along(L/2,.20,0,L,.36,1.51,concrete);
    along(L/2,.36,-.77,L,.07,.09,white);
    along(L/2,.36,.77,L,.07,.09,white);
    for(let u=3;u<L;u+=.93) {
      along(u,.13,0,.048,.34,1.54,dark);
    }
    for(let u=3;u<L;u+=2.65) {
      along(u,.064,-5.07,.80,.026,.035,white);
      along(u,.064,-2.55,.80,.026,.035,white);
      along(u,.42,-5.70,.045,.74,.045,rails);
      along(u,.65,-5.70,2.65,.035,.035,fences);
      along(u,.25,-5.70,2.65,.026,.026,fences);
    }
    for(let u=4;u<L;u+=9) {
      along(u,.39,1.12,.57,.74,.52,buildings);
      along(u,.80,1.12,.67,.09,.61,roofs);
      along(u,.31,1.41,.27,.37,.035,dark);
      along(u,.40,-5.5,.08,.77,.08,dark);
      along(u,.80,-5.5,.20,.065,.18,white);
    }
    along(L+1.3,.08,0,9,.15,11,concrete);
    along(L+1.25,1.65,0,6.8,3.24,6.5,buildings);
    along(L+1.25,3.35,0,7.1,.22,6.8,roofs);
    along(L-1.05,.93,-3.26,1.5,1.55,.055,glass);
    along(L+1.3,3.7,0,1.4,.56,1.6,vents);
    along(L+1.3,3.45,-1.6,1.65,.42,1.3,vents);
    for(let v=-2.8;v<3.2;v+=.22)along(L+4.67,1.66,v,.04,3.1,.035,siding);
    along(L+1.3,1.68,3.25,6.5,.12,.055,white);
    along(L+1.3,.10,-4.8,7.4,.10,2.5,road);
    for(let u=L-1.5;u<L+4.4;u+=.85){
      along(u,.70,3.34,.61,1.13,.045,glass);
      along(u,.05,-4.7,.030,.025,1.72,white);
    }
  }
  box(concrete,0,.025,0,14,.12,14);
  box(road,-4.5,.041,-4.1,11,.05,5.0);
  box(shadow,1.5,.07,1.1,13,.07,12);
  box(buildings,-.65,2.15,-.66,8.1,4.1,8.2);
  box(roofs,-.65,4.26,-.66,8.5,.22,8.6);
  box(buildings,-5.8,1.6,1.6,4.2,3.1,5.8);
  box(roofs,-5.8,3.24,1.6,4.5,.22,6.1);
  box(buildings,2.8,1.5,-5.1,5.2,2.9,3.8);
  box(roofs,2.8,3.03,-5.1,5.5,.20,4.1);
  box(white,-.6,3.65,-4.79,7.6,.22,.10);
  for(let i=0;i<9;i++){
    box(glass,-4.25+i*.84,2.7,-4.8,.60,.63,.035);
    box(dark,-4.25+i*.84,2.15,-4.82,.66,.075,.035);
    box(glass,-4.73,2.6,-4.11+i*.84,.035,.72,.63);
  }
  for(let i=0;i<42;i++){
    const xb=-4.57+i*.19,zb=-4.65+i*.19;
    box(siding,xb,1.65,-4.795,.037,2.95,.028);
    box(siding,-4.72,1.65,zb,.028,2.95,.037);
  }
  box(dark,1.75,1.10,-4.84,1.05,2.08,.08);
  box(white,1.75,2.35,-5.12,1.42,.10,.64);
  box(dark,-4.9,1.1,3.25,.06,2.05,1.4);
  box(concrete,-5.05,.19,3.25,1.15,.3,1.65);
  box(white,-2.5,4.69,1.6,.38,.83,.40);
  box(vents,1.5,4.48,1.7,1.3,.42,2.8);
  for(let i=0;i<12;i++) box(dark,1.5,4.71,.44+i*.22,1.24,.043,.046);
  for(let i=0;i<5;i++){
    box(vents,-3.3+i*1.2,4.57,-1.7,.83,.55,.8);
    box(dark,-3.3+i*1.2,4.88,-1.7,.89,.08,.85);
  }
  for(let i=0;i<7;i++){
    const x=-9.5+i*1.16;
    box(white,x,.065,-3.8,.035,.015,2.15);
  }
  for(const [x,z,c] of [[-9.1,-3.75,0],[-7.6,-3.65,1],[-4.86,-3.8,0]]) {
    box(c?dark:white,x,.32,z,.65,.48,1.25);
    box(glass,x,.57,z,.46,.20,.63);
  }
  batchBoxes(scene,road,m('#65615b',0,.93,.22,25),false);batchBoxes(scene,concrete,m('#b8b2a4',0,.9,.19,30));
  batchBoxes(scene,shadow,m('#776d57',0,.96,.23,22),false);batchBoxes(scene,buildings,m('#c4c6c5',.12,.66,.10,17));
  batchBoxes(scene,roofs,m('#9d9e99',.27,.62,.13,20));batchBoxes(scene,glass,m('#334550',.40,.29,.05,9));
  batchBoxes(scene,dark,m('#747a7b',.25,.72,.08,23));batchBoxes(scene,white,m('#d9d9cf',.15,.78,.09,19));
  batchBoxes(scene,vents,m('#9dabad',.46,.48,.11,26));batchBoxes(scene,rails,m('#6e7774',.46,.6,.08,30));
  batchBoxes(scene,fences,m('#88867b',.23,.78,.12,40),false);batchBoxes(scene,siding,m('#aab0af',.32,.65,.04,17));
  archCovers(scene,L,m('#bdbab0',0,.94,.24,42));
  const shrubParts=[];
  for(const [x,y,z,radius,sx,sy,sz] of [[0,.11,0,.16,1.2,.72,1],[-.13,.08,.03,.12,1,.75,.9],[.11,.17,.08,.13,.9,.95,1.0],[.07,.07,-.13,.11,1.1,.9,1],[-.03,.23,-.06,.10,.75,1.1,.8]]){
    const part=new THREE.IcosahedronGeometry(radius,0);
    part.scale(sx,sy,sz);part.translate(x,y,z);shrubParts.push(part);
  }
  const bushGeometry=mergeGeometries(shrubParts);
  shrubParts.forEach(part=>part.dispose());
  const shrubs=new THREE.InstancedMesh(bushGeometry,m('#818275',0,.95,.18,40),4000);
  const dummy=new THREE.Object3D();
  let seed=6393, index=0;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  while(index<shrubs.count){
    const x=(random()-.50)*191+24,z=(random()-.50)*191+24;
    if((x>=-13&&x<=70&&Math.abs(z)<6.7)||(z>=-13&&z<=70&&Math.abs(x)<6.7)||Math.hypot(x,z)<13)continue;
    const scale=.36+random()*1.35;
    dummy.position.set(x,terrainHeight(x,z),z);
    dummy.rotation.set(0,random()*PI,0);
    dummy.scale.set(scale,.73*scale,scale*.82);dummy.updateMatrix();
    shrubs.setMatrixAt(index,dummy.matrix);
    shrubs.setColorAt(index,color('#c4baa0').lerp(color('#777d63'),random()*.69));
    index++;
  }
  shrubs.computeBoundingSphere();shrubs.receiveShadow=true;scene.add(shrubs);
  const stones=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11,0),m('#9b9384',0,.97,.15,38),2200);
  for(let i=0;i<stones.count;i++){
    const u=random()*66,v=(random()>.5?1:-1)*(2.4+random()*.68),s=.32+random()*1.5,axis=i%2;
    const x=axis? v:u,z=axis?u:v;
    dummy.position.set(x,terrainHeight(x,z)+.065*s,z);
    dummy.rotation.set(0,random()*PI,0);dummy.scale.set(s,.35*s,.73*s);dummy.updateMatrix();
    stones.setMatrixAt(i,dummy.matrix);stones.setColorAt(i,color('#b3b0a7').lerp(color('#77766d'),random()*.7));
  }
  stones.computeBoundingSphere();stones.receiveShadow=true;scene.add(stones);
  const wave=createWaveSheet(110,.42,.34,[.82,-.58],15.5);
  wave.position.set(27,1.65,27);
  scene.add(wave);
  return { scene,wave };
}

function tubeShell() {
  const geometry=new THREE.CylinderGeometry(1.82,1.82,75,128,1,true);
  geometry.rotateX(PI/2);
  geometry.translate(0,0,37.5);
  return new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    side:THREE.BackSide,
    vertexShader:`
      varying vec2 vUv;
      varying vec3 vLocal;
      void main(){ vUv=uv;vLocal=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader:`
      varying vec2 vUv;
      varying vec3 vLocal;
      float hash(vec2 p){return fract(sin(dot(p,vec2(94.71,45.22)))*48591.23);}
      void main(){
        float a=atan(vLocal.y,vLocal.x);
        float z=vLocal.z;
        float lower=.43+.57*smoothstep(-1.,1.,sin(a));
        float key=pow(max(0.,cos(a-1.10)),17.);
        float fill=pow(max(0.,cos(a-.1)),6.);
        float secondary=pow(max(0.,cos(a+2.45)),24.);
        float welded=abs(fract(z/3.4)-.5);
        float seams=1.-smoothstep(.007,.024,welded);
        float seamEdge=exp(-pow((welded-.028)*82.,2.));
        float brushed=hash(vec2(floor(vUv.x*1400.),floor(z*4.5)));
        float fine=hash(vec2(floor(vUv.x*2700.),floor(z*13.)));
        float broad=sin(z*1.4+sin(a*6.)*.38)*.023+sin(z*.17+a*5.)*.022;
        float weldLong=exp(-pow(sin(a+.75)*115.,2.));
        float rings=pow(.5+.5*sin(z*21.+sin(a*14.)*.08),10.);
        vec3 base=vec3(.11,.135,.158)*lower;
        base+=vec3(.26,.31,.34)*key+vec3(.15,.17,.20)*secondary+vec3(.07,.084,.10)*fill;
        base*=.87+.20*brushed+.10*fine+broad;
        base=mix(base,vec3(.052,.057,.065),seams*.75);
        base+=vec3(.07,.082,.087)*seamEdge+vec3(.055,.058,.064)*weldLong+vec3(.014,.014,.013)*rings;
        base+=vec3(.19,.065,.025)*pow(max(0.,cos(a+1.35)),28.)*.59;
        base*=.69+.31*exp(-max(z,0.)*.018);
        gl_FragColor=vec4(base,1.);
      }`,
  }));
}

function makeTube() {
  const scene=new THREE.Scene();
  scene.background=color('#080e15');
  scene.fog=new THREE.FogExp2('#101820',.027);
  scene.add(tubeShell());
  scene.add(new THREE.HemisphereLight('#b5c9da','#22252b',1.7));
  const light = new THREE.DirectionalLight('#d5dbe0',2.5);
  light.position.set(-3,3,-3);scene.add(light);
  const ringMaterial = weathered('#9aa6af',.75,.29,.075,145);
  const edgeMaterial = weathered('#525e67',.76,.39,.09,150);
  const polishedMaterial = new THREE.MeshStandardMaterial({color:'#c2cbd0',metalness:.94,roughness:.23});
  const gasketMaterial = new THREE.MeshStandardMaterial({color:'#292e34',metalness:.22,roughness:.69});
  const ringCount=22;
  const mainRings=new THREE.InstancedMesh(new THREE.TorusGeometry(1.785,.084,14,96),ringMaterial,ringCount);
  const edgeRings=new THREE.InstancedMesh(new THREE.TorusGeometry(1.724,.025,10,84),polishedMaterial,ringCount*2);
  const gaskets=new THREE.InstancedMesh(new THREE.TorusGeometry(1.756,.027,10,84),gasketMaterial,ringCount);
  const dummy=new THREE.Object3D();
  for(let i=0;i<ringCount;i++) {
    const z=1.7+i*3.4;
    dummy.position.set(0,0,z);dummy.updateMatrix();mainRings.setMatrixAt(i,dummy.matrix);
    gaskets.setMatrixAt(i,dummy.matrix);
    dummy.position.z=z-.095;dummy.updateMatrix();edgeRings.setMatrixAt(i*2,dummy.matrix);
    dummy.position.z=z+.095;dummy.updateMatrix();edgeRings.setMatrixAt(i*2+1,dummy.matrix);
  }
  mainRings.computeBoundingSphere();edgeRings.computeBoundingSphere();gaskets.computeBoundingSphere();
  scene.add(mainRings,edgeRings,gaskets);
  const boltCount=36;
  const bolts=new THREE.InstancedMesh(new THREE.CylinderGeometry(.044,.044,.06,6),polishedMaterial,ringCount*boltCount);
  const washers=new THREE.InstancedMesh(new THREE.CylinderGeometry(.064,.064,.014,12),edgeMaterial,ringCount*boltCount);
  for(let i=0;i<ringCount;i++)for(let j=0;j<boltCount;j++){
    const angle=2*PI*j/boltCount;
    dummy.position.set(1.733*Math.cos(angle),1.733*Math.sin(angle),1.575+i*3.4);
    dummy.rotation.set(PI/2,angle,0);
    dummy.updateMatrix();bolts.setMatrixAt(i*boltCount+j,dummy.matrix);
    dummy.position.z+=.032;dummy.updateMatrix();washers.setMatrixAt(i*boltCount+j,dummy.matrix);
  }
  bolts.computeBoundingSphere();washers.computeBoundingSphere();scene.add(bolts,washers);
  const bellowsCount=5, corrugations=13;
  const bellows=new THREE.InstancedMesh(new THREE.TorusGeometry(1.756,.049,12,96),ringMaterial,bellowsCount*corrugations);
  dummy.rotation.set(0,0,0);
  for(let i=0;i<bellowsCount;i++)for(let j=0;j<corrugations;j++){
    dummy.position.set(0,0,9.4+i*13.6+j*.097);
    dummy.updateMatrix();bellows.setMatrixAt(i*corrugations+j,dummy.matrix);
  }
  bellows.computeBoundingSphere();scene.add(bellows);
  const chamberMaterial=new THREE.MeshStandardMaterial({color:'#53626f',side:THREE.BackSide,metalness:.65,roughness:.42});
  const reducer=new THREE.CylinderGeometry(1.82,2.70,2.4,96,1,true);
  reducer.rotateX(-PI/2);reducer.translate(0,0,76.2);
  scene.add(new THREE.Mesh(reducer,chamberMaterial));
  const chamber=new THREE.CylinderGeometry(2.70,2.70,11,120,1,true);
  chamber.rotateX(PI/2);chamber.translate(0,0,82.9);
  scene.add(new THREE.Mesh(chamber,chamberMaterial));
  const endCap=new THREE.Mesh(new THREE.CircleGeometry(2.7,120),new THREE.MeshStandardMaterial({color:'#303e48',metalness:.55,roughness:.7,side:THREE.DoubleSide}));
  endCap.position.z=88.3;scene.add(endCap);
  for(const z of [75.1,78,86.8]){
    const flange=new THREE.Mesh(new THREE.TorusGeometry(z===75.1?1.78:2.62,.085,16,120),ringMaterial);
    flange.position.z=z;scene.add(flange);
  }
  const beamMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uTime:{value:0}},
    vertexShader:`
      varying vec3 vP;
      void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform float uTime;varying vec3 vP;
      void main(){
        float ripple=.93+.07*sin(vP.z*.73-uTime*2.);
        gl_FragColor=vec4(.88,.36,.17,.27*ripple);
      }`,
  });
  const beam=(radius,material) => {
    const geometry=new THREE.CylinderGeometry(radius,radius,81,12,1,true);
    geometry.rotateX(PI/2);geometry.translate(0,0,40.5);
    const obj=new THREE.Mesh(geometry,material);obj.renderOrder=2;return obj;
  };
  scene.add(beam(.014,new THREE.MeshBasicMaterial({color:'#c08055'})),beam(.048,beamMaterial));
  const frame=new THREE.Mesh(new THREE.TorusGeometry(.68,.105,20,108),polishedMaterial);
  frame.position.z=81.0;scene.add(frame);
  const diskGeometry=new THREE.CylinderGeometry(.60,.60,.16,84);
  diskGeometry.rotateX(PI/2);
  const mirror = new THREE.Mesh(diskGeometry,new THREE.ShaderMaterial({
    vertexShader:`varying vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec3 vP;
      void main(){
        float r=length(vP.xy);
        float streak=exp(-pow((vP.y-vP.x*.51+.10)*7.,2.));
        float beam=exp(-r*r*230.);
        float fine=exp(-pow((vP.y+vP.x*.8-.24)*23.,2.));
        vec3 c=vec3(.17,.24,.32)+streak*vec3(.21,.26,.33)+fine*vec3(.14,.19,.26)+beam*vec3(.56,.23,.11);
        c*=1.-smoothstep(.52,.61,r)*.65;
        gl_FragColor=vec4(c,1.);
      }`,
  }));
  mirror.position.z=81.1;scene.add(mirror);
  for(const [radius,thickness,z] of [[.82,.06,81.15],[.93,.065,81.44],[.73,.045,81.35]]){
    const rim=new THREE.Mesh(new THREE.TorusGeometry(radius,thickness,16,96),radius>.8?edgeMaterial:ringMaterial);
    rim.position.z=z;scene.add(rim);
  }
  const brackets=[];
  for(let j=0;j<4;j++){
    const angle=j*PI/2;
    const support=new THREE.Mesh(new THREE.BoxGeometry(.20,1.58,.36),edgeMaterial);
    support.position.set(Math.sin(angle)*1.57,Math.cos(angle)*1.57,81.26);support.rotation.z=-angle;
    scene.add(support);
    brackets.push([Math.sin(angle)*2.32,Math.cos(angle)*2.32,81.26,.32,.32,.46]);
  }
  batchBoxes(scene,brackets,ringMaterial);
  const pedestal=new THREE.Mesh(new THREE.BoxGeometry(1.76,1.40,.92),edgeMaterial);
  pedestal.position.set(0,-1.94,81.8);scene.add(pedestal);
  const endLight=new THREE.PointLight('#a0b9cb',12,9,2);
  endLight.position.set(-1.5,1.65,79.6);scene.add(endLight);
  return { scene,beamMaterial };
}

const EARTH_POSES=[
  [9.21,[8.4,3.6,44],[0,0,0],42],
  [9.40,[3.6,3.0,23],[0,.06,0],42],
  [9.49,[1.5,3.0,15.2],[0,.13,0],42],
  [9.60,[.55,3.5,10.0],[0,.35,0],43],
  [9.72,[.6,3.5,6.25],[.3,1.2,1.4],44],
  [9.89,[.70,2.9,2.9],[.6,1.8,1.7],51],
];
const SITE_POSES=[
  [9.76,[86,193,112],[25,0,25],49],
  [9.93,[72,90,88],[25,0,25],47],
  [10,[69,79,83],[25,0,25],47],
  [10.48,[29,26,-19],[28,1,8],48],
  [11,[11,5.2,-6.1],[48,.8,0],49],
  [11.45,[41,2.2,-1.4],[64,1,0],48],
  [11.77,[65,1.7,-.4],[71,1,0],48],
];
const TUBE_POSES=[
  [11.45,[.57,.36,1.1],[-.05,0,18],58],
  [11.77,[.64,.27,10],[0,.03,75],55],
  [12,[.64,.27,22],[0,.03,75],55],
  [12.48,[.53,-.13,48],[0,0,81],49],
  [13,[.68,-.25,67],[0,0,81],47],
];
const ANALYSIS_POSES=[
  [13.23,[1.4,3.5,19],[0,2.4,-1],43],
  [13.78,[.8,3.0,12.8],[0,2.5,-1],43],
  [19.10,[.8,3.0,12.8],[0,2.5,-1],43],
  [19.50,[1.1,3.4,19],[0,2.5,-1],43],
];

export class DetectorJourney {
  constructor(renderer,container,surfaceUrl,cloudsUrl,requestFrame) {
    this.renderer=renderer;
    this.earth=makeEarth(surfaceUrl,cloudsUrl,requestFrame);
    this.site=makeSite();
    this.tube=makeTube();
    this.analysis=makeAnalysis();
    this.camera=new THREE.PerspectiveCamera(48,16/9,.045,1100);
    if(renderer.isWebGLRenderer){
      try {
        const pmrem=new THREE.PMREMGenerator(renderer);
        const room=new RoomEnvironment();
        this.tubeEnvironment=pmrem.fromScene(room,.07);
        this.tube.scene.environment=this.tubeEnvironment.texture;
        this.tube.scene.environmentIntensity=.72;
        this.analysis.scene.environment=this.tubeEnvironment.texture;
        this.analysis.scene.environmentIntensity=.19;
        room.dispose();pmrem.dispose();
      } catch(error) {
        console.warn('Tube environment reflection unavailable',error);
      }
    }
    for(const stage of ['earth','site','tube','analysis']){
      const poses=stage==='earth'?EARTH_POSES:stage==='site'?SITE_POSES:stage==='tube'?TUBE_POSES:ANALYSIS_POSES;
      const pose=poseAt(poses,poses[1][0]);
      this.camera.position.copy(pose.position);this.camera.lookAt(pose.target);
      this.renderer.compile(this[stage].scene,this.camera);
    }
  }
  resize(width,height,portrait) {
    this.width=width;this.height=height;this.portrait=portrait;
  }
  renderStage(stage,progress,time,reduced) {
    const scene=this[stage];
    const poses=stage==='earth'?EARTH_POSES:stage==='site'?SITE_POSES:stage==='tube'?TUBE_POSES:ANALYSIS_POSES;
    const pose=poseAt(poses,progress);
    this.camera.position.copy(pose.position);
    this.camera.lookAt(pose.target);
    this.camera.fov=pose.fov+(this.portrait?12:0);
    const offset=stage==='earth'?0:stage==='site'?.16*ease(progress,9.76,10):stage==='analysis'?.16:lerp(.0,.21,ease(progress,11.72,13));
    const mobileOffset=stage==='earth'?0:stage==='site'?.22*ease(progress,9.76,10):stage==='analysis'?.14:.22*ease(progress,11.72,12);
    this.camera.setViewOffset(this.width,this.height,this.portrait?0:this.width*offset,this.portrait?this.height*mobileOffset:0,this.width,this.height);
    const clock=reduced?2:time;
    if(stage==='earth'){
      scene.sky.material.uniforms.uTime.value=clock;
      scene.sky.material.uniforms.uDpr.value=this.renderer.getPixelRatio();
      scene.globe.rotation.y=.63+ease(progress,9.25,9.89)*.16+(reduced?0:.022*Math.sin(time*.035));
      scene.clouds.rotation.y=scene.globe.rotation.y+.008+(reduced?0:.009*Math.sin(time*.047));
      scene.wave.material.uniforms.uTime.value=clock+progress*5;
      scene.wave.material.uniforms.uOpacity.value=.52*(1-ease(progress,9.68,9.86));
    }else if(stage==='site'){
      scene.wave.material.uniforms.uTime.value=clock;
      scene.wave.material.uniforms.uOpacity.value=.39*(1-.75*ease(progress,10.2,11.4));
    }else if(stage==='tube'){
      scene.beamMaterial.uniforms.uTime.value=clock;
    }
    this.renderer.render(scene.scene,this.camera);
  }
}
