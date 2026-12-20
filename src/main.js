import './style.css';
import { slides, makePanels } from './content.js';
import { stateAt, clamp, smoothstep, makeCinematicTimeline, progressForScroll, advanceCinematicMotion, cinematicPanelOpacity } from './timeline.js';
import { MagnetarScene } from './scene.js';
import { detectorRoute } from './detector.js';
import { makeComparison } from './plots.js';
import { createSimulator } from './simulator.js';
import { createGeometrySimulator, makePeakSketch } from './geometry.js';
import { makeResearchFigures } from './research.js';

const root=document.querySelector('#panels');
const panels=makePanels(root);
const sections=[...root.querySelectorAll('.story-section')];
const stage=document.querySelector('#stage');
const shade=document.querySelector('.reading-shade');
const dissolve=document.querySelector('.scene-dissolve');
const scrollSpace=document.querySelector('#scroll-space');
const progressLabel=document.querySelector('#slide-number');
const caption=document.querySelector('#visual-caption');
const footer=document.querySelector('.footer');
const toggle=document.querySelector('#dashboard-toggle');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const digits=new Intl.NumberFormat('fa-IR',{minimumIntegerDigits:2,useGrouping:false});
const timeline=makeCinematicTimeline(slides.length);
const lastIndex=slides.length-1;
const start=performance.now();
let scene, lastActive=-1, lastPresentationProgress=-1, lastRenderProgress=-1;
let position=0,velocity=0,target=0,commandedScroll=null,seek=null;
let lastTime=start,needsFrame=true,previewVisible=false,narrow=false,wasTraveling=false;
let dashboardHidden=false,hideAmount=0,lastHideAmount=-1,lastSeekDim=-1,toggleVisible=false,lastWheel=-Infinity;
const alphaCache=sections.map(()=>-1);
const interactiveCache=sections.map(()=>false);

document.documentElement.style.setProperty('--slide-count',String(slides.length));
document.querySelector('#slide-total').textContent=digits.format(slides.length);
makeComparison(document.querySelector('#comparison-plot'));
const simulator=createSimulator(document.querySelector('#simulator-root'),()=>{needsFrame=true;});
const geometrySimulator=createGeometrySimulator(document.querySelector('#geometry-root'),()=>simulator.getParams(),()=>{needsFrame=true;});
makePeakSketch(document.querySelector('#peak-sketch'));
makeResearchFigures();
const demoPreview=document.querySelector('#geometry-preview');
const previewCard=demoPreview.parentElement;

function writeTarget(value) {
  target=clamp(value,0,timeline.length);
  commandedScroll=Math.round(target*innerHeight);
  if(Math.abs(window.scrollY-commandedScroll)>0.5)window.scrollTo({top:commandedScroll,behavior:'instant'});
  needsFrame=true;
}
function resizeScrollSpace() {
  narrow=matchMedia('(max-aspect-ratio: 5/4)').matches;
  scrollSpace.style.height=Math.ceil((timeline.length+1)*innerHeight)+'px';
  writeTarget(target);
  needsFrame=true;
}
const progressAt=distance=>progressForScroll(distance,timeline);
function goTo(index) {
  const destination=timeline.anchors[clamp(index,0,lastIndex)];
  if(motionPreference.matches){
    position=destination;
    velocity=0;
    seek=null;
  }else if(seek){
    seek.destination=destination;
    seek.direction='out';
  }else if(Math.abs(progressAt(position)-index)>2.25){
    seek={destination,amount:0,direction:'out'};
    velocity=0;
  }
  lastWheel=-Infinity;
  writeTarget(destination);
}
let footerTimer,lastPointerX,lastPointerY;
function hideFooter(){
  clearTimeout(footerTimer);
  footer.classList.remove('is-visible');
}
addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return;
  if(event.clientX===lastPointerX&&event.clientY===lastPointerY)return;
  lastPointerX=event.clientX;
  lastPointerY=event.clientY;
  if(event.clientY<innerHeight-Math.max(60,Math.min(130,innerHeight*.13))){
    hideFooter();
    return;
  }
  footer.classList.add('is-visible');
  clearTimeout(footerTimer);
  footerTimer=setTimeout(hideFooter,800);
},{passive:true});
document.documentElement.addEventListener('pointerleave',hideFooter);
addEventListener('blur',hideFooter);
resizeScrollSpace();
position=target;
try {
  scene=new MagnetarScene(stage,()=>{needsFrame=true;});
}catch(error){
  console.error('WebGL initialization failed',error);
  stage.classList.add('webgl-unavailable');
  const notice=document.querySelector('#notice');
  notice.textContent='نمای سه‌بعدی در این مرورگر در دسترس نیست. متن ارائه همچنان قابل مطالعه است.';
  notice.hidden=false;
}
lastTime=performance.now();
toggle.addEventListener('click',()=>{
  dashboardHidden=!dashboardHidden;
  toggle.setAttribute('aria-expanded',String(!dashboardHidden));
  toggle.setAttribute('aria-label',dashboardHidden?'نمایش پنل شبیه‌ساز':'پنهان کردن پنل شبیه‌ساز');
  toggle.querySelector('span').textContent=dashboardHidden?'نمایش پنل':'پنهان کردن پنل';
  toggle.classList.toggle('dashboard-collapsed',dashboardHidden);
  needsFrame=true;
});
function updatePanels(progress,active,reduced,seekDim) {
  sections.forEach((section,index)=>{
    let opacity=cinematicPanelOpacity(progress,index,reduced)*(1-seekDim);
    if(index===9)opacity*=1-hideAmount;
    const alpha=opacity<.002?0:Math.min(1,opacity);
    const rounded=Math.round(alpha*1000)/1000;
    const interactive=index===active&&alpha>.66;
    if(alphaCache[index]!==rounded){
      section.style.opacity=String(rounded);
      section.classList.toggle('is-visible',rounded>0);
      alphaCache[index]=rounded;
    }
    if(interactiveCache[index]!==interactive){
      section.classList.toggle('is-interactive',interactive);
      panels[index].inert=!interactive;
      section.setAttribute('aria-hidden',String(!interactive));
      interactiveCache[index]=interactive;
    }
  });
}
sections.forEach((section,index)=>{
  section.setAttribute('aria-hidden','true');
  panels[index].inert=true;
});

function panelCanScroll(event) {
  if(!(event.target instanceof Element))return false;
  const panel=event.target.closest('.story-section.is-interactive .panel');
  if(!panel||panel.scrollHeight<=panel.clientHeight+3)return false;
  return event.deltaY<0?panel.scrollTop>1:panel.scrollTop+panel.clientHeight<panel.scrollHeight-2;
}
addEventListener('scroll',()=>{
  if(commandedScroll!==null&&Math.abs(window.scrollY-commandedScroll)<=1.5)return;
  commandedScroll=null;
  if(seek)seek.direction='in';
  target=clamp(window.scrollY/innerHeight,0,timeline.length);
  lastWheel=performance.now();
  needsFrame=true;
},{passive:true});
addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY)||panelCanScroll(event))return;
  event.preventDefault();
  const factor=event.deltaMode===1?36:event.deltaMode===2?innerHeight*.8:1;
  const amount=event.deltaY*factor/innerHeight*1.20;
  if(seek){
    target=position;
    seek.direction='in';
  }
  const reversing=(target-position)*amount<0;
  const base=reversing?position:target;
  writeTarget(clamp(base+amount,Math.max(0,position-2.1),Math.min(timeline.length,position+2.1)));
  lastWheel=performance.now();
},{passive:false});
addEventListener('resize',()=>{
  scene?.resize();
  resizeScrollSpace();
});
motionPreference.addEventListener('change',()=>{
  lastPresentationProgress=-1;
  needsFrame=true;
});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){lastTime=performance.now();needsFrame=true;}
});
addEventListener('keydown',event=>{
  if(event.target instanceof Element&&(event.target.closest('input,select,textarea,[contenteditable],summary')||event.key===' '&&event.target.closest('button')))return;
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  const active=Math.round(progressAt(target));
  if(['ArrowDown','PageDown',' '].includes(event.key)){
    event.preventDefault();goTo(clamp(active+1,0,lastIndex));
  }else if(['ArrowUp','PageUp'].includes(event.key)){
    event.preventDefault();goTo(clamp(active-1,0,lastIndex));
  }else if(event.key==='Home'){
    event.preventDefault();goTo(0);
  }else if(event.key==='End'){
    event.preventDefault();goTo(lastIndex);
  }
});

function frame(timestamp) {
  const rawDelta=clamp((timestamp-lastTime)/1000,0,.12);
  const delta=Math.min(.04,rawDelta);
  lastTime=timestamp;
  const reduced=motionPreference.matches;
  const previous=position;
  let seekDim=0;
  if(reduced){
    seek=null;
    position=target;
    velocity=0;
  }else if(seek){
    seek.amount=clamp(seek.amount+delta*(seek.direction==='out'?1/.25:-1/.29));
    seekDim=smoothstep(seek.amount);
    if(seek.direction==='out'&&seek.amount===1){
      position=seek.destination;
      velocity=0;
      seek.direction='in';
    }
    if(seek.direction==='in'&&seek.amount===0)seek=null;
  }else{
    if(timestamp-lastWheel>205&&timestamp-lastWheel<1000){
      const nearest=timeline.anchors[Math.round(progressAt(target))];
      if(Math.abs(nearest-target)<.10&&Math.abs(nearest-target)>.0001)writeTarget(nearest);
    }
    const next=advanceCinematicMotion(position,velocity,target,delta,timeline.length);
    position=next.position;
    velocity=next.velocity;
  }
  const progress=reduced?Math.round(progressAt(position)):progressAt(position);
  const active=clamp(Math.round(progress),0,lastIndex);
  const route=detectorRoute(progress,reduced);
  const traveling=!reduced&&(Boolean(seek)||Math.abs(position-target)>.0004||Math.abs(velocity)>.006||Math.abs(previous-position)>.00003);
  if(wasTraveling!==traveling){
    document.documentElement.classList.toggle('is-traveling',traveling);
    wasTraveling=traveling;
  }
  const simVisible=cinematicPanelOpacity(progress,9,reduced);
  const desiredHide=dashboardHidden?1:0;
  hideAmount=reduced?desiredHide:hideAmount+(desiredHide-hideAmount)*(1-Math.exp(-delta*13));
  if(Math.abs(hideAmount-desiredHide)<.001)hideAmount=desiredHide;
  const clean=hideAmount*simVisible;
  const shouldShowToggle=simVisible>.72&&seekDim<.16;
  if(shouldShowToggle!==toggleVisible){
    toggleVisible=shouldShowToggle;
    toggle.classList.toggle('is-visible',toggleVisible);
    toggle.inert=!toggleVisible;
    toggle.setAttribute('aria-hidden',String(!toggleVisible));
  }
  document.documentElement.classList.toggle('sim-clean-view',clean>.85);
  const state=stateAt(progress);
  const physicalActive=progress>=8.65&&progress<9.14&&seekDim<.85;
  simulator.setActive(physicalActive);
  geometrySimulator.setActive(progress>=12.8&&progress<13.17&&seekDim<.65);
  const physical=simulator.tick(delta,timestamp);
  state.rotation=1+state.sim*(physical.spinRatio-1);
  state.waveFrequency=1+state.sim*(physical.waveFrequency-1);
  state.waveAmplitude=.82+state.sim*(physical.waveAmplitude-.82);
  state.fieldStrength=1+state.sim*(physical.fieldStrength-1);
  state.offset*=1-clean;
  state.mobileY*=1-clean;
  state.centered=clean;
  const displayChanged=Math.abs(lastPresentationProgress-progress)>.00002||Math.abs(lastHideAmount-hideAmount)>.0002||lastSeekDim!==seekDim||needsFrame||lastActive!==active;
  if(displayChanged){
    updatePanels(progress,active,reduced,seekDim);
    const sceneDim=Math.max(seekDim,route.dissolve??0);
    dissolve.style.opacity=sceneDim.toFixed(4);
    const showPreview=!reduced&&progress>13.16&&progress<13.52;
    if(showPreview&&!previewVisible)demoPreview.innerHTML=geometrySimulator.getPreviewSvg();
    if(showPreview||previewVisible){
      const opacity=smoothstep((progress-13.16)/.095)*(1-smoothstep((progress-13.35)/.17))*(1-seekDim);
      previewCard.style.opacity=opacity.toFixed(3);
      previewCard.style.transform='scale('+(1-.12*smoothstep((progress-13.17)/.35)).toFixed(3)+')';
    }
    previewVisible=showPreview;
    const panelOpacity=cinematicPanelOpacity(progress,active,reduced);
    const shadeStrength=narrow?.92:progress>13.80&&progress<19.13?.53:progress>8.4&&progress<9.15?.46:.88;
    shade.style.opacity=(panelOpacity*shadeStrength*(1-clean)*(1-seekDim)).toFixed(3);
    shade.classList.toggle('final-reading',progress>19.54);
    document.documentElement.classList.toggle('analysis-reading',progress>=13.78&&progress<=19.17);
    const earth=progress>9.12&&progress<9.87,interior=progress>11.15&&progress<11.8;
    const nextCaption=earth?(progress<9.40?'سفر موج از مگنتار به زمین · نمایش سینمایی':'زمین · بافت ماهواره‌ای و گذر شماتیک موج')
      :interior?'حرکت به سوی تونل خلأ · مسیر نمایشی'
      :progress>13.15&&progress<13.79?'از تصویر آموزشی به داده‌های پژوهش'
      :progress>19.13&&progress<19.84?'بازگشت به منبع سیگنال':slides[active].caption;
    if(caption.textContent!==nextCaption)caption.textContent=nextCaption;
    caption.style.opacity=(1-seekDim).toFixed(3);
    document.documentElement.dataset.progress=progress.toFixed(4);
    lastPresentationProgress=progress;
    lastHideAmount=hideAmount;
    lastSeekDim=seekDim;
  }
  if(active!==lastActive){
    progressLabel.textContent=digits.format(active+1);
    lastActive=active;
    document.documentElement.dataset.slide=String(active+1);
  }
  const backgroundMoving=route.stage!=='analysis';
  if(scene&&(needsFrame||traveling||Math.abs(lastRenderProgress-progress)>.00002||displayChanged||(!reduced&&backgroundMoving))){
    scene.render(state,(timestamp-start)/1000,reduced,rawDelta,traveling,progress,route,delta);
    stage.dataset.rendered='true';
    lastRenderProgress=progress;
  }
  needsFrame=false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
