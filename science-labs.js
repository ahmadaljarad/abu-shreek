(function () {
  'use strict';

  function square(n) {
    return {
      value: n + ' × ' + n + ' = ' + n ** 2,
      observation: 'الطبقة الجديدة تضيف ' + (2 * n - 1) + ' خانة.',
      drawing: Array.from({ length: n ** 2 }, (_, i) =>
        '<span class="' + (i % n === n - 1 || i >= n * (n - 1) ? 'new' : '') + '"></span>'
      ).join(''),
      style: 'grid-template-columns:repeat(' + n + ',1fr)'
    };
  }

  const springPages = {
    3: ['من دوران إلى اهتزاز', 'شغّل الحركة وقارن النقطة الدوّارة بمسقطها على المحور الأفقي.'],
    4: ['الاهتزاز حول مركز ثابت', 'تابع مسقط النقطة. حدّد المركز والموضعين اللذين ينعكس عندهما اتجاه الحركة.'],
    5: ['مسقط الحركة الدائرية', 'حرّك الزمن إلى ربع دورة ثم نصف دورة، وقارن موضع النقطة بموضع مسقطها.'],
    6: ['النواس المرن وموضع التوازن', 'غيّر السعة وحدّد على جانبي موضع التوازن أين يتوقف الجسم لحظةً قبل أن يعكس اتجاهه.'],
    7: ['قوة الإرجاع', 'قارن إشارة القوة بإشارة الإزاحة على جانبي موضع التوازن.'],
    8: ['المطال والتواتر', 'غيّر السعة أولاً، ثم الكتلة. راقب أي تعديل يغيّر الزمن الدوري.'],
    9: ['منحنى الإزاحة مع الزمن', 'حرّك المؤشر إلى بداية الدورة وربعها ونصفها وثلاثة أرباعها. طابق القراءات مع جدول الصفحة.'],
    10: ['السرعة والتسارع', 'عند مرور الجسم بموضع التوازن، قارن السرعة والتسارع بقيمتيهما عند طرف المسار.'],
    11: ['الطاقة الميكانيكية للنواس', 'شغّل الحركة وراقب تبادل الطاقة بين النابض والجسم مع ثبات مجموعهما.'],
    12: ['متى تبلغ الطاقة قيمتها العظمى؟', 'أوقف الحركة عند المنتصف وعند أحد الطرفين. حدّد أي طاقة تكون عظمى في كل موضع.'],
    13: ['تدرّب على قراءة المنحنى', 'اقرأ السعة والزمن الدوري من الرسم والقياسات، ثم قارن أثر تغيير كل منهما.'],
    14: ['كيف تتغيّر مدة الاهتزاز؟', 'غيّر كتلة الجسم من ١ إلى ٤ كغ مع تثبيت ثابت النابض. استخدم القياسات للتحقّق من إجابتك.'],
    15: ['أثر السعة على الطاقة', 'ضاعف السعة من ١٠ إلى ٢٠ سم مع تثبيت النابض، وقارن الطاقة الكامنة عند أحد الطرفين.'],
    16: ['جسم معلّق بين نابضين', 'قارن زمن الاهتزاز مع صفحة ٦ باستخدام نفس القيم. في هذا النشاط يعمل نابضان متماثلان على الجسم.']
  };

  function mountSpring(panel, page) {
    panel.innerHTML = `
      <div class="spring-heading">
        <div><p>الفيزياء · الحركة التوافقية البسيطة</p><h3>مختبر النابض</h3></div>
        <span class="spring-page"></span>
      </div>
      <div class="spring-topic"><h4></h4><p></p></div>
      <div class="spring-stage">
        <svg class="spring-orbit" viewBox="0 0 640 160" role="img" aria-label="حركة دائرية ومسقطها على محور أفقي" hidden>
          <circle cx="320" cy="68" r="52"/>
          <line x1="250" y1="134" x2="390" y2="134"/>
          <line class="orbit-radius" x1="320" y1="68"/>
          <line class="orbit-projection" y2="134" stroke-dasharray="4 5"/>
          <circle class="spring-dot orbit-point" r="6"/>
          <circle class="spring-dot orbit-shadow" cy="134" r="6"/>
        </svg>
        <svg class="spring-apparatus" viewBox="0 0 640 160" role="img" aria-label="كتلة على سطح أفقي متصلة بنابض، مع خط يحدّد موضع التوازن">
          <line class="spring-rail" x1="62" y1="126" x2="568" y2="126"/>
          <line class="spring-equilibrium" x1="360" y1="36" x2="360" y2="132"/>
          <rect class="spring-wall" x="61" y="46" width="12" height="80" rx="3"/>
          <path class="spring-coil" fill="none"/>
          <path class="spring-coil spring-second-coil" fill="none" hidden/>
          <rect class="spring-wall spring-second-wall" x="567" y="46" width="12" height="80" rx="3" hidden/>
          <rect class="spring-mass" y="76" width="60" height="48" rx="8"/>
        </svg>
        <p class="spring-stage-label"></p>
      </div>
      <div class="spring-actions">
        <button type="button" class="btn spring-play">تشغيل</button>
        <button type="button" class="btn soft spring-reset">إعادة إلى البداية</button>
        <label for="springTime">موضعك في الدورة</label>
        <input id="springTime" type="range" dir="ltr" min="0" max="1000" step="1" value="0">
      </div>
      <div class="spring-controls">
        <label for="springMass">الكتلة <output id="springMassValue" dir="ltr"></output>
          <input id="springMass" type="range" dir="ltr" min="0.5" max="4" step="0.1" value="1">
        </label>
        <label for="springStiffness">ثابت النابض <output id="springStiffnessValue" dir="ltr"></output>
          <input id="springStiffness" type="range" dir="ltr" min="5" max="80" step="1" value="20">
        </label>
        <label for="springAmplitude">السعة <output id="springAmplitudeValue" dir="ltr"></output>
          <input id="springAmplitude" type="range" dir="ltr" min="5" max="25" step="1" value="15">
        </label>
      </div>
      <dl class="spring-metrics">
        <div><dt>الزمن الدوري</dt><dd id="springPeriod" dir="ltr"></dd></div>
        <div><dt>الإزاحة</dt><dd id="springPosition" dir="ltr"></dd></div>
        <div><dt>السرعة الموقّعة</dt><dd id="springVelocity" dir="ltr"></dd></div>
        <div class="spring-force"><dt>قوة الإرجاع</dt><dd id="springForce" dir="ltr"></dd></div>
        <div class="spring-acceleration"><dt>التسارع</dt><dd id="springAcceleration" dir="ltr"></dd></div>
      </dl>
      <div class="spring-analysis">
        <section>
          <h4>الإزاحة خلال دورة</h4>
          <svg viewBox="0 0 640 170" role="img" aria-label="منحنى جيبي للإزاحة مع نقطة توضّح اللحظة الحالية">
            <path class="spring-grid" d="M56 22H600 M56 78H600 M56 134H600 M56 149V22 M192 149V22 M328 149V22 M464 149V22 M600 149V22" fill="none"/>
            <path class="spring-curve" fill="none"/>
            <line class="spring-marker" y1="22" y2="148"/>
            <circle class="spring-dot" r="6"/>
          </svg>
          <div class="spring-axis" dir="ltr"><span>0</span><span>T/4</span><span>T/2</span><span>3T/4</span><span>T</span></div>
        </section>
        <section>
          <h4>تحوّل الطاقة</h4>
          <label for="springPotential">كامنة مرونية <output id="springPotentialValue" dir="ltr"></output></label>
          <progress id="springPotential" max="1"></progress>
          <label for="springKinetic">حركية <output id="springKineticValue" dir="ltr"></output></label>
          <progress id="springKinetic" max="1"></progress>
        </section>
      </div>
      <fieldset>
        <legend>توقّع ثم تحقّق: ماذا يحدث للزمن الدوري إذا ضاعفت الكتلة أربع مرات وثبّتَّ ثابت النابض؟</legend>
        <div class="spring-answers">
          <button type="button" class="btn soft" data-correct="true">يتضاعف</button>
          <button type="button" class="btn soft">يزيد أربع مرات</button>
          <button type="button" class="btn soft">يبقى ثابتاً</button>
        </div>
        <p class="lab-feedback" role="status"></p>
      </fieldset>`;

    const get = selector => panel.querySelector(selector);
    const mass = get('#springMass');
    const stiffness = get('#springStiffness');
    const amplitude = get('#springAmplitude');
    const time = get('#springTime');
    const play = get('.spring-play');
    const coil = get('.spring-coil');
    const block = get('.spring-mass');
    const curve = get('.spring-curve');
    const marker = get('.spring-marker');
    const dot = get('.spring-dot');
    let fraction = 0;
    let frame = null;
    let lastTimestamp = null;
    let period = 1;
    let apparatus;
    let displacement = 0;
    const fallback = get('.spring-apparatus');

    function fixed(value) {
      return (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);
    }

    function draw() {
      const m = Number(mass.value);
      const k = Number(stiffness.value) * (page === 16 ? 2 : 1);
      const a = Number(amplitude.value) / 100;
      const omega = Math.sqrt(k / m);
      const phase = 2 * Math.PI * fraction;
      displacement = a * Math.cos(phase);
      apparatus?.redraw();
      const velocity = -a * omega * Math.sin(phase);
      const potential = k * displacement ** 2 / 2;
      const kinetic = m * velocity ** 2 / 2;
      const total = k * a ** 2 / 2;
      period = 2 * Math.PI / omega;

      get('#springMassValue').textContent = fixed(m) + ' kg';
      get('#springStiffnessValue').textContent = k + ' N/m';
      get('#springAmplitudeValue').textContent = amplitude.value + ' cm';
      get('#springPeriod').textContent = fixed(period) + ' s';
      get('#springPosition').textContent = fixed(displacement * 100) + ' cm';
      get('#springVelocity').textContent = fixed(velocity * 100) + ' cm/s';
      get('#springForce').textContent = fixed(-k * displacement) + ' N';
      get('#springAcceleration').textContent = fixed(-k * displacement / m) + ' m/s²';
      get('#springPotentialValue').textContent = fixed(potential) + ' J';
      get('#springKineticValue').textContent = fixed(kinetic) + ' J';
      get('#springPotential').value = potential / total;
      get('#springKinetic').value = kinetic / total;
      time.value = Math.round(fraction * 1000);
      time.setAttribute('aria-valuetext', Math.round(fraction * 100) + '٪');

      if (page <= 5) {
        const orbitX = 320 + 52 * Math.cos(phase);
        const orbitY = 68 - 52 * Math.sin(phase);
        const radius = get('.orbit-radius');
        const projection = get('.orbit-projection');
        radius.setAttribute('x2', orbitX);
        radius.setAttribute('y2', orbitY);
        projection.setAttribute('x1', orbitX);
        projection.setAttribute('x2', orbitX);
        projection.setAttribute('y1', orbitY);
        get('.orbit-point').setAttribute('cx', orbitX);
        get('.orbit-point').setAttribute('cy', orbitY);
        get('.orbit-shadow').setAttribute('cx', orbitX);
      }
      const left = 330 + displacement * 620;
      block.setAttribute('x', left);
      const coils = Array.from({ length: 20 }, (_, i) =>
        'L' + (91 + (left - 110) * (i + 1) / 21) + ' ' + (i % 2 === 0 ? 87 : 113)
      );
      coil.setAttribute('d', ['M73 100', 'L91 100', ...coils, 'L' + (left - 10) + ' 100', 'L' + left + ' 100'].join(' '));

      if (page === 16) {
        const right = left + 60;
        const secondCoils = Array.from({ length: 14 }, (_, i) =>
          'L' + (right + 8 + (551 - right) * (i + 1) / 15) + ' ' + (i % 2 === 0 ? 87 : 113)
        );
        get('.spring-second-coil').setAttribute('d',
          ['M' + right + ' 100', ...secondCoils, 'L567 100'].join(' '));
      }
      const x = 56 + 544 * fraction;
      marker.setAttribute('x1', x);
      marker.setAttribute('x2', x);
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', 78 - 56 * Math.cos(phase));
    }

    function pause() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTimestamp = null;
      play.textContent = 'تشغيل';
    }

    function tick(timestamp) {
      if (!panel.isConnected || panel.closest('.hidden, [hidden]')) {
        pause();
        return;
      }
      if (lastTimestamp !== null) fraction = (fraction + (timestamp - lastTimestamp) / 1000 / period) % 1;
      lastTimestamp = timestamp;
      draw();
      frame = requestAnimationFrame(tick);
    }

    curve.setAttribute('d', Array.from({ length: 81 }, (_, i) =>
      (i === 0 ? 'M' : 'L') + (56 + 544 * i / 80) + ' ' + (78 - 56 * Math.cos(2 * Math.PI * i / 80))
    ).join(' '));
    play.addEventListener('click', () => {
      if (frame !== null) {
        pause();
        return;
      }
      play.textContent = 'إيقاف مؤقت';
      frame = requestAnimationFrame(tick);
    });
    get('.spring-reset').addEventListener('click', () => {
      pause();
      fraction = 0;
      draw();
    });
    time.addEventListener('input', () => {
      pause();
      fraction = Number(time.value) / 1000;
      draw();
    });
    [mass, stiffness, amplitude].forEach(input => input.addEventListener('input', draw));
    panel.querySelectorAll('.spring-answers button').forEach(button => {
      button.addEventListener('click', () => {
        get('.lab-feedback').textContent = button.dataset.correct
          ? 'صحيح. الزمن الدوري يتناسب مع الجذر التربيعي للكتلة. جرّب الانتقال من ١ كغ إلى ٤ كغ.'
          : 'جرّب الانتقال من ١ كغ إلى ٤ كغ مع تثبيت ثابت النابض، وقارن الزمن الدوري.';
      });
    });
    function setPage(nextPage) {
      page = nextPage;
      const topic = springPages[page];
      const orbit = page <= 5;
      panel.classList.toggle('spring-energy-focus', page >= 11 && page <= 12 || page === 15);
      get('.spring-page').textContent = 'صفحة ' + page.toLocaleString('ar');
      get('.spring-heading h3').textContent = orbit ? 'مختبر الحركة الدائرية' : 'مختبر النابض';
      get('.spring-topic h4').textContent = topic[0];
      get('.spring-topic p').textContent = topic[1];
      get('.spring-orbit').toggleAttribute('hidden', !orbit);
      fallback.toggleAttribute('hidden', orbit || Boolean(apparatus?.ready));
      if (orbit) {
        apparatus?.dispose();
        apparatus = undefined;
      } else if (!apparatus) {
        apparatus = window.ABU_APPARATUS_PANEL?.mount(fallback, 'spring',
          () => [displacement, page === 16, page <= 10 || page === 16],
          () => fallback.setAttribute('hidden', ''));
      }
      get('.spring-second-coil').toggleAttribute('hidden', page !== 16);
      get('.spring-second-wall').toggleAttribute('hidden', page !== 16);
      get('.spring-stage-label').textContent = orbit ? 'دوران منتظم ومسقطه الأفقي' :
        page === 16 ? 'نابضان متماثلان · القيمة المضبوطة هي ثابت كل نابض' : 'الخط المتقطّع يمثّل موضع التوازن';
      get('.spring-force').hidden = page !== 7;
      get('.spring-acceleration').hidden = page !== 10;
      get('fieldset').hidden = page !== 14;
      draw();
    }

    setPage(page);
    return {
      pause() {
        pause();
        apparatus?.dispose();
      },
      setPage
    };
  }

  function decay(periods) {
    const left = 64 / 2 ** periods;
    return {
      value: left + ' / 64',
      observation: 'النوى المتبقية في النموذج: ' + (left / 64 * 100).toFixed(2) + '٪',
      drawing: Array.from({ length: 64 }, (_, i) =>
        '<span class="' + (i < left ? 'new' : 'decayed') + '"></span>'
      ).join(''),
      style: 'grid-template-columns:repeat(8,1fr)'
    };
  }

  const nervousParts = [
    ['الدماغ', 'مركزي', 'يعالج المعلومات وينسّق وظائف عديدة.'],
    ['النخاع الشوكي', 'مركزي', 'ينقل الإشارات بين الدماغ وأجزاء الجسم ويشارك في بعض المنعكسات.'],
    ['الأعصاب الممتدة إلى اليد', 'محيطي', 'تربط اليد بالجهاز العصبي المركزي وتنقل الإشارات الحسية والحركية.']
  ];

  function nervousSystem(index) {
    const [part, branch, description] = nervousParts[index];
    return {
      value: part,
      observation: description,
      drawing: '<div class="lab-branches">' + ['مركزي', 'محيطي'].map(name =>
        '<span class="' + (name === branch ? 'new' : '') + '">' + name + '</span>'
      ).join('') + '</div>'
    };
  }

  function pathway(stages, index) {
    return {
      value: stages[index][0],
      observation: stages[index][1],
      drawing: '<div class="lab-branches lab-pathway" dir="rtl">' + stages.map(([name], step) =>
        '<span class="' + (step === index ? 'new' : '') + '">' + name + '</span>'
      ).join('') + '</div>'
    };
  }

  const neuron = [
    ['الاستطالات الشجيرية', 'تستقبل الإشارات الواردة من خلايا أخرى.'],
    ['جسم الخلية', 'يحتوي النواة ويجمع تأثير الإشارات الواردة.'],
    ['المحوار', 'ينقل جهد الفعل باتجاه النهايات المحورية.'],
    ['النهايات المحورية', 'تنقل الإشارة إلى خلية أخرى عند المشبك.']
  ];
  const reflex = [
    ['مستقبل التمدّد', 'يستشعر تمدّد العضلة بعد الطرق الخفيف على الوتر في المثال المدرسي.'],
    ['عصبون حسّي', 'ينقل الإشارة من المستقبل إلى النخاع الشوكي.'],
    ['النخاع الشوكي', 'يتصل العصبون الحسي بالعصبون الحركي في المسار الأساسي لمنعكس الركبة.'],
    ['عصبون حركي', 'ينقل الإشارة من النخاع إلى العضلة.'],
    ['العضلة', 'تنقبض العضلة الباسطة فتتحرك الساق إلى الأمام.']
  ];

  const lessons = [
    {
      book: 'bac-sci-math-1.pdf', start: 6, end: 6,
      title: 'مجموع الأعداد الفردية', label: 'عدد الحدود',
      max: 10, initial: 4, min: 1, update: square,
      task: 'أضف طبقة ولاحظ كيف يتحوّل المجموع إلى مربع أكبر.',
      question: 'إذا كان عندك مربع ٤ × ٤، كم خانة تضيف لتصنع مربع ٥ × ٥؟',
      answers: ['٥ خانات', '٩ خانات', '٢٥ خانة'], correct: 1,
      explanation: 'نضيف صفاً من ٥ خانات وعموداً من ٤ خانات، فيصبح المجموع ٢٥.'
    },
    {
      book: 'bac-sci-chemistry.pdf', start: 12, end: 19,
      title: 'عمر النصف', spatial: 'decay', label: 'عدد أعمار النصف المنقضية',
      max: 6, initial: 0, min: 0, update: decay,
      task: 'ابدأ بـ٦٤ نواة وتتبّع العدد المتوقع للنوى المتبقية بعد كل عمر نصف.',
      question: 'كم نواة تتوقع أن تبقى بعد مرور عمرَي نصف؟',
      answers: ['٣٢ نواة', '٤٨ نواة', '١٦ نواة'], correct: 2,
      explanation: 'في النموذج ينخفض العدد من ٦٤ إلى ٣٢، ثم من ٣٢ إلى ١٦.'
    },
    {
      book: 'bac-sci-biology.pdf', start: 8, end: 19,
      title: 'أقسام الجهاز العصبي', spatial: 'nerves', label: 'اختر بنية من الجهاز العصبي',
      choices: nervousParts.map(part => part[0]), initial: 0, update: nervousSystem,
      task: 'اختر بنية وتتبّع القسم الذي تنتمي إليه، ثم اقرأ وظيفتها.',
      question: 'إلى أي قسم ينتمي النخاع الشوكي؟',
      answers: ['الجهاز العصبي المحيطي', 'الجهاز العصبي المركزي'], correct: 1,
      explanation: 'يتألف الجهاز العصبي المركزي من الدماغ والنخاع الشوكي.'
    },
    {
      book: 'bac-sci-biology.pdf', start: 20, end: 25,
      title: 'مسار الإشارة في العصبون', label: 'الجزء الذي تريد استكشافه',
      choices: neuron.map(stage => stage[0]), initial: 0, update: index => pathway(neuron, index),
      task: 'تتبّع الإشارة من الاستطالات الشجيرية إلى النهاية المحورية.',
      question: 'أي جزء ينقل جهد الفعل إلى النهايات المحورية؟',
      answers: ['المحوار', 'الاستطالات الشجيرية', 'النواة'], correct: 0,
      explanation: 'ينتشر جهد الفعل على طول المحوار وصولاً إلى نهاياته.'
    },
    {
      book: 'bac-sci-biology.pdf', start: 59, end: 62,
      title: 'الفعل المنعكس في الركبة', label: 'محطة الإشارة',
      choices: reflex.map(stage => stage[0]), initial: 0, update: index => pathway(reflex, index),
      task: 'انتقل من محطة إلى أخرى بالترتيب. تتبّع كيف تنتقل الإشارة من المستقبل إلى العضلة.',
      question: 'أي جزء يوصل الإشارة من النخاع الشوكي إلى العضلة؟',
      answers: ['المستقبل', 'العصبون الحركي', 'العصبون الحسي'], correct: 1,
      explanation: 'يوصل العصبون الحركي الإشارة إلى العضلة، بينما يوصل الحسي الإشارة إلى النخاع.'
    }
  ];

  const preparedExplorers = new WeakMap();

  function explorerLesson(explorer) {
    if (!preparedExplorers.has(explorer)) {
      preparedExplorers.set(explorer, {
        ...explorer,
        label: 'اختر حالة للمقارنة',
        initial: 0,
        choices: explorer.examples.map(([name]) => name),
        task: explorer.prompt,
        answers: explorer.start % 2 ? [...explorer.answers.slice(1), explorer.answers[0]] : explorer.answers,
        correct: explorer.start % 2 ? explorer.answers.length - 1 : 0,
        update(index) {
          const [name, diagram, observation] = explorer.examples[index];
          return {
            value: name,
            observation,
            drawing: '<div class="lab-branches lab-case" dir="auto"><span class="new">' + diagram + '</span></div>'
          };
        }
      });
    }
    return preparedExplorers.get(explorer);
  }

  let cleanup;
  let activeLesson;
  let springPageUpdate;
  let goToPage;

  window.ABU_RENDER_SCIENCE_LAB = function (level, book, page, navigate) {
    const panel = document.getElementById('scienceLab');
    const navigation = document.getElementById('physicsLabNavigation');
    const physics = level === 'بكالوريا علمي' && book === 'bac-sci-physics.pdf'
      ? window.ABU_PHYSICS_LABS : null;
    const isScientific = level === 'بكالوريا علمي';
    const chapterLabs = isScientific ? window.ABU_CHAPTER_LABS?.[book] : undefined;
    const extraModels = isScientific
      ? [...(window.ABU_ADDITIONAL_LABS?.[book] || []), ...(chapterLabs?.graphs || [])] : [];
    const chapterExplorers = (chapterLabs?.explorers || []).map(explorerLesson);
    const bookLessons = isScientific ? [...lessons.filter(item => item.book === book), ...chapterExplorers] : [];
    const extra = extraModels.find(item => page >= item.page && page <= item.end);
    const selection = physics?.at(page) || (extra && { lab: extra, end: extra.end });
    const catalogue = physics?.catalogue || [...extraModels, ...bookLessons]
      .sort((a, b) => (a.page ?? a.start) - (b.page ?? b.start));
    const lesson = selection?.lab || bookLessons.find(item => page >= item.start && page <= item.end);
    if (lesson && (book === 'bac-sci-math-1.pdf' || book === 'bac-sci-math-2.pdf')) {
      panel.dataset.mathBook = book;
    } else {
      delete panel.dataset.mathBook;
    }
    if (navigation) {
      navigation.hidden = !catalogue.length || !navigate;
      if (!navigation.hidden) {
        goToPage = navigate;
        if (navigation.dataset.book !== book) {
          const label = document.createElement('label');
          label.textContent = physics ? 'مختبرات كتاب الفيزياء ' : 'أنشطة الكتاب التفاعلية ';
          const select = document.createElement('select');
          select.setAttribute('aria-label', 'انتقل إلى نشاط في الكتاب');
          select.add(new Option('اختر درساً', ''));
          catalogue.forEach(item => select.add(new Option(item.title, item.page ?? item.start)));
          select.addEventListener('change', () => {
            if (select.value) goToPage(Number(select.value));
          });
          label.append(select);
          navigation.replaceChildren(label);
          navigation.dataset.book = book;
        }
        navigation.querySelector('select').value = lesson?.page ?? lesson?.start ?? '';
      }
    }

    const spread = document.getElementById('bookSimulation');
    if (spread) {
      spread.hidden = !lesson && (!navigation || navigation.hidden);
      spread.closest('.bookwrap').classList.toggle('has-simulation', !spread.hidden);
    }
    if (lesson && lesson === activeLesson) {
      springPageUpdate?.(page);
      return;
    }
    springPageUpdate = null;
    cleanup?.();
    cleanup = null;
    activeLesson = lesson;
    panel.classList.remove('spring-lab', 'physics-model');
    if (!lesson) {
      panel.hidden = true;
      panel.replaceChildren();
      return;
    }
    if (selection) {
      panel.hidden = false;
      if (lesson.spring) {
        panel.classList.add('spring-lab');
        const spring = mountSpring(panel, page);
        cleanup = spring.pause;
        springPageUpdate = spring.setPage;
      } else {
        const subject = physics ? 'الفيزياء' : book.includes('math') ? 'الرياضيات' : 'الكيمياء';
        if (book === 'bac-sci-math-1.pdf' && lesson.page === 67 && window.ABU_DERIVATIVE_LAB) {
          cleanup = window.ABU_DERIVATIVE_LAB.mount(panel, lesson.page, selection.end);
        } else {
          cleanup = window.ABU_PHYSICS_LABS.mount(panel, lesson, selection.end, subject);
        }
        window.ABU_MATH_STUDY?.mount(panel, book, lesson.page);
      }
      return;
    }

    panel.innerHTML =
      '<h3>' + lesson.title + '</h3><p>' + lesson.task + '</p>' +
      '<label for="scienceLabControl">' + lesson.label + '</label>' +
      (lesson.choices
        ? '<select id="scienceLabControl">' + lesson.choices.map((name, i) =>
          '<option value="' + i + '">' + name + '</option>').join('') + '</select>'
        : '<input id="scienceLabControl" dir="ltr" type="range" min="' + lesson.min +
          '" max="' + lesson.max + '">') +
      '<div class="lab-drawing" dir="ltr" aria-hidden="true"></div>' +
      '<div class="lab-transport" hidden><button type="button" class="btn soft lab-previous">السابق</button>' +
      '<button type="button" class="btn primary lab-play">استعرض الخطوات</button>' +
      '<button type="button" class="btn soft lab-next">التالي</button></div>' +
      '<output for="scienceLabControl" class="lab-value" dir="auto"></output>' +
      '<p class="lab-observation"></p><fieldset><legend>' + lesson.question + '</legend>' +
      lesson.answers.map(answer => '<button type="button" class="btn soft">' + answer + '</button>').join('') +
      '<p class="lab-feedback" role="status"></p></fieldset>';

    const control = panel.querySelector('#scienceLabControl');
    const drawing = panel.querySelector('.lab-drawing');
    const output = panel.querySelector('output');
    const observation = panel.querySelector('.lab-observation');
    const feedback = panel.querySelector('.lab-feedback');
    const spatial = lesson.spatial === 'nerves'
      ? window.ABU_ANATOMY_PANEL?.mount(panel, control)
      : lesson.spatial && window.ABU_SPATIAL_LABS?.mount(panel, control);
    const illustration = spatial ? null : window.ABU_LESSON_SCENES?.caseScene(panel, lesson, book);
    const transport = panel.querySelector('.lab-transport');
    const previous = transport.querySelector('.lab-previous');
    const next = transport.querySelector('.lab-next');
    const play = transport.querySelector('.lab-play');
    const minStep = lesson.choices ? 0 : lesson.min;
    const maxStep = lesson.choices ? lesson.choices.length - 1 : lesson.max;
    let playback = null;
    let startedAt;
    let fromStep;
    if (spatial) cleanup = spatial.dispose;
    else {
      transport.hidden = false;
      cleanup = () => { pause(); illustration?.dispose(); };
    }

    function pause() {
      if (playback !== null) cancelAnimationFrame(playback);
      playback = null;
      play.textContent = 'استعرض الخطوات';
    }

    function move(step) {
      control.value = Math.max(minStep, Math.min(maxStep, step));
      update();
    }

    function tick(timestamp) {
      if (!panel.isConnected || panel.closest('.hidden, [hidden]')) {
        pause();
        return;
      }
      startedAt ??= timestamp;
      const step = Math.min(maxStep, fromStep + Math.floor((timestamp - startedAt) / 1150));
      if (Number(control.value) !== step) move(step);
      if (step === maxStep) {
        pause();
        return;
      }
      playback = requestAnimationFrame(tick);
    }

    previous.addEventListener('click', () => {
      pause();
      move(Number(control.value) - 1);
    });
    next.addEventListener('click', () => {
      pause();
      move(Number(control.value) + 1);
    });
    play.addEventListener('click', () => {
      if (playback !== null) {
        pause();
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        move(Number(control.value) === maxStep ? minStep : Number(control.value) + 1);
        return;
      }
      fromStep = Number(control.value) === maxStep ? minStep : Number(control.value);
      startedAt = null;
      play.textContent = 'إيقاف مؤقت';
      playback = requestAnimationFrame(tick);
    });
    function update() {
      const index = Number(control.value);
      const result = lesson.update(index);
      illustration?.update(index);
      if (spatial) {
        spatial.redraw();
      } else {
        drawing.style.cssText = result.style || '';
        drawing.innerHTML = result.drawing;
      }
      previous.disabled = Number(control.value) === minStep;
      next.disabled = Number(control.value) === maxStep;
      output.textContent = result.value;
      observation.textContent = result.observation;
      if (!lesson.choices) control.setAttribute('aria-valuetext', control.value + '، ' + result.value);
    }

    control.value = lesson.initial;
    control.addEventListener('input', () => {
      pause();
      update();
    });
    panel.querySelectorAll('fieldset button').forEach((button, index) => {
      button.addEventListener('click', () => {
        feedback.textContent = index === lesson.correct
          ? 'صحيح. ' + lesson.explanation
          : 'جرّب تغيير القيمة في التجربة، ثم أعد المحاولة.';
      });
    });
    update();
    panel.hidden = false;
    window.ABU_MATH_STUDY?.mount(panel, book, lesson.start);
  };
})();
