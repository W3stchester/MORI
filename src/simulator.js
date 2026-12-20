import { DEFAULT_PARAMS, STUDY_DURATION, makeModel, evaluateModel, sampleModel, visualParameters } from './physics.js';
import { createFrequencyPlot, PALETTE } from './plots.js';

const number1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, useGrouping: false });
const number2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
const number3 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3, useGrouping: false });
const paddedNumber = new Intl.NumberFormat('en-US', { minimumIntegerDigits: 2, useGrouping: false });
const PLAY_DURATION = 36;

function scientificNotation(value) {
  if (!(value > 0)) return '0';
  const power = Math.floor(Math.log10(value));
  const coefficient = value / 10 ** power;
  return number2.format(coefficient) + ' × 10<sup>' + power + '</sup>';
}

function elapsedLabel(seconds) {
  const whole = Math.floor(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remaining = whole % 60;
  return [hours, minutes, remaining].map(value => paddedNumber.format(value)).join(':');
}

export function createSimulator(root, requestFrame) {
  root.innerHTML = `
    <div class="sim-instrument">
    <div class="instrument-label"><span>شرایط آغازین</span><span class="chart-badge">مدل ترکیبی</span></div>
    <div class="sim-controls">
      <fieldset class="sim-control">
        <legend>فرکانس اولیه <bdi class="math-inline" dir="ltr"><i>f</i><sub>0</sub> [Hz]</bdi></legend>
        <div class="sim-segments" dir="ltr">
          <label><input type="radio" name="sim-f0" value="1000"><span>1000</span></label>
          <label><input type="radio" name="sim-f0" value="1400" checked><span>1400</span></label>
        </div>
      </fieldset>
      <fieldset class="sim-control">
        <legend>بازهٔ رصد</legend>
        <div class="sim-segments">
          <label><input type="radio" name="sim-duration" value="300"><span><bdi dir="ltr">5 min</bdi></span></label>
          <label><input type="radio" name="sim-duration" value="1800"><span><bdi dir="ltr">30 min</bdi></span></label>
          <label title="3 ساعت و 56 دقیقه و 40 ثانیه"><input type="radio" name="sim-duration" value="${STUDY_DURATION}" checked aria-label="3 ساعت و 56 دقیقه"><span><bdi dir="ltr">3:56</bdi></span></label>
        </div>
      </fieldset>
      <label class="sim-control"><span>بیضویت <bdi class="math-inline" dir="ltr">ε</bdi> <output id="sim-eps-label" dir="ltr"></output></span>
        <input id="sim-epsilon" type="range" min="2.5" max="3" step=".025" value="2.75" aria-label="بیضویت در هزار" dir="ltr">
      </label>
      <label class="sim-control"><span>سهم مغناطیسی <bdi class="math-inline" dir="ltr">η<sub>0</sub></bdi> <output id="sim-eta-label" dir="ltr"></output></span>
        <input id="sim-eta" type="range" min="0" max="35" step="1" value="20" aria-label="سهم اولیه مغناطیسی" dir="ltr">
      </label>
    </div>
    <div class="sim-chart-wrap">
      <div class="chart-meta"><span>فرکانس موج گرانشی</span><bdi dir="ltr" id="sim-current-time">00:00:00</bdi></div>
      <div id="sim-frequency-chart"></div>
    </div>
    <div class="sim-playback">
      <button type="button" id="sim-play" aria-label="پخش تحول فیزیکی" aria-pressed="false" title="پخش">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="play-icon" d="M8 5.5 19 12 8 18.5Z" fill="currentColor"/><path class="pause-icon" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
      </button>
      <input type="range" min="0" max="1000" value="0" step="1" id="sim-time" aria-label="زمان فیزیکی پس از آغاز" dir="ltr">
      <button type="button" id="sim-reset" aria-label="بازنشانی زمان" title="بازنشانی زمان">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 11a7.6 7.6 0 1 1 2 6.2M4.5 5.7V11h5.3"/></svg>
      </button>
    </div>
    <div class="sim-metrics">
      <div><span>موج</span><strong><bdi dir="ltr" id="sim-frequency"></bdi> <small>Hz</small></strong></div>
      <div><span>چرخش</span><strong><bdi dir="ltr" id="sim-spin"></bdi> <small>Hz</small></strong></div>
      <div><span>شاخص ترمز <bdi class="math-inline" dir="ltr"><i>n</i></bdi></span><strong id="sim-n" dir="ltr"></strong></div>
    </div>
    <div class="sim-visual-key">
      <div><span><i class="key-dot gw"></i> کرنش نسبی</span><bdi id="sim-strain" dir="ltr"></bdi></div>
      <div><span><i class="key-dot em"></i> میدان نسبی</span><bdi id="sim-field" dir="ltr"></bdi></div>
    </div>
    <div class="sim-torque">
      <div class="torque-label"><span>گشتاور گرانشی · <bdi class="gw" id="sim-gw-pct" dir="ltr"></bdi></span><span>مغناطیسی · <bdi class="em" id="sim-em-pct" dir="ltr"></bdi></span></div>
      <div class="torque-track" dir="ltr" aria-label="سهم نسبی گشتاورها"><div class="torque-gravity" id="sim-torque-bar"></div><div class="torque-magnetic"></div></div>
    </div>
    <details class="sim-details">
      <summary>جزئیات گشتاور و مقیاس نمایش <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
      <div class="torque-label"><span>قدر مطلق گشتاور لحظه‌ای</span><bdi dir="ltr">N·m</bdi></div>
      <div class="torque-figures">
        <div class="torque-value gw"><span>گرانشی</span><strong id="sim-torque-gw" dir="ltr"></strong></div>
        <div class="torque-value em"><span>مغناطیسی</span><strong id="sim-torque-em" dir="ltr"></strong></div>
      </div>
      <p class="sim-disclaimer">پخش بازه در 36 ثانیه؛ موج ∝ <bdi class="math-inline" dir="ltr">ε<i>f</i><sup>2</sup></bdi> و میدان ∝ <bdi class="math-inline" dir="ltr">√<i>k</i><sub>EM</sub></bdi>. درصدها نسبت به بیشینهٔ آغازین پارامترها و اعوجاج دیداری اغراق‌شده‌اند.</p>
    </details>
    </div>
  `;

  const element = id => root.querySelector('#' + id);
  const epsilonInput = element('sim-epsilon'), etaInput = element('sim-eta');
  const selected = name => Number(root.querySelector('input[name="'+name+'"]:checked').value);
  const timeInput = element('sim-time'), playButton = element('sim-play');
  let model = makeModel(DEFAULT_PARAMS), current = evaluateModel(model, 0);
  let elapsed = 0, playing = false, active = false, chart;
  let visualLastUpdate = 0;
  const paintRange = input => input.style.setProperty('--range-progress', 100*(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))+'%');

  function paint() {
    const visual = visualParameters(model, current);
    element('sim-frequency').textContent = number1.format(current.f);
    element('sim-spin').textContent = number1.format(current.spinFrequency);
    element('sim-n').textContent = number2.format(current.n);
    element('sim-current-time').textContent = elapsedLabel(elapsed);
    element('sim-gw-pct').textContent = number1.format(100 * (1-current.eta)) + '%';
    element('sim-em-pct').textContent = number1.format(100 * current.eta) + '%';
    element('sim-torque-gw').innerHTML = scientificNotation(current.torqueGW);
    element('sim-torque-em').innerHTML = scientificNotation(current.torqueEM);
    element('sim-strain').textContent = number1.format(visual.waveAmplitude * 100) + '%';
    element('sim-field').textContent = number1.format(visual.fieldStrength * 100) + '%';
    element('sim-torque-bar').style.flexBasis = ((1-current.eta)*100).toFixed(3) + '%';
    timeInput.value = String(Math.round(elapsed / model.duration * 1000));
    paintRange(timeInput);
    timeInput.setAttribute('aria-valuetext', elapsedLabel(elapsed));
    chart.setCursor(elapsed, current.f);
  }

  function rebuild() {
    const params = {
      f0: selected('sim-f0'),
      epsilon: Number(epsilonInput.value) * .001,
      eta0: Number(etaInput.value) / 100,
      duration: selected('sim-duration'),
    };
    model = makeModel(params);
    elapsed = Math.min(elapsed, model.duration);
    current = evaluateModel(model, elapsed);
    element('sim-eps-label').innerHTML = number3.format(params.epsilon * 1000) + ' × 10<sup>−3</sup>';
    element('sim-eta-label').textContent = number1.format(params.eta0 * 100) + '%';
    paintRange(epsilonInput);
    paintRange(etaInput);
    chart = createFrequencyPlot(element('sim-frequency-chart'), [{
      color: PALETTE.mixed, points: sampleModel(model, 360),
    }], model.duration, { cursor: true, locale: 'en-US' });
    paint();
    requestFrame();
  }
  function setPlaying(value) {
    playing = Boolean(value);
    playButton.title = playing ? 'توقف' : 'پخش';
    playButton.setAttribute('aria-label', playing ? 'توقف تحول فیزیکی' : 'پخش تحول فیزیکی');
    playButton.setAttribute('aria-pressed', String(playing));
    requestFrame();
  }
  root.querySelectorAll('input[type=radio]').forEach(input => input.addEventListener('change', rebuild));
  [epsilonInput,etaInput].forEach(input => input.addEventListener('input', rebuild));
  playButton.addEventListener('click', () => {
    if (!playing && elapsed >= model.duration) {
      elapsed = 0;
      current = evaluateModel(model, elapsed);
      paint();
    }
    setPlaying(!playing);
  });
  element('sim-reset').addEventListener('click', () => {
    setPlaying(false);
    elapsed = 0;
    current = evaluateModel(model, elapsed);
    paint();
  });
  timeInput.addEventListener('input', () => {
    elapsed = Number(timeInput.value) / 1000 * model.duration;
    current = evaluateModel(model, elapsed);
    paint();
    requestFrame();
  });
  rebuild();
  return {
    setActive(value) {
      if (active && !value && playing) setPlaying(false);
      active = value;
    },
    tick(deltaSeconds, timestamp) {
      if (playing && active) {
        elapsed = Math.min(model.duration, elapsed + deltaSeconds * model.duration / PLAY_DURATION);
        current = evaluateModel(model, elapsed);
        if (timestamp - visualLastUpdate > 55 || elapsed >= model.duration) {
          paint();
          visualLastUpdate = timestamp;
        }
        if (elapsed >= model.duration) setPlaying(false);
      }
      return visualParameters(model, current);
    },
    isPlaying() { return playing; },
    getParams() { return { f0: model.f0, epsilon: model.epsilon, eta0: model.eta0, duration: model.duration }; },
  };
}
