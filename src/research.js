import data from './research-data.json';

const BLUE='#8dbbd6', GOLD='#d7b98e', MINT='#9bbdb5';
const ETAS=[0,.05,.10,.20,.35], DISTANCES=[.1,.25,.35,.5];
const text=(x,y,value,anchor='middle',cls='result-tick',color='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'"'+(color?' fill="'+color+'"':'')+'>'+value+'</text>';
const line=(x1,y1,x2,y2,cls='result-grid',color='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'"'+(color?' stroke="'+color+'"':'')+'/>';
const rect=(x,y,width,height,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="2" fill="'+fill+'" '+extra+'/>';
const circle=(x,y,r,fill,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const path=(points,color,extra='')=>'<path d="'+points.map((point,index)=>(index?'L':'M')+point[0].toFixed(2)+' '+point[1].toFixed(2)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2" '+extra+'/>';
const svg=(name,body,height=310)=>'<svg class="result-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 '+height+'" role="img" aria-label="'+name+'">'+body+'</svg>';
const legend=(label,color,mark='dot')=>'<span class="result-legend-item"><i style="--legend-color:'+color+'" class="'+mark+'"></i>'+label+'</span>';
function figure(title,sub,figureBody,legendItems,source) {
  return '<figure class="research-figure"><figcaption class="research-figure-title"><div><strong>'+title+'</strong><small>'+sub+'</small></div><span class="research-tag">O4a</span></figcaption>'
    +'<div class="result-legend">'+legendItems.join('')+'</div>'+figureBody+'<div class="figure-source">'+source+'</div></figure>';
}
function count(run,distance,eta) {
  const row=run.rates.find(row=>row[0]===distance&&row[1]===eta);
  if(!row)throw new Error('Missing research rate');
  return row[2];
}
function method() {
  const card=(number,title,sub,detail)=>'<div class="method-card"><bdi class="method-no" dir="ltr">'+number+'</bdi><div><strong>'+title+'</strong><span>'+sub+'</span><small dir="ltr">'+detail+'</small></div></div>';
  return '<figure class="research-figure method-figure"><figcaption class="research-figure-title"><div><strong>طرح آزمایش</strong><small>تزریق‌های مصنوعی، دادهٔ واقعی، معیارهای مشخص</small></div><span class="research-tag">O4a</span></figcaption><div class="method-flow">'
    +card('01','کرنش واقعی','۸ فایل HDF5 از H1 و L1؛ ماسک DATA','4096 Hz · 14,199.6 s')
    +card('02','ساخت سیگنال','بیضویت و جهت‌گیری مشترک؛ مدل خالص و ترکیبی','ε = 0.0025–0.0030')
    +card('03','تزریق در فاصله‌های آزمون','دو فرکانس آغازین؛ پنج سهم مغناطیسی','f₀ = 1000, 1400 Hz · η₀ = 0–35%')
    +card('04','جست‌وجو و ارزیابی','نقشهٔ قله‌ها، هاف، جفت هم‌وقوع و بررسی معیار','n = 5 · CR ≥ 7 · RMS ≤ 2 bins')
    +'</div><div class="figure-source">منبع: تنظیمات run_identity و گزارش فنی آزمون چهار ساعته</div></figure>';
}
function pure() {
  const L=75,R=714,T=16,B=198;
  const X=value=>L+(value-.20)/1.15*(R-L);
  const Y=value=>B-value/1.04*(B-T);
  let body=rect(L,T,R-L,B-T,'#101a25');
  for(const value of [0,.25,.5,.75,1]){
    const y=Y(value);body+=line(L,y,R,y)+text(L-10,y+4,Math.round(value*100),'end');
  }
  body+=text(L,12,'Parameter recovery (%)','start','result-axis');
  body+=line(L,Y(.9),R,Y(.9),'result-limit')+text(R-5,Y(.9)-6,'90%','end','result-axis');
  for(const [rows,color,mark] of [[data.short,GOLD,'square'],[data.pure,BLUE,'dot']]){
    body+=path(rows.map(row=>[X(row[0]),Y(row[1]/row[2])]),color);
    for(const [distance,recovered,total,low,high] of rows) {
      const x=X(distance),lo=Y(low),hi=Y(high),y=Y(recovered/total);
      body+=line(x,lo,x,hi,'result-error',color)+line(x-3,lo,x+3,lo,'result-error',color)+line(x-3,hi,x+3,hi,'result-error',color)
      +(mark==='dot'?circle(x,y,3.8,color):rect(x-3.4,y-3.4,6.8,6.8,color));
    }
  }
  const PT=228,PB=287,zero=PT+(PB-PT)*.28;
  body+=text(L,222,'Paired counts','start','result-axis')+line(L,zero,R,zero,'result-zero');
  for(const value of [-12,-8,-4,0,4]){const y=zero-value*3.4;body+=text(L-10,y+4,value,'end')+line(L,y,R,y);}
  for(const [distance,gains,losses] of data.paired){
    const x=X(distance);body+=rect(x-9,zero-gains*3.4,9,gains*3.4,MINT)+rect(x,zero,9,losses*3.4,GOLD);
  }
  for(const value of [.25,.4,.5,.6,.75,.85,.95,1.05,1.15,1.3])body+=text(X(value),306,value.toFixed(2));
  body+=text((L+R)/2,325,'Distance (Mpc)','middle','result-axis');
  return figure('بازده بازیابی پارامتری و مقایسهٔ جفتی','f₀ = 1400 Hz · η₀ = 0 · N = 60 / distance',svg('Parameter recovery versus distance with 95% Wilson intervals and paired counts',body,334),
    [legend('۳ ساعت و ۵۶ دقیقه',BLUE),legend('۳۰ دقیقه',GOLD,'square'),legend('فقط بازهٔ بلند',MINT,'square'),legend('فقط بازهٔ کوتاه',GOLD,'square')],
    'بازه‌های ویلسون ۹۵٪؛ شمار جفتی از comparison.json · داده‌های شکل article-pure');
}
function mixed() {
  const L=64,R=713,T=48,B=250;
  const Y=value=>B-value/60*(B-T);
  let body=rect(L,T,R-L,B-T,'#101a25');
  for(const value of [0,15,30,45,60])body+=line(L,Y(value),R,Y(value))+text(L-11,Y(value)+4,value,'end');
  body+=text(L,16,'Recovered tracks (out of 60)','start','result-axis');
  const step=(R-L)/5;
  ETAS.forEach((eta,index)=>{
    const center=L+step*(index+.5);body+=text(center,B+23,Math.round(eta*100)+'%');
    data.mixed.forEach((run,index)=>{
      const value=count(run,.25,eta),color=index===0?BLUE:GOLD,x=center-27+index*29;
      body+=rect(x,Y(value),25,B-Y(value),color)+text(x+12.5,Y(value)-8,value,'middle','result-value');
    });
  });
  body+=text((L+R)/2,B+44,'Initial magnetic-braking fraction η₀','middle','result-axis');
  return figure('تطابق مسیر در فاصلهٔ ثابت','D = 0.25 Mpc · T = 14,199.6 s · N = 60 / condition',svg('Recovered track counts vs initial magnetic-braking fraction at 0.25 Mpc',body,B+55),
    [legend('1000 Hz',BLUE,'square'),legend('1400 Hz',GOLD,'square')],'منبع: mixed/1000Hz.json و mixed/1400Hz.json · معیار RMS حداکثر دو خانه');
}
function geometry() {
  const T=40,B=252, y=value=>B-Math.log10(value)/Math.log10(4000)*(B-T);
  let body=text(55,14,'Minimum RMS in limiting detector (x bins)','start','result-axis');
  data.mixed.forEach((run,index)=>{
    const L=56+index*351,R=L+329;
    const x=level=>L+(level+.5)/4*(R-L);
    body+=rect(L,T,R-L,B-T,'#101a25')+text((L+R)/2,31,run.frequency+' Hz','middle','result-axis');
    for(const tick of [1,2,10,100,1000]){
      const pos=y(tick);body+=line(L,pos,R,pos,tick===2?'result-limit':'result-grid');
      if(index===0)body+=text(L-8,pos+4,tick,'end');
    }
    for(const [draw,eta,free,bank] of run.geometry){
      const level=ETAS.indexOf(eta)-1,center=x(level),jitter=((draw*29)%61/60-.5)*9;
      body+=circle(center-8+jitter,y(free),2.35,BLUE,'opacity=".42"');
      const bx=center+8+jitter,by=y(bank);body+='<path d="M'+bx+' '+(by-3)+' l3 5 h-6 Z" fill="'+GOLD+'" opacity=".44"/>';
    }
    ETAS.slice(1).forEach((eta,level)=>{body+=text(x(level),B+20,Math.round(eta*100)+'%');});
  });
  body+=text(383,300,'Initial magnetic-braking fraction η₀','middle','result-axis');
  return figure('حد انطباق هندسی، مستقل از نویز','60 draws / η₀ · logarithmic RMS axis',svg('Minimum free-line and bank RMS in limiting detector at 1000 and 1400 Hz',body,310),
    [legend('بهترین خط آزاد',BLUE),legend('کمینهٔ بانک',GOLD,'triangle'),legend('آستانهٔ ۲ خانه','#d2d7dc','dash')],'داده‌های شکل article-geometry؛ بیشینهٔ RMS بین H1 و L1 برای هر تزریق، مقیاس لگاریتمی');
}
function distance() {
  const cellW=56,cellH=38,T=53;
  let body=text(54,14,'Recovered tracks / 60','start','result-axis');
  data.mixed.forEach((run,index)=>{
    const L=66+index*353;
    body+=text(L+cellW*2.5,31,run.frequency+' Hz','middle','result-axis');
    ETAS.forEach((eta,ei)=>{body+=text(L+ei*cellW+cellW/2,T-8,Math.round(eta*100)+'%');});
    DISTANCES.forEach((distance,di)=>{
      const cy=T+di*cellH;
      if(index===0)body+=text(L-10,cy+cellH/2+5,distance.toFixed(2),'end');
      ETAS.forEach((eta,ei)=>{
        const value=count(run,distance,eta),intensity=value/60;
        const fill='rgb('+Math.round(28+intensity*80)+','+Math.round(40+intensity*114)+','+Math.round(53+intensity*131)+')';
        body+=rect(L+ei*cellW+1,cy+1,cellW-3,cellH-3,fill,'stroke="#314656" stroke-width=".8"')
          +text(L+ei*cellW+cellW/2,cy+cellH/2+5,value,'middle','result-value',value===0?'#91a1ad':'#f4f7fa');
      });
    });
  });
  body+=text(25,130,'D (Mpc)','middle','result-axis').replace('<text ','<text transform="rotate(-90 25 130)" ');
  body+=text(383,226,'Initial magnetic-braking fraction η₀','middle','result-axis');
  for(let index=0;index<=11;index++){
    const v=index/11;
    body+=rect(250+index*19,245,19,10,'rgb('+Math.round(28+v*80)+','+Math.round(40+v*114)+','+Math.round(53+v*131)+')');
  }
  body+=text(243,267,'0','end')+text(486,267,'60','start');
  return figure('بازده در چهار فاصلهٔ مشترک','N = 60 / cell · same track criterion',svg('Number of recovered tracks by distance and magnetic fraction at both initial frequencies',body,277),[],
    'منبع: نرخ‌های بازیابی چهار ساعته در mixed/1000Hz.json و mixed/1400Hz.json · فقط فاصله‌های مشترکِ آزموده‌شده');
}
function parameters() {
  const L=71,R=710,T=21,B=187,X=value=>L+(value-.2)/1.15*(R-L),Y=value=>B-value/60*(B-T);
  const run=data.mixed[1],rows=data.pure.map(row=>[row[0],row[1],count(run,row[0],0)]);
  let body=rect(L,T,R-L,B-T,'#101a25')+text(L,14,'Recovered injections (out of 60)','start','result-axis');
  for(const value of [0,15,30,45,60])body+=line(L,Y(value),R,Y(value))+text(L-10,Y(value)+4,value,'end');
  for(const [distance,param,track] of rows){
    body+=line(X(distance),Y(param),X(distance),Y(track),'result-zero')+circle(X(distance),Y(param),4,GOLD)+circle(X(distance),Y(track),3.3,BLUE,'stroke="#111c24" stroke-width=".7"')
      +text(X(distance),B+18,distance.toFixed(2));
  }
  body+=path(rows.map(row=>[X(row[0]),Y(row[1])]),GOLD,'stroke-dasharray="4 3" opacity=".7"')
    +path(rows.map(row=>[X(row[0]),Y(row[2])]),BLUE,'opacity=".7"')+text((L+R)/2,225,'Distance (Mpc)','middle','result-axis');
  const fit=data.mixed[0].fits[0];
  const rms=Math.max(...Object.values(fit.ifos).map(error=>error[0])),bias=fit.ifos.H1[1];
  return figure('معیارهای متفاوت، پاسخ‌های متفاوت','Pure GW · f₀ = 1400 Hz · common injections',svg('Parameter recovery and track recovery counts for the pure GW reference injections',body,232),
    [legend('تطابق پارامتری',GOLD),legend('تطابق مسیر',BLUE)],'نتایج مرجع و بازامتیازدهی مسیر از long/result.json و mixed/1400Hz.json')
    +'<div class="fit-example"><div><strong>یک نمونهٔ بازیابی‌شده با ترمز ترکیبی</strong><small dir="ltr">f₀ = 1000 Hz · η₀ = 5% · D = 0.10 Mpc · draw '+fit.draw+'</small></div><div><bdi>'+rms.toFixed(2)+' <small>bins</small></bdi><span>بیشینهٔ خطای مسیر</span></div><div><bdi>+'+bias.toFixed(2)+'%</bdi><span>خطای k نسبت به k<sub>GW</sub></span></div></div>';
}
export function makeResearchFigures() {
  const makers={method,pure,mixed,geometry,distance,parameters};
  for(const root of document.querySelectorAll('.research-root'))root.innerHTML=makers[root.dataset.figure]();
}
