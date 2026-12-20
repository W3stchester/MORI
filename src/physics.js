export const G = 6.67430e-11;
export const C = 299792458;
export const SOLAR_MASS = 1.98847e30;
export const MASS = 1.4 * SOLAR_MASS;
export const RADIUS = 12000;
const compactness = G * MASS / (C ** 2 * RADIUS);
export const INERTIA = MASS * RADIUS ** 2 * (0.247 + 0.642 * compactness + 0.466 * compactness ** 2);
export const STUDY_DURATION = 14199.60009765625;
export const DEFAULT_PARAMS = Object.freeze({ f0: 1400, epsilon: .00275, eta0: .20, duration: STUDY_DURATION });

export function gravitationalCoefficient(epsilon) {
  return 32 * Math.PI ** 4 * G * INERTIA * epsilon ** 2 / (5 * C ** 5);
}

export function makeModel({ f0, epsilon, eta0, duration }, mode = 'mixed') {
  if (!(Number.isFinite(f0) && f0 > 0 && Number.isFinite(epsilon) && epsilon > 0
    && Number.isFinite(eta0) && eta0 >= 0 && eta0 < 1 && Number.isFinite(duration) && duration > 0)) {
    throw new RangeError('Invalid spin-down parameters.');
  }
  const referenceGW = gravitationalCoefficient(epsilon);
  const referenceEM = referenceGW * f0 ** 2 * eta0 / (1 - eta0);
  const kGW = mode === 'magnetic' ? 0 : referenceGW;
  const kEM = mode === 'gravity' ? 0 : referenceEM;
  return Object.freeze({ f0, epsilon, eta0, duration, kGW, kEM, mode });
}

function logRemainderRatio(value) {
  if (Math.abs(value) < .001) {
    return .5 - value / 3 + value ** 2 / 4 - value ** 3 / 5 + value ** 4 / 6;
  }
  return (value - Math.log1p(value)) / value ** 2;
}

export function frequencyAt(model, elapsed) {
  const time = Math.max(0, elapsed);
  const initial = model.f0;
  const A = model.kGW * initial ** 4;
  const B = model.kEM * initial ** 2;
  if (time === 0 || A + B === 0) return initial;
  if (B === 0) return initial * (1 + 4 * A * time) ** -.25;
  if (A === 0) return initial * (1 + 2 * B * time) ** -.5;
  const total = A + B;
  const timeFromY = (increment) => {
    const ratio = B * increment / total;
    return increment / (2 * total)
      + A * increment ** 2 / (2 * total ** 2) * logRemainderRatio(ratio);
  };
  let low = 0;
  let high = 2 * total * time;
  for (let iteration = 0; iteration < 52; iteration++) {
    const middle = (low + high) / 2;
    if (timeFromY(middle) < time) low = middle;
    else high = middle;
  }
  return initial / Math.sqrt(1 + (low + high) / 2);
}

export function evaluateModel(model, elapsed) {
  const f = frequencyAt(model, elapsed);
  const gravityRate = model.kGW * f ** 5;
  const magneticRate = model.kEM * f ** 3;
  const totalRate = gravityRate + magneticRate;
  const eta = totalRate > 0 ? magneticRate / totalRate : 0;
  const n = totalRate > 0 ? 5 - 2 * eta : null;
  const omega = Math.PI * f;
  return {
    t: Math.max(0, elapsed), f, spinFrequency: f / 2, omega, eta, n,
    gravityRate, magneticRate, totalRate,
    torqueGW: Math.PI * INERTIA * gravityRate,
    torqueEM: Math.PI * INERTIA * magneticRate,
    energy: .5 * INERTIA * omega ** 2,
    relativeStrain: (f / model.f0) ** 2,
  };
}

export function sampleModel(model, count = 360) {
  return Array.from({ length: count + 1 }, (_, index) =>
    evaluateModel(model, model.duration * index / count));
}

const MAX_EM = makeModel({ f0: 1400, epsilon: .003, eta0: .35, duration: STUDY_DURATION }).kEM;

export function visualParameters(model, current) {
  const relativeFrequency = current.f / 1400;
  return {
    spinRatio: relativeFrequency,
    waveFrequency: relativeFrequency,
    waveAmplitude: (model.epsilon / .003) * relativeFrequency ** 2,
    fieldStrength: Math.sqrt(model.kEM / MAX_EM),
  };
}
