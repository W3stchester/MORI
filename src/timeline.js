const KEYFRAMES = [
  { distance: 240, azimuth: 0.16, elevation: 0.05, offset: 0.27, mobileY: 0.23, field: 0, wave: 0, glow: 0.82, axis: 0, sim: 0, rotation: 1 },
  { distance: 6.1, azimuth: -0.29, elevation: 0.12, offset: 0.255, mobileY: 0.235, field: 1, wave: 0, glow: 1, axis: 0, sim: 0, rotation: 1 },
  { distance: 9.3, azimuth: -0.06, elevation: 0.29, offset: 0.225, mobileY: 0.23, field: 0.14, wave: 1, glow: 0.96, axis: 0, sim: 0, rotation: 1 },
  { distance: 8.8, azimuth: 0.20, elevation: 0.20, offset: 0.25, mobileY: 0.23, field: 0.12, wave: 0.92, glow: 0.94, axis: 0, sim: 0, rotation: 1 },
  { distance: 6.7, azimuth: 0.42, elevation: 0.13, offset: 0.25, mobileY: 0.23, field: 0.30, wave: 0.32, glow: 1, axis: 1, sim: 0, rotation: 1 },
  { distance: 9.1, azimuth: -0.03, elevation: 0.32, offset: 0.245, mobileY: 0.24, field: 0.12, wave: 1, glow: 0.97, axis: .18, sim: 0, rotation: 1 },
  { distance: 6.4, azimuth: -0.45, elevation: 0.09, offset: 0.255, mobileY: .235, field: 1, wave: .08, glow: 1, axis: .22, sim: 0, rotation: 1 },
  { distance: 8.2, azimuth: -0.18, elevation: 0.23, offset: .255, mobileY: .24, field: .82, wave: .82, glow: .98, axis: .25, sim: 0, rotation: 1 },
  { distance: 8.5, azimuth: .15, elevation: .31, offset: .21, mobileY: .27, field: .58, wave: .72, glow: .96, axis: .22, sim: 0, rotation: 1 },
  { distance: 8.5, azimuth: .25, elevation: .32, offset: .19, mobileY: .25, field: .94, wave: .97, glow: 1, axis: .20, sim: 1, rotation: 1 },
];

export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const smoothstep = (value) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};
const mix = (from, to, progress) => from + (to - from) * progress;
const ramp = (progress, start, end) => smoothstep((progress - start) / (end - start));
const cameraKeys = ['distance', 'azimuth', 'elevation', 'offset', 'mobileY'];
const cameraPath = Object.fromEntries(cameraKeys.map(key => {
  const values = KEYFRAMES.map(frame => key === 'distance' ? Math.log(frame[key]) : frame[key]);
  const slopes = values.map((value, index) => {
    if (index === 0 || index === values.length - 1) return 0;
    const previous = value - values[index - 1];
    const next = values[index + 1] - value;
    return previous * next > 0 ? 2 * previous * next / (previous + next) : 0;
  });
  return [key, { values, slopes }];
}));

function cameraAt(key, index, phase) {
  const { values, slopes } = cameraPath[key];
  const squared = phase * phase;
  const cubed = squared * phase;
  const value = (2*cubed - 3*squared + 1) * values[index]
    + (cubed - 2*squared + phase) * slopes[index]
    + (-2*cubed + 3*squared) * values[index+1]
    + (cubed - squared) * slopes[index+1];
  return key === 'distance' ? Math.exp(value) : value;
}

export function advanceScroll(position, velocity, target, delta, lastIndex) {
  const step = Math.max(0, Math.min(.12, delta));
  if (step === 0) return { position, velocity };
  const displacement = position - target;
  const omega = 15.5;
  const response = velocity + omega * displacement;
  const decay = Math.exp(-omega * step);
  const nextPosition = target + (displacement + response * step) * decay;
  const nextVelocity = (velocity - omega * response * step) * decay;
  const maxTravel = 5.5 * step;
  const travel = nextPosition - position;
  const limitedTravel = clamp(travel, -maxTravel, maxTravel);
  const advanced = clamp(position + limitedTravel, 0, lastIndex);
  const speed = advanced === 0 || advanced === lastIndex
    ? 0 : Math.abs(travel) > maxTravel ? limitedTravel / step : nextVelocity;
  if (Math.abs(advanced - target) < .0005 && Math.abs(speed) < .008) {
    return { position: target, velocity: 0 };
  }
  return { position: advanced, velocity: speed };
}

export function stateAt(progress) {
  const safe = clamp(progress, 0, KEYFRAMES.length - 1);
  const index = Math.min(Math.floor(safe), KEYFRAMES.length - 2);
  const phase = safe - index;
  const from = KEYFRAMES[index];
  const to = KEYFRAMES[index + 1];
  const eased = phase * phase * phase * (phase * (phase * 6 - 15) + 10);
  const state = Object.fromEntries(Object.keys(from).map(key => [key, mix(from[key], to[key], eased)]));
  for (const key of cameraKeys) state[key] = cameraAt(key, index, phase);
  if (index === 0) state.field = ramp(phase, 0.37, 0.96);
  if (index === 1) state.wave = ramp(phase, 0.34, 0.94);
  return state;
}

export function panelState(progress, index) {
  const distance = progress - index;
  const opacity = (1 - ramp(Math.abs(distance), 0.14, 0.68))
    * (index === 13 ? ramp(progress, 12.5, 12.86) : 1);
  return { opacity, translate: clamp(distance, -1, 1) * -38 };
}

export function getScrollProgress(count) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  return maxScroll > 0 ? clamp(window.scrollY / maxScroll, 0, 1) * (count - 1) : 0;
}

export function makeStoryTimeline(sections, viewport) {
  const knots = [];
  const anchors = [];
  const add = (position, progress) => {
    if (knots.length && position <= knots.at(-1).position + .01) {
      if (position >= knots.at(-1).position - .01) knots[knots.length-1] = { position, progress };
      return;
    }
    knots.push({ position, progress });
  };
  sections.forEach((section,index) => {
    anchors.push(section.top);
    add(section.top,index);
    add(Math.max(section.top,section.bottom-viewport),index);
    const next=sections[index+1];
    if (next && [9,11,13,19].includes(index)) {
      add(section.bottom,index+(index===11?.12:.08));
      add(Math.max(section.bottom+1,Math.min(next.top-1,(next.panelTop??next.top+viewport*.28)-viewport*1.06)),index+.95);
    }
  });
  return { anchors, knots, slopes:monotoneSlopes(knots.map(knot=>knot.position),knots.map(knot=>knot.progress)) };
}

export function monotoneSlopes(times, values) {
  const secants=times.slice(1).map((time,index)=>(values[index+1]-values[index])/(time-times[index]));
  return values.map((value,index)=>{
    if(index===0||index===values.length-1)return 0;
    const before=secants[index-1],after=secants[index];
    if(before*after<=0)return 0;
    const previous=times[index]-times[index-1],next=times[index+1]-times[index];
    const weight1=2*next+previous,weight2=next+2*previous;
    return (weight1+weight2)/(weight1/before+weight2/after);
  });
}

export function hermite(from,to,slopeFrom,slopeTo,phase,span) {
  const squared=phase*phase,cubed=squared*phase;
  return (2*cubed-3*squared+1)*from+(cubed-2*squared+phase)*span*slopeFrom
    +(-2*cubed+3*squared)*to+(cubed-squared)*span*slopeTo;
}

export function progressForScroll(position, timeline) {
  const knots=timeline.knots;
  if (!knots.length || position <= knots[0].position) return 0;
  if (position >= knots.at(-1).position) return knots.at(-1).progress;
  let low=0, high=knots.length-1;
  while (high-low>1) {
    const mid=(high+low)>>1;
    if (knots[mid].position<=position) low=mid;
    else high=mid;
  }
  const from=knots[low], to=knots[high];
  const span=to.position-from.position;
  return clamp(hermite(from.progress,to.progress,timeline.slopes[low],timeline.slopes[high],(position-from.position)/span,span),from.progress,to.progress);
}

export function followStoryProgress(previous,target,delta) {
  return target;
}

export function advanceDocumentScroll(position,velocity,target,delta,viewport,maximum,rate=1.28) {
  const step=clamp(delta,0,.05);
  const distance=target-position;
  if(step===0)return {position,velocity};
  if(Math.abs(distance)<.45&&Math.abs(velocity)<12)return {position:target,velocity:0};
  const speedGoal=rate*viewport*Math.tanh(distance/(viewport*.34));
  const desired=velocity+(speedGoal-velocity)*(1-Math.exp(-step*8));
  const nextVelocity=velocity+clamp(desired-velocity,-3.4*viewport*step,3.4*viewport*step);
  const travel=(velocity+nextVelocity)*.5*step;
  if(distance*travel>=0&&Math.abs(travel)>=Math.abs(distance))return {position:target,velocity:0};
  const nextPosition=clamp(position+travel,0,maximum);
  return {position:nextPosition,velocity:nextPosition===0||nextPosition===maximum?0:nextVelocity};
}

export function makeCinematicTimeline(count) {
  const anchors=[0];
  const spacing={0:1.12,9:1.48,11:1.02,13:.72,19:.76};
  for(let index=0;index<count-1;index++)anchors.push(anchors[index]+(spacing[index]??.73));
  const knots=anchors.map((position,progress)=>({position,progress}));
  return {anchors,knots,slopes:monotoneSlopes(anchors,knots.map(knot=>knot.progress)),length:anchors.at(-1)};
}

export function advanceCinematicMotion(position,velocity,target,delta,maximum) {
  const step=clamp(delta,0,.04);
  if(step===0)return {position,velocity};
  const distance=target-position;
  if(Math.abs(distance)<.00035&&Math.abs(velocity)<.012)return {position:target,velocity:0};
  const goal=1.28*Math.tanh(distance/.245);
  const desired=velocity+(goal-velocity)*(1-Math.exp(-10*step));
  const speed=velocity+clamp(desired-velocity,-5.4*step,5.4*step);
  const travel=(velocity+speed)*.5*step;
  if(travel*distance>=0&&Math.abs(travel)>=Math.abs(distance))return {position:target,velocity:0};
  const next=clamp(position+travel,0,maximum);
  return {position:next,velocity:next===0||next===maximum?0:speed};
}

export function cinematicPanelOpacity(progress,index,reduced=false) {
  if(reduced)return Math.round(progress)===index?1:0;
  const outgoing={9:[.035,.16],11:[.07,.24],13:[.025,.17],19:[.025,.17]};
  const incoming={10:[-.13,-.025],12:[-.19,-.025],14:[-.23,-.025],20:[-.20,-.025]};
  const [outStart,outEnd]=outgoing[index]??[.14,.48];
  const [inStart,inEnd]=incoming[index]??[-.48,-.14];
  const distance=progress-index;
  return ramp(distance,inStart,inEnd)*(1-ramp(distance,outStart,outEnd));
}
