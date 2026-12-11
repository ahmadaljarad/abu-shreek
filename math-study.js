(function () {
  'use strict';

  const storageKey = 'abu-shreek.math-practice.v1';
  const display = new Intl.NumberFormat('ar', { useGrouping: false, numberingSystem: 'arab' });

  function parseNumber(input) {
    const normal = input.trim()
      .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
      .replace(/[−﹣]/g, '-')
      .replace(/[٫,،]/g, '.')
      .replace(/[⁄÷]/g, '/')
      .replace(/[\s\u061c\u200e\u200f\u2066-\u2069٬]/g, '');
    const parts = normal.split('/');
    if (parts.length > 2 || parts.some(part => !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(part))) {
      return null;
    }
    const value = Number(parts[0]) / (parts.length === 2 ? Number(parts[1]) : 1);
    return Number.isFinite(value) ? value : null;
  }

  const progress = Object.create(null);

  function readProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, answers] of Object.entries(value)) {
          if (Array.isArray(answers)) progress[key] = [...new Set([...(progress[key] || []), ...answers])];
        }
      }
    } catch {
      // Practice remains available if browser storage is disabled.
    }
    return progress;
  }

  function remember(key, index) {
    const record = readProgress();
    record[key] = [...new Set([...(record[key] || []), index])];
    try {
      localStorage.setItem(storageKey, JSON.stringify(record));
    } catch {
      // Keep results for the current visit.
    }
  }

  function element(tag, label, className) {
    const node = document.createElement(tag);
    if (label) {
      // Give coordinate pairs and triples their own writing direction inside Arabic prose.
      const segments = label.split(/(\([−+-]?[0-9]+(?:\.[0-9]+)?(?:,\s*[−+-]?[0-9]+(?:\.[0-9]+)?){1,2}\))/u);
      segments.forEach((text, index) => {
        if (index % 2 === 0) {
          node.append(text);
        } else {
          const math = document.createElement('bdi');
          math.dir = 'ltr';
          math.textContent = text;
          node.append(math);
        }
      });
    }
    if (className) node.className = className;
    return node;
  }

  function button(label, className = 'btn soft') {
    const node = element('button', label, className);
    node.type = 'button';
    return node;
  }

  function mount(panel, book, anchorPage) {
    const content = window.ABU_MATH_STUDY_CONTENT?.[book];
    const lesson = content?.[anchorPage];
    if (!lesson) return;

    const key = book + ':' + anchorPage;
    const series = book.endsWith('math-1.pdf') ? 'الجزء الأول' : 'الجزء الثاني';
    const study = document.createElement('details');
    study.className = 'math-self-study';
    const summary = element('summary', '', 'math-study-summary');
    const heading = element('strong', 'افهم الدرس وتمرّن');
    const progressLabel = element('span', '', 'math-study-progress');
    progressLabel.setAttribute('aria-live', 'polite');
    summary.append(heading, progressLabel);

    const main = element('div', '', 'math-study-main');
    const goal = element('p', lesson.goal, 'math-study-goal');
    const actions = element('div', '', 'math-study-actions');
    const exampleButton = button('مثال محلول');
    const practiceButton = button('جرّب الحل');
    exampleButton.setAttribute('aria-controls', 'mathStudyExample');
    practiceButton.setAttribute('aria-controls', 'mathStudyPractice');
    actions.append(exampleButton, practiceButton);

    const example = element('section', '', 'math-study-section');
    example.id = 'mathStudyExample';
    example.setAttribute('aria-label', 'المثال المحلول');
    const steps = document.createElement('ol');
    const showStep = button('اعرض أول خطوة');
    const goToPractice = button('ابدأ التدريب', 'btn primary');
    goToPractice.hidden = true;
    const exampleActions = element('div', '', 'math-study-actions');
    exampleActions.append(showStep, goToPractice);
    example.append(element('h4', 'مثال محلول'), element('p', lesson.example), steps, exampleActions);
    let nextStep = 0;
    showStep.addEventListener('click', () => {
      const item = element('li', lesson.steps[nextStep]);
      item.dir = 'auto';
      steps.append(item);
      nextStep++;
      showStep.textContent = 'اعرض الخطوة التالية';
      if (nextStep === lesson.steps.length) {
        goToPractice.hidden = false;
        goToPractice.focus();
        showStep.hidden = true;
      }
    });

    const practice = element('section', '', 'math-study-section');
    practice.id = 'mathStudyPractice';
    practice.setAttribute('aria-label', 'تدريب مستقل');
    practice.hidden = true;
    const questionNumber = element('h4');
    const activity = element('div', '', 'math-study-activity');
    const navigation = element('div', '', 'math-study-actions');
    const previous = button('السؤال السابق');
    const next = button('السؤال التالي');
    navigation.append(previous, next);
    practice.append(questionNumber, activity, navigation);

    const questionCount = lesson.exercises.length;
    const saved = readProgress()[key] || [];
    const firstUnsolved = lesson.exercises.findIndex((_, index) => !saved.includes(index));
    let current = Math.max(0, firstUnsolved);

    function updateProgress() {
      const entries = readProgress();
      const answered = (entries[key] || []).filter(index => Number.isInteger(index) && index >= 0 && index < questionCount).length;
      const complete = Object.entries(content).filter(([page, chapter]) =>
        chapter.exercises.every((_, index) => entries[book + ':' + page]?.includes(index))
      ).length;
      progressLabel.textContent = display.format(answered) + '/' + display.format(questionCount) + ' صحيح';
      progressLabel.title = series + ' · ' + display.format(complete) + '/' +
        display.format(Object.keys(content).length) + ' أنشطة مكتملة';
    }

    function renderQuestion() {
      const item = lesson.exercises[current];
      const firstSaved = readProgress()[key] || [];
      questionNumber.textContent = 'تدريب ' + display.format(current + 1) + ' من ' + display.format(questionCount);
      previous.disabled = current === 0;
      next.disabled = current === questionCount - 1;
      const form = document.createElement('form');
      const field = document.createElement('fieldset');
      field.append(element('legend', item.prompt));
      let input;
      if (item.options) {
        item.options.forEach((text, index) => {
          const label = element('label', '', 'math-study-option');
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = 'math-study-answer';
          radio.value = String(index);
          label.append(radio, element('span', text));
          field.append(label);
        });
      } else {
        const label = element('label', 'إجابتك');
        label.htmlFor = 'mathStudyNumber';
        input = document.createElement('input');
        input.id = 'mathStudyNumber';
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.dir = 'ltr';
        input.placeholder = 'مثال ٣/٤';
        input.setAttribute('aria-describedby', 'mathStudyFeedback');
        field.append(label, input);
      }
      const feedback = element('p', firstSaved.includes(current) ? 'سبق أن حللت هالسؤال بشكل صحيح.' : '', 'math-study-feedback');
      feedback.id = 'mathStudyFeedback';
      feedback.setAttribute('role', 'status');
      const toolbox = element('div', '', 'math-study-actions');
      const verify = button('تحقّق من الإجابة', 'btn primary');
      verify.type = 'submit';
      const hint = button('تلميح');
      const solution = button('اعرض طريقة الحل');
      const note = element('div', '', 'math-study-note');
      note.setAttribute('aria-live', 'polite');
      let shown = 0;
      toolbox.append(verify, hint, solution);
      form.append(field, toolbox, feedback, note);
      activity.replaceChildren(form);

      hint.addEventListener('click', () => {
        if (shown >= item.hints.length) return;
        note.append(element('p', item.hints[shown]));
        shown++;
        hint.textContent = 'تلميح آخر';
        hint.disabled = shown === item.hints.length;
      });

      solution.addEventListener('click', () => {
        note.replaceChildren(element('strong', 'طريقة الحل'), element('p', item.solution));
        hint.disabled = true;
        solution.disabled = true;
      });

      form.addEventListener('submit', event => {
        event.preventDefault();
        const option = form.querySelector('input[type=radio]:checked');
        const value = input ? parseNumber(input.value) : option ? Number(option.value) : null;
        if (value === null) {
          feedback.dataset.state = 'error';
          feedback.textContent = input ? 'اكتب عدداً أو كسراً مثل ٣/٤.' : 'اختَر إجابة أولاً.';
          return;
        }
        const correct = item.options ? value === item.correct : Math.abs(value - item.answer) <= 1e-8;
        feedback.dataset.state = correct ? 'correct' : 'error';
        if (correct) {
          remember(key, current);
          updateProgress();
          feedback.textContent = 'صحيح. ' + item.solution;
        } else {
          feedback.textContent = item.mistakes?.[String(value)] || 'لسّا الجواب بحاجة مراجعة. جرّب التلميح وارجع للحل.';
        }
      });
    }

    function selectMode(training) {
      example.hidden = training;
      practice.hidden = !training;
      exampleButton.setAttribute('aria-pressed', String(!training));
      practiceButton.setAttribute('aria-pressed', String(training));
    }

    exampleButton.addEventListener('click', () => selectMode(false));
    practiceButton.addEventListener('click', () => selectMode(true));
    goToPractice.addEventListener('click', () => {
      selectMode(true);
      practiceButton.focus();
    });
    function changeQuestion(delta) {
      current += delta;
      renderQuestion();
      questionNumber.tabIndex = -1;
      questionNumber.focus();
    }
    previous.addEventListener('click', () => changeQuestion(-1));
    next.addEventListener('click', () => changeQuestion(1));

    main.append(goal, actions, example, practice);
    study.append(summary, main);
    panel.querySelector('.spring-heading, h3').after(study);
    selectMode(false);
    updateProgress();
    renderQuestion();
  }

  window.ABU_MATH_STUDY = { mount, parseNumber };
})();
