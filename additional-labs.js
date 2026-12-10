(function () {
  'use strict';

  const field = (label, unit, min, max, step, initial) => ({ label, unit, min, max, step, initial });
  const readings = (label, value, unit, secondLabel, secondValue, secondUnit) => [
    { label, value, unit }, { label: secondLabel, value: secondValue, unit: secondUnit }
  ];
  const rate = (initial, k, t) => initial * Math.exp(-k * t);
  const ratio = (kf, kr) => kf / (kf + kr);
  const gas = (t, v) => 0.08314 * t / v;

  const entries = [
    {
      file: 'math-1', page: 7, end: 9, title: 'المتتالية الحسابية',
      axes: ['دليل الحد', 'قيمة الحد'], x: [1, 15, 5, 1], y: [-42, 52],
      controls: [field('الحد الأول', '', 0, 10, 1, 2), field('الفرق الثابت', '', -3, 3, 1, 2)],
      curve: ([a, d], n) => a + (n - 1) * d,
      measure: ([a, d, n]) => readings('الحد المختار', a + (n - 1) * d, '', 'الفرق بين حدين متتاليين', d, ''),
      task: 'غيّر إشارة الفرق الثابت. متى تصعد النقاط ومتى تهبط؟',
      answer: 'عند فرق موجب تصعد الحدود، وعند فرق سالب تهبط. وعند الصفر تتساوى الحدود.'
    },
    {
      file: 'math-1', page: 10, end: 11, title: 'المتتالية الهندسية',
      axes: ['دليل الحد', 'قيمة الحد'], x: [1, 9, 4, 1], y: [-3, 80],
      controls: [field('الحد الأول', '', 1, 3, 1, 2), field('الأساس', '', -1, 1.5, 0.1, 1.3)],
      curve: ([a, q], n) => a * q ** (n - 1),
      measure: ([a, q, n]) => readings('الحد المختار', a * q ** (n - 1), '', 'الحد التالي', a * q ** n, ''),
      task: 'اضبط الأساس على ٠٫٥ ثم ١٫٣. كيف يتغيّر سلوك الحدود؟',
      answer: 'مع أساس ٠٫٥ تصغر القيم تدريجياً، ومع أساس ١٫٣ تكبر. الحد التالي ينتج بضرب الحد الحالي بالأساس.'
    },
    {
      file: 'math-1', page: 12, end: 18, title: 'الاستقراء الرياضي',
      axes: ['عدد الحدود', 'مجموع الأعداد من ١ إلى ن'], x: [1, 15, 5, 1], y: [0, 120],
      controls: [],
      curve: (params, n) => n * (n + 1) / 2,
      measure: ([n]) => readings('مجموع ١ إلى ن', n * (n + 1) / 2, '', 'المجموع بعد إضافة الحد التالي', (n + 1) * (n + 2) / 2, ''),
      task: 'غيّر ن وقارن المجموعين. ما العدد الذي أضفته للانتقال من الحالة ن إلى الحالة ن + ١؟',
      answer: 'أضفت ن + ١. في البرهان تبدأ بالتحقق عند ن = ١، ثم تستخدم فرضية الحالة ن لإثبات الحالة ن + ١.'
    },
    {
      file: 'math-2', page: 6, end: 9, title: 'الارتباط الخطي لشعاعين',
      axes: ['معامل ضرب الشعاع', 'طول الشعاع الناتج'], x: [-4, 4, 2], y: [0, 24],
      controls: [field('طول الشعاع الأصلي', '', 1, 6, 1, 3)],
      curve: ([length], factor) => length * Math.abs(factor),
      measure: ([length, factor]) => readings('طول الشعاع الناتج', length * Math.abs(factor), '', 'معامل الضرب الموقّع', factor, ''),
      task: 'جرّب المعامل ٢ ثم −٢. أي جزء تغيّر، الطول أم الجهة؟',
      answer: 'يبقى الطول نفسه عند تغيير الإشارة وحدها. المعامل السالب يعكس جهة الشعاع.'
    },
    {
      file: 'math-2', page: 14, end: 17, title: 'المعلم في الفراغ', scene: 'vector',
      axes: ['الإحداثي x', 'بُعد النقطة عن مبدأ الإحداثيات'], x: [-6, 6, 3], y: [0, 11],
      controls: [field('الإحداثي y', '', -6, 6, 1, 4), field('الإحداثي z', '', -6, 6, 1, 0)],
      curve: ([y, z], x) => Math.hypot(x, y, z),
      measure: ([y, z, x]) => readings('البعد عن المبدأ', Math.hypot(x, y, z), '', 'مربع البعد', x*x + y*y + z*z, ''),
      task: 'اضبط x على ٣ وy على ٤. لاحظ البعد عندما يكون الإحداثي z صفراً، ثم غيّره.',
      answer: 'البعد يساوي ٥ عندما تكون النقطة في المستوى xy. في الفراغ يدخل مربع الإحداثي z في حسابه.'
    },
    {
      file: 'chemistry', page: 20, end: 37, title: 'الغازات وقانون بويل', scene: 'gas',
      axes: ['حجم الغاز (L)', 'ضغط الغاز (bar)'], x: [4, 30, 12], y: [0, 9],
      controls: [field('درجة الحرارة الثابتة', 'K', 250, 400, 5, 300)],
      curve: ([t], v) => gas(t, v),
      measure: ([t, v]) => readings('ضغط مول واحد من غاز مثالي', gas(t, v), 'bar', 'حاصل الضغط والحجم', gas(t, v) * v, 'bar·L'),
      task: 'اخفض الحجم من ١٢ لتراً إلى ٦ مع إبقاء درجة الحرارة ثابتة.',
      answer: 'يتضاعف الضغط، ويبقى حاصل الضغط في الحجم ثابتاً لهذا النموذج.'
    },
    {
      file: 'chemistry', page: 38, end: 55, title: 'سرعة التفاعل الكيميائي',
      axes: ['الزمن (s)', 'تركيز المتفاعل (mol/L)'], x: [0, 100, 25], y: [0, 2],
      controls: [field('التركيز الابتدائي', 'mol/L', 0.5, 2, 0.1, 1), field('ثابت السرعة في نموذج من الرتبة الأولى', 's⁻¹', 0.01, 0.1, 0.01, 0.03)],
      curve: ([a, k], t) => rate(a, k, t),
      measure: ([a, k, t]) => readings('تركيز المتفاعل', rate(a, k, t), 'mol/L', 'سرعة اختفاء المتفاعل', k * rate(a, k, t), 'mol/L/s'),
      task: 'قارن سرعة اختفاء المتفاعل في بداية التفاعل وبعد مرور ٥٠ ثانية.',
      answer: 'تنخفض السرعة مع انخفاض التركيز في نموذج التفاعل من الرتبة الأولى.'
    },
    {
      file: 'chemistry', page: 56, end: 75, title: 'التوازن الكيميائي الديناميكي',
      axes: ['الزمن (s)', 'نسبة الناتج (%)'], x: [0, 100, 40], y: [0, 100],
      controls: [field('ثابت سرعة الاتجاه المباشر', 's⁻¹', 0.01, 0.1, 0.01, 0.04), field('ثابت سرعة الاتجاه العكسي', 's⁻¹', 0.01, 0.1, 0.01, 0.02)],
      curve: ([kf, kr], t) => 100 * ratio(kf, kr) * (1 - Math.exp(-(kf + kr) * t)),
      measure: ([kf, kr, t]) => readings('نسبة الناتج الحالية', 100 * ratio(kf, kr) * (1 - Math.exp(-(kf + kr) * t)), '%', 'نسبة الناتج عند التوازن', 100 * ratio(kf, kr), '%'),
      task: 'غيّر ثابت الاتجاه العكسي وراقب المستوى الذي يقترب منه المنحنى.',
      answer: 'في نموذج التحول العكوس بين مادتين، تستقر التراكيز عندما تتساوى سرعتا الاتجاهين.'
    },
    {
      file: 'chemistry', page: 76, end: 89, title: 'الرقم الهيدروجيني والتخفيف',
      axes: ['عامل التخفيف', 'الرقم الهيدروجيني'], x: [1, 100, 10], y: [0, 7],
      controls: [field('الرقم الهيدروجيني الابتدائي', '', 1, 3, 0.1, 2)],
      curve: ([ph], dilution) => ph + Math.log10(dilution),
      measure: ([ph, dilution]) => readings('الرقم الهيدروجيني بعد التخفيف', ph + Math.log10(dilution), '', 'تركيز الهيدرونيوم التقريبي', 10 ** -ph / dilution, 'mol/L'),
      task: 'خفّف نموذج الحمض القوي عشر مرات. قارن الرقم الهيدروجيني قبل وبعد.',
      answer: 'يرتفع الرقم الهيدروجيني وحدة واحدة تقريباً، لأن تركيز الهيدرونيوم ينخفض إلى العُشر في هذا المجال.'
    }
  ];
  const books = ['math-1', 'math-2', 'chemistry'];
  window.ABU_ADDITIONAL_LABS = Object.fromEntries(books.map(file => [
    'bac-sci-' + file + '.pdf',
    entries.filter(lab => lab.file === file)
  ]));
})();
