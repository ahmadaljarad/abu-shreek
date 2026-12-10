(function () {
  'use strict';

  const labels = {
    spring: ['النابض والكتلة على المسار', 'مجسّم لنابض معدني متصل بكتلة تتحرّك على مسار ذي تدريج'],
    gas: ['أسطوانة الغاز والمكبس', 'مجسّم لأسطوانة شفافة ومكبس يتحرّك مع تغيّر حجم الغاز'],
    vector: ['الإحداثيات في الفراغ', 'مجسّم لمحاور الإحداثيات الثلاثة مع إسقاطات النقطة']
  };

  function mount(anchor, kind, values, onReady) {
    const [title, description] = labels[kind];
    const section = document.createElement('section');
    section.className = 'apparatus-viewer';
    section.hidden = true;
    section.innerHTML = `
      <div class="apparatus-heading"><h4>${title}</h4>
        <div class="apparatus-views" aria-label="زوايا عرض المجسّم">
          <button type="button" class="btn soft" data-angle="front">أمامي</button>
          <button type="button" class="btn soft" data-angle="perspective">منظور</button>
        </div>
      </div>
      <canvas role="img" aria-label="${description}"></canvas>
      ${kind === 'vector' ? '<output class="apparatus-coordinates" dir="ltr" aria-label="إحداثيات النقطة"></output>' : ''}
      <p>اسحب لتدوير المجسّم. استخدم أدوات الدرس لتغيير قيم التجربة.</p>`;
    anchor.before(section);
    const canvas = section.querySelector('canvas');
    const coordinates = section.querySelector('.apparatus-coordinates');
    const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

    function redraw() {
      if (coordinates) {
        const [y, z, x] = values().map(value => number.format(value));
        coordinates.textContent = 'M(x, y, z) = (' + x + ', ' + y + ', ' + z + ')';
      }
      ready?.redraw();
    }
    let ready;
    let disposed = false;

    function show() {
      if (!ready || disposed) return;
      section.hidden = false;
      onReady?.();
      redraw();
    }

    async function load() {
      try {
        const { connect } = await import('./lab-apparatus.mjs?v=2');
        if (disposed) return;
        ready = connect(canvas, kind, values);
        show();
      } catch {
        section.hidden = true;
      }
    }

    section.addEventListener('click', event => {
      const button = event.target.closest('button[data-angle]');
      if (button) ready?.view(button.dataset.angle === 'front');
    });
    load();
    return {
      get ready() { return Boolean(ready); },
      redraw,
      dispose() {
        disposed = true;
        ready?.dispose();
        section.remove();
      }
    };
  }

  window.ABU_APPARATUS_PANEL = { mount };
})();
