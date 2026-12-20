export const slides = [
  {
    eyebrow: 'مقدمه · از منبع تا سیگنال',
    title: 'اثر تابش مغناطیسی بر توان تشخیص روش <bdi dir="ltr">GFH-v2</bdi> در مگنتارهای تازه‌متولد',
    lead: 'از یک ستارهٔ نوترونی سریع‌چرخان آغاز می‌کنیم و مسیر سیگنال گرانشی آن را تا مسئلهٔ جست‌وجو در داده‌ها دنبال می‌کنیم.',
    note: 'ارائهٔ پژوهش اخترفیزیک',
    caption: 'فضای ژرف · نمای هنری',
  },
  {
    eyebrow: 'منبع · ستارهٔ نوترونی',
    title: 'از ستارهٔ نوترونی<br>تا <em>مگنتار</em>',
    lead: 'ستارهٔ نوترونی، بازماندهٔ چگالِ یک ستارهٔ پرجرم است. مگنتار نوعی ستارهٔ نوترونی با میدان مغناطیسی بسیار قوی است.',
    details: [
      ['چرخش سریع', 'انرژی چرخشیِ ستارهٔ جوان می‌تواند به تدریج کاهش یابد.'],
      ['میدان مغناطیسی', 'تابش مغناطیسی یکی از سازوکارهای کندشدن چرخش است.'],
    ],
    note: 'مدل پژوهش: جرم ۱٫۴ برابر خورشید، شعاع ۱۲ کیلومتر',
    caption: 'مگنتار و ساختار میدان مغناطیسی · بازنمایی شماتیک',
  },
  {
    eyebrow: 'گسیل · تغییر شکل فضا-زمان',
    title: 'موج گرانشی<br>از <em>چرخش نامتقارن</em>',
    lead: 'موج گرانشی، اختلالی در هندسهٔ فضا-زمان است که با سرعت نور منتشر می‌شود.',
    details: [
      ['شرط گسیل', 'چرخش به‌تنهایی کافی نیست؛ چهارقطبی جرمی باید با زمان تغییر کند.'],
    ],
    formula: '<math><msub><mi>f</mi><mtext>GW</mtext></msub><mo>=</mo><mn>2</mn><msub><mi>f</mi><mtext>rot</mtext></msub></math>',
    formulaNote: 'در مدل سه‌محوریِ پژوهش، چهارقطبی پس از نیم‌دور تکرار می‌شود.',
    caption: 'بافت خمیدهٔ فضا–زمان و انتشار چین‌خوردگی‌ها · نمایش شماتیک',
  },
  {
    eyebrow: 'مسئلهٔ پژوهش · سیگنال در نویز',
    title: 'چگونه یک سیگنال<br><em>تغییرکننده</em> را بیابیم؟',
    lead: 'با از دست رفتن انرژی چرخشی، چرخش مگنتار کند می‌شود. در مدل چهارقطبیِ ما، فرکانس موج گرانشی نیز کاهش می‌یابد.',
    question: 'اگر فرکانس در طول زمان تغییر کند، چگونه می‌توان سیگنال ضعیف را در داده‌های نویزی دنبال کرد؟',
    note: 'نقطهٔ آغاز بررسی فیزیک ترمز چرخشی',
    caption: 'گسیل گرانشی و افت فرکانس · بازنمایی شماتیک',
  },
  {
    eyebrow: 'فیزیک منبع · ترمز چرخشی',
    title: 'چرا مگنتار <em>کند می‌شود؟</em>',
    lead: 'ستارهٔ سریع‌چرخان مخزنی از انرژی چرخشی دارد. گسیل امواج گرانشی و تابش الکترومغناطیسی از این انرژی می‌کاهند.',
    formula: '<math><msub><mi>E</mi><mtext>rot</mtext></msub><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mspace width=".15em"/><mi>I</mi><msup><mi>Ω</mi><mn>2</mn></msup></math>',
    formulaNote: '<bdi class="math-inline">Ω</bdi> سرعت زاویه‌ای و <bdi class="math-inline"><i>I</i></bdi> ممان لختی است. در مدل چهارقطبی، <bdi class="math-inline" dir="ltr"><i>f</i> = Ω/π</bdi>.',
    details: [
      ['ترمز چرخشی', 'کاهش انرژی چرخشی یعنی کاهش سرعت چرخش و فرکانس موج گرانشی.'],
    ],
    caption: 'محور چرخش و جهت دوران · بازنمایی شماتیک',
  },
  {
    eyebrow: 'مدل اول · ترمز گرانشی',
    title: 'اگر فقط ترمز<br><em>گرانشی</em> غالب باشد',
    lead: 'چهارقطبیِ جرمیِ چرخان انرژی از دست می‌دهد. نرخ افت فرکانس در این مدل با توان پنجم فرکانس متناسب است.',
    formula: '<math><mover accent="true"><mi>f</mi><mo>˙</mo></mover><mo>=</mo><mo>−</mo><msub><mi>k</mi><mtext>GW</mtext></msub><mspace width=".12em"/><msup><mi>f</mi><mn>5</mn></msup></math>',
    formulaNote: 'شاخص ترمز: <bdi class="math-inline" dir="ltr"><i>n</i> = 5</bdi>',
    secondFormula: '<math><mi>f</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>f</mi><mn>0</mn></msub><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mn>4</mn><msub><mi>k</mi><mtext>GW</mtext></msub><mspace width=".12em"/><msubsup><mi>f</mi><mn>0</mn><mn>4</mn></msubsup><mi>t</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn><mo>/</mo><mn>4</mn></mrow></msup></math>',
    note: 'این حالت مرجعِ گرانشی مطالعه است.',
    caption: 'تابش چهارقطبی · میدان مغناطیسی در این نما کم‌رنگ شده است',
  },
  {
    eyebrow: 'مدل دوم · ترمز مغناطیسی',
    title: 'اگر ترمز<br><em>مغناطیسی</em> غالب باشد',
    lead: 'دوقطبی مغناطیسیِ چرخان نیز انرژی و تکانهٔ زاویه‌ای از دست می‌دهد. در مدل خلأ، وابستگی نرخ افت فرکانس مکعبی است.',
    formula: '<math><mover accent="true"><mi>f</mi><mo>˙</mo></mover><mo>=</mo><mo>−</mo><msub><mi>k</mi><mtext>EM</mtext></msub><mspace width=".12em"/><msup><mi>f</mi><mn>3</mn></msup></math>',
    formulaNote: 'شاخص ترمز: <bdi class="math-inline" dir="ltr"><i>n</i> = 3</bdi>',
    secondFormula: '<math><mi>f</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>f</mi><mn>0</mn></msub><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mn>2</mn><msub><mi>k</mi><mtext>EM</mtext></msub><mspace width=".12em"/><msubsup><mi>f</mi><mn>0</mn><mn>2</mn></msubsup><mi>t</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn><mo>/</mo><mn>2</mn></mrow></msup></math>',
    note: 'در حد دقیقِ <bdi class="math-inline" dir="ltr"><math><msub><mi>k</mi><mtext>GW</mtext></msub><mo>=</mo><mn>0</mn></math></bdi>، کرنش چهارقطبی نیز در این مدل صفر است؛ غالب بودن ترمز مغناطیسی الزاماً به معنای نبود موج نیست.',
    caption: 'مغناطیس‌سپهر دوقطبی · نمایش شماتیک',
  },
  {
    eyebrow: 'مدل سوم · ترمز ترکیبی',
    title: 'وقتی هر دو سازوکار<br><em>هم‌زمان</em> فعال‌اند',
    lead: 'در مگنتار، هر دو ترم در تحول فرکانس نقش دارند؛ با کاهش فرکانس، سهم نسبی ترمز مغناطیسی افزایش می‌یابد.',
    formula: '<math><mover accent="true"><mi>f</mi><mo>˙</mo></mover><mo>=</mo><mo>−</mo><msub><mi>k</mi><mtext>GW</mtext></msub><mspace width=".12em"/><msup><mi>f</mi><mn>5</mn></msup><mo>−</mo><msub><mi>k</mi><mtext>EM</mtext></msub><mspace width=".12em"/><msup><mi>f</mi><mn>3</mn></msup></math>',
    formulaNote: '<bdi class="math-inline" dir="ltr">η(<i>t</i>)</bdi> سهم لحظه‌ای ترمز مغناطیسی در نرخ افت فرکانس است.',
    secondFormula: '<math><msub><mi>n</mi><mtext>eff</mtext></msub><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mn>5</mn><mo>−</mo><mn>2</mn><mi>η</mi><mo>(</mo><mi>t</mi><mo>)</mo></math>',
    note: 'در حالت ترکیبی شاخص ترمز معمولاً ثابت نیست.',
    caption: 'هر دو سازوکار · شدت دیداری نمایندهٔ تأکید آموزشی است',
  },
  {
    eyebrow: 'مقایسه · سه حالت ترمز',
    title: 'سه حالت،<br><em>سه مسیر فرکانسی</em>',
    lead: 'با شرایط آغازین یکسان، حذف هر یک از ترم‌های معادله مسیر متفاوتی در صفحهٔ زمان ـ فرکانس ایجاد می‌کند.',
    comparison: true,
    note: 'فرکانس نمودار برابر دو برابر فرکانس چرخش است؛ شاخهٔ مغناطیسی خالص صرفاً حد ریاضی مقایسه است.',
    caption: 'مقایسهٔ مدل‌ها · محاسبه از روابط فیزیکی پژوهش',
  },
  {
    eyebrow: 'شبیه‌ساز · تحول فیزیکی مگنتار',
    title: 'تکامل چرخش مگنتار',
    simulator: true,
    caption: 'میدان مغناطیسی آبی · بافت فضا–زمان نقره‌ای · نمایش شماتیک',
  },
  {
    eyebrow: 'از کیهان تا زمین · مسئلهٔ آشکارسازی',
    title: 'سیگنالی ضعیف<br>در جهانی <em>پر از نویز</em>',
    lead: 'پس از سفر موج تا زمین، آشکارساز تداخل‌سنجی اثر بسیار کوچک کرنش را بر اختلاف طول بازوهای عمود بر هم می‌سنجد.',
    details: [
      ['چالش اول', 'سیگنال مگنتار می‌تواند بسیار ضعیف‌تر از نویز آشکارساز باشد.'],
      ['چالش دوم', 'فرکانس سیگنال ثابت نیست؛ مسیر آن باید در طول زمان دنبال شود.'],
    ],
    question: 'چگونه رد یک موج در حال تغییر را در میان تعداد زیادی نقطهٔ نویزی پیدا کنیم؟',
    caption: 'نمای بازسازی‌شدهٔ یک رصدخانهٔ LIGO با دو بازوی ۴ کیلومتری؛ موج و ابعاد نمایشی‌اند',
  },
  {
    eyebrow: 'ایدهٔ جست‌وجو · GFH-v2',
    title: 'از قله‌های پراکنده<br>تا <em>یک مسیر مشترک</em>',
    lead: 'طیف‌های کوتاه‌مدت قله‌هایی در صفحهٔ زمان–فرکانس می‌سازند. روش هاف فرکانس تعمیم‌یافته، شواهد قله‌های سازگار با یک مدل تحول را جمع می‌کند.',
    details: [
      ['نقشهٔ قله‌ها', 'هر نقطه یک قلهٔ انتخاب‌شده در یک طیف کوتاه‌مدت است.'],
      ['رأی‌گیری', 'قله‌های سازگار با پارامترهای یک مسیر، به همان الگو رأی می‌دهند.'],
    ],
    note: 'در پژوهش، خانوادهٔ الگوهای مرجع بر اساس ترمز گرانشی با شاخص ۵ ساخته شده است.',
    peakSketch: true,
    caption: 'پرواز در امتداد بازوی آشکارساز · نقشهٔ قله‌ها صرفاً تصویر آموزشی است',
  },
  {
    eyebrow: 'هندسهٔ روش · خطی‌سازی GFH-v2',
    title: 'از مسیر خمیده<br>به <em>یک خط</em>',
    lead: 'برای ترمز گرانشی خالص، تبدیل زیر مسیر فرکانس را در فضای جدید خطی می‌کند. در مدل ترکیبی، ترم مغناطیسی شیب مسیر را تغییر می‌دهد.',
    formula: '<i>x</i> ≡ <i>f</i><sup>−4</sup> &emsp; <i>x</i><sub>tpl</sub>(<i>t</i>) = <i>x</i><sub>0</sub> + 4<i>k</i>(<i>t</i>−<i>t</i><sub>0</sub>)',
    formulaNote: 'الگوی مرجع GFH-v2 با شاخص ترمز ۵، خطی در مختصات زمان و <bdi class="math-inline" dir="ltr"><i>x</i></bdi> است.',
    secondFormula: '<span class="fraction"><span>d<i>x</i></span><span>d<i>t</i></span></span> = 4(<i>k</i><sub>GW</sub> + <i>k</i><sub>EM</sub><i>f</i><sup>−2</sup>)',
    note: 'ترم مغناطیسی موجب انحنای مثبت می‌شود؛ یک خط با شیب ثابت دیگر دقیقاً مسیر را دنبال نمی‌کند.',
    caption: 'درون بازوی خلأ · مسیر نور و اجزای اپتیکی به‌صورت نمایشی؛ رنگ لیزر واقعی نیست',
  },
  {
    eyebrow: 'شبیه‌ساز · هندسهٔ مسیر و الگوی مرجع',
    title: 'انحنای مسیر در فضای <bdi dir="ltr"><i>x</i> = <i>f</i><sup>−4</sup></bdi>',
    geometrySimulator: true,
    caption: 'مقایسهٔ هندسی مدل ترکیبی و خط مرجع · محاسبهٔ مستقیم از معادلات پژوهش',
  },
  {
    eyebrow: 'آزمایش · طراحی تزریق و بازیابی',
    title: 'از مدل فیزیکی تا <em>آزمون واقعی</em>',
    lead: 'سیگنال‌های مصنوعی را به کرنش واقعی دو آشکارساز H1 و L1 در O4a تزریق می‌کنیم؛ بانک جست‌وجو در هر آزمایش بر پایهٔ شاخص ترمز ۵ ثابت می‌ماند.',
    research: 'method',
    note: 'بازهٔ مشترک: ۱۴٬۱۹۹٫۶ ثانیه؛ بیضویت، جهت محور، قطبش و فاز اولیه در ۶۰ مجموعهٔ مشترک نمونه‌برداری شدند.',
    caption: 'محیط تحلیل · طرح آزمایش تزریق سیگنال در کرنش واقعی O4a',
  },
  {
    eyebrow: 'نتایج · مرجع گرانشی خالص',
    title: 'برد بازیابی <em>در مدل مرجع</em>',
    lead: 'در فرکانس آغازین ۱۴۰۰ هرتز، در هر فاصله ۶۰ تزریق آزموده شد. بازیابی پارامتری مستلزم جفت هم‌وقوع با CR ≥ 7 و فاصلهٔ حداکثر دو خانه از پارامتر حقیقی در هر آشکارساز است.',
    research: 'pure',
    note: 'برد ۹۰٪ در بازهٔ چهار ساعته: ۰٫۴۰۰ مگاپارسک؛ بازهٔ ویلسون ۷۹٫۹–۹۵٫۳٪ مربوط به بازده در این نقطه است، نه عدم قطعیت برد.',
    caption: 'نتایج تزریق گرانشی خالص · معیار بازیابی پارامتری · O4a',
  },
  {
    eyebrow: 'نتایج · ترمز ترکیبی',
    title: 'وقتی تابش مغناطیسی <em>وارد مدل می‌شود</em>',
    lead: 'اینجا معیار، تطابق مسیر قوی‌ترین جفت هم‌وقوع در هر دو آشکارساز است؛ خطای RMS مسیر در مختصات x باید حداکثر دو خانه باشد.',
    research: 'mixed',
    note: 'در ۰٫۲۵ مگاپارسک، حتی سهم اولیهٔ ۵٪ در هر دو فرکانس بازیابی مسیر را به صفر از ۶۰ رساند. مقایسه در این نمودار با معیار مسیر یکسان انجام شده است.',
    caption: 'بازیابی مسیر در مدل گرانشی و ترکیبی · آزمون‌های چهار ساعته',
  },
  {
    eyebrow: 'نتایج · وابستگی به فرکانس آغازین',
    title: 'چرا <em>فرکانس آغازین</em> اهمیت دارد؟',
    lead: 'خطای هندسی بهترین خط آزاد و بهترین خط بانک، مستقل از دامنه و نویز محاسبه شد. خط افقی آستانهٔ دو خانه را مشخص می‌کند.',
    research: 'geometry',
    note: 'برای ۱۰۰۰ هرتز و سهم ۵٪، سقف هندسی بازده ۴۴ از ۶۰ است. در ۱۴۰۰ هرتز حتی بهترین خط آزاد برای تمام نمونه‌های سهم ۵٪ از حد می‌گذرد.',
    caption: 'حد هندسی در دو فرکانس · بهترین خط آزاد در مقابل بهترین خط موجود در بانک',
  },
  {
    eyebrow: 'نتایج · فاصله و سهم مغناطیسی',
    title: 'آیا نزدیک‌تر بودن منبع <em>کافی است؟</em>',
    lead: 'جدول‌های رنگی تعداد مسیرهای بازیابی‌شده را از ۶۰ تزریق در هر ترکیب نشان می‌دهند. هر دو فرکانس، همان فاصله‌ها و سهم‌های اولیه را دارند.',
    research: 'distance',
    note: 'در هیچ سهم مغناطیسی غیرصفری که آزموده شد، D90 به دست نیامد؛ حد هندسی مانع دستیابی به ۹۰٪ با همین بانک و معیار مسیر است.',
    caption: 'شبکهٔ کامل آزمون‌های ترکیبی · تعداد تطابق مسیر از ۶۰ تزریق',
  },
  {
    eyebrow: 'تفسیر · پارامتر فیزیکی در برابر مسیر',
    title: 'یافتن مسیر، لزوماً <em>یافتن پارامتر نیست</em>',
    lead: 'بانک با دو مختصهٔ x₀ و k کار می‌کند. پارامترهای نامزد می‌توانند مسیر فرکانسی را به‌خوبی تقریب بزنند، اما k برازش‌شده الزاماً ضریب ترمز گرانشی حقیقی نیست.',
    research: 'parameters',
    note: 'در معیار مسیر، برد مرجع خالص در ۱۰۰۰ و ۱۴۰۰ هرتز به‌ترتیب ۰٫۳۸۷۵ و ۰٫۳۵۰ مگاپارسک است؛ برد پارامتری ۰٫۴۰۰ با معیار متفاوت به دست آمده است.',
    caption: 'دو مفهوم بازیابی و تفاوت معیارهای آزمون · داده‌های چهار ساعته',
  },
  {
    eyebrow: 'جمع‌بندی · بازگشت به منبع',
    title: 'فیزیک منبع، <em>هندسهٔ جست‌وجو</em> را تعیین می‌کند',
    lead: 'تابش مغناطیسی مسیر فرکانس را از خانوادهٔ خطی مرجع GFH-v2 خارج می‌کند. محدودیت فقط به ضعیف بودن سیگنال مربوط نیست.',
    details: [
      ['فرض شاخص ترمز ۵', 'برای ترمز گرانشی خالص، مسیر در x = f⁻⁴ خطی است؛ در مدل ترکیبی انحنا ایجاد می‌شود.'],
      ['نتیجهٔ آزمایش', 'در نمونه‌های غیرصفر مغناطیسی، بانک ثابت به بازده ۹۰٪ در تطابق مسیر نرسید.'],
      ['معنای بازیابی', 'تطابق هندسی مسیر با بازیابی پارامترهای واقعی یکسان نیست؛ هر دو معیار باید جداگانه سنجیده شوند.'],
    ],
    note: 'نتایج به داده‌ها، بانک الگو، بازهٔ زمانی و نمونه‌های تزریق این پژوهش محدودند.',
    caption: 'مگنتار · بازگشت به منبع گسیل گرانشی',
  },
];

export function makePanels(root) {
  return slides.map((slide, index) => {
    const section = document.createElement('section');
    section.className = 'story-section story-section-' + (index+1);
    section.dataset.index = String(index);
    section.setAttribute('aria-labelledby', 'heading-' + (index+1));
    const panel = document.createElement('article');
    panel.className = 'panel panel-' + (index + 1) + (slide.simulator ? ' simulator-panel' : '') + (slide.comparison ? ' comparison-panel' : '') + (slide.geometrySimulator ? ' simulator-panel geometry-panel' : '');
    panel.id = 'slide-' + (index + 1);
    if(slide.research)panel.classList.add('research-panel');
    panel.setAttribute('aria-labelledby', 'heading-' + (index + 1));
    const details = (slide.details || []).map(([label, text]) =>
      '<div class="detail"><span class="detail-dot"></span><div><h3>' + label + '</h3><p>' + text + '</p></div></div>'
    ).join('');
    panel.innerHTML = `
      <div class="eyebrow"><span class="eyebrow-line"></span>${slide.eyebrow}</div>
      <h1 id="heading-${index + 1}">${slide.title}</h1>
      ${slide.subtitle ? '<h2 class="subtitle">' + slide.subtitle + '</h2>' : ''}
      ${slide.lead ? '<p class="lead">' + slide.lead + '</p>' : ''}
      ${details ? '<div class="details">' + details + '</div>' : ''}
      ${slide.formula ? '<div class="equation" dir="ltr">' + slide.formula + '</div><p class="formula-note">' + slide.formulaNote + '</p>' : ''}
      ${slide.secondFormula ? '<div class="equation second-equation" dir="ltr">' + slide.secondFormula + '</div>' : ''}
      ${slide.question ? '<blockquote class="question">' + slide.question + '</blockquote>' : ''}
      ${slide.comparison ? '<div id="comparison-plot"></div>' : ''}
      ${slide.simulator ? '<div id="simulator-root"></div>' : ''}
      ${slide.peakSketch ? '<div id="peak-sketch"></div>' : ''}
      ${slide.geometrySimulator ? '<div id="geometry-root"></div>' : ''}
      ${slide.research ? '<div class="research-root" data-figure="'+slide.research+'"></div>' : ''}
      ${slide.note ? '<div class="note">' + slide.note + '</div>' : ''}
    `;
    if(slide.research){
      const copy=document.createElement('div');
      copy.className='research-copy';
      for(const child of [...panel.children])if(!child.classList.contains('research-root'))copy.append(child);
      panel.prepend(copy);
    }
    section.append(panel);
    root.append(section);
    if ([9,11,13,19].includes(index)) {
      const journey = document.createElement('div');
      journey.className = 'story-journey ' + ({9:'earth-journey',11:'tube-journey',13:'analysis-journey',19:'return-journey'}[index]);
      if(index===13)journey.innerHTML='<div class="demo-reference"><div class="reference-heading"><span>تصویر آموزشی</span><span>شبیه‌ساز هندسهٔ مسیر</span></div><div id="geometry-preview"></div><div class="reference-note">محاسبهٔ آموزشی · مستقل از داده‌های بازیابی</div></div>';
      journey.setAttribute('aria-hidden', 'true');
      root.append(journey);
    }
    return panel;
  });
}
