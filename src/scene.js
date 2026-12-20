import * as THREE from 'three';
import surfaceUrl from './assets/neutron-surface.png';
import earthSurfaceUrl from './assets/earth-blue-marble.jpg';
import earthCloudsUrl from './assets/earth-clouds-real.png';
import { DetectorJourney, detectorRoute } from './detector.js';
import {
  makeDeepSky,
  makeThermalStar,
  makeThinAtmosphere,
  makeMagneticField,
  makeSpacetime,
  makeStellarHalo,
  makeRotationAxis,
} from './visuals.js';

export class MagnetarScene {
  constructor(container, requestFrame = () => {}) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#020308');
    this.camera = new THREE.PerspectiveCamera(40, 16/9, .045, 4600);
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false });
    this.resolutionScale = .93;
    this.frameAverage = 16.7;
    this.lastScaleChange = 0;
    this.stationarySince = 0;
    this.lastCamera = null;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.append(this.renderer.domElement);

    this.starfield = makeDeepSky();
    this.scene.add(this.starfield);

    this.stellarSystem = new THREE.Group();
    this.stellarSystem.rotation.z = .12;
    this.rotation = new THREE.Group();
    this.surface = makeThermalStar(surfaceUrl, requestFrame);
    this.atmosphere = makeThinAtmosphere();
    this.magnetosphere = makeMagneticField();
    this.rotationAxis = makeRotationAxis();
    this.rotation.add(this.surface, this.atmosphere, this.magnetosphere.group);
    this.stellarSystem.add(this.rotation);
    this.stellarSystem.add(this.rotationAxis.group);
    this.scene.add(this.stellarSystem);

    this.wave = makeSpacetime();
    this.scene.add(this.wave.group);
    this.halo = makeStellarHalo();
    this.scene.add(this.halo);
    this.rotationPhase = .15;
    this.waveTime = 0;
    this.fieldTime = 0;
    this.lastViewX = NaN;
    this.lastViewY = NaN;
    this.resize();
    this.renderer.compile(this.scene, this.camera);
    this.journey = new DetectorJourney(this.renderer, container, earthSurfaceUrl, earthCloudsUrl, requestFrame);
    this.journey.resize(this.width,this.height,this.portrait);
  }
  applyResolution() {
    const baseRatio = Math.min(window.devicePixelRatio, 1.15, Math.sqrt(1600000/(this.width*this.height)));
    this.renderer.setPixelRatio(Math.max(.52, baseRatio * this.resolutionScale));
    this.starfield.material.uniforms.uDpr.value = this.renderer.getPixelRatio();
  }
  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.portrait = this.width / this.height <= 1.25;
    this.applyResolution();
    this.renderer.setSize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.fov = this.portrait ? 48 : 40;
    this.camera.updateProjectionMatrix();
    this.lastViewX = NaN;
    this.lastViewY = NaN;
    this.lastCamera = null;
    if (this.journey) this.journey.resize(this.width,this.height,this.portrait);
  }
  render(state, time, reduceMotion, delta = 0, traveling = false, progress = 0, route=detectorRoute(progress,reduceMotion), motionDelta=Math.min(delta,.04)) {
    if (traveling) this.stationarySince = time;
    if (!reduceMotion && delta > 0) {
      this.frameAverage += (Math.min(.09,delta)*1000-this.frameAverage)*.075;
      if (this.frameAverage > (traveling&&route.dissolve<.75?23.5:21.8) && time-this.lastScaleChange > .9 && this.resolutionScale > .62) {
        this.resolutionScale = Math.max(.62, this.resolutionScale-.10);
        this.applyResolution();
        this.lastScaleChange = time;
      } else if (!traveling && time-this.stationarySince > 5 && time-this.lastScaleChange > 7
        && this.frameAverage < 17.2 && this.resolutionScale < 1) {
        this.resolutionScale = Math.min(1, this.resolutionScale+.045);
        this.applyResolution();
        this.lastScaleChange = time;
      }
    }
    if(route.stage==='star')this.renderStar(state,time,reduceMotion,motionDelta,route);
    else this.journey.renderStage(route.stage,progress,time,reduceMotion);
  }
  renderStar(state,time,reduceMotion,delta,route) {
    if(route.final){
      const finalEase=THREE.MathUtils.smoothstep(route.progress,19.495,20);
      state={...state,distance:Math.exp(THREE.MathUtils.lerp(Math.log(13.4),Math.log(9.3),finalEase)),
        azimuth:.17,elevation:.22,offset:-.245,mobileY:.22,field:.65,wave:.19,glow:1,axis:0,sim:0,
        rotation:.72,waveFrequency:.89,waveAmplitude:.66,fieldStrength:1};
    }
    if (route.departure > 0) {
      const phase = route.departure;
      state = { ...state, distance: state.distance * (180/state.distance)**phase,
        field: state.field*(1-phase), wave: state.wave*(1-.45*phase), axis: state.axis*(1-phase),
        sim:state.sim*(1-phase),offset:state.offset*(1-phase),mobileY:state.mobileY*(1-phase) };
    }
    const sceneTime = reduceMotion ? 1.5 : time;
    const distance = state.distance * (this.portrait ? 1.43 + state.sim*.16 : 1);
    if (!this.lastCamera || this.lastCamera.distance !== distance || this.lastCamera.azimuth !== state.azimuth || this.lastCamera.elevation !== state.elevation) {
      const flatDistance = Math.cos(state.elevation) * distance;
      this.camera.position.set(
        Math.sin(state.azimuth) * flatDistance,
        Math.sin(state.elevation) * distance,
        Math.cos(state.azimuth) * flatDistance,
      );
      this.camera.lookAt(0, 0, 0);
      this.lastCamera = { distance, azimuth: state.azimuth, elevation: state.elevation };
    }
    const viewX = this.portrait ? 0 : this.width * state.offset;
    const viewY = this.portrait ? this.height * (state.mobileY + state.sim*.055*(1-(state.centered??0))) : 0;
    if (viewX !== this.lastViewX || viewY !== this.lastViewY) {
      this.camera.setViewOffset(this.width, this.height,viewX,viewY,this.width,this.height);
      this.lastViewX = viewX;
      this.lastViewY = viewY;
    }

    if (!reduceMotion) {
      this.rotationPhase += delta * .53 * state.rotation;
      this.waveTime += delta * state.waveFrequency;
      this.fieldTime += delta * (.20 + 1.45 * state.fieldStrength) * state.rotation;
    }
    this.rotation.rotation.y = reduceMotion ? .7 : this.rotationPhase;
    this.rotationAxis.ring.rotation.y = reduceMotion ? .3 : this.rotationPhase*.42;
    this.rotationAxis.axisMaterial.opacity = .67*state.axis;
    this.rotationAxis.ringMaterial.opacity = .75*state.axis;
    this.rotationAxis.group.visible = state.axis > .002;
    this.starfield.material.uniforms.uTime.value = sceneTime;
    this.surface.material.uniforms.uTime.value = sceneTime;
    this.surface.material.uniforms.uGlow.value = state.glow;
    this.magnetosphere.material.uniforms.uTime.value = sceneTime;
    this.magnetosphere.material.uniforms.uOpacity.value = state.field;
    this.magnetosphere.material.uniforms.uStrength.value = state.fieldStrength;
    this.magnetosphere.material.uniforms.uFlow.value = reduceMotion ? 1.5 : this.fieldTime;
    this.magnetosphere.group.visible = state.field > .001 && state.fieldStrength > .002;
    this.wave.material.uniforms.uTime.value = reduceMotion ? 1.5 : this.waveTime;
    this.wave.material.uniforms.uOpacity.value = state.wave;
    this.wave.material.uniforms.uAmplitude.value = state.waveAmplitude;
    this.wave.material.uniforms.uFrequency.value = state.waveFrequency;
    this.wave.group.visible = state.wave > .001;
    this.halo.material.opacity = THREE.MathUtils.lerp(.11,.91,THREE.MathUtils.smoothstep(state.distance,12,72));
    this.halo.visible = true;
    this.renderer.render(this.scene, this.camera);
  }
}
