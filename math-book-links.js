(function () {
  'use strict';

  function figure(rect, label, options = {}) {
    return { rect, label, ...options };
  }

  // Positions are percentages of each page image, measured in the shipped books.
  const figures = {
    'bac-sci-math-1.pdf': {
      6: [figure([17.5, 56.9, 65.8, 8.3], 'ابنِ مربع الأعداد الفردية', { classic: 4 })],
      21: [figure([14.5, 58.2, 22.8, 12.9], 'راقب اقتراب التابع من نهايته', { probe: 20 })],
      28: [figure([52.4, 41.7, 19.7, 12.9], 'قارن نهايتي 1/x', { params: [0], probe: 0.6 })],
      40: [figure([11.1, 34.8, 27.4, 13.1], 'استكشف المقارب المائل', { params: [0], probe: 2.7 })],
      45: [figure([35, 51.4, 26.5, 19.2], 'جرّب تغيّر الإشارة', { params: [4], probe: 2 })],
      68: [
        figure([11.8, 12.6, 20.4, 14.8], 'استكشف المماس', { derivative: 'secant' }),
        figure([11.8, 29.6, 20.4, 14.8], 'جرّب التقريب', { derivative: 'approximation' })
      ],
      101: [figure([17.5, 36.8, 63.8, 8.4], 'تتبّع تقارب الحدود', { params: [2], probe: 18 })],
      143: [figure([31.9, 43.4, 38.5, 15.8], 'جرّب منحنى اللوغاريتم', { params: [1], probe: 2 })],
      166: [figure([35.5, 15, 23.2, 16.4], 'استكشف التابع الأسي', { params: [2.7], probe: 1 })],
      218: [
        figure([12, 11.9, 25.6, 15], 'جرّب المساحة تحت منحنى', { params: [1], probe: 2.5 }),
        figure([12, 31, 25.6, 15], 'غيّر حدود التكامل', { params: [0.5], probe: 3 })
      ]
    },
    'bac-sci-math-2.pdf': {
      14: [figure([12.3, 29.8, 20.8, 14.6], 'دوّر المعلم الفراغي', { params: [4, 2], probe: 3 })],
      18: [figure([12.3, 44.1, 20.8, 14.4], 'جرّب حساب المسافة', { params: [4, 2], probe: 3 })],
      39: [figure([14.5, 52, 20.8, 9.2], 'استكشف أثر الزاوية على الجداء', { params: [3, 4], probe: 60 })],
      74: [figure([15, 44.4, 69, 26], 'جرّب تقاطع مستقيم ومستوى', { params: [2, -1], probe: 2 })],
      93: [figure([14.5, 67.7, 20.8, 10.4], 'قارن العدد العقدي ومرافقه', { params: [3], probe: 2 })],
      120: [figure([12, 18.4, 25, 12], 'جرّب دوران نقطة في المستوي العقدي', { params: [3, 2], probe: 90 })],
      169: [figure([18, 59.7, 58, 18.7], 'جرّب احتمال عدد النجاحات', { params: [3, 0.5], probe: 2 })]
    }
  };

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active;

  function moveFocus(target) {
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }

  function setValue(input, value) {
    if (!input || value === undefined) return;
    input.value = String(value);
    input.dispatchEvent(new Event('input'));
  }

  function openScene(panel, target = {}) {
    const derivative = panel.querySelector('#mathDerivativeLab');
    if (derivative && target.derivative) {
      derivative.dispatchEvent(new CustomEvent('abu:show-derivative-figure', { detail: target.derivative }));
      return;
    }
    target.params?.forEach((value, index) => setValue(panel.querySelector('#physicsParam' + index), value));
    setValue(panel.querySelector('#physicsProbe'), target.probe);
    setValue(panel.querySelector('#scienceLabControl'), target.classic);
    moveFocus(derivative || panel.querySelector('.apparatus-viewer:not([hidden]), .lesson-scene, .physics-plot, .lab-drawing'));
  }

  function openTraining(panel) {
    const study = panel.querySelector('.math-self-study');
    if (!study) return;
    study.open = true;
    study.querySelector('[aria-controls="mathStudyPractice"]')?.click();
    moveFocus(study.querySelector('#mathStudyPractice legend'));
  }

  function clear(canvas) {
    if (!active || active.canvas !== canvas) return;
    active.toolbar.remove();
    if (active.frame?.isConnected) active.frame.replaceWith(canvas);
    active = null;
  }

  function action(label, callback) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn soft';
    button.textContent = label;
    button.addEventListener('click', callback);
    return button;
  }

  function attach(canvas, file, page) {
    if (!canvas || !figures[file]) return;
    const panel = document.getElementById('scienceLab');
    if (!panel || panel.hidden || panel.dataset.mathBook !== file || !panel.querySelector('.math-self-study')) return;
    if (active?.canvas === canvas && active.page === page && active.file === file) return;
    clear(canvas);

    const toolbar = document.createElement('div');
    toolbar.className = 'book-math-shortcuts';
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', 'دراسة صفحة الرياضيات');
    toolbar.append(action('جرّب محاكاة الدرس', () => openScene(panel)),
      action('تدرّب على الدرس', () => openTraining(panel)));
    canvas.before(toolbar);
    active = { canvas, file, page, toolbar };

    const links = figures[file][page];
    if (!links?.length) return;
    const frame = document.createElement('div');
    frame.className = 'book-math-figures';
    canvas.before(frame);
    frame.append(canvas);
    active.frame = frame;
    for (const target of links) {
      const [left, top, width, height] = target.rect;
      const button = action('', () => openScene(panel, target));
      button.className = 'book-math-target';
      button.setAttribute('aria-label', target.label);
      const label = document.createElement('span');
      label.textContent = target.label;
      button.append(label);
      Object.assign(button.style, { left: left + '%', top: top + '%', width: width + '%', height: height + '%' });
      frame.append(button);
    }
  }

  window.ABU_MATH_BOOK_LINKS = { attach, clear };
})();
