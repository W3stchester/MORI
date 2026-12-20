import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const source = resolve(process.argv[2] || 'F:/akhtar/GFH-v2-O4a', 'gfh_v2_o4a/results/four_hour');
const read = async path => JSON.parse(await readFile(resolve(source,path),'utf8'));
const [long,short,comparison,...runs] = await Promise.all([
  read('long/result.json'),read('short_1800s.json'),read('comparison.json'),
  read('mixed/1000Hz.json'),read('mixed/1400Hz.json'),
]);
const rates = run => run.rates.map(row=>[row.distance_mpc,row.recovered,row.total,...row.wilson95_conditional_on_this_strain]);
const data = {
  pure:rates(long),short:rates(short),
  paired:comparison.paired.map(row=>[row.distance_mpc,row.gains,row.losses]),
  mixed:runs.map(run=>({
    frequency:run.frequency_hz,
    rates:run.rates.map(row=>[row.distance_mpc,row.eta0,row.strongest_pair_track_agreement,row.draws]),
    geometry:run.shots.filter(shot=>shot.distance_mpc===.1&&shot.eta0>0).map(shot=>[
      shot.draw_id,shot.eta0,
      ...['free','bank'].map(metric=>Math.max(...Object.values(shot.geometry.minimum_rms_by_ifo).map(ifo=>ifo[metric]))),
    ]),
    fits:run.shots.filter(shot=>shot.eta0>0&&shot.track_agrees&&shot.errors_by_ifo).map(shot=>({
      eta:shot.eta0,distance:shot.distance_mpc,draw:shot.draw_id,
      ifos:Object.fromEntries(Object.entries(shot.errors_by_ifo).map(([ifo,error])=>[ifo,[error.track_rms_x_bins,error.k_error_vs_gw_pct,error.k_error_vs_ls_pct]])),
    })),
  })),
};
await writeFile(new URL('../src/research-data.json',import.meta.url),JSON.stringify(data),'utf8');
console.log('Research data:',data.pure.length,data.short.length,data.mixed.map(run=>[run.frequency,run.rates.length,run.geometry.length,run.fits.length]));
