import { DEFAULT_PARAMS, makeModel, sampleModel } from './physics.js';

export const PALETTE = Object.freeze({
  gravity: '#d3c4ac',
  magnetic: '#82b3d8',
  mixed: '#f2f1ea',
});

const formatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2, useGrouping: false });
const number = value => formatter.format(value);

function tickStep(span, target = 4) {
  const raw = Math.max(span / target, .001);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const factor = raw / magnitude;
  return magnitude * ([1, 2, 2.5, 5, 10].find(value => value >= factor) || 10);
}

export function createFrequencyPlot(root, curves, duration, { cursor = false, locale = 'fa-IR' } = {}) {
  const tickNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false });
  const width = 580, height = cursor ? 224 : 270;
  const left = 77, right = width - 16, top = 14, bottom = height - 45;
  const values = curves.flatMap(curve => curve.points.map(point => point.f));
  const minimum = Math.min(...values), maximum = Math.max(...values);
  const step = tickStep(Math.max(maximum - minimum, 12), 5);
  const yMin = Math.floor(minimum / step) * step;
  const yMax = Math.max(yMin + 2 * step, Math.ceil(maximum / step) * step);
  const unitScale = duration >= 3600 ? 3600 : 60;
  const unitName = duration >= 3600 ? 'h' : 'min';
  const unitDuration = duration / unitScale;
  const xStep = tickStep(unitDuration, 5);
  const xMax = Math.ceil(unitDuration/xStep-1e-8)*xStep;
  const x = time => left + time / (xMax*unitScale) * (right - left);
  const y = frequency => bottom - (frequency - yMin) / (yMax - yMin) * (bottom - top);
  const guides = [];
  for (let tick = yMin; tick <= yMax + step * .001; tick += step) {
    guides.push(`<line x1="${left}" y1="${y(tick)}" x2="${right}" y2="${y(tick)}" class="chart-guide"/><path d="M ${left-5} ${y(tick)} H ${left}" class="chart-axis"/><text x="${left-9}" y="${y(tick)+5}" text-anchor="end" class="chart-tick">${tickNumber.format(tick)}</text>`);
  }
  for (let tick = 0; tick <= xMax+xStep*.001; tick += xStep) {
    const time = tick * unitScale;
    guides.push(`<line x1="${x(time)}" y1="${top}" x2="${x(time)}" y2="${bottom}" class="chart-guide vertical"/><path d="M ${x(time)} ${bottom} v 5" class="chart-axis"/><text x="${x(time)}" y="${bottom+20}" text-anchor="middle" class="chart-tick">${tickNumber.format(tick)}</text>`);
  }
  const lines = curves.map(curve => {
    const points = curve.points.map(point => `${x(point.t).toFixed(2)},${y(point.f).toFixed(2)}`).join(' ');
    const end=curve.points.at(-1);
    return `<polyline fill="none" stroke="${curve.color}" stroke-width="${curve.width || 1.85}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${curve.dash ? 'stroke-dasharray="' + curve.dash + '"' : ''} points="${points}"/><circle cx="${x(end.t)}" cy="${y(end.f)}" r="3" fill="${curve.color}"/>`;
  }).join('');
  root.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="frequency-chart" role="img" aria-label="فرکانس موج گرانشی به هرتز، بر حسب زمان از آغاز بر حسب ${unitName==='h'?'ساعت':'دقیقه'}" dir="ltr">
      <rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" class="chart-area"/>
      ${guides.join('')}
      <path d="M ${left} ${top} V ${bottom} H ${right}" fill="none" class="chart-axis" />
      ${lines}
      ${cursor ? `<line class="chart-cursor" x1="${left}" x2="${left}" y1="${top}" y2="${bottom}"/><circle class="chart-marker" cx="${left}" cy="${y(curves[0].points[0].f)}" r="4.8"/>` : ''}
      <text class="chart-axis-label" transform="translate(14 ${(top+bottom)/2}) rotate(-90)" text-anchor="middle"><tspan font-style="italic">f</tspan><tspan baseline-shift="sub" font-size="11">GW</tspan> [Hz]</text>
      <text class="chart-axis-label" x="${(left+right)/2}" y="${height-4}" text-anchor="middle"><tspan font-style="italic">t</tspan> [${unitName}]</text>
    </svg>
  `;
  return {
    setCursor(time, frequency) {
      if (!cursor) return;
      const cursorX = x(Math.max(0, Math.min(duration, time)));
      const marker = root.querySelector('.chart-marker');
      const cursorLine = root.querySelector('.chart-cursor');
      marker.setAttribute('cx', cursorX.toFixed(2));
      marker.setAttribute('cy', y(frequency).toFixed(2));
      cursorLine.setAttribute('x1', cursorX.toFixed(2));
      cursorLine.setAttribute('x2', cursorX.toFixed(2));
    },
  };
}

export function makeComparison(root) {
  const data = [
    { mode: 'gravity', label: 'گرانشی خالص <bdi class="math-inline" dir="ltr">(<i>n</i> = 5)</bdi>', color: PALETTE.gravity, dash: '7 3' },
    { mode: 'magnetic', label: 'مغناطیسی خالص <bdi class="math-inline" dir="ltr">(<i>n</i> = 3)</bdi>', color: PALETTE.magnetic, dash: '2 4' },
    { mode: 'mixed', label: 'ترکیبی', color: PALETTE.mixed },
  ];
  const curves = data.map(definition => ({
    ...definition, points: sampleModel(makeModel(DEFAULT_PARAMS, definition.mode), 300),
  }));
  root.innerHTML = `
    <div class="comparison-figure">
      <div class="chart-heading"><h2>فرکانس موج گرانشی بر حسب زمان</h2><span class="chart-badge">سه مدل</span></div>
      <div class="chart-parameters" dir="ltr"><span><i>f</i><sub>0</sub> = 1400 Hz</span><span>ε = 2.75 × 10<sup>−3</sup></span><span>η<sub>0</sub> = 0.20</span></div>
      <div class="comparison-chart"></div>
      <div class="chart-legend">
        ${curves.map(item => `<div><svg class="legend-line" viewBox="0 0 40 10" aria-hidden="true"><path d="M 1 5 H 39" stroke="${item.color}" stroke-width="2" ${item.dash ? 'stroke-dasharray="'+item.dash+'"' : ''}/></svg><span>${item.label}</span><bdi dir="ltr">${number(item.points.at(-1).f)} <small>Hz</small></bdi></div>`).join('')}
      </div>
      <p class="plot-note">اعداد راهنما: فرکانس نهایی در <bdi dir="ltr">۰۳:۵۶:۴۰</bdi>. در هر حد خالص، ضریب ترم دیگر صفر است.</p>
    </div>
  `;
  createFrequencyPlot(root.querySelector('.comparison-chart'), curves, DEFAULT_PARAMS.duration);
}
