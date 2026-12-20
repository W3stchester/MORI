import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const STELLAR_RADIUS = 1.27;

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function makeDeepSky() {
  const random = seededRandom(482719);
  const positions = [], colors = [], sizes = [], seeds = [];
  const skyColors = [
    [1.0,.96,.89], [.89,.93,1.0], [.96,.91,.83],
    [.95,.95,.95], [.91,.93,.97], [1.0,.93,.83],
  ];
  const planeNormal = new THREE.Vector3(.48,.82,-.30).normalize();
  for (let index = 0; index < 24000; index++) {
    const foreground = index < 1700;
    const disk = index > 10500;
    const distance = foreground ? 38 + 330*random() : 420 + 1770*Math.pow(random(),.57);
    const phi = TAU * random();
    const cosine = 2*random()-1;
    const sine = Math.sqrt(1-cosine*cosine);
    const direction = new THREE.Vector3(sine*Math.cos(phi),cosine,sine*Math.sin(phi));
    if (disk) {
      const perpendicular = direction.dot(planeNormal);
      direction.addScaledVector(planeNormal, -perpendicular*(.62+.33*random())).normalize();
    }
    positions.push(direction.x*distance,direction.y*distance,direction.z*distance);
    const tint = skyColors[Math.floor(random()*skyColors.length)];
    const magnitude = Math.pow(random(),5.4);
    const brightness = (disk ? .09 : .13)+.77*magnitude;
    colors.push(tint[0]*brightness,tint[1]*brightness,tint[2]*brightness);
    sizes.push(.62+2.75*Math.pow(random(),8.3)+(foreground?.20:0));
    seeds.push(random()*TAU);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('aColor',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('aSize',new THREE.Float32BufferAttribute(sizes,1));
  geometry.setAttribute('aSeed',new THREE.Float32BufferAttribute(seeds,1));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime:{value:0}, uDpr:{value:1} },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime, uDpr;
      varying vec3 vColor;
      varying float vSize;
      void main() {
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vColor=aColor*(.96+.04*sin(uTime*.36+aSeed));
        vSize=aSize;
        gl_PointSize=clamp(aSize*uDpr*(1.+18./max(18.,-mv.z)),1.,7.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vSize;
      void main() {
        vec2 offset=gl_PointCoord*2.-1.;
        float rad=length(offset);
        float core=exp(-rad*rad*9.);
        float halo=exp(-rad*rad*2.8)*.22;
        float diffraction=pow(max(0.,1.-abs(offset.x)*10.),2.)*exp(-abs(offset.y)*6.);
        diffraction+=pow(max(0.,1.-abs(offset.y)*10.),2.)*exp(-abs(offset.x)*6.);
        float large=smoothstep(2.1,3.8,vSize);
        float alpha=(core+halo+diffraction*large*.14)*(1.-smoothstep(.72,1.,rad));
        gl_FragColor=vec4(vColor,alpha);
      }`,
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(geometry,material);
  stars.frustumCulled=false;
  return stars;
}

export function makeThermalStar(textureUrl, requestFrame = () => {}) {
  const geometry = new THREE.SphereGeometry(STELLAR_RADIUS,160,112);
  const fallback = new THREE.DataTexture(new Uint8Array([143,128,0,255]),1,1);
  fallback.needsUpdate = true;
  const material = new THREE.ShaderMaterial({
    uniforms:{ uTime:{value:0}, uGlow:{value:1}, uThermal:{value:fallback} },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal, vView;
      void main() {
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vView=mv.xyz;
        vNormal=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform float uTime, uGlow;
      uniform sampler2D uThermal;
      varying vec2 vUv;
      varying vec3 vNormal, vView;
      void main() {
        vec3 textureData=texture2D(uThermal,vUv).rgb;
        float temperature=textureData.r*2.1;
        float hotspot=textureData.b;
        float mu=clamp(dot(normalize(vNormal),normalize(-vView)),0.,1.);
        float limb=.31+.69*pow(mu,.51);
        float thermalWeight=smoothstep(.28,1.1,temperature);
        vec3 cool=vec3(.22,.37,.72);
        vec3 warm=vec3(.46,.66,.99);
        vec3 white=vec3(.77,.88,1.0);
        vec3 matter=mix(cool,warm,smoothstep(.35,.85,temperature));
        matter=mix(matter,white,thermalWeight*.54);
        float luminance=pow(temperature,1.48)*limb*(.92+.08*uGlow);
        float textureContrast=.83+.34*textureData.g;
        vec3 color=matter*luminance*textureContrast;
        color+=vec3(.10,.22,.46)*pow(1.-mu,8.)*.35;
        color+=vec3(.13,.22,.36)*hotspot*.36;
        color*=.99+.01*sin(uTime*.57+textureData.r*19.);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  if (textureUrl) {
    new THREE.TextureLoader().load(textureUrl, texture => {
      texture.colorSpace = THREE.NoColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = 4;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      material.uniforms.uThermal.value = texture;
      fallback.dispose();
      requestFrame();
    });
  }
  const mesh=new THREE.Mesh(geometry,material);
  mesh.scale.set(1.022,.990,1.0);
  return mesh;
}

export function makeThinAtmosphere() {
  const group=new THREE.Group();
  for (const [radius,intensity,exponent,side] of [
    [1.282,.15,4.3,THREE.FrontSide],
    [1.311,.085,6.7,THREE.BackSide],
    [1.357,.036,8.5,THREE.BackSide],
  ]) {
    const material=new THREE.ShaderMaterial({
      uniforms:{ uIntensity:{value:intensity},uExponent:{value:exponent} },
      vertexShader: `
        varying vec3 vNormal, vView;
        void main() {
          vec4 mv=modelViewMatrix*vec4(position,1.);
          vNormal=normalize(normalMatrix*normal);
          vView=normalize(-mv.xyz);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `
        uniform float uIntensity,uExponent;
        varying vec3 vNormal,vView;
        void main() {
          float mu=abs(dot(normalize(vNormal),normalize(vView)));
          float edge=pow(1.-mu,uExponent);
          gl_FragColor=vec4(.53,.70,.96,edge*uIntensity);
        }`,
      side,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    });
    const shell=new THREE.Mesh(new THREE.SphereGeometry(radius,80,56),material);
    shell.scale.set(1.022,.99,1);
    group.add(shell);
  }
  return group;
}

function fieldPoint(shell, azimuth, fraction) {
  const foot=Math.asin(Math.sqrt(1.28/shell));
  const theta=foot+(Math.PI-2*foot)*fraction;
  const radius=shell*Math.sin(theta)**2;
  const twist=.16*Math.sin(theta)**2*Math.sin(fraction*Math.PI)*(shell/3.9);
  const angle=azimuth+twist;
  return new THREE.Vector3(radius*Math.sin(theta)*Math.cos(angle),radius*Math.cos(theta),radius*Math.sin(theta)*Math.sin(angle));
}

export function makeMagneticField() {
  const group=new THREE.Group();
  const uniforms={ uOpacity:{value:0},uTime:{value:0},uStrength:{value:1},uFlow:{value:0} };
  const material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute float aThreshold,aSeed;
      varying vec2 vUv; varying vec3 vNormal,vView;
      varying float vThreshold,vSeed;
      void main() {
        vUv=uv;
        vThreshold=aThreshold;
        vSeed=aSeed;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vNormal=normalize(normalMatrix*normal);
        vView=normalize(-mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform float uOpacity,uTime,uStrength,uFlow;
      varying vec2 vUv; varying vec3 vNormal,vView;
      varying float vThreshold,vSeed;
      void main() {
        float facing=abs(dot(normalize(vNormal),normalize(vView)));
        float ends=smoothstep(0.,.13,vUv.x)*(1.-smoothstep(.87,1.,vUv.x));
        float pulse=.5+.5*sin(vUv.x*48.-uFlow*4.+vSeed*6.283);
        float shade=.69+.31*facing;
        float visibility=smoothstep(vThreshold-.08,vThreshold+.10,uStrength);
        float alpha=uOpacity*visibility*smoothstep(0.,.24,uStrength)*(.43+.27*pow(pulse,9.))*(.48+.52*ends)*shade;
        vec3 tint=mix(vec3(.22,.43,.69),vec3(.42,.70,.96),ends*.73+.12*pulse);
        gl_FragColor=vec4(tint,alpha);
      }`,
    transparent:true,depthWrite:false,blending:THREE.NormalBlending,
  });
  const random=seededRandom(9217);
  const shells=[1.55,1.73,1.97,2.24,2.55,2.90,3.32,3.80,4.40];
  const tubes=[];
  for (let shellIndex=0;shellIndex<shells.length;shellIndex++) {
    const shell=shells[shellIndex];
    const count=shellIndex<3?16:24;
    for(let index=0;index<count;index++){
      const azimuth=TAU*index/count+.12*shellIndex;
      const points=Array.from({length:65},(_,sample)=>fieldPoint(shell,azimuth,sample/64));
      const curve=new THREE.CatmullRomCurve3(points);
      const mainLine=index%4===0;
      const thickness=(mainLine?.0068:.0035+random()*.0018)*(1.0-shellIndex*.045);
      const tube=new THREE.TubeGeometry(curve,64,thickness,4,false);
      const threshold=mainLine?.08+shellIndex*.045:.19+shellIndex*.055+random()*.20;
      tube.setAttribute('aThreshold',new THREE.Float32BufferAttribute(new Float32Array(tube.attributes.position.count).fill(threshold),1));
      tube.setAttribute('aSeed',new THREE.Float32BufferAttribute(new Float32Array(tube.attributes.position.count).fill(random()),1));
      tubes.push(tube);
    }
  }
  const merged=mergeGeometries(tubes);
  tubes.forEach(tube=>tube.dispose());
  group.add(new THREE.Mesh(merged,material));
  const shellPositions=[], azimuths=[], phases=[], speeds=[], sizes=[], placeholders=[];
  for(let index=0;index<3200;index++){
    const shell=shells[Math.floor(random()*shells.length)];
    const angle=Math.floor(random()*36)*TAU/36+(random()-.5)*.06;
    shellPositions.push(shell+(random()-.5)*.045);
    azimuths.push(angle);
    phases.push(random());
    speeds.push((.035+.05*random())*(random()>.5?1:-1));
    sizes.push(.65+1.55*Math.pow(random(),4));
    placeholders.push(0,0,0);
  }
  const particlesGeometry=new THREE.BufferGeometry();
  particlesGeometry.setAttribute('position',new THREE.Float32BufferAttribute(placeholders,3));
  particlesGeometry.setAttribute('aShell',new THREE.Float32BufferAttribute(shellPositions,1));
  particlesGeometry.setAttribute('aAzimuth',new THREE.Float32BufferAttribute(azimuths,1));
  particlesGeometry.setAttribute('aPhase',new THREE.Float32BufferAttribute(phases,1));
  particlesGeometry.setAttribute('aSpeed',new THREE.Float32BufferAttribute(speeds,1));
  particlesGeometry.setAttribute('aSize',new THREE.Float32BufferAttribute(sizes,1));
  const particlesMaterial=new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime,uStrength,uFlow;
      attribute float aShell,aAzimuth,aPhase,aSpeed,aSize;
      varying float vFade;
      void main() {
        float fraction=fract(aPhase+uFlow*aSpeed);
        float foot=asin(sqrt(1.28/aShell));
        float theta=foot+(3.14159265-2.*foot)*fraction;
        float radius=aShell*sin(theta)*sin(theta);
        float twist=.16*sin(theta)*sin(theta)*sin(fraction*3.14159265)*(aShell/3.9);
        float azimuth=aAzimuth+twist;
        vec3 point=vec3(radius*sin(theta)*cos(azimuth),radius*cos(theta),radius*sin(theta)*sin(azimuth));
        vec4 mv=modelViewMatrix*vec4(point,1.);
        gl_PointSize=clamp(aSize*6./max(2.,-mv.z),.7,3.2);
        gl_Position=projectionMatrix*mv;
        float threshold=.12+(aShell-1.55)*.17+fract(aPhase*13.79)*.3;
        vFade=smoothstep(0.,.09,fraction)*(1.-smoothstep(.91,1.,fraction))*smoothstep(threshold-.10,threshold+.10,uStrength);
      }`,
    fragmentShader: `
      uniform float uOpacity,uStrength;
      varying float vFade;
      void main() {
        float distanceFromCenter=length(gl_PointCoord-.5)*2.;
        float alpha=exp(-distanceFromCenter*distanceFromCenter*5.)*(1.-smoothstep(.65,1.,distanceFromCenter));
        gl_FragColor=vec4(.48,.75,.96,alpha*vFade*uOpacity*smoothstep(0.,.24,uStrength)*.84);
      }`,
    transparent:true,depthWrite:false,blending:THREE.NormalBlending,
  });
  const particles=new THREE.Points(particlesGeometry,particlesMaterial);
  particles.frustumCulled=false;
  group.add(particles);
  group.rotation.z=-.40;
  group.rotation.x=.055;
  return {group,material};
}

export function makeSpacetime() {
  const group=new THREE.Group();
  const uniforms={uTime:{value:0},uOpacity:{value:0},uAmplitude:{value:.8},uFrequency:{value:1}};
  const geometry=new THREE.PlaneGeometry(22,22,160,160);
  const material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime,uAmplitude,uFrequency;
      varying vec2 vRest;
      varying vec3 vSurface;
      varying vec2 vPolarization;
      varying float vEnvelope;
      void main(){
        vec2 rest=position.xy;
        float radius=length(rest);
        float angle=atan(rest.y,rest.x+.000001);
        vec2 direction=rest/max(.001,radius);
        vec2 across=vec2(-direction.y,direction.x);
        float phase=radius*5.0*uFrequency-uTime*3.2-2.0*angle;
        float amplitude=1.42*uAmplitude*smoothstep(.92,1.92,radius)/(1.+.18*radius);
        float plus=amplitude*cos(phase);
        float crossPolarization=amplitude*.82*sin(phase);
        float well=-1.12/(1.+.53*radius*radius);
        vec2 shifted=rest+across*(.26*radius*plus);
        float height=well+crossPolarization*(.95+.13*cos(4.*angle));
        vec3 point=vec3(shifted,height);
        vRest=rest;
        vSurface=(modelViewMatrix*vec4(point,1.)).xyz;
        vPolarization=vec2(cos(phase),sin(phase));
        vEnvelope=amplitude;
        gl_Position=projectionMatrix*vec4(vSurface,1.);
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vRest;
      varying vec3 vSurface;
      varying vec2 vPolarization;
      varying float vEnvelope;
      vec2 thread(vec2 coord,float width) {
        vec2 distanceToThread=abs(fract(coord+.5)-.5);
        vec2 pixel=max(fwidth(coord),vec2(.001));
        vec2 result=1.-smoothstep(vec2(width*.3),vec2(width+.55),distanceToThread/pixel);
        return result*(1.-smoothstep(vec2(.28),vec2(.66),pixel));
      }
      void main() {
        float radius=length(vRest);
        float border=1.-smoothstep(7.3,10.8,radius);
        vec2 yarn=thread(vRest*3.8,.50);
        vec2 coarse=thread(vRest*.95,.87);
        vec2 microYarn=thread(vRest*11.4,.32);
        float micro=max(microYarn.x,microYarn.y);
        float fine=max(yarn.x,yarn.y);
        float major=max(coarse.x,coarse.y);
        float intersections=coarse.x*coarse.y;
        vec2 weaveCell=floor(vRest*3.8+.5);
        float alternating=mod(weaveCell.x+weaveCell.y,2.);
        float overUnder=mix(yarn.x,yarn.y,alternating);
        vec3 slope=normalize(cross(dFdx(vSurface),dFdy(vSurface)));
        if(slope.z<0.) slope=-slope;
        float lighting=.50+.50*dot(slope,normalize(vec3(-.35,.76,.55)));
        float crest=pow(clamp(.5+.5*vPolarization.y,0.,1.),7.);
        float ripple=pow(clamp(.5-.5*vPolarization.y,0.,1.),6.);
        float relief=clamp(vEnvelope,0.,1.);
        vec3 valley=vec3(.20,.22,.25);
        vec3 hill=vec3(.56,.55,.52);
        vec3 fabric=mix(valley,hill,clamp(lighting*.76+crest*relief*.23,0.,1.));
        vec3 filament=mix(vec3(.53,.56,.59),vec3(.90,.88,.80),clamp(lighting*.70+crest*.23,0.,1.));
        float gridAlpha=.09*micro+.31*fine+.35*major+.13*intersections+.085*overUnder;
        float surfaceAlpha=.075+.11*lighting+.15*relief*crest+.035*relief*ripple;
        float alpha=uOpacity*border*clamp(surfaceAlpha+gridAlpha,0.,.83);
        vec3 tone=mix(fabric,filament,clamp(fine*.65+major*.43+intersections*.21,0.,1.));
        gl_FragColor=vec4(tone,alpha);
      }`,
    side:THREE.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,blending:THREE.NormalBlending,
  });
  const surface=new THREE.Mesh(geometry,material);
  surface.frustumCulled=false;
  surface.renderOrder=-2;
  group.add(surface);
  group.rotation.set(-1.03,.13,-.10);
  group.position.set(0,-.20,-.25);
  return {group,material};
}

export function makeStellarHalo() {
  const size=192;
  const pixels=new Uint8Array(size*size*4);
  for(let vertical=0;vertical<size;vertical++) for(let horizontal=0;horizontal<size;horizontal++){
    const radius=Math.hypot(horizontal-(size-1)/2,vertical-(size-1)/2)/(size/2);
    const index=(vertical*size+horizontal)*4;
    pixels[index]=209;
    pixels[index+1]=224;
    pixels[index+2]=247;
    const core=Math.exp(-radius*radius*34)*.96;
    const soft=Math.exp(-radius*radius*9)*.10;
    pixels[index+3]=Math.round(255*Math.min(1,core+soft)*Math.max(0,1-radius**6));
  }
  const texture=new THREE.DataTexture(pixels,size,size);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.needsUpdate=true;
  const material=new THREE.SpriteMaterial({
    map:texture,transparent:true,opacity:.85,depthWrite:false,
    blending:THREE.AdditiveBlending,
  });
  const sprite=new THREE.Sprite(material);
  sprite.scale.setScalar(4.1);
  sprite.position.z=-.07;
  return sprite;
}

export function makeRotationAxis() {
  const group = new THREE.Group();
  const axisMaterial = new THREE.LineDashedMaterial({
    color: '#d6e0eb', dashSize: .12, gapSize: .095,
    opacity: 0, transparent: true, depthWrite: false,
  });
  const axisGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0,-2.48,0), new THREE.Vector3(0,2.48,0),
  ]);
  const axis = new THREE.Line(axisGeometry, axisMaterial);
  axis.computeLineDistances();
  group.add(axis);
  const ring = new THREE.Group();
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: '#aebfce', transparent: true, depthWrite: false, opacity: 0,
  });
  for (const baseAngle of [.49, Math.PI+.49]) {
    const radius = 1.78;
    const span = 1.37;
    const points = Array.from({ length: 72 }, (_, index) => {
      const angle = baseAngle + span * index / 71;
      return new THREE.Vector3(radius*Math.cos(angle),.13,radius*Math.sin(angle));
    });
    const curve = new THREE.CatmullRomCurve3(points);
    ring.add(new THREE.Mesh(new THREE.TubeGeometry(curve,73,.012,5,false),ringMaterial));
    const angle = baseAngle + span;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.050,.15,9),ringMaterial);
    const tangent = new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
    tip.position.copy(points.at(-1)).addScaledVector(tangent,.045);
    tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tangent);
    ring.add(tip);
  }
  group.add(ring);
  return { group, ring, axisMaterial, ringMaterial };
}
