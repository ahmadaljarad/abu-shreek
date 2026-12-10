(function () {
  'use strict';

  const g = 9.81;
  const tau = 2 * Math.PI;
  const controls = (label, unit, min, max, step, initial) => ({ label, unit, min, max, step, initial });
  const result = (value, label, unit, secondValue, secondLabel, secondUnit) => [
    { value, label, unit }, { value: secondValue, label: secondLabel, unit: secondUnit }
  ];

  const labs = [
    {
      page: 17, title: 'نواس الفتل غير المتخامد',
      controls: [controls('عزم العطالة', 'kg·m²', 0.1, 2, 0.1, 0.5), controls('ثابت الفتل', 'N·m/rad', 0.5, 10, 0.5, 2)],
      axes: ['الزمن (s)', 'زاوية الفتل (°)'], x: [0, 15, 2], y: [-30, 30],
      measure: ([i, k, t]) => result(tau * Math.sqrt(i / k), 'الدور', 's', 30 * Math.cos(t * Math.sqrt(k / i)), 'الزاوية', '°'),
      curve: ([i, k], t) => 30 * Math.cos(t * Math.sqrt(k / i)),
      task: 'ثبّت ثابت الفتل، ثم ضاعف عزم العطالة أربع مرات. قارن الزمن الدوري.',
      answer: 'يتضاعف الزمن الدوري، لأنه يتناسب مع الجذر التربيعي لعزم العطالة.'
    },
    {
      page: 25, title: 'النواس الثقلي غير المتخامد',
      controls: [controls('طول الخيط', 'm', 0.25, 2, 0.05, 1)],
      axes: ['الزمن (s)', 'زاوية الانحراف (°)'], x: [0, 10, 1], y: [-10, 10],
      measure: ([l, t]) => result(tau * Math.sqrt(l / g), 'الدور التقريبي', 's', 10 * Math.cos(t * Math.sqrt(g / l)), 'الزاوية', '°'),
      curve: ([l], t) => 10 * Math.cos(t * Math.sqrt(g / l)),
      task: 'في تقريب الزاوية الصغيرة، زِد طول الخيط من ٠٫٥ م إلى ٢ م. ماذا يحدث للدور؟',
      answer: 'يتضاعف الدور. يعمل التقريب هنا لأن زاوية الإطلاق ١٠ درجات.'
    },
    {
      page: 39, title: 'ميكانيك الموائع',
      controls: [controls('سرعة الماء عند المدخل', 'm/s', 0.5, 5, 0.1, 2), controls('مساحة المدخل', 'cm²', 10, 40, 1, 20)],
      axes: ['مساحة المقطع الثاني (cm²)', 'سرعة الماء فيه (m/s)'], x: [5, 45, 10], y: [0, 40],
      measure: ([v, a, x]) => result(v * a / x, 'سرعة الماء في المقطع الثاني', 'm/s', 0.1 * v * a, 'معدل التدفق', 'L/s'),
      curve: ([v, a], x) => v * a / x,
      task: 'ضيّق المقطع الثاني إلى نصف مساحة المدخل. قارن السرعة ومعدل التدفق.',
      answer: 'تتضاعف السرعة ويحافظ الماء غير القابل للانضغاط، في جريان مستقر، على معدل التدفق نفسه.'
    },
    {
      page: 50, title: 'النسبية الخاصة',
      controls: [controls('الزمن المقاس مع الساعة المتحركة', 's', 1, 10, 1, 2)],
      axes: ['السرعة نسبةً إلى سرعة الضوء', 'الزمن في إطار الراصد (s)'], x: [0, 0.98, 0.6], y: [0, 52],
      measure: ([t, b]) => result(t / Math.sqrt(1 - b * b), 'الزمن في إطار الراصد', 's', 1 / Math.sqrt(1 - b * b), 'عامل لورنتز', ''),
      curve: ([t], b) => t / Math.sqrt(1 - b * b),
      task: 'ثبّت الزمن الخاص وقرّب السرعة من سرعة الضوء. راقب تغير الفاصل الزمني.',
      answer: 'يزداد الزمن الذي يقيسه الراصد لأن عامل لورنتز يزداد مع السرعة.'
    },
    {
      page: 63, title: 'المغناطيسية',
      controls: [controls('التيار في السلك', 'A', 1, 20, 1, 10)],
      axes: ['البعد عن السلك (cm)', 'الحقل المغناطيسي (µT)'], x: [1, 25, 5], y: [0, 400],
      measure: ([i, r]) => result(20 * i / r, 'شدة الحقل', 'µT', r, 'البعد', 'cm'),
      curve: ([i], r) => 20 * i / r,
      task: 'ضاعف بعد نقطة القياس عن سلك مستقيم طويل. كيف تتغيّر شدة الحقل؟',
      answer: 'تنخفض إلى النصف. شدة الحقل حول سلك طويل تتناسب عكساً مع البعد.'
    },
    {
      page: 83, title: 'فعل الحقل المغناطيسي في التيار الكهربائي',
      controls: [controls('التيار', 'A', 0.5, 10, 0.5, 4), controls('شدة الحقل', 'T', 0.1, 1, 0.1, 0.5)],
      axes: ['زاوية السلك مع الحقل (°)', 'القوة المغناطيسية (N)'], x: [0, 180, 90], y: [0, 2],
      measure: ([i, b, angle]) => result(0.2 * i * b * Math.sin(angle * Math.PI / 180), 'القوة', 'N', 0.2 * i * b, 'القوة العظمى لسلك طوله ٢٠ سم', 'N'),
      curve: ([i, b], angle) => 0.2 * i * b * Math.sin(angle * Math.PI / 180),
      task: 'قارن القوة عندما يكون السلك موازياً للحقل وعندما يكون عمودياً عليه.',
      answer: 'تنعدم القوة عند التوازي وتبلغ قيمتها العظمى عند التعامد.'
    },
    {
      page: 98, title: 'التحريض الكهرطيسي',
      controls: [controls('عدد لفات الملف', '', 20, 200, 10, 100), controls('تواتر الدوران', 'Hz', 0.5, 5, 0.5, 2)],
      axes: ['موضع الملف ضمن دورة (°)', 'القوة المحرّكة المستحثة (V)'], x: [0, 360, 45], y: [-32, 32],
      measure: ([n, f, angle]) => result(0.005 * n * tau * f * Math.sin(angle * Math.PI / 180), 'القوة المحرّكة اللحظية', 'V', 0.005 * n * tau * f, 'القيمة العظمى', 'V'),
      curve: ([n, f], angle) => 0.005 * n * tau * f * Math.sin(angle * Math.PI / 180),
      task: 'في حقل منتظم، ضاعف سرعة دوران الملف وقارن القيمة العظمى للجهد المستحث.',
      answer: 'تتضاعف القيمة العظمى، لأن معدل تغير التدفق يتضاعف.'
    },
    {
      page: 120, title: 'الدارات المهتزّة والتيارات عالية التواتر',
      controls: [controls('التحريض الذاتي', 'mH', 1, 10, 0.5, 4), controls('سعة المكثفة', 'µF', 1, 10, 0.5, 4)],
      axes: ['الزمن (ms)', 'حصة الطاقة المخزونة في المكثفة (%)'], x: [0, 3, 0.4], y: [0, 100],
      measure: ([l, c, t]) => {
        const f = 1 / (tau * Math.sqrt(l * c * 1e-9));
        return result(f, 'التواتر الخاص', 'Hz', 100 * Math.cos(t * f * tau / 1000) ** 2, 'الطاقة الكهربائية النسبية', '%');
      },
      curve: ([l, c], t) => 100 * Math.cos(t / (1000 * Math.sqrt(l * c * 1e-9))) ** 2,
      task: 'ضاعف سعة المكثفة أربع مرات مع تثبيت التحريض الذاتي. قارن التواتر.',
      answer: 'ينخفض التواتر إلى النصف في دارة مثالية تخلو من المقاومة.'
    },
    {
      page: 132, title: 'التيار المتناوب الجيبي',
      controls: [controls('التيار الأعظمي', 'A', 1, 10, 0.5, 5), controls('التواتر', 'Hz', 25, 75, 5, 50)],
      axes: ['الزمن (ms)', 'التيار اللحظي (A)'], x: [0, 40, 5], y: [-10, 10],
      measure: ([i, f, t]) => result(i * Math.sin(t * f * tau / 1000), 'التيار اللحظي', 'A', i / Math.sqrt(2), 'التيار الفعّال', 'A'),
      curve: ([i, f], t) => i * Math.sin(t * f * tau / 1000),
      task: 'غيّر التواتر مع إبقاء التيار الأعظمي ثابتاً. هل تتغيّر القيمة الفعّالة؟',
      answer: 'تبقى القيمة الفعّالة ثابتة. تتعلق القيمة الفعّالة بسعة التيار الجيبي.'
    },
    {
      page: 154, title: 'المحوّلات الكهربائية',
      controls: [controls('جهد الملف الأولي', 'V', 2, 24, 1, 12), controls('لفات الملف الأولي', '', 100, 400, 10, 200)],
      axes: ['لفات الملف الثانوي', 'جهد الملف الثانوي (V)'], x: [20, 800, 400], y: [0, 192],
      measure: ([v, n, x]) => result(v * x / n, 'جهد الثانوي', 'V', x / n, 'نسبة اللفات', ''),
      curve: ([v, n], x) => v * x / n,
      task: 'اجعل عدد لفات الثانوي ضعف عدد لفات الأولي. قارن الجهدين.',
      answer: 'يتضاعف الجهد في المحوّل المثالي، بنفس نسبة عدد اللفات.'
    },
    {
      page: 161, title: 'الأمواج المستقرّة العرضية',
      controls: [controls('طول الوتر', 'm', 0.5, 2, 0.1, 1), controls('رتبة التوافق', '', 1, 6, 1, 3)],
      axes: ['الموضع نسبةً إلى طول الوتر', 'الإزاحة عند أقصى مطال (cm)'], x: [0, 1, 0.5], y: [-5, 5],
      measure: ([l, n, x]) => result(20 * n / (2 * l), 'تواتر التوافق عند سرعة موجة ٢٠ م/ث', 'Hz', 2 * l / n, 'طول الموجة', 'm'),
      curve: ([l, n], x) => 5 * Math.sin(n * Math.PI * x),
      task: 'بدّل بين التوافق الأول والثالث. عدّ البطون وقارن التواتر.',
      answer: 'يظهر ثلاثة بطون في التوافق الثالث ويبلغ تواتره ثلاثة أمثال التواتر الأساسي.'
    },
    {
      page: 175, title: 'الأمواج المستقرّة الطولية',
      controls: [controls('طول الأنبوب المفتوح من طرفيه', 'm', 0.25, 2, 0.05, 1), controls('رتبة التوافق', '', 1, 5, 1, 2)],
      axes: ['الموضع نسبةً إلى طول الأنبوب', 'مطال تغير الضغط النسبي (%)'], x: [0, 1, 0.5], y: [0, 100],
      measure: ([l, n, x]) => result(343 * n / (2 * l), 'تواتر التوافق', 'Hz', 100 * Math.abs(Math.sin(n * Math.PI * x)), 'مطال تغير الضغط النسبي', '%'),
      curve: ([l, n], x) => 100 * Math.abs(Math.sin(n * Math.PI * x)),
      task: 'انقل نقطة القياس إلى طرف الأنبوب المفتوح. ماذا يحدث لمطال تغيّر الضغط؟',
      answer: 'ينعدم تقريباً عند الطرف المفتوح، الذي يمثّل عقدة للضغط في النموذج المثالي.'
    },
    {
      page: 189, title: 'النماذج الذرية والطيوف',
      controls: [controls('المستوى النهائي في الهيدروجين', '', 1, 3, 1, 2)],
      axes: ['المستوى الابتدائي', 'طاقة الفوتون المنبعث (eV)'], x: [2, 9, 4, 1], y: [0, 14],
      measure: ([n, x]) => {
        const energy = 13.6 * (1 / n ** 2 - 1 / x ** 2);
        return result(energy, 'طاقة الفوتون', 'eV', 1240 / energy, 'طول الموجة', 'nm');
      },
      curve: ([n], x) => x > n ? 13.6 * (1 / n ** 2 - 1 / x ** 2) : NaN,
      valid: ([n], x) => x > n,
      task: 'ثبّت المستوى النهائي عند ٢، وزِد المستوى الابتدائي. راقب طاقة الفوتون وطول موجته.',
      answer: 'تزداد الطاقة ويقصر طول الموجة. الرسم يمثّل مستويات منفصلة لأن أعداد الكم أعداد صحيحة.'
    },
    {
      page: 200, title: 'انتزاع الإلكترونات وتسريعها',
      controls: [controls('الطاقة الحركية الابتدائية', 'eV', 0, 20, 1, 0)],
      axes: ['فرق كمون التسريع (V)', 'الطاقة الحركية النهائية (eV)'], x: [0, 200, 100], y: [0, 220],
      measure: ([e, v]) => result(e + v, 'الطاقة الحركية النهائية', 'eV', Math.sqrt(2 * (e + v) * 1.602e-19 / 9.109e-31) / 1e6, 'سرعة الإلكترون تقريباً', 'Mm/s'),
      curve: ([e], v) => e + v,
      task: 'ابدأ بإلكترون ساكن وضاعف فرق كمون التسريع. قارن طاقته وسرعته.',
      answer: 'تتضاعف طاقته، بينما تزيد سرعته بمقدار الجذر التربيعي لاثنين في هذا التقريب.'
    },
    {
      page: 208, title: 'الأشعة المهبطية',
      controls: [controls('كمون التسريع', 'V', 50, 500, 10, 200)],
      axes: ['الحقل المغناطيسي العمودي (mT)', 'نصف قطر المسار (cm)'], x: [0.2, 4, 1], y: [0, 40],
      measure: ([v, b]) => result(100 * Math.sqrt(2 * 9.109e-31 * v / 1.602e-19) / (b / 1000), 'نصف قطر المسار', 'cm', v, 'طاقة الإلكترون', 'eV'),
      curve: ([v], b) => 100 * Math.sqrt(2 * 9.109e-31 * v / 1.602e-19) / (b / 1000),
      task: 'ضاعف شدة الحقل العمودي على حزمة الإلكترونات. قارن نصف قطر المسار.',
      answer: 'ينخفض نصف القطر إلى النصف. يغيّر الحقل المغناطيسي اتجاه السرعة مع بقاء مقدارها ثابتاً.'
    },
    {
      page: 213, title: 'الفعل الكهرحراري',
      controls: [controls('دالة الشغل', 'eV', 1.8, 2.4, 0.1, 2)],
      axes: ['درجة الحرارة (K)', 'كثافة تيار الانبعاث (A/m²)'], x: [900, 1650, 1400], y: [0, 11000000],
      measure: ([w, t]) => result(1.2e6 * t ** 2 * Math.exp(-w / (8.617e-5 * t)), 'كثافة تيار الانبعاث المثالية', 'A/m²', w, 'دالة الشغل', 'eV'),
      curve: ([w], t) => 1.2e6 * t ** 2 * Math.exp(-w / (8.617e-5 * t)),
      task: 'ثبّت دالة الشغل وارفع درجة الحرارة. هل يزداد تيار الانبعاث خطياً؟',
      answer: 'يزداد بشكل غير خطي. عند تسخين السطح يستطيع عدد أكبر من الإلكترونات تجاوز حاجز الانبعاث.'
    },
    {
      page: 219, title: 'نظرية الكم والفعل الكهرضوئي',
      controls: [controls('دالة الشغل', 'eV', 1.5, 4, 0.1, 2.2)],
      axes: ['طاقة الفوتون (eV)', 'الطاقة الحركية العظمى (eV)'], x: [0.5, 8, 3], y: [0, 7],
      measure: ([w, e]) => result(e >= w ? e - w : null, 'الطاقة الحركية العظمى', 'eV', 1240 / w, 'طول موجة العتبة', 'nm'),
      curve: ([w], e) => e >= w ? e - w : NaN,
      task: 'ابدأ أسفل عتبة الانبعاث، ثم ارفع طاقة الفوتون تدريجياً حتى تتجاوزها.',
      answer: 'يبدأ الانبعاث عند بلوغ طاقة الفوتون دالة الشغل. تتحوّل الزيادة فوق العتبة إلى طاقة حركية.'
    },
    {
      page: 228, title: 'الأشعة السينية',
      controls: [controls('كمون التسريع', 'kV', 10, 60, 1, 25)],
      axes: ['طاقة الفوتون (keV)', 'الشدة الطيفية النسبية (%)'], x: [1, 60, 15], y: [0, 100],
      measure: ([v, e]) => result(100 * Math.max(0, 1 - e / v), 'شدة تقريبية لطيف الكبح', '%', 1.24 / v, 'أقصر طول موجي', 'nm'),
      curve: ([v], e) => 100 * Math.max(0, 1 - e / v),
      task: 'ارفع كمون التسريع وراقب الحد الأعلى لطاقة الفوتون في نموذج طيف الكبح.',
      answer: 'يمتد الطيف إلى طاقات أعلى ويقصر الحد الأدنى للطول الموجي. يرسم النموذج غلافاً مبسطاً فقط.'
    },
    {
      page: 234, title: 'أشعة الليزر',
      controls: [controls('فرق الطاقة بين المستويين', 'eV', 1.5, 3.2, 0.05, 2)],
      axes: ['طاقة الفوتون الساقط (eV)', 'استجابة نسبية في نموذج مبسّط (%)'], x: [1.4, 3.3, 2], y: [0, 100],
      measure: ([gap, e]) => result(100 * Math.exp(-0.5 * ((e - gap) / 0.08) ** 2), 'الاستجابة النسبية', '%', 1240 / gap, 'طول موجة الانتقال', 'nm'),
      curve: ([gap], e) => 100 * Math.exp(-0.5 * ((e - gap) / 0.08) ** 2),
      task: 'حرّك طاقة الفوتون الساقط وابحث عن قمة الاستجابة. قارِنها بفرق الطاقة.',
      answer: 'تبلغ الاستجابة قمتها عند مطابقة طاقة الفوتون لفرق طاقة المستويين. عرض القمة توضيحي.'
    },
    {
      page: 241, title: 'الفيزياء الفلكية',
      controls: [controls('سرعة المجرة في خط النظر', 'km/s', -10000, 10000, 100, 5000)],
      axes: ['طول موجة خط الطيف في المصدر (nm)', 'الطول الموجي المرصود (nm)'], x: [380, 750, 656], y: [350, 800],
      measure: ([v, x]) => {
        const b = v / 299792.458;
        return result(x * Math.sqrt((1 + b) / (1 - b)), 'الطول الموجي المرصود', 'nm', Math.sqrt((1 + b) / (1 - b)) - 1, 'الانزياح الطيفي', '');
      },
      curve: ([v], x) => x * Math.sqrt((1 + v / 299792.458) / (1 - v / 299792.458)),
      task: 'بدّل من سرعة اقتراب إلى سرعة ابتعاد. قارن الطول الموجي المرصود بطول موجته في المصدر.',
      answer: 'الابتعاد يطيل الطول الموجي (انزياح نحو الأحمر)، والاقتراب يقصّره (انزياح نحو الأزرق).'
    }
  ];

  const format = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 });
  const pageFormat = new Intl.NumberFormat('ar', { useGrouping: false });
  const spring = { page: 3, spring: true, title: 'الحركة التوافقية البسيطة' };
  const catalogue = [spring, ...labs];
  const bookEnd = 254;
  const svgNS = 'http://www.w3.org/2000/svg';

  function mount(panel, lab, end, subject = 'الفيزياء') {
    const [min, max, initial, step = 'any'] = lab.x;
    const temporal = lab.axes[0].startsWith('الزمن');
    const playLabel = temporal ? 'شغّل مرور الزمن' : 'استعرض المنحنى';
    panel.classList.add('spring-lab', 'physics-model');
    panel.innerHTML = `
      <div class="spring-heading">
        <div><p>${subject} · البكالوريا العلمي</p><h3>${lab.title}</h3></div>
        <span>ص ${pageFormat.format(lab.page)}${end === lab.page ? '' : '–' + pageFormat.format(end)}</span>
      </div>
      <div class="spring-stage physics-plot">
        <p data-axis="y">${lab.axes[1]}</p>
        <svg viewBox="0 0 640 230" role="img" aria-label="${lab.axes[1]} بدلالة ${lab.axes[0]}">
          <g class="physics-ticks"></g>
          <defs><clipPath id="physicsPlotClip"><rect x="78" y="6" width="547" height="202"/></clipPath></defs>
          <g clip-path="url(#physicsPlotClip)">
            <path class="spring-curve" fill="none"/>
            ${lab.approach ? '<line class="approach-asymptote" y1="12" y2="202"/>' : ''}
            <g class="physics-points"></g>
            <g class="plot-reference"></g>
            <line class="plot-y-guide" x1="84" x2="619"/>
          </g>
          <line class="spring-marker" y1="12" y2="202"/>
          <circle class="spring-dot" r="6"/>
          <text class="plot-reading" text-anchor="end"></text>
        </svg>
        <p data-axis="x">${lab.axes[0]}</p>
      </div>
      <div class="spring-controls">
        ${lab.controls.map((control, index) => `
          <label for="physicsParam${index}">
            ${control.label} <output dir="ltr"></output>
            <input id="physicsParam${index}" dir="ltr" type="range" min="${control.min}"
              max="${control.max}" step="${control.step}" value="${control.initial}">
          </label>`).join('')}
        <label for="physicsProbe">
          ${lab.axes[0]} <output dir="ltr"></output>
          <input id="physicsProbe" dir="ltr" type="range" min="${min}" max="${max}" step="${step}" value="${initial}">
        </label>
      </div>
      ${lab.approach ? `<div class="approach-actions">
        <button type="button" class="btn soft" data-approach="-1">اقترب من اليسار</button>
        <button type="button" class="btn soft" data-approach="1">اقترب من اليمين</button>
        <p>الخط الذهبي يحدّد النقطة أ.</p>
      </div>` : ''}
      ${!lab.approach ? `<div class="lab-transport">
        <button type="button" class="btn spring-play">${playLabel}</button>
        <button type="button" class="btn soft plot-restart">إلى البداية</button>
      </div>` : ''}
      <dl class="spring-metrics"></dl>
      <fieldset>
        <legend>جرّب وتحقّق</legend>
        <p>${lab.task}</p>
        <details><summary>اعرض التفسير</summary><p>${lab.answer}</p></details>
      </fieldset>`;

    const probe = panel.querySelector('#physicsProbe');
    const inputs = Array.from(panel.querySelectorAll('.spring-controls input'));
    const controlsInputs = inputs.slice(0, -1);
    const ticks = panel.querySelector('.physics-ticks');
    const curve = panel.querySelector('.spring-curve');
    const points = panel.querySelector('.physics-points');
    const marker = panel.querySelector('.spring-marker');
    const dot = panel.querySelector('.spring-dot');
    const metrics = panel.querySelector('.spring-metrics');
    const play = panel.querySelector('.spring-play');
    const plot = panel.querySelector('.physics-plot svg');
    const yGuide = panel.querySelector('.plot-y-guide');
    const reading = panel.querySelector('.plot-reading');
    const references = panel.querySelector('.plot-reference');
    const illustration = window.ABU_LESSON_SCENES?.graph(panel, lab, subject);
    let scene;
    let apparatus;
    let sweepStart;
    let scrubbing = null;
    const asymptote = panel.querySelector('.approach-asymptote');
    const approachButtons = panel.querySelectorAll('[data-approach]');
    const [low, high] = lab.y;
    const plotX = x => 84 + 535 * (x - min) / (max - min);
    const plotY = y => 202 - 190 * (y - low) / (high - low);
    let frame = null;
    let lastTimestamp = null;

    for (let i = 0; i <= 4; i++) {
      const fx = i / 4;
      const x = step === 1 ? Math.round(min + fx * (max - min)) : min + fx * (max - min);
      const y = low + fx * (high - low);
      const line = document.createElementNS(svgNS, 'path');
      line.setAttribute('class', 'spring-grid');
      line.setAttribute('d', `M84 ${plotY(y)}H619 M${plotX(x)} 12V202`);
      ticks.append(line);
      for (const [value, tx, ty, anchor] of [
        [y, 77, plotY(y) + 4, 'end'],
        [x, plotX(x), 226, 'middle']
      ]) {
        const label = document.createElementNS(svgNS, 'text');
        label.setAttribute('x', tx);
        label.setAttribute('y', ty);
        label.setAttribute('text-anchor', anchor);
        label.textContent = format.format(value);
        ticks.append(label);
      }
    }

    function drawCurve(params) {
      let path = '';
      let connected = false;
      let previousX = min;
      points.replaceChildren();
      const samples = step === 1 ? max - min : 240;
      for (let i = 0; i <= samples; i++) {
        const x = min + (max - min) * i / samples;
        const y = lab.curve(params, x);
        if (lab.approach && previousX < params[0] && x >= params[0]) connected = false;
        previousX = x;
        if (!Number.isFinite(y)) {
          connected = false;
          continue;
        }
        if (step === 1) {
          const point = document.createElementNS(svgNS, 'circle');
          point.setAttribute('cx', plotX(x));
          point.setAttribute('cy', plotY(y));
          point.setAttribute('r', 4);
          const stem = document.createElementNS(svgNS, 'line');
          stem.setAttribute('x1', plotX(x));
          stem.setAttribute('x2', plotX(x));
          stem.setAttribute('y1', plotY(Math.min(high, Math.max(low, 0))));
          stem.setAttribute('y2', plotY(y));
          points.append(stem, point);
        } else {
          path += `${connected ? 'L' : 'M'}${plotX(x)} ${plotY(y)} `;
          connected = true;
        }
      }
      references.replaceChildren();
      if (lab.file === 'math-1') {
        function reference(x1,y1,x2,y2) {
          const line = document.createElementNS(svgNS,'line');
          for (const [attribute,value] of Object.entries({ x1:plotX(x1), y1:plotY(y1), x2:plotX(x2), y2:plotY(y2) })) {
            line.setAttribute(attribute,value);
          }
          references.append(line);
        }
        if (lab.page === 19) reference(min,1,max,1);
        if (lab.page === 29) {
          reference(params[0],low,params[0],high);
          reference(min,min,max,max);
        }
      }
      curve.setAttribute('d', path);
    }

    function draw(parametersChanged = false) {
      const params = controlsInputs.map(input => Number(input.value));
      let x = Number(probe.value);
      if (lab.valid && !lab.valid(params, x)) {
        x = params[0] + 1;
        probe.value = x;
      }
      if (parametersChanged) {
        drawCurve(params);
        if (asymptote) {
          asymptote.setAttribute('x1', plotX(params[0]));
          asymptote.setAttribute('x2', plotX(params[0]));
        }
      }

      inputs.forEach((input, index) => {
        const unit = lab.controls[index]?.unit;
        input.previousElementSibling.textContent = format.format(Number(input.value)) + (unit ? ' ' + unit : '');
      });

      const y = lab.curve(params, x);
      marker.setAttribute('x1', plotX(x));
      dot.classList.toggle('approach-clipped', Number.isFinite(y) && (y < low || y > high));
      marker.setAttribute('x2', plotX(x));
      dot.style.display = yGuide.style.display = reading.style.display = Number.isFinite(y) ? '' : 'none';
      if (Number.isFinite(y)) {
        const clipY = plotY(Math.min(high, Math.max(low,y)));
        yGuide.setAttribute('y1', clipY);
        yGuide.setAttribute('y2', clipY);
        reading.setAttribute('x','612');
        reading.setAttribute('y',Math.min(198,Math.max(28,clipY-8)));
        reading.textContent = '(' + format.format(x) + ', ' + format.format(Math.abs(y) < 1e-12 ? 0 : y) + ')';
        dot.setAttribute('cx', plotX(x));
        dot.setAttribute('cy', plotY(Math.min(high, Math.max(low, y))));
      }
      scene?.redraw();
      apparatus?.redraw();
      illustration?.update([...params, x],y);
      metrics.innerHTML = lab.measure([...params, x]).map(({ value, label, unit }) =>
        `<div><dt>${label}</dt><dd dir="ltr">${value === null ? '—' :
          format.format(Math.abs(value) < 1e-12 ? 0 : value) + (unit ? ' ' + unit : '')}</dd></div>`
      ).join('');
    }

    function pause() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTimestamp = null;
      if (play) play.textContent = playLabel;
      approachButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
    }

    function tick(timestamp) {
      if (!panel.isConnected || panel.closest('.hidden, [hidden]')) {
        pause();
        return;
      }
      lastTimestamp ??= timestamp;
      const progress = (timestamp - lastTimestamp) / 6500;
      probe.value = Math.min(max, sweepStart + (max - min) * progress);
      draw();
      if (Number(probe.value) >= max) {
        pause();
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    play?.addEventListener('click', () => {
      if (frame !== null) {
        pause();
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        probe.value = max;
        draw();
        return;
      }
      sweepStart = Number(probe.value) >= max ? min : Number(probe.value);
      play.textContent = 'إيقاف مؤقت';
      frame = requestAnimationFrame(tick);
    });
    approachButtons.forEach(button => button.addEventListener('click', () => {
      const wasRunning = button.getAttribute('aria-pressed') === 'true';
      pause();
      if (wasRunning) return;
      const direction = Number(button.dataset.approach);
      const target = Number(controlsInputs[0].value);

      function move(progress) {
        const distance = 1.7 * (0.008 / 1.7) ** progress;
        probe.value = target + direction * distance;
        draw();
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        move(1);
        return;
      }
      button.setAttribute('aria-pressed', 'true');
      function approachTick(timestamp) {
        if (!panel.isConnected || panel.closest('.hidden, [hidden]')) {
          pause();
          return;
        }
        lastTimestamp ??= timestamp;
        const progress = Math.min(1, (timestamp - lastTimestamp) / 2800);
        move(progress);
        if (progress === 1) {
          pause();
          return;
        }
        frame = requestAnimationFrame(approachTick);
      }
      frame = requestAnimationFrame(approachTick);
    }));
    controlsInputs.forEach(input => input.addEventListener('input', () => {
      pause();
      draw(true);
    }));
    probe.addEventListener('input', () => {
      pause();
      draw();
    });
    panel.querySelector('.plot-restart')?.addEventListener('click', () => {
      pause();
      probe.value = min;
      draw();
    });

    function scrub(event) {
      const matrix = plot.getScreenCTM();
      if (!matrix) return;
      const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      probe.value = min + (max - min) * Math.max(0, Math.min(1, (position.x - 84) / 535));
      draw();
    }

    plot.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pause();
      scrubbing = event.pointerId;
      plot.setPointerCapture(event.pointerId);
      scrub(event);
    });
    plot.addEventListener('pointermove', event => {
      if (event.pointerId === scrubbing) scrub(event);
    });
    plot.addEventListener('lostpointercapture', () => { scrubbing = null; });

    if (lab.scene) {
      const values = () => [...controlsInputs.map(input => Number(input.value)), Number(probe.value)];
      scene = window.ABU_SPATIAL_LABS?.mountModel(panel, lab.scene, values);
      const fallback = panel.querySelector('.spatial-companion');
      const anchor = fallback || panel.querySelector('.physics-plot');
      apparatus = window.ABU_APPARATUS_PANEL?.mount(anchor, lab.scene, values, () => {
        scene?.dispose();
        scene = undefined;
        fallback?.remove();
      });
    }
    draw(true);
    return () => {
      pause();
      scene?.dispose();
      apparatus?.dispose();
      illustration?.dispose();
    };
  }

  window.ABU_PHYSICS_LABS = {
    catalogue,
    at(page) {
      const index = catalogue.findLastIndex(lab => page >= lab.page);
      if (index < 0 || page > bookEnd) return null;
      const lab = catalogue[index];
      const end = (catalogue[index + 1]?.page ?? bookEnd + 1) - 1;
      return { lab, end };
    },
    mount
  };
})();
