(function () {
  'use strict';

  const models = {
    square: { name: 'f(x) = x²', limits: [-2, 11], evaluate: x => x ** 2, slope: x => 2 * x },
    cubic: { name: 'f(x) = x³', limits: [-34, 34], evaluate: x => x ** 3, slope: x => 3 * x ** 2 },
    sine: { name: 'f(x) = sin(x)', limits: [-1.6, 1.6], evaluate: Math.sin, slope: Math.cos }
  };

  const exercises = [
    { model: 'square', a: 1.5, answer: 3, hint: 'مشتقة x² هي 2x. عوّض إحداثي نقطة التماس.', solution: 'نعوّض x = 1.5 في 2x فنحصل على الميل 3.' },
    { model: 'square', a: -1, answer: -2, hint: 'انتبه إلى إشارة x. المماس هنا ينحدر عندما نتحرّك نحو اليمين.', solution: 'عند x = −1 تكون 2x = −2. الميل سالب.' },
    { model: 'cubic', a: -1, answer: 3, hint: 'مشتقة x³ هي 3x². احسب مربع العدد السالب أولاً.', solution: 'عند x = −1 تكون 3x² = 3 × 1 = 3.' },
    { model: 'sine', a: 0, answer: 1, hint: 'مشتقة sin(x) هي cos(x). ما قيمة cos(0)؟', solution: 'الميل عند الصفر يساوي cos(0) = 1.' }
  ];

  const figureLinks = [
    { mode: 'secant', label: 'استكشف المماس', title: 'افتح تجربة تكوّن المماس', left: 11.8, top: 12.6, width: 20.4, height: 14.8 },
    { mode: 'approximation', label: 'جرّب التقريب', title: 'افتح تجربة التقريب بالمماس', left: 11.8, top: 29.6, width: 20.4, height: 14.8 }
  ];

  const minA = -1.8;
  const maxA = 1.8;
  const maxH = 1.4;
  const radiusX = 3.25;
  const fmt = new Intl.NumberFormat('en', { maximumFractionDigits: 4, useGrouping: false });
  const clean = number => Math.abs(number) < 1e-10 ? 0 : number;
  const format = number => fmt.format(clean(number));
  const clamp = (number, min, max) => Math.min(max, Math.max(min, number));

  function read(model, a, h) {
    const b = a + h;
    const fa = model.evaluate(a);
    const fb = model.evaluate(b);
    const tangent = clean(model.slope(a));
    const estimate = fa + tangent * h;
    const secant = h === 0 ? null : clean((fb - fa) / h);
    return { a, b, fa, fb, estimate, tangent, secant };
  }

  function equation(slope, x, y) {
    return 'y = ' + format(slope) + 'x ' + (y - slope * x < -1e-10 ? '− ' : '+ ') +
      format(Math.abs(y - slope * x));
  }

  function mount(panel, start, end) {
    panel.classList.add('spring-lab', 'physics-model');
    panel.innerHTML = `
      <div class="spring-heading">
        <div><p>الرياضيات · البكالوريا العلمي</p><h3>المشتقة وميل المماس</h3></div>
        <span>ص <bdi dir="ltr">${start}–${end}</bdi></span>
      </div>
      <section id="mathDerivativeLab" class="derivative-lab" tabindex="-1" aria-label="تجربة المشتقة والمماس">
        <div class="derivative-toolbar">
          <div class="derivative-modes" role="group" aria-label="نوع التجربة">
            <button type="button" class="btn soft" data-derivative-mode="secant">من القاطع إلى المماس</button>
            <button type="button" class="btn soft" data-derivative-mode="approximation">التقريب بالمماس</button>
          </div>
          <label for="derivativeFunction">التابع
            <select id="derivativeFunction" dir="ltr">
              ${Object.entries(models).map(([key, item]) => '<option value="' + key + '">' + item.name + '</option>').join('')}
            </select>
          </label>
        </div>
        <p class="derivative-task"></p>
        <div class="derivative-stage">
          <canvas role="img" aria-label="منحنى التابع ونقطتا A وB والقاطع والمماس. يمكن تغيير النقطتين من الأدوات تحت الرسم."></canvas>
          <div class="derivative-key" aria-label="مفتاح الرسم"></div>
        </div>
        <div class="derivative-controls">
          <div class="derivative-control">
            <label for="derivativeA">موضع A <bdi dir="ltr">(x = a)</bdi></label>
            <input id="derivativeA" type="number" dir="ltr" min="-1.8" max="1.8" step="any" value="1">
            <input id="derivativeARange" type="range" dir="ltr" min="-1.8" max="1.8" step="0.01" value="1" aria-label="حرّك النقطة A">
          </div>
          <div class="derivative-control">
            <label for="derivativeH">المسافة الموقّعة <bdi dir="ltr">h</bdi></label>
            <input id="derivativeH" type="number" dir="ltr" min="-1.4" max="1.4" step="any" value="1">
            <input id="derivativeHRange" type="range" dir="ltr" min="-1.4" max="1.4" step="0.005" value="1" aria-label="حرّك النقطة B">
          </div>
        </div>
        <div class="derivative-actions">
          <button type="button" class="btn soft" data-approach="-1">اقترب من اليسار</button>
          <button type="button" class="btn soft" data-approach="1">اقترب من اليمين</button>
          <button type="button" class="btn soft derivative-reset">إعادة الضبط</button>
        </div>
        <dl class="derivative-readouts"></dl>
        <p class="derivative-formulas" dir="ltr"></p>
        <p class="derivative-explanation" hidden></p>
        <details class="derivative-practice">
          <summary>توقّع الميل واختبر جوابك</summary>
          <form>
            <label for="derivativeAnswer" class="derivative-question"></label>
            <input id="derivativeAnswer" dir="ltr" type="text" autocomplete="off" placeholder="الميل">
            <div class="derivative-actions">
              <button type="submit" class="btn primary">تحقّق من الإجابة</button>
              <button type="button" class="btn soft derivative-hint">تلميح</button>
              <button type="button" class="btn soft derivative-next">سؤال آخر</button>
            </div>
            <p class="derivative-feedback" role="status"></p>
          </form>
        </details>
      </section>`;

    const section = panel.querySelector('#mathDerivativeLab');
    const get = selector => section.querySelector(selector);
    const canvas = get('canvas');
    const ctx = canvas.getContext('2d');
    const picker = get('#derivativeFunction');
    const aInput = get('#derivativeA');
    const hInput = get('#derivativeH');
    const aSlider = get('#derivativeARange');
    const hSlider = get('#derivativeHRange');
    const modeButtons = [...section.querySelectorAll('[data-derivative-mode]')];
    const animationButtons = [...section.querySelectorAll('[data-approach]')];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const ink = { function: '#78e8d1', tangent: '#9abaff', secant: '#ffd084', estimate: '#f9a1ca', text: '#eaf4fb', grid: '#355064' };
    let a = 1;
    let h = 1;
    let mode = 'secant';
    let question = 0;
    let view;
    let pointer;
    let animation = null;

    function syncControls() {
      aInput.value = String(a);
      hInput.value = String(h);
      aSlider.value = String(a);
      hSlider.value = String(h);
    }

    function point(position, color, label, { dx = 0, dy = -12, hollow = false } = {}) {
      ctx.beginPath();
      ctx.arc(position.x, position.y, hollow ? 7 : 6, 0, 2 * Math.PI);
      if (!hollow) {
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.strokeStyle = hollow ? color : '#142435';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ink.text;
      ctx.strokeStyle = '#142435';
      ctx.lineWidth = 3;
      const x = clamp(position.x + dx, view.frame.left + 8, view.frame.right - 8);
      const y = clamp(position.y + dy, view.frame.top + 13, view.frame.bottom - 3);
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
    }

    function path(nodes, color, width = 2, dash = []) {
      ctx.beginPath();
      nodes.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function draw(model, values) {
      if (!ctx) return;
      const w = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!w || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * density)) canvas.width = Math.round(w * density);
      if (canvas.height !== Math.round(height * density)) canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, w, height);
      ctx.direction = 'ltr';

      const [minY, maxY] = model.limits;
      const frame = { left: 43, top: 17, right: w - 24, bottom: height - 31 };
      const screen = (x, y) => ({
        x: frame.left + (x + radiusX) / (radiusX * 2) * (frame.right - frame.left),
        y: frame.bottom - (y - minY) / (maxY - minY) * (frame.bottom - frame.top)
      });
      const { b, fa, fb, estimate, tangent, secant } = values;
      const pA = screen(a, fa);
      const pB = screen(b, fb);
      view = { frame, pA, pB };

      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = ink.text;
      ctx.textAlign = 'center';
      for (let x = -3; x <= 3; x++) {
        const pos = screen(x, 0).x;
        path([{ x: pos, y: frame.top }, { x: pos, y: frame.bottom }], ink.grid, 1);
        ctx.fillText(String(x), pos, height - 12);
      }

      const yStep = picker.value === 'sine' ? 0.5 : picker.value === 'cubic' ? 10 : 2;
      for (let y = Math.ceil(minY / yStep) * yStep; y <= maxY; y += yStep) {
        const pos = screen(0, y).y;
        path([{ x: frame.left, y: pos }, { x: frame.right, y: pos }], ink.grid, 1);
        ctx.fillText(format(y), 23, pos + 4);
      }
      ctx.fillText('x', w - 14, height - 12);
      ctx.fillText('y', 23, 12);
      path([screen(-radiusX, 0), screen(radiusX, 0)], '#7b95a9', 1.4);
      path([screen(0, minY), screen(0, maxY)], '#7b95a9', 1.4);

      ctx.save();
      ctx.beginPath();
      ctx.rect(frame.left, frame.top, frame.right-frame.left, frame.bottom-frame.top);
      ctx.clip();
      const points = Array.from({ length: 141 }, (_, index) => {
        const x = -radiusX + 2 * radiusX * index / 140;
        return screen(x, model.evaluate(x));
      });
      path(points, ink.function, 2.8);
      const straight = slope => [-radiusX, radiusX].map(x => screen(x, fa + slope * (x - a)));
      path(straight(tangent), ink.tangent, 2.2, [7, 5]);
      if (h !== 0) {
        if (mode === 'secant') {
          path(straight(secant), ink.secant, 2.3);
          path([pA, screen(b, fa), pB], '#b4bdc8', 1.3, [4, 4]);
        } else {
          const approximation = screen(b, estimate);
          path([pB, approximation], ink.estimate, 2.5, [3, 3]);
          if (Math.hypot(pB.x-pA.x, pB.y-pA.y) > 10) {
            point(pB, ink.secant, 'M', { dx: -14, dy: 17 });
            point(approximation, ink.estimate, 'P', { dx: 14, hollow: true });
          }
        }
      }
      point(pA, ink.tangent, 'A', { dx: -12 });
      if (mode === 'secant' && Math.hypot(pB.x-pA.x, pB.y-pA.y) > 10) {
        point(pB, ink.secant, 'B', { dx: 12 });
      }
      ctx.restore();
    }

    function render() {
      const model = models[picker.value];
      const values = read(model, a, h);
      const { b, fa, fb, estimate, tangent, secant } = values;
      const approximation = mode === 'approximation';
      const readings = approximation ? [
        ['القيمة على المنحنى', 'f(a+h) = ' + format(fb)],
        ['تقدير المماس', 'T(a+h) = ' + format(estimate)],
        ['الخطأ المطلق', '|f(a+h) − T(a+h)| = ' + format(Math.abs(fb - estimate))]
      ] : [
        ['النقطة الأولى', 'A = (' + format(a) + ', ' + format(fa) + ')'],
        ['النقطة الثانية', 'B = (' + format(b) + ', ' + format(fb) + ')'],
        ['ميل القاطع Δy ÷ Δx', secant === null ? '—' : format(secant)],
        ['ميل المماس', "f′(a) = " + format(tangent)]
      ];
      get('.derivative-readouts').innerHTML = readings.map(([label, value]) =>
        '<div><dt>' + label + '</dt><dd dir="ltr">' + value + '</dd></div>').join('');
      get('.derivative-formulas').textContent = approximation
        ? 'T(a+h) = f(a) + h f′(a)'
        : 'T: ' + equation(tangent, a, fa) + (secant === null ? '' : '   ·   S: ' + equation(secant, a, fa));
      const explanation = get('.derivative-explanation');
      explanation.hidden = approximation || h !== 0;
      explanation.textContent = 'عند h = 0 تتطابق النقطتان. ميل القاطع غير معرّف، وميل المماس هو القيمة التي يقترب منها ميل القاطع.';
      draw(model, values);
    }

    function stop() {
      if (animation !== null) cancelAnimationFrame(animation);
      animation = null;
      animationButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
    }

    function setMode(next) {
      stop();
      mode = next;
      modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.derivativeMode === next)));
      const approximation = next === 'approximation';
      hSlider.setAttribute('aria-label', approximation ? 'حرّك النقطة M' : 'حرّك النقطة B');
      canvas.setAttribute('aria-label', approximation
        ? 'منحنى التابع والمماس، والنقطة M على المنحنى وتقديرها P على المماس'
        : 'منحنى التابع ونقطتا A وB والقاطع والمماس. يمكن تغيير النقطتين من الأدوات تحت الرسم.');
      get('.derivative-task').textContent = approximation
        ? 'على نفس قيمة x، قارن النقطة M على المنحنى بالنقطة P على المماس. صغّر h وشوف كيف بيتغيّر الخطأ.'
        : 'اسحب A أو B على المنحنى. قرّب B من A وقارن ميل الخط الذهبي بميل المماس الأزرق.';
      get('.derivative-key').innerHTML = '<span class="key-function">المنحنى</span>' +
        '<span class="key-tangent">المماس</span>' +
        (approximation ? '<span class="key-approximation">فرق التقريب</span>' : '<span class="key-secant">القاطع</span>');
      render();
    }

    function setH(next) {
      h = clean(clamp(next, -maxH, maxH));
      hInput.value = String(Number(h.toFixed(5)));
      hSlider.value = String(h);
      render();
    }

    function startApproach(button) {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      stop();
      if (pressed) return;
      const side = Number(button.dataset.approach);
      const start = Math.max(0.35, Math.abs(h));
      const end = 0.005;
      if (reduceMotion.matches) {
        setH(side * end);
        return;
      }
      button.setAttribute('aria-pressed', 'true');
      let beginning;
      function step(now) {
        if (!section.isConnected || section.closest('.hidden')) {
          stop();
          return;
        }
        beginning ??= now;
        const t = Math.min((now - beginning) / 2700, 1);
        setH(side * start * (end / start) ** t);
        if (t < 1) animation = requestAnimationFrame(step);
        else stop();
      }
      animation = requestAnimationFrame(step);
    }

    modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.derivativeMode)));
    animationButtons.forEach(button => button.addEventListener('click', () => startApproach(button)));
    picker.addEventListener('change', () => { stop(); render(); });
    get('.derivative-reset').addEventListener('click', () => {
      stop();
      a = 1;
      h = 1;
      picker.value = 'square';
      syncControls();
      render();
    });

    for (const [mainInput, slider, isA] of [[aInput, aSlider, true], [hInput, hSlider, false]]) {
      slider.addEventListener('input', () => {
        stop();
        const value = Number(slider.value);
        if (isA) {
          a = value;
          mainInput.value = slider.value;
          render();
        } else setH(value);
      });
      mainInput.addEventListener('change', () => {
        stop();
        const value = mainInput.valueAsNumber;
        if (!Number.isFinite(value)) {
          syncControls();
          return;
        }
        if (isA) {
          a = clamp(value, minA, maxA);
          syncControls();
          render();
        } else setH(value);
      });
    }

    function canvasPoint(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    canvas.addEventListener('pointerdown', event => {
      if (!view || !event.isPrimary || event.button !== 0) return;
      const p = canvasPoint(event);
      const aDistance = Math.hypot(p.x - view.pA.x, p.y - view.pA.y);
      const bDistance = Math.hypot(p.x - view.pB.x, p.y - view.pB.y);
      if (Math.min(aDistance, bDistance) > 30) return;
      stop();
      pointer = { id: event.pointerId, point: aDistance < bDistance ? 'A' : 'B', b: a+h };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!pointer || pointer.id !== event.pointerId) return;
      const { x } = canvasPoint(event);
      const { left, right } = view.frame;
      const onChart = Math.round(100 * ((x-left)/(right-left) * 2 * radiusX - radiusX))/100;
      if (pointer.point === 'A') {
        a = clamp(onChart, Math.max(minA, pointer.b-maxH), Math.min(maxA, pointer.b+maxH));
        aInput.value = String(a);
        aSlider.value = String(a);
        setH(pointer.b-a);
      } else setH(onChart-a);
    });
    canvas.addEventListener('lostpointercapture', () => { pointer = null; });

    const answerInput = get('#derivativeAnswer');
    const feedback = get('.derivative-feedback');

    function showQuestion() {
      const item = exercises[question];
      get('.derivative-question').textContent = models[item.model].name + ' — ما ميل المماس عند x = ' + format(item.a) + '؟';
      answerInput.value = '';
      feedback.textContent = '';
      delete feedback.dataset.state;
    }

    get('.derivative-practice form').addEventListener('submit', event => {
      event.preventDefault();
      const item = exercises[question];
      const answer = window.ABU_MATH_STUDY?.parseNumber(answerInput.value);
      if (answer === null || answer === undefined) {
        feedback.dataset.state = 'error';
        feedback.textContent = 'اكتب قيمة الميل كعدد صحيح أو كسر.';
      } else if (Math.abs(answer - item.answer) > 1e-8) {
        feedback.dataset.state = 'error';
        feedback.textContent = 'الجواب بحاجة مراجعة. جرّب التلميح قبل ما تحاول من جديد.';
      } else {
        feedback.dataset.state = 'correct';
        feedback.textContent = 'صحيح. ' + item.solution;
        picker.value = item.model;
        a = item.a;
        h = 0;
        syncControls();
        setMode('secant');
      }
    });
    get('.derivative-hint').addEventListener('click', () => {
      delete feedback.dataset.state;
      feedback.textContent = exercises[question].hint;
    });
    get('.derivative-next').addEventListener('click', () => {
      question = (question + 1) % exercises.length;
      showQuestion();
      answerInput.focus();
    });

    function open(next, focus = false) {
      if (!['secant', 'approximation'].includes(next)) return;
      setMode(next);
      if (focus) {
        section.focus({ preventScroll: true });
        section.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
      }
    }

    function openFromBook(event) {
      const next = event.detail;
      if (next === 'approximation') {
        picker.value = 'sine';
        a = 0;
        h = 0.6;
        syncControls();
      }
      open(next, true);
    }

    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    section.addEventListener('abu:show-derivative-figure', openFromBook);
    showQuestion();
    setMode('secant');
    return () => { stop(); observer.disconnect(); };
  }

  function attach(canvas, file, page) {
    if (file !== 'bac-sci-math-1.pdf' || page !== 68 || !document.getElementById('mathDerivativeLab')) return;
    if (canvas.parentElement.classList.contains('book-derivative-figures')) return;
    const frame = document.createElement('div');
    frame.className = 'book-derivative-figures';
    canvas.before(frame);
    frame.append(canvas);
    for (const item of figureLinks) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'book-derivative-target';
      const label = document.createElement('span');
      label.textContent = item.label;
      button.append(label);
      button.setAttribute('aria-label', item.title);
      Object.assign(button.style, {
        left: item.left + '%', top: item.top + '%', width: item.width + '%', height: item.height + '%'
      });
      button.addEventListener('click', () => {
        document.getElementById('mathDerivativeLab')?.dispatchEvent(
          new CustomEvent('abu:show-derivative-figure', { detail: item.mode })
        );
      });
      frame.append(button);
    }
  }

  function clear(canvas) {
    const frame = canvas?.parentElement;
    if (frame?.classList.contains('book-derivative-figures')) frame.replaceWith(canvas);
  }

  window.ABU_DERIVATIVE_LAB = { mount, attach, clear };
})();
