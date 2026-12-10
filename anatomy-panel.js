(function () {
  'use strict';

  function mount(panel, control) {
    const stage = panel.querySelector('.lab-drawing');
    stage.removeAttribute('aria-hidden');
    stage.classList.add('spatial-lab', 'anatomy-atlas');
    stage.innerHTML = `
      <div class="atlas-toolbar" aria-label="عرض النموذج التشريحي">
        <button type="button" class="btn soft" data-atlas="overview" disabled>الجسم كاملاً</button>
        <button type="button" class="btn soft" data-atlas="focus" disabled>قرّب الجزء المختار</button>
        <button type="button" class="btn soft" data-atlas="side" disabled>جانبي</button>
        <button type="button" class="btn soft" data-atlas="front" disabled>أمامي</button>
        <button type="button" class="btn soft" data-atlas="skin" aria-pressed="true" disabled>طبقة الجسم</button>
      </div>
      <div class="atlas-viewport">
        <canvas tabindex="0" role="img" aria-label="نموذج تشريحي ثلاثي الأبعاد للجهاز العصبي. استخدم الأسهم لتدويره."></canvas>
        <div class="atlas-zoom" aria-label="تكبير المجسّم">
          <button type="button" class="btn soft" data-atlas="in" aria-label="تكبير" disabled>+</button>
          <button type="button" class="btn soft" data-atlas="out" aria-label="تصغير" disabled>−</button>
        </div>
        <p class="atlas-status" role="status">جارٍ تحميل النموذج التشريحي…</p>
      </div>
      <div class="atlas-footer">
        <p>اسحب لتدوير المجسّم. اختر جزءاً من القائمة لتقرّب عليه.</p>
        <button type="button" class="btn soft atlas-signal" data-atlas="signal" disabled>تتبّع الإشارة في العصب الناصف</button>
      </div>
      <p class="atlas-legend"><span>الدماغ</span><span>النخاع الشوكي</span><span>الأعصاب المحيطية</span></p>
      <p class="atlas-credit">
        <a href="https://github.com/SeemaBansal1/3d-human-body-anatomy#credits-and-licences" target="_blank" rel="noopener">نماذج Z-Anatomy وBodyParts3D · DBCLS</a>
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>
      </p>`;

    const controller = new AbortController();
    const status = stage.querySelector('.atlas-status');
    const buttons = Array.from(stage.querySelectorAll('button[data-atlas]'));
    let viewer;
    let selected = Number(control.value);
    let loadTimeout;

    function setStatus(message) {
      status.textContent = message;
      status.hidden = !message;
      if (message) buttons.forEach(button => { button.disabled = true; });
    }

    async function load() {
      try {
        loadTimeout = setTimeout(() => {
          setStatus('تحميل المجسّم أخذ وقتاً أطول من المعتاد. أعد فتح النشاط للمحاولة مجدداً.');
          controller.abort();
        }, 24000);
        const { connect } = await import('./anatomy-viewer.mjs?v=1');
        if (controller.signal.aborted) return;
        viewer = await connect(stage, setStatus, controller.signal);
        if (controller.signal.aborted) return;
        stage.dataset.anatomyReady = 'true';
        buttons.forEach(button => {
          button.disabled = button.dataset.atlas === 'signal' && !viewer.hasSignal;
        });
        if (selected !== 0) viewer.select(selected);
      } catch {
        if (!controller.signal.aborted) {
          setStatus('تعذّر فتح المجسّم. يمكنك متابعة أسماء الأجزاء ووظائفها من القائمة.');
        }
      } finally {
        clearTimeout(loadTimeout);
      }
    }

    stage.addEventListener('click', event => {
      const button = event.target.closest('button[data-atlas]');
      if (!button || !viewer) return;
      const action = button.dataset.atlas;
      if (action === 'overview') viewer.overview();
      if (action === 'focus') viewer.select(selected);
      if (action === 'side' || action === 'front') viewer.view(action);
      if (action === 'skin') {
        const show = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', show);
        viewer.showBody(show);
      }
      if (action === 'in' || action === 'out') viewer.zoom(action === 'in' ? 0.79 : 1.26);
      if (action === 'signal') {
        control.value = 2;
        control.dispatchEvent(new Event('input'));
        viewer.play();
      }
    });

    load();
    return {
      redraw() {
        const next = Number(control.value);
        if (selected === next) return;
        selected = next;
        viewer?.select(selected);
      },
      dispose() {
        clearTimeout(loadTimeout);
        controller.abort();
      }
    };
  }

  window.ABU_ANATOMY_PANEL = { mount };
})();
