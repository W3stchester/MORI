# نقشهٔ منابع علمی اسلایدهای ۱ تا ۲۱

ریشهٔ مواد پژوهشی: `F:\akhtar\GFH-v2-O4a`؛ منابع بدون تغییر استفاده شده‌اند.

| اسلاید | بیان یا شکل | منبع و محل |
| --- | --- | --- |
| ۱ | عنوان «اثر تابش مغناطیسی بر توان تشخیص روش GFH-v2 در مگنتارهای تازه‌متولد» | عنوان دقیق تعیین‌شده توسط کاربر در بازبینی فاز اول؛ زمینهٔ علمی در `report/GFH-v2-theory-fa.tex`، عنوان و چکیده. |
| ۱ | گذار از منبع تا مسئلهٔ جست‌وجوی مسیر گذرا در داده‌ها | `report/GFH-v2-theory-fa.tex`، بخش مقدمه. |
| ۲ | ستارهٔ نوترونی و مگنتار؛ چرخش سریع و میدان قوی | تعریف مقدماتی و چارچوب مفهومی موضوع؛ `report/GFH-v2-theory-fa.tex`، مقدمه؛ `report/physics-fa.tex`، بخش «تراز انرژی و دو سازوکار ترمز» برای مدل مغناطیسی و چرخش. |
| ۲ | جرم ۱٫۴ جرم خورشیدی، شعاع ۱۲ کیلومتر | `report/physics-fa.tex`، بخش «چرخش ستاره و بیضویت»؛ این مقادیر فرض مدل مطالعه‌اند، نه ویژگی همهٔ ستاره‌های نوترونی. |
| ۲ | خطوط دوقطبی، سطح داغ و ستارهٔ سه‌بعدی | تصویرسازی رویه‌ای بر مبنای تقریب دوقطبی و هندسهٔ چرخش معرفی‌شده در `report/physics-fa.tex` و مراجع بصری ناسا در پایین؛ خطوط و ظاهر ستاره صرفاً شماتیک‌اند. |
| ۳ | موج گرانشی، چهارقطبی جرمیِ متغیر، شرط عدم تقارن | `report/GFH-v2-theory-fa.tex`، مقدمه؛ `report/physics-fa.tex`، «چرخش ستاره و بیضویت» و «تابش چهارقطبی، قطبش و فاز». |
| ۳ | فرکانس موج برابر دو برابر فرکانس چرخش در مدل سه‌محوری | `report/physics-fa.tex`، رابطهٔ دارای برچسب `eq:f-omega`. این رابطه به مدل چرخش حول محور اصلی محدود است. |
| ۳ و ۴ | اعوجاج بافت فضا–زمان | بازنمایی آموزشی با یک سطح پیوسته، خمیدگی مرکزیِ شماتیک، شبکهٔ متعامد چندمقیاس، فاز رونده و اعوجاج عرضی با الهام از دو قطبش؛ دامنه، خمیدگی و زمان نمایش اغراق‌شده‌اند و سطح تصویرسازی‌شده حل دقیق معادلهٔ میدان نیست. |
| ۴ | افت فرکانس همراه با کاهش چرخش و اتلاف انرژی | `report/physics-fa.tex`، روابط `eq:balance`، `eq:f-omega` و `eq:mixed`. |
| ۴ | یافتن سیگنال ضعیف با فرکانس متغیر در نویز | `report/GFH-v2-theory-fa.tex`، مقدمه و بخش «جست‌وجوی نیمه‌همدوس». |
| ۵ | انرژی چرخشی و تراز انرژی | `report/physics-fa.tex`، روابط `eq:rot`، `eq:balance` و `eq:f-omega`. |
| ۶ | ترمز گرانشی خالص، n=5 و پاسخ تحلیلی فرکانس | `report/physics-fa.tex`، روابط `eq:lgw`، `eq:power-int`، `eq:power-f` و `eq:coefficients`. |
| ۷ | ترمز مغناطیسی خالص، n=3؛ تمایز حد ریاضی و ترمز غالب | `report/physics-fa.tex`، روابط `eq:lem`، `eq:power-f` و متن پس از `eq:mixed-int`. |
| ۸ | ترمز ترکیبی، سهم لحظه‌ای و شاخص مؤثر | `report/physics-fa.tex`، روابط `eq:mixed`، `eq:eta` و `eq:n-eff`. |
| ۹ | مقایسهٔ سه مسیر فرکانسی | محاسبهٔ تازه از `eq:power-f` و `eq:mixed-int`، در `src/physics.js`. مرجع f₀=1400 Hz، ε=0.00275، η₀=0.20، مدت 14199.60009765625 s، از پارامترهای `gfh_v2_o4a/article_figures.py` (شکل physical) و مطالعهٔ چهار‌ساعته. حالت‌های خالص، ترم مقابل را صفر می‌کنند و ضریب باقی‌مانده را ثابت نگه می‌دارند. در حد مغناطیسی خالص محور فرکانس صرفاً ۲ برابر فرکانس چرخش است؛ هیچ کرنش واقعی برای آن ادعا نمی‌شود. |
| ۱۰ | محاسبهٔ شبیه‌ساز از مدل ترکیبی | `gfh_v2_o4a/gfh_o4a_mixed.py`، کلاس‌های MixedInjection و Evolution؛ `gfh_v2_baseline.py`، تابع moment_of_inertia و k_gw؛ `report/physics-fa.tex`، روابط `eq:mixed-int`، `eq:coefficients`، `eq:eta` و `eq:n-eff`. مقدار دقیق I از کد محاسبه شده است. |
| ۱۰ | گشتاورهای لحظه‌ای | با استفاده از `Ω=πf` و `N=I dΩ/dt`، قدر مطلق سهم‌های گرانشی/مغناطیسی برابر `π I k_GW f^5` و `π I k_EM f^3`، به N·m. سهم درصدی برابر η و ۱−η است. |
| ۱۰ | دامنهٔ نمایشی، فرکانس و قدرت میدان | `report/physics-fa.tex`، `eq:strain-phase` و `eq:f-omega`؛ در فاصله و ممان لختی ثابت، دامنهٔ نسبی برابر (ε/0.003)(f/1400)² است؛ سرعت نمایشی و عدد موج از f/1400 پیروی می‌کنند. از `eq:coefficients` و ضریب kEM، با هندسهٔ ثابت قدرت نسبی میدان √(kEM/kEM,max) به دست می‌آید. سرعت، دامنه، تراکم خطوط و هندسه به مقیاس واقعی نیستند. |
| ۱۱ | مسئلهٔ سیگنال ضعیف در نویز؛ تغییر فرکانس | `report/GFH-v2-theory-fa.tex`، مقدمه و بخش جست‌وجوی نیمه‌همدوس؛ هندسهٔ دو بازوی یک آشکارساز در `gfh_v2_o4a/gfh_o4a_signal.py`، GEOMETRY. نمای محوطه و عبور موج ساختهٔ آموزشی است و حرکت واقعی بازو را نشان نمی‌دهد. |
| ۱۲ | نقشهٔ قله‌ها و رأی‌گیری مسیر | `report/GFH-v2-theory-fa.tex`، بخش نقشهٔ قله‌ها و روش هاف؛ `report/figures/article-peakmap.pdf` مرجع مفهومی. شکل کوچک اسلاید، نمونهٔ ساختگیِ برچسب‌خورده با مسیر مدل ترکیبی و نقاط تصادفی است. |
| ۱۳ | تبدیل x=f⁻⁴ و الگوی خطی n=5؛ انحنا در مدل ترکیبی | `report/physics-fa.tex`، بندهای ۱۱۹–۱۳۶؛ `report/GFH-v2-theory-fa.tex`، بخش تبدیل هاف. نمایش درون بازو و مسیر لیزر شماتیک است. |
| ۱۴ | قرارداد خط مماس، خط با کمترین مربعات و مرجع kGW ثابت | `report/physics-fa.tex`، بند ۱۲۷ (k*=kGW+kEM f₀⁻²)؛ `gfh_v2_o4a/gfh_o4a_mixed.py`، تابع project و کلاس Evolution؛ `gfh_v2_o4a/article_figures.py`، تابع curvature و نمونه‌گیری یکنواخت ۱۴۰۰ زمان. باقیمانده به Hz⁻⁴ نمایش داده می‌شود؛ معیار گسسته و بازیابی مقاله اجرا نمی‌شوند. |
| ۱۵ | روش تزریق، کرنش O4a، نمونه‌ها و معیارها | `report/results-fa.md`؛ run_identity و search در `gfh_v2_o4a/results/four_hour/long/result.json` و خروجی‌های mixed |
| ۱۶ | بازیابی پارامتری در مدل خالص، ۹۰٪ و مقایسهٔ جفتی | `long/result.json`، `short_1800s.json`، `comparison.json` در four_hour؛ بازسازی علمی شکل article-pure با بازه‌های ویلسون همان داده |
| ۱۷ | بازیابی مسیر بر حسب سهم اولیه در فاصلهٔ ۰٫۲۵ | `four_hour/mixed/1000Hz.json` و `1400Hz.json`، فیلد strongest_pair_track_agreement |
| ۱۸ | حد هندسی و مقایسهٔ دو فرکانس | همان دو خروجی؛ geometry.minimum_rms_by_ifo برای فاصلهٔ ۰٫۱۰، ۲۴۰ نمونه در هر فرکانس؛ تابع geometry در article_figures.py |
| ۱۹ | فاصله و سهم اولیهٔ مغناطیسی | همان دو خروجی، چهار فاصلهٔ مشترک آزموده‌شده، شمار از ۶۰ تزریق |
| ۲۰ | دو معیار بازیابی و مثال اختلاف k با kGW | مقایسهٔ long/result.json و mixed/1400Hz.json برای تزریق‌های گرانشی مرجع؛ تزریق ۳۰ در mixed/1000Hz.json، فاصلهٔ ۰٫۱۰ و سهم ۵٪: بیشینهٔ RMS حدود ۱٫۵۲ خانه و خطای k نسبت به kGW حدود ۶٫۳۶٪ |
| ۲۱ | جمع‌بندی محدود به مطالعه | report/results-fa.md و روابط فیزیکی مدل ترکیبی |

## اولویت نسخه‌ها و استفاده از نتایج

طبق `README-fa.md`، مقالهٔ فارسی `report/GFH-v2-theory-fa.pdf` و گزارش `report/results-fa.md` خروجی‌های اصلی‌اند؛ متن TeX منشأ عنوان و معادلات مقاله است. کد محاسباتی `gfh_v2_o4a/gfh_o4a_mixed.py` و `gfh_v2_o4a/gfh_o4a_signal.py` و تعریف شکل‌ها در `gfh_v2_o4a/article_figures.py`، در کنار نتایج کامل `gfh_v2_o4a/results/four_hour/`، مرجع ادامهٔ پروژه خواهند بود. نتایج پایلوت و مطالعه‌های کوتاه‌تر و تاریخی با مطالعهٔ اصلی چهار ساعته مخلوط نمی‌شوند.

در چهار اسلاید نخست نمودار کمی درج نشده است. اسلاید ۹ و ۱۰ مسیرهای محاسبه‌شده از معادلات منبع را نشان می‌دهند؛ دادهٔ تزریق یا نتیجهٔ بازیابی نیستند. شکل `article-physical.pdf` مقایسهٔ چندسازه‌ای و شکل `article-peakmap.pdf` نقشهٔ قله‌ها و مسیر تزریق ویژه‌ای را نشان می‌دهند. از داده‌های تجربی و شکل‌های مربوط به مراحل بعدی در این فاز استفاده نشده است.

حل JavaScript مدل ترکیبی، با `y=(f₀/f)^2` و یک بازنویسی پایدار از رابطهٔ ضمنی `eq:mixed-int` و جست‌وجوی دو‌بخشی انجام می‌شود. در حدود خالص از فرمول‌های تحلیلی استفاده شده است. مقایسه با کلاس Evolution منبع روی ۳۰ سناریو و ۲۱۰ نقطه زمانی، بیشینهٔ اختلاف فرکانس ۷٫۹۲ × ۱۰⁻¹¹ هرتز را نشان داد.

قلم Vazirmatn از بستهٔ محلی Fontsource با مجوز SIL Open Font License و رندرر Three.js از بستهٔ npm با مجوز MIT استفاده شده‌اند؛ متن مجوزها در بسته‌های npm موجود است.

## مراجع طراحی علمی بازبینی فاز اول

- NASA NICER: [NASA's NICER Reveals First-ever Pulsar Surface Map](https://www.nasa.gov/universe/nasas-nicer-reveals-first-ever-pulsars-surface-maps/)؛ شواهد تابش پرتو ایکس و لکه‌های داغ روی ستارهٔ نوترونی. از نقشهٔ این تپ‌اختر به‌عنوان دادهٔ یک مگنتار استفاده نشده است.
- NASA: [Mysterious Magnetar Boasts One of Strongest Magnetic Fields in Universe](https://www.nasa.gov/image-article/mysterious-magnetar-boasts-one-of-strongest-magnetic-fields-universe/)؛ منبع بصری تصویرسازی میدان‌های مغناطیسی.
- NASA SVS: [Magnetar Magnetic Fields](https://svs.gsfc.nasa.gov/20008/)؛ مرجع حرکت میدان مغناطیسی در تصویرسازی سه‌بعدی.
- LIGO: [Gravitational waves](https://ligo.caltech.edu/LA/page/gravitational-waves)؛ کشیدگی و فشردگی فضا به هنگام گذر موج؛ شبکه، خطوط میدان و ذرات ابزار تصویری‌اند و در فضا به این شکل نمی‌درخشند.

این مراجع برای جهت‌دهی هنری ستاره استفاده شده‌اند. نمودارها، پارامترها و نتایج پژوهش همچنان فقط از مواد پژوهشی پروژه استفاده خواهند کرد.

## دارایی‌های تصویری بازبینی زمین و آشکارساز

- NASA Earth Observatory، [Blue Marble Next Generation: Base, Topography, Bathymetry](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/)، اوت ۲۰۰۴، فایل world.topo.bathy.200408.3x5400x2700.jpg، در `src/assets/earth-blue-marble.jpg`. Credit: NASA Earth Observatory.
- NASA Scientific Visualization Studio، [Equirectangular-Projected Earth for Largest 2](https://svs.gsfc.nasa.gov/3615/)، ۲۰۰۹؛ تصاویر flat_earth_Largest_still-0330.jpg و earth_noClouds-0330.jpg، برای استخراج تقریبی پوشش ابرها به کمک `scripts/prepare-earth-clouds.py`. Credit: NASA Scientific Visualization Studio.
- LIGO، [What is LIGO?](https://www.ligo.caltech.edu/page/what-is-ligo)؛ چارچوب عمومی تداخل‌سنج لیزری و بازوهای ۴ کیلومتری. محوطه و نمای درون خلأ بازسازی سه‌بعدی شماتیک هستند، نه مدل دقیق نقشهٔ مهندسی یا عکس محوطه.
