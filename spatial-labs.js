(function () {
  'use strict';

  const tau = 2 * Math.PI;
  const particles = Array.from({ length: 64 }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / 64;
    const ring = Math.sqrt(1 - y * y);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    const radius = 0.43 + 0.46 * ((i * 37) % 64) / 63;
    return {
      point: [ring * Math.cos(angle) * radius, y * radius, ring * Math.sin(angle) * radius],
      rank: (i * 29) % 64
    };
  });

  function view(container, draw) {
    const canvas = container.querySelector('canvas');
    const rotation = container.querySelector('.spatial-rotation');
    const context = canvas.getContext('2d');
    let dragging;

    function redraw() {
      if (!context) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * density)) canvas.width = Math.round(width * density);
      if (canvas.height !== Math.round(height * density)) canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, width, height);
      const angle = Number(rotation.value) * Math.PI / 180;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const unit = Math.min(width, height) * 0.44;
      const project = ([x, y, z]) => {
        const depth = z * cos - x * sin;
        const scale = 1 / (1 - 0.24 * depth);
        return {
          x: width / 2 + (x * cos + z * sin) * scale * unit,
          y: height / 2 - (y + depth * 0.12) * scale * unit,
          depth,
          scale
        };
      };
      draw(context, project, unit);
    }

    rotation.addEventListener('input', redraw);
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = { x: event.clientX, angle: Number(rotation.value) };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!dragging || !event.isPrimary) return;
      rotation.value = ((dragging.angle + (event.clientX - dragging.x) * 1.2 + 180) % 360 + 360) % 360 - 180;
      redraw();
    });
    canvas.addEventListener('lostpointercapture', () => { dragging = null; });
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    return { redraw, dispose: () => observer.disconnect() };
  }

  function point(context, projected, radius, color) {
    context.beginPath();
    context.arc(projected.x, projected.y, radius * projected.scale, 0, tau);
    context.fillStyle = color;
    context.fill();
  }

  const brain = [[0, 0.8, 0.04], [-0.12, 0.76, 0.08], [0.12, 0.76, 0.08],
    [0, 0.88, 0.02], [-0.09, 0.83, -0.07], [0.09, 0.83, -0.07]];
  const spinal = [[0, 0.72, 0], [0, 0.55, -0.05], [0, 0.32, -0.12],
    [0, 0.06, -0.15], [0, -0.23, -0.1]];
  const arm = [[0, 0.46, -0.09], [0.24, 0.44, 0], [0.4, 0.29, 0.02],
    [0.54, 0.08, 0.04], [0.67, -0.12, 0.05], [0.74, -0.24, 0.09]];
  const leg = [[0, -0.14, -0.1], [0.14, -0.28, 0], [0.18, -0.53, 0.02],
    [0.23, -0.79, 0.01], [0.27, -0.97, 0.07]];
  const mirror = path => path.map(([x, y, z]) => [-x, y, z]);
  const body = [
    [0.9, 0.12, 0.12], [0.73, 0.14, 0.13], [0.59, 0.07, 0.07],
    [0.47, 0.31, 0.14], [0.29, 0.27, 0.15], [0.02, 0.20, 0.12], [-0.27, 0.22, 0.13]
  ];

  function route(context, project, path, color, width) {
    context.beginPath();
    path.forEach((value, i) => {
      const p = project(value);
      if (i === 0) context.moveTo(p.x, p.y);
      else context.lineTo(p.x, p.y);
    });
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.stroke();
  }

  function decayScene(context, project, unit, periods) {
    const remaining = 64 / 2 ** periods;
    particles.map(particle => ({ ...particle, projected: project(particle.point) }))
      .sort((a, b) => a.projected.depth - b.projected.depth)
      .forEach(({ rank, projected }) => {
        const active = rank < remaining;
        const radius = unit * (active ? 0.064 : 0.036);
        if (!active) {
          point(context, projected, radius, '#647f8d');
          return;
        }
        const offset = radius * projected.scale * 0.29;
        const gradient = context.createRadialGradient(projected.x - offset, projected.y - offset, 0,
          projected.x, projected.y, radius * projected.scale);
        gradient.addColorStop(0, '#d4fff0');
        gradient.addColorStop(0.42, '#54dfbd');
        gradient.addColorStop(1, '#126e70');
        point(context, projected, radius, gradient);
      });
  }

  function nerveScene(context, project, unit, active, pulse) {
    const rings = body.map(([y, width, depth]) =>
      Array.from({ length: 25 }, (_, i) => [width * Math.cos(i * tau / 24), y, depth * Math.sin(i * tau / 24)]));
    rings.forEach(path => route(context, project, path, '#4a7381', 1));
    for (let i = 0; i < 24; i += 4) route(context, project, rings.map(ring => ring[i]), '#3d6170', 1);

    [arm, mirror(arm), leg, mirror(leg)].forEach(path =>
      route(context, project, path, active === 2 ? '#f6c880' : '#987b63', active === 2 ? 3 : 1.5));
    route(context, project, spinal, active === 1 ? '#75f0d7' : '#569e9e', active === 1 ? 4 : 2);
    brain.forEach(p => point(context, project(p), unit * 0.06, active === 0 ? '#99f9e3' : '#63999b'));

    if (pulse === null) return;
    const path = [brain[0], ...spinal.slice(0, 3), ...arm];
    const position = pulse * (path.length - 1);
    const start = Math.min(path.length - 2, Math.floor(position));
    const fraction = position - start;
    const location = path[start].map((value, axis) => value + (path[start+1][axis] - value) * fraction);
    const projection = project(location);
    point(context, projection, unit * 0.078, '#2da6a0');
    point(context, projection, unit * 0.04, '#f4fff1');
  }

  function mount(panel, kind, control) {
    const decay = kind === 'decay';
    const stage = panel.querySelector('.lab-drawing');
    stage.removeAttribute('aria-hidden');
    stage.classList.add('spatial-lab');
    stage.innerHTML = `
      <canvas role="img" aria-label="${decay ? 'مشهد ثلاثي الأبعاد يميّز النوى المتبقية من المتحللة' :
        'مخطط ثلاثي الأبعاد مبسّط للدماغ والنخاع الشوكي والأعصاب الطرفية'}"></canvas>
      <div class="spatial-actions">
        <button type="button" class="btn soft spatial-play">${decay ? 'تشغيل مرور الزمن' : 'تتبّع الإشارة إلى اليد'}</button>
        <label>زاوية العرض <input type="range" dir="ltr" class="spatial-rotation" min="-180" max="180" value="18"></label>
      </div>
      <p class="spatial-legend">${decay ? 'الأخضر: نوى متبقية · الرمادي: نوى تحلّلت' :
        'التركوازي: الجهاز المركزي · الذهبي: الأعصاب الطرفية'}</p>`;
    const play = stage.querySelector('.spatial-play');
    const idle = play.textContent;
    let frame = null;
    let startTime = null;
    let pulse = null;
    let startPeriod = 0;
    const scene = view(stage, (context, project, unit) => {
      const value = Number(control.value);
      if (decay) decayScene(context, project, unit, value);
      else nerveScene(context, project, unit, value, pulse);
    });

    function pause() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      startTime = null;
      play.textContent = idle;
    }

    function tick(timestamp) {
      if (!panel.isConnected || panel.closest('.hidden, [hidden]')) {
        pause();
        return;
      }
      startTime ??= timestamp;
      const seconds = (timestamp - startTime) / 1000;
      if (decay) {
        const period = Math.min(6, startPeriod + Math.floor(seconds / 0.85));
        if (Number(control.value) !== period) {
          control.value = period;
          control.dispatchEvent(new Event('input'));
        }
        if (period === 6) {
          pause();
          return;
        }
      } else {
        pulse = Math.min(1, seconds / 2.4);
        scene.redraw();
        if (pulse === 1) {
          pause();
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    }

    play.addEventListener('click', () => {
      if (frame !== null) {
        pause();
        return;
      }
      if (decay) {
        startPeriod = Number(control.value) === 6 ? 0 : Number(control.value);
      } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pulse = 1;
        scene.redraw();
        return;
      }
      play.textContent = 'إيقاف مؤقت';
      frame = requestAnimationFrame(tick);
    });
    control.addEventListener('pointerdown', pause);
    control.addEventListener('keydown', pause);
    return {
      redraw: scene.redraw,
      dispose() {
        pause();
        scene.dispose();
      }
    };
  }

  function mountModel(panel, kind, values) {
    const vector = kind === 'vector';
    const stage = document.createElement('section');
    stage.className = 'spatial-lab spatial-companion';
    stage.innerHTML = `
      <h4>${vector ? 'النقطة في الفراغ' : 'مكبس الغاز'}</h4>
      <canvas role="img" aria-label="${vector ? 'محاور الفراغ مع نقطة وإسقاطاتها' :
        'أسطوانة غاز يتغيّر ارتفاع المكبس فيها مع الحجم'}"></canvas>
      <div class="spatial-actions">
        <label>زاوية العرض <input type="range" dir="ltr" class="spatial-rotation" min="-180" max="180" value="28"></label>
      </div>`;
    panel.querySelector('.physics-plot').before(stage);
    return view(stage, (context, project, unit) => {
      if (vector) {
        const [y, z, x] = values().map(value => value / 7);
        const origin = [0, 0, 0];
        const node = [x, z, y];
        [
          [[-1, 0, 0], [1, 0, 0], 'س', '#83e7d2'],
          [[0, 0, -1], [0, 0, 1], 'ص', '#f4c578'],
          [[0, -1, 0], [0, 1, 0], 'ع', '#a4baff']
        ].forEach(([from, to, label, color]) => {
          route(context, project, [from, to], color, 1.5);
          const tip = project(to.map(value => value * 1.07));
          context.font = '15px system-ui';
          context.fillStyle = color;
          context.fillText(label, tip.x, tip.y);
        });
        context.setLineDash([4, 4]);
        route(context, project, [origin, [x, 0, 0], [x, 0, y], node], '#86a8b6', 1.5);
        context.setLineDash([]);
        route(context, project, [origin, node], '#e6fff6', 2);
        point(context, project(node), unit * 0.045, '#ffffff');
      } else {
        const [, volume] = values();
        const bottom = -0.75;
        const top = bottom + 1.46 * volume / 30;
        const ring = height => Array.from({ length: 41 }, (_, i) =>
          [0.55 * Math.cos(i * tau / 40), height, 0.55 * Math.sin(i * tau / 40)]);
        const base = ring(bottom);
        const piston = ring(top);
        route(context, project, base, '#527985', 2);
        route(context, project, ring(0.82), '#527985', 2);
        for (let i = 0; i < 40; i += 5) route(context, project, [base[i], ring(0.82)[i]], '#456472', 1);
        particles.slice(0, 28).forEach(({ point: [x, y, z] }) =>
          point(context, project([0.60 * x, bottom + (top - bottom) * (y + 1) / 2, 0.60 * z]),
            unit * 0.022, '#71e6cf'));
        route(context, project, piston, '#ffe0a2', 4);
        route(context, project, [[0, top, 0], [0, 0.98, 0]], '#ffe0a2', 4);
      }
    });
  }

  window.ABU_SPATIAL_LABS = { mount, mountModel };
})();
