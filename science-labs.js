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

  function mountSpring(panel) {
    panel.innerHTML = `
      <div class="spring-heading">
        <div><p>الفيزياء · الحركة التوافقية البسيطة</p><h3>مختبر النابض</h3></div>
        <span>ص ٦–١٩</span>
      </div>
      <div class="spring-stage">
        <svg viewBox="0 0 640 160" role="img" aria-label="كتلة على سطح أفقي متصلة بنابض، مع خط يحدّد موضع التوازن">
          <line class="spring-rail" x1="62" y1="126" x2="568" y2="126"/>
          <line class="spring-equilibrium" x1="360" y1="36" x2="360" y2="132"/>
          <rect class="spring-wall" x="61" y="46" width="12" height="80" rx="3"/>
          <path class="spring-coil" fill="none"/>
          <rect class="spring-mass" y="76" width="60" height="48" rx="8"/>
        </svg>
        <p>الخط المتقطّع يمثّل موضع التوازن</p>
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

    function fixed(value) {
      return (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);
    }

    function draw() {
      const m = Number(mass.value);
      const k = Number(stiffness.value);
      const a = Number(amplitude.value) / 100;
      const omega = Math.sqrt(k / m);
      const phase = 2 * Math.PI * fraction;
      const displacement = a * Math.cos(phase);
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
      get('#springPotentialValue').textContent = fixed(potential) + ' J';
      get('#springKineticValue').textContent = fixed(kinetic) + ' J';
      get('#springPotential').value = potential / total;
      get('#springKinetic').value = kinetic / total;
      time.value = Math.round(fraction * 1000);
      time.setAttribute('aria-valuetext', Math.round(fraction * 100) + '٪');

      const left = 330 + displacement * 620;
      block.setAttribute('x', left);
      const coils = Array.from({ length: 20 }, (_, i) =>
        'L' + (91 + (left - 110) * (i + 1) / 21) + ' ' + (i % 2 === 0 ? 87 : 113)
      );
      coil.setAttribute('d', ['M73 100', 'L91 100', ...coils, 'L' + (left - 10) + ' 100', 'L' + left + ' 100'].join(' '));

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
    draw();
    return pause;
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
      book: 'bac-sci-chemistry.pdf', start: 12, end: 12,
      title: 'عمر النصف', label: 'عدد أعمار النصف المنقضية',
      max: 6, initial: 0, min: 0, update: decay,
      task: 'ابدأ بـ٦٤ نواة وتتبّع العدد المتوقع للنوى المتبقية بعد كل عمر نصف.',
      question: 'كم نواة تتوقع أن تبقى بعد مرور عمرَي نصف؟',
      answers: ['٣٢ نواة', '٤٨ نواة', '١٦ نواة'], correct: 2,
      explanation: 'في النموذج ينخفض العدد من ٦٤ إلى ٣٢، ثم من ٣٢ إلى ١٦.'
    },
    {
      book: 'bac-sci-biology.pdf', start: 10, end: 10,
      title: 'أقسام الجهاز العصبي', label: 'اختر بنية من الجهاز العصبي',
      choices: nervousParts.map(part => part[0]), initial: 0, update: nervousSystem,
      task: 'اختر بنية وتتبّع القسم الذي تنتمي إليه، ثم اقرأ وظيفتها.',
      question: 'إلى أي قسم ينتمي النخاع الشوكي؟',
      answers: ['الجهاز العصبي المحيطي', 'الجهاز العصبي المركزي'], correct: 1,
      explanation: 'يتألف الجهاز العصبي المركزي من الدماغ والنخاع الشوكي.'
    }
  ];

  let cleanup;
  let activeLesson;
  let goToPage;

  window.ABU_RENDER_SCIENCE_LAB = function (level, book, page, navigate) {
    const panel = document.getElementById('scienceLab');
    const navigation = document.getElementById('physicsLabNavigation');
    const physics = level === 'بكالوريا علمي' && book === 'bac-sci-physics.pdf'
      ? window.ABU_PHYSICS_LABS : null;
    const selection = physics?.at(page);
    if (navigation) {
      navigation.hidden = !physics || !navigate;
      if (!navigation.hidden) {
        goToPage = navigate;
        if (!navigation.firstChild) {
          const label = document.createElement('label');
          label.textContent = 'مختبرات كتاب الفيزياء ';
          const select = document.createElement('select');
          select.setAttribute('aria-label', 'انتقل إلى مختبر في كتاب الفيزياء');
          select.add(new Option('اختر درساً', ''));
          physics.catalogue.forEach(lab => select.add(new Option(lab.title, lab.page)));
          select.addEventListener('change', () => {
            if (select.value) goToPage(Number(select.value));
          });
          label.append(select);
          navigation.append(label);
        }
        navigation.querySelector('select').value = selection?.lab.page ?? '';
      }
    }

    const lesson = selection?.lab || (level === 'بكالوريا علمي' &&
      lessons.find(item => item.book === book && page >= item.start && page <= item.end));
    if (lesson && lesson === activeLesson) return;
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
      if (lesson.page === 6) {
        panel.classList.add('spring-lab');
        cleanup = mountSpring(panel);
      } else {
        cleanup = physics.mount(panel, lesson, selection.end);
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
      '<output for="scienceLabControl" class="lab-value" dir="auto"></output>' +
      '<p class="lab-observation"></p><fieldset><legend>' + lesson.question + '</legend>' +
      lesson.answers.map(answer => '<button type="button" class="btn soft">' + answer + '</button>').join('') +
      '<p class="lab-feedback" role="status"></p></fieldset>';

    const control = panel.querySelector('#scienceLabControl');
    const drawing = panel.querySelector('.lab-drawing');
    const output = panel.querySelector('output');
    const observation = panel.querySelector('.lab-observation');
    const feedback = panel.querySelector('.lab-feedback');
    function update() {
      const result = lesson.update(Number(control.value));
      drawing.style.cssText = result.style || '';
      drawing.innerHTML = result.drawing;
      output.textContent = result.value;
      observation.textContent = result.observation;
      if (!lesson.choices) control.setAttribute('aria-valuetext', control.value + '، ' + result.value);
    }

    control.value = lesson.initial;
    control.addEventListener('input', update);
    panel.querySelectorAll('fieldset button').forEach((button, index) => {
      button.addEventListener('click', () => {
        feedback.textContent = index === lesson.correct
          ? 'صحيح. ' + lesson.explanation
          : 'جرّب تغيير القيمة في التجربة، ثم أعد المحاولة.';
      });
    });
    update();
    panel.hidden = false;
  };
})();
