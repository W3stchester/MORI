import { DEFAULT_PARAMS, STUDY_DURATION, makeModel, frequencyAt } from './physics.js';

const MIXED = '#91bad6';
const REFERENCE = '#d9c3a3';
const RESIDUAL = '#c6d3dc';
const fmt = (value, digits = 3) => Number(value.toPrecision(digits)).toString();

export function geometryStudy(params, reference = 'tangent', count = 1400) {
  const model = makeModel(params);
  const x0 = model.f0 ** -4;
  const points = Array.from({ length: count }, (_, index) => {
    const t = model.duration * index / (count - 1);
    const f = frequencyAt(model, t);
    return { t, f, x: f ** -4 };
  });
  let intercept = x0;
  let k = model.kGW + (reference === 'same' ? 0 : model.kEM / model.f0 ** 2);
  if (reference === 'free' && model.kEM !== 0) {
    const tMean = model.duration / 2;
    const xMean = points.reduce((sum, point) => sum + point.x, 0) / count;
    let covariance = 0, variance = 0;
    for (const point of points) {
      covariance += (point.t - tMean) * (point.x - xMean);
      variance += (point.t - tMean) ** 2;
    }
    k = covariance / (4 * variance);
    intercept = xMean - 4 * k * tMean;
  }
  let squares = 0, peak = 0;
  for (const point of points) {
    point.line = intercept + 4 * k * point.t;
    point.residual = model.kEM === 0 ? 0 : point.x - point.line;
    squares += point.residual ** 2;
    peak = Math.max(peak, Math.abs(point.residual));
  }
  return { points, k, intercept, rms: Math.sqrt(squares/count), peak, model, reference };
}

function chartSvg(study) {
  const { points, model, peak } = study;
  const left = 78, right = 685, top = 30, bottom = 167, rTop = 202, rBottom = 278;
  const scaleX = value => left + value/model.duration*(right-left);
  const minimum = Math.min(...points.map(point => Math.min(point.x, point.line)));
  const maximum = Math.max(...points.map(point => Math.max(point.x, point.line)));
  const span = Math.max(maximum-minimum, 1e-17);
  const low = Math.max(0,minimum-span*.07), high = maximum+span*.07;
  const power = Math.floor(Math.log10(high));
  const rPower = peak > 0 ? Math.floor(Math.log10(peak)) : power;
  const rMax = peak > 0 ? peak*1.12 : 10**(power-2);
  const scaleY = value => bottom-(value-low)/(high-low)*(bottom-top);
  const scaleR = value => (rTop+rBottom)/2 - value/rMax*(rBottom-rTop)/2;
  const path = (key, scale) => points.filter((_, i) => i%4===0 || i===points.length-1).map((point, i) =>
    (i===0?'M':'L') + scaleX(point.t).toFixed(2) + ' ' + scale(point[key]).toFixed(2)).join(' ');
  const line = (x1,y1,x2,y2,cls='chart-guide') => '<line class="'+cls+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
  const label = (x,y,value,anchor='end',cls='geometry-tick') => '<text class="'+cls+'" text-anchor="'+anchor+'" x="'+x+'" y="'+y+'">'+value+'</text>';
  const timeDivisor = model.duration > 3600 ? 3600 : 60;
  const timeUnit = timeDivisor === 3600 ? 'h' : 'min';
  let guides = '';
  for (let index=0;index<=4;index++) {
    const x = left + (right-left)*index/4;
    guides += line(x,top,x,bottom,'chart-guide vertical') + line(x,rTop,x,rBottom,'chart-guide vertical')
      + label(x,rBottom+19,fmt(model.duration*index/(4*timeDivisor)),'middle');
    const value = low+(high-low)*index/4;
    const y = scaleY(value);
    guides += line(left,y,right,y) + label(left-9,y+4,fmt(value/10**power));
  }
  for (const factor of [-1,0,1]) {
    const y = scaleR(factor*rMax);
    guides += line(left,y,right,y, factor===0?'geometry-zero':'chart-guide') + label(left-9,y+4,fmt(factor*rMax/10**rPower));
  }
  const mixedPath = path('x',scaleY), refPath = path('line',scaleY), residualPath = path('residual',scaleR);
  const area = mixedPath + ' L'+right+' '+bottom+' L'+left+' '+bottom+' Z';
  const residualArea = residualPath + ' L'+right+' '+scaleR(0)+' L'+left+' '+scaleR(0)+' Z';
  const mainUnit = 'x = f⁻⁴  [10'+supDigits(power)+' Hz⁻⁴]';
  const residualUnit = 'Δx  [10'+supDigits(rPower)+' Hz⁻⁴]';
  return '<svg class="geometry-chart" viewBox="0 0 710 316" role="img" aria-label="Transformed frequency tracks and signed residual" xmlns="http://www.w3.org/2000/svg">'
    + '<defs><linearGradient id="geo-fill" x2="0" y2="1"><stop stop-color="'+MIXED+'" stop-opacity=".16"/><stop offset="1" stop-color="'+MIXED+'" stop-opacity="0"/></linearGradient></defs>'
    + '<rect class="chart-area" x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" rx="4"/>'
    + '<rect class="chart-area" x="'+left+'" y="'+rTop+'" width="'+(right-left)+'" height="'+(rBottom-rTop)+'" rx="4"/>'
    + guides + label(left,19,mainUnit,'start','geometry-axis-title') + label(left,rTop-9,residualUnit,'start','geometry-axis-title')
    + '<path d="'+area+'" fill="url(#geo-fill)"/><path d="'+residualArea+'" fill="'+RESIDUAL+'" opacity=".10"/>'
    + '<path d="'+mixedPath+'" class="geometry-track" stroke="'+MIXED+'"/><path d="'+refPath+'" class="geometry-track geometry-reference" stroke="'+REFERENCE+'"/>'
    + '<path d="'+residualPath+'" class="geometry-track geometry-residual" stroke="'+RESIDUAL+'"/>'
    + label((left+right)/2,312,'t  ['+timeUnit+']','middle','geometry-axis-title')
    + '<line id="geo-cursor" x1="'+left+'" y1="'+top+'" x2="'+left+'" y2="'+rBottom+'" class="chart-cursor" opacity="0"/>'
    + '</svg>';
}

function supDigits(value) {
  const digits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  return String(value).split('').map(character => character==='-'?'⁻':digits[Number(character)]).join('');
}

export function createGeometrySimulator(root, getFirst, requestFrame) {
  root.innerHTML = `
    <div class="sim-instrument geometry-instrument">
      <div class="instrument-label geometry-heading">
        <span>فاصلهٔ هندسی از خانوادهٔ الگوها <span class="chart-badge">مدل پیوسته</span></span>
        <button type="button" class="geo-sync">از شبیه‌ساز اول <span aria-hidden="true">↻</span></button>
      </div>
      <div class="geometry-controls">
        <fieldset class="sim-control"><legend>فرکانس اولیه <bdi class="math-inline">f<sub>0</sub> [Hz]</bdi></legend>
          <div class="sim-segments" dir="ltr">
            <label><input name="geo-f0" type="radio" value="1000"><span>1000</span></label>
            <label><input name="geo-f0" type="radio" value="1400" checked><span>1400</span></label>
          </div>
        </fieldset>
        <fieldset class="sim-control"><legend>بازهٔ رصد</legend>
          <div class="sim-segments" dir="ltr">
            <label><input name="geo-duration" type="radio" value="300"><span>5 min</span></label>
            <label><input name="geo-duration" type="radio" value="1800"><span>30 min</span></label>
            <label><input name="geo-duration" type="radio" value="${STUDY_DURATION}" checked><span>3:56</span></label>
          </div>
        </fieldset>
        <label class="sim-control"><span>سهم مغناطیسی <bdi class="math-inline">η<sub>0</sub></bdi><output id="geo-eta-label" dir="ltr">20%</output></span>
          <input id="geo-eta" type="range" min="0" max="35" step="1" value="20" aria-label="سهم آغازین ترمز مغناطیسی" dir="ltr">
        </label>
      </div>
      <fieldset class="sim-control geometry-mode"><legend>قرارداد خط مرجع <bdi class="math-inline">n = 5</bdi> <bdi id="geo-eps" dir="ltr"></bdi></legend>
        <div class="sim-segments">
          <label><input name="geo-ref" type="radio" value="tangent" checked><span>مماس آغاز</span></label>
          <label><input name="geo-ref" type="radio" value="free"><span>بهترین خط آزاد</span></label>
          <label><input name="geo-ref" type="radio" value="same"><span>گرانشی خالص · همان k<sub>GW</sub></span></label>
        </div>
      </fieldset>
      <div class="geometry-legend"><span><i style="--key:${MIXED}"></i> مسیر ترکیبی</span><span><i class="dashed" style="--key:${REFERENCE}"></i> خط مرجع</span><span><i style="--key:${RESIDUAL}"></i> باقیمانده</span></div>
      <div id="geo-chart"></div>
      <div class="geo-readout" dir="ltr" id="geo-readout">—</div>
      <div class="geometry-metrics">
        <div><span>بیشینهٔ |Δx|</span><strong dir="ltr" id="geo-peak"></strong><small>Hz⁻⁴</small></div>
        <div><span>RMS باقیمانده</span><strong dir="ltr" id="geo-rms"></strong><small>Hz⁻⁴</small></div>
        <div><span>شیب خط / 4</span><strong dir="ltr" id="geo-k"></strong><small>Hz⁻⁴ s⁻¹</small></div>
      </div>
      <p class="geo-explanation" id="geo-explanation"></p>
      <p class="sim-disclaimer geo-disclaimer">آزمون هندسی با نمونه‌گیری یکنواخت است؛ بدون نویز، شبکهٔ گسستهٔ الگوها و آزمون بازیابی.</p>
    </div>`;
  const find = selector => root.querySelector(selector);
  const selected = name => find('input[name="'+name+'"]:checked').value;
  let epsilon = DEFAULT_PARAMS.epsilon, initialized = false, study;
  const explanations = {
    tangent: 'خط مماس از همان فرکانس آغازین و همان شیب آغازین مسیر می‌گذرد؛ تغییر شیب در طول زمان باعث افزایش باقیمانده می‌شود.',
    free: 'عرض از مبدأ و شیب آزاد با کمترین مربعات روی 1400 زمان یکنواخت برازش می‌شوند؛ همان قرارداد شکل انحنای مقاله.',
    same: 'ترم مغناطیسی حذف شده و ضریب گرانشی فیزیکیِ همان بیضویت ثابت می‌ماند؛ در نتیجه شیب اولیه نیز تفاوت دارد.',
  };
  function draw() {
    const eta = find('#geo-eta');
    const reference = selected('geo-ref');
    const params = { f0: Number(selected('geo-f0')), duration: Number(selected('geo-duration')), eta0: Number(eta.value)/100, epsilon };
    study = geometryStudy(params, reference);
    eta.style.setProperty('--range-progress', Number(eta.value)/35*100+'%');
    find('#geo-eta-label').textContent = eta.value+'%';
    find('#geo-eps').textContent = 'ε = '+fmt(epsilon*1000,4)+' × 10⁻³';
    find('#geo-chart').innerHTML = chartSvg(study);
    for (const [id, value] of [['geo-peak',study.peak],['geo-rms',study.rms],['geo-k',study.k]]) {
      find('#'+id).textContent = value === 0 ? '0' : value.toExponential(2);
    }
    find('#geo-explanation').textContent = explanations[reference];
    find('#geo-readout').textContent = 't = 0 s  ·  f = '+fmt(params.f0,5)+' Hz  ·  Δx = '+study.points[0].residual.toExponential(2)+' Hz⁻⁴';
    const svg = find('.geometry-chart');
    svg.addEventListener('pointermove', event => {
      const pointOnScreen = svg.createSVGPoint();
      pointOnScreen.x=event.clientX; pointOnScreen.y=event.clientY;
      const matrix=svg.getScreenCTM();
      if(!matrix)return;
      const normalized = (pointOnScreen.matrixTransform(matrix.inverse()).x-78)/(685-78);
      const index = Math.round(Math.min(1,Math.max(0,normalized))*(study.points.length-1));
      const point = study.points[index];
      const cursor = find('#geo-cursor');
      const x = 78 + index/(study.points.length-1)*(685-78);
      cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);cursor.setAttribute('opacity','1');
      find('#geo-readout').textContent = 't = '+fmt(point.t/60,4)+' min  ·  f = '+fmt(point.f,5)+' Hz  ·  Δx = '+point.residual.toExponential(2)+' Hz⁻⁴';
    });
    svg.addEventListener('pointerleave', () => find('#geo-cursor').setAttribute('opacity','0'));
    requestFrame();
  }
  function sync() {
    const params = getFirst() || DEFAULT_PARAMS;
    epsilon = params.epsilon;
    for (const name of ['f0','duration']) {
      root.querySelectorAll('input[name="geo-'+name+'"]').forEach(input => { input.checked = Number(input.value) === params[name]; });
    }
    find('#geo-eta').value = String(Math.round(params.eta0*100));
    draw();
  }
  root.querySelectorAll('input').forEach(input => input.addEventListener(input.type==='range'?'input':'change',draw));
  find('.geo-sync').addEventListener('click',sync);
  draw();
  return {
    setActive(active) { if (active && !initialized) { initialized = true; sync(); } },
    getPreviewSvg() { return chartSvg(study).replaceAll('geo-fill','geo-preview-fill').replaceAll('geo-cursor','geo-preview-cursor'); }
  };
}

export function makePeakSketch(root) {
  let seed = 4831;
  const random = () => ((seed = Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const model = makeModel({ ...DEFAULT_PARAMS, duration: 1800 });
  const low = frequencyAt(model,model.duration)*.92, high = model.f0*1.05;
  const x = t => 43+t/model.duration*347;
  const y = f => 100-(f-low)/(high-low)*77;
  let noise = '', peaks = '', track = '';
  for (let index=0; index<420;index++) noise += 'M'+(43+347*random()).toFixed(1)+' '+(23+77*random()).toFixed(1)+'h.8';
  for (let index=0;index<48;index++) {
    const t = index*model.duration/47, f = frequencyAt(model,t);
    const px = x(t), py = y(f);
    track += (index===0?'M':'L')+px.toFixed(2)+' '+py.toFixed(2);
    if (random()>.24) peaks += '<circle cx="'+px.toFixed(1)+'" cy="'+(py+(random()-.5)*5).toFixed(1)+'" r="1.4"/>';
  }
  root.innerHTML = '<figure class="peak-figure"><figcaption><span>نقشهٔ قله‌ها</span><span class="chart-badge">تصویر آموزشی · دادهٔ ساختگی</span></figcaption>'
    + '<svg dir="ltr" viewBox="0 0 410 127" role="img" aria-label="Illustrative time frequency peakmap, with noise and a decreasing frequency track">'
    + '<rect x="43" y="23" width="347" height="77" fill="#080f18" fill-opacity=".43" stroke="#bbcad3" stroke-opacity=".25"/>'
    + '<path d="'+noise+'" stroke="#a6b6c5" stroke-opacity=".37" stroke-width="1.1" stroke-linecap="round"/>'
    + '<path d="'+track+'" stroke="#d7c5a6" stroke-width="1" stroke-dasharray="3 3" fill="none"/><g fill="#a6c4d8">'+peaks+'</g>'
    + '<g fill="#c3ced7" font-size="10" font-family="Times New Roman,serif"><text x="43" y="15">f [Hz]</text><text x="38" y="28" text-anchor="end">'+Math.round(high)+'</text><text x="38" y="100" text-anchor="end">'+Math.round(low)+'</text><text x="43" y="111" text-anchor="middle">0</text><text x="390" y="111" text-anchor="middle">30</text><text x="217" y="124" text-anchor="middle">t [min]</text></g></svg></figure>';
}
