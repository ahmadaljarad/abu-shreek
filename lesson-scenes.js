(function () {
  'use strict';

  const tau = 2 * Math.PI;
  const gold = '#ffcb79';
  const blue = '#81b9ff';
  const teal = '#75edd6';
  const pale = '#e9f2f6';
  const grid = '#42627a';
  const muted = '#a6becb';

  function line(ctx, points, color = pale, width = 2, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function ellipse(ctx, x, y, rx, ry, fill, edge) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (edge) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function sphere(ctx, x, y, radius, color) {
    const light = ctx.createRadialGradient(x-radius*0.32, y-radius*0.38, 0, x, y, radius);
    light.addColorStop(0, '#f7ffff');
    light.addColorStop(0.32, color);
    light.addColorStop(1, '#1b3544');
    ellipse(ctx, x, y, radius, radius, light);
  }

  function text(ctx, label, x, y, color = pale, size = 17) {
    ctx.fillStyle = color;
    ctx.font = '500 ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y, 560);
  }

  function rect(ctx, x, y, w, h, color, edge) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    if (edge) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = edge;
      ctx.strokeRect(x, y, w, h);
    }
  }

  function arrow(ctx, from, to, color = teal, width = 3) {
    const angle = Math.atan2(to[1]-from[1], to[0]-from[0]);
    const head = spread => [to[0]-12*Math.cos(angle+spread), to[1]-12*Math.sin(angle+spread)];
    line(ctx, [from, to], color, width);
    line(ctx, [head(-0.5), to, head(0.5)], color, width);
  }

  function trace(ctx, count, fn, color, width = 3) {
    line(ctx, Array.from({ length: count + 1 }, (_, i) => fn(i / count)), color, width);
  }

  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const num = new Intl.NumberFormat('ar', { maximumSignificantDigits: 3 });

  const physics = {
    17: ['قرص الفتل', (ctx, [inertia, ,], angle) => {
      line(ctx, [[154, 39], [435, 39]], blue, 8);
      line(ctx, [[294, 42], [294, 142]], pale, 3);
      ellipse(ctx, 294, 151, 110, 31, '#304456', blue);
      ellipse(ctx, 294, 140, 110, 31, '#516882', pale);
      const a = angle * Math.PI / 180;
      for (const sign of [-1, 1]) sphere(ctx, 294+sign*(31+inertia*30)*Math.cos(a),
        140+sign*(10+inertia*8)*Math.sin(a), 12, gold);
      line(ctx, [[294, 140], [294+98*Math.cos(a), 140+28*Math.sin(a)]], teal, 3);
    }],
    25: ['الخيط وموضع الكتلة', (ctx, [length], angle) => {
      line(ctx, [[190, 31], [410, 31]], blue, 7);
      const l = 55 + length*59;
      const a = angle * Math.PI / 180;
      const end = [300+l*Math.sin(a), 36+l*Math.cos(a)];
      line(ctx, [[300, 36], [300, 210]], grid, 2, [5, 6]);
      line(ctx, [[300, 36], end], pale, 2);
      sphere(ctx, ...end, 20, gold);
      ellipse(ctx, 300, 34, 7, 7, blue);
    }],
    39: ['تضيّق الأنبوب وسرعة الماء', (ctx, [flow, area, outlet], speed) => {
      const left = 25+Math.sqrt(area)*7;
      const right = 25+Math.sqrt(outlet)*7;
      const radius = x => left+(right-left)*clamp((x-250)/100,0,1);
      const middle = 124;
      for (const sign of [-1, 1]) trace(ctx, 70, t => [62+t*475, middle+sign*radius(62+t*475)/2], blue, 4);
      for (const x of [115, 220, 355, 440]) {
        const second = x > 300;
        const arrowWidth = clamp((second ? speed : flow)*15, 18, 83);
        for (const fraction of [-0.23, 0, 0.23]) {
          const y = middle + radius(x)*fraction;
          arrow(ctx, [x, y], [x+arrowWidth, y], teal, 2);
        }
      }
      text(ctx, 'المدخل', 114, 30);
      text(ctx, 'المقطع الثاني', 481, 30);
    }],
    50: ['ساعة ضوئية من إطارين', (ctx, [, beta]) => {
      for (const [x, title] of [[152, 'مع الساعة'], [442, 'مع الراصد']]) {
        text(ctx, title, x, 34);
        rect(ctx, x-55, 62, 110, 9, blue);
        rect(ctx, x-55, 179, 110, 9, blue);
      }
      arrow(ctx, [152, 176], [152, 73], teal, 3);
      arrow(ctx, [367, 176], [367+Math.min(beta*150,145), 73], gold, 3);
      line(ctx, [[367, 176], [367, 73]], grid, 2, [4, 5]);
    }],
    63: ['الحقل حول سلك مستقيم', (ctx, [current, distance], field) => {
      for (const radius of [25, 45, 70, 93]) ellipse(ctx, 294, 123, radius, radius, undefined, grid);
      sphere(ctx, 294, 123, 13, gold);
      text(ctx, '⊙', 294, 123, '#112333', 16);
      const at = 21+distance*3;
      sphere(ctx, 294+at, 123, 9, teal);
      arrow(ctx, [294+at, 123], [294+at, 123-clamp(field/7, 12, 72)], teal);
      text(ctx, 'I = '+num.format(current)+' A', 480, 187);
    }],
    83: ['اتجاه السلك داخل حقل منتظم', (ctx, [, , angle], force) => {
      for (let y=52;y<=195;y+=35) arrow(ctx, [97,y], [478,y], grid, 2);
      const a = angle*Math.PI/180;
      const dx = 88*Math.cos(a), dy = 88*Math.sin(a);
      arrow(ctx, [294-dx, 121+dy], [294+dx, 121-dy], gold, 5);
      if (Math.abs(force) > 1e-8) {
        ellipse(ctx, 294, 121, 13, 13, '#234a51', teal);
        text(ctx, '⊗', 294, 121, teal, 23);
      }
      text(ctx, 'B', 478, 33, blue);
    }],
    98: ['ملف دوّار بين قطبي مغناطيس', (ctx, [, , angle], emf) => {
      rect(ctx, 83, 55, 88, 125, '#a8474e', '#e58d8d');
      rect(ctx, 429, 55, 88, 125, '#365e97', blue);
      text(ctx, 'N', 127, 116);
      text(ctx, 'S', 473, 116);
      for (const y of [74, 120, 166]) arrow(ctx, [173,y], [427,y], grid, 2);
      line(ctx, [[300, 43], [300, 206]], pale, 2);
      ellipse(ctx, 300, 121, Math.max(4, Math.abs(82*Math.cos(angle*Math.PI/180))), 65, undefined, gold);
      arrow(ctx, [300, 206], [300+clamp(emf*3,-81,81), 206], teal);
    }],
    120: ['انتقال الطاقة بين المكثّفة والوشيعة', (ctx, _, percentage) => {
      const a = clamp(percentage/100, 0, 1);
      rect(ctx, 145, 95, 10, 71, a > 0.5 ? teal : grid);
      rect(ctx, 181, 95, 10, 71, a > 0.5 ? teal : grid);
      trace(ctx, 90, t=>[363+t*124, 132+13*Math.sin(t*tau*6)], a < 0.5 ? gold : grid);
      line(ctx, [[145,132],[112,132],[112,74],[487,74],[487,132]], blue);
      line(ctx, [[181,132],[214,132],[214,179],[363,179],[363,132]], blue);
      text(ctx, 'المكثّفة', 168, 52);
      text(ctx, 'الوشيعة', 420, 52);
      rect(ctx, 115, 206, 120*a, 8, teal);
      rect(ctx, 358, 206, 120*(1-a), 8, gold);
    }],
    132: ['قطبية التيار في اللحظة المختارة', (ctx, [maximum], current) => {
      rect(ctx, 153, 64, 294, 114, '#273e57', grid);
      line(ctx, [[174,121],[426,121]], grid, 2, [5, 4]);
      const a = clamp(Math.abs(current)/maximum,0,1);
      const width = 93*a;
      if (width > 3) arrow(ctx, [300-(current>=0 ? width : -width),121], [300+(current>=0 ? width : -width),121], teal, 5);
      text(ctx, 'I = '+num.format(current)+' A', 300, 204, gold);
      text(ctx, current > 0 ? '+' : current < 0 ? '−' : '0', 300, 96, pale);
    }],
    154: ['لفّتا المحوّل حول قلب مغناطيسي', (ctx, [v, first, second], output) => {
      rect(ctx, 157, 47, 286, 142, '#4b5c72', blue);
      rect(ctx, 188, 71, 224, 94, '#152333');
      const winding = (x, count, hue) => {
        for(let i=0;i<count;i++) ellipse(ctx, x, 78+i*81/Math.max(1,count-1), 26, 7, undefined, hue);
      };
      winding(170, Math.ceil(first/45), teal);
      winding(430, Math.ceil(second/65), gold);
      text(ctx, num.format(v)+' V', 111, 209, teal);
      text(ctx, num.format(output)+' V', 482, 209, gold);
    }],
    161: ['عُقد الوتر وبطونه', (ctx, [, n, position]) => {
      line(ctx, [[62,122],[538,122]], grid, 2, [4, 5]);
      for (const sign of [-1,1]) trace(ctx, 120, t=>[62+t*476,122+sign*58*Math.sin(Math.PI*n*t)], sign===1 ? teal : grid);
      for(let i=0;i<=n;i++) ellipse(ctx, 62+i*476/n,122,5,5,gold);
      sphere(ctx, 62+position*476,122+58*Math.sin(Math.PI*n*position),7,teal);
    }],
    175: ['عُقد الضغط على امتداد الأنبوب', (ctx, [, n, position]) => {
      rect(ctx, 48, 69, 504, 104, '#273d55', blue);
      for(let i=0;i<=89;i++){
        const t=i/89;
        const alpha=0.25+0.75*Math.abs(Math.sin(Math.PI*n*t));
        ctx.globalAlpha=alpha;
        line(ctx, [[52+t*496,75],[52+t*496,167]], teal, 2);
      }
      ctx.globalAlpha=1;
      const x=52+position*496;
      line(ctx, [[x,54],[x,185]], gold, 3);
      for(let i=0;i<=n;i++) ellipse(ctx,52+496*i/n,190,4,4,teal);
    }],
    189: ['انتقال بين مستويي طاقة', (ctx, [lower, upper], energy) => {
      const level = n => 188 - 164*(1 - 1/n**2);
      for(let n=1;n<=9;n++) line(ctx, [[156,level(n)],[335,level(n)]], n===lower||n===upper ? gold : grid, n===lower||n===upper ? 3 : 1);
      arrow(ctx, [252,level(upper)], [252,level(lower)], teal, 3);
      text(ctx, 'n = '+upper, 428, 42, gold);
      text(ctx, 'n = '+lower, 428, 190, teal);
      text(ctx, num.format(energy)+' eV', 430, 121, pale);
    }],
    200: ['انتقال الإلكترون بين صفيحتين', (ctx, [, voltage], energy) => {
      rect(ctx, 102, 62, 14, 111, '#4a7da4', blue);
      rect(ctx, 477, 62, 14, 111, '#a77b51', gold);
      text(ctx, '−', 109, 43, blue, 22);
      text(ctx, '+', 484, 43, gold, 22);
      line(ctx, [[118,118],[475,118]], grid, 2, [4, 6]);
      const x = 132+voltage*1.52;
      sphere(ctx, x, 118, 11, teal);
      arrow(ctx, [x,118], [Math.min(473,x+10+energy*0.23),118], teal);
    }],
    208: ['انحناء الحزمة في الحقل', (ctx, _, radius) => {
      const r=31+4*clamp(radius,0,40);
      rect(ctx, 128, 34, 347, 157, '#1a3048', grid);
      for(let y=57;y<181;y+=38) for(let x=149;x<461;x+=44) text(ctx, '×', x,y,grid,14);
      trace(ctx, 70, t => [152+r*Math.sin(t*1.30),78+r*(1-Math.cos(t*1.30))], teal, 4);
      sphere(ctx,152,78,8,gold);
    }],
    213: ['سطح ساخن وانبعاث إلكترونات', (ctx, [, temperature], intensity) => {
      const warm=clamp((temperature-900)/750,0,1);
      rect(ctx, 145, 167, 310, 18, warm>0.6?'#ab5a49':'#566881', gold);
      const shown=Math.min(17, Math.ceil(17*Math.sqrt(Math.max(0,intensity)/11000000)));
      for(let i=0;i<shown;i++) sphere(ctx,166+i*16.5,145-((13*i)%93),5,teal);
      text(ctx, num.format(temperature)+' K',300,210,gold);
    }],
    219: ['عتبة خروج إلكترون', (ctx, [work, photon], kinetic) => {
      rect(ctx, 288, 68, 51, 101, '#546780', blue);
      trace(ctx, 60, t=>[69+210*t,118+12*Math.sin(t*tau*(3+photon/2))], gold);
      if(photon>=work) {
        sphere(ctx,355,118,8,teal);
        arrow(ctx,[365,118],[365+Math.max(15,kinetic*24),118],teal);
      }
      text(ctx, photon>=work?'فوق العتبة':'تحت العتبة',300,200,photon>=work?teal:muted);
    }],
    228: ['حد طاقة طيف الكبح', (ctx, [limit, energy], intensity) => {
      const position=value=>57+486*value/60;
      const spectrum=ctx.createLinearGradient(57,0,543,0);
      spectrum.addColorStop(0,'#1a3781');
      spectrum.addColorStop(1,'#91d5fb');
      rect(ctx,57,89,486*limit/60,48,spectrum);
      line(ctx,[[position(limit),69],[position(limit),153]],gold,3);
      line(ctx,[[position(energy),79],[position(energy),152]],teal,3);
      text(ctx,'حدّ الطيف: '+num.format(limit)+' keV',300,45);
      text(ctx,'الشدة النسبية: '+num.format(intensity)+'٪',300,188,teal);
    }],
    234: ['قرب طاقة الفوتون من الرنين', (ctx, [gap, photon], response) => {
      const position=x=>61+(x-1.4)*250;
      line(ctx,[[61,137],[536,137]],grid,4);
      const centre=position(gap), incoming=position(photon);
      line(ctx,[[centre,57],[centre,155]],gold,3,[4,4]);
      sphere(ctx,incoming,137,9,teal);
      rect(ctx,124,186,352,9,grid);
      rect(ctx,124,186,352*response/100,9,teal);
      text(ctx,'طاقة الانتقال',centre,44,gold,15);
      text(ctx,'الاستجابة النسبية',300,211,muted,15);
    }],
    241: ['انتقال خط الطيف', (ctx, [, source], observed) => {
      const pos=nm=>55+(nm-350)*490/450;
      const spectrum=ctx.createLinearGradient(55,0,545,0);
      ['#35297b','#397aff','#56c4cb','#5bd986','#ffd56b','#fd715a','#692d46'].forEach((color,i)=>spectrum.addColorStop(i/6,color));
      for(const [wavelength,y,label] of [[source,68,'في المصدر'],[observed,151,'عند الراصد']]){
        text(ctx,label,300,y-19);
        rect(ctx,55,y,490,30,spectrum);
        line(ctx,[[pos(wavelength),y-6],[pos(wavelength),y+36]],pale,4);
      }
    }]
  };

  const chemistry = {
    38: ['تناقص المتفاعل وتكوّن الناتج', (ctx, [initial], concentration) => {
      const remaining = clamp(concentration/initial,0,1);
      const h1 = 128*remaining, h2 = 128*(1-remaining);
      beaker(ctx, 183, 41, h1, '#458eaa');
      beaker(ctx, 415, 41, h2, '#c69953');
      arrow(ctx,[248,104],[350,104],teal);
      text(ctx,'المتفاعل',183,218);
      text(ctx,'الناتج في نموذج ١ : ١',415,218);
    }],
    56: ['عبور الجسيمات في الاتجاهين', (ctx, [direct, reverse], percent) => {
      const final = direct/(direct+reverse);
      const product = clamp(percent/100,0,1);
      rect(ctx,66,51,468,133,'#213d54',blue);
      line(ctx,[[300,53],[300,181]],grid,2,[4,5]);
      for(let i=0;i<32;i++){
        const right=i<Math.round(32*product);
        const j=right?i:i-Math.round(32*product);
        sphere(ctx,(right?329:85)+(j%8)*23,75+Math.floor(j/8)*25,5.5,right?gold:teal);
      }
      arrow(ctx,[256,70],[256+96*direct/(direct+reverse),70],teal,2);
      arrow(ctx,[350,165],[350-96*reverse/(direct+reverse),165],gold,2);
      text(ctx,'نسبة الناتج عند التوازن: '+num.format(final*100)+'٪',300,210);
    }],
    76: ['انتقال على مقياس الرقم الهيدروجيني', (ctx, [initial], ph) => {
      scalePH(ctx, ph);
      const old=52+initial*496/14;
      line(ctx,[[old,135],[old,171]],pale,2,[4,4]);
      text(ctx,'قبل التخفيف',old,194,muted,15);
    }],
    90: ['الأيونات في المحلول', (ctx, [count, concentration]) => {
      rect(ctx,114,50,372,136,'#21384c',blue);
      const units=Math.round(12*concentration/0.5);
      for(let i=0;i<units;i++){
        const x=139+i%6*62, y=75+Math.floor(i/6)*55;
        sphere(ctx,x,y,8,teal);
        for(let ion=0;ion<count;ion++) sphere(ctx,x+17+13*ion,y+13,5,gold);
      }
      text(ctx,'الرسم يعرض النسبة بين الأيونات',300,211,muted,16);
    }],
    109: ['السحّاحة ونقطة التكافؤ', (ctx, [acid, volume], ph) => {
      rect(ctx,261,40,30,87,'#435f76',blue);
      if(volume<50)rect(ctx,265,44+volume*1.50,22,79-volume*1.50,'#52b5ca');
      for(let i=0;i<=7;i++)line(ctx,[[279,49+i*9],[291,49+i*9]],pale,1);
      line(ctx,[[275,127],[275,148]],pale,3);
      rect(ctx,272,127,23,5,'#718b9b');
      if(volume>0)sphere(ctx,275,154,5,blue);
      const color=ph>7.1?'#bd587c':ph<6.9?'#4c81a1':'#578d65';
      beaker(ctx,275,158,28+volume*0.42,color,222);
      text(ctx,'حجم التكافؤ: '+num.format(acid)+' mL',446,97,pale,16);
      text(ctx,'pH '+num.format(ph),444,126,teal);
    }],
    150: ['النسبة بين الشكلين', (ctx, [pka, ph], charged) => {
      const w=4.8*charged;
      rect(ctx,60,92,480,34,'#6e75a4');
      rect(ctx,60,92,w,34,'#47968e');
      text(ctx,'الشكل المتأيّن',144,62,teal,16);
      text(ctx,'الشكل غير المتأيّن',444,62,'#cac9ff',16);
      text(ctx,'pH '+num.format(ph)+'   ·   pKa '+num.format(pka),300,161);
      text(ctx,num.format(charged)+'٪',300,192,teal);
    }]
  };

  function beaker(ctx,x,y,h,color,bottom=188){
    const fill=Math.min(h,bottom-y-10);
    rect(ctx,x-56,bottom-fill,112,fill,color);
    if(fill>1)ellipse(ctx,x,bottom-fill,56,7,color,blue);
    line(ctx,[[x-56,y],[x-56,bottom],[x+56,bottom],[x+56,y]],blue,3);
    ellipse(ctx,x,y,56,7,undefined,blue);
    for(let i=0;i<4;i++)line(ctx,[[x+39,y+15+11*i],[x+55,y+15+11*i]],pale,1);
  }

  function scalePH(ctx, ph){
    const hue=ctx.createLinearGradient(52,0,548,0);
    ['#c13f55','#ef944d','#e4c461','#60b97c','#478bb4','#7160a1'].forEach((color,i)=>hue.addColorStop(i/5,color));
    rect(ctx,52,84,496,45,hue);
    for(const p of [0,7,14])text(ctx,String(p),52+p*496/14,153);
    const x=52+clamp(ph,0,14)*496/14;
    line(ctx,[[x,73],[x,140]],pale,4);
    text(ctx,'pH '+num.format(ph),x,49,pale,19);
  }

  function surface(anchor, title, draw, className = '') {
    const section = document.createElement('section');
    section.className = 'lesson-scene ' + className;
    const heading = document.createElement('h4');
    heading.textContent = title;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',title);
    section.append(heading,canvas);
    anchor.before(section);
    const ctx = canvas.getContext('2d');
    let values;
    let pending = null;

    function redraw(){
      if(!ctx||pending!==null)return;
      pending=requestAnimationFrame(()=>{
        pending=null;
        if(!section.isConnected||!values)return;
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        const density=Math.min(window.devicePixelRatio||1,2);
        if(canvas.width!==Math.round(w*density))canvas.width=Math.round(w*density);
        if(canvas.height!==Math.round(h*density))canvas.height=Math.round(h*density);
        ctx.setTransform(density,0,0,density,0,0);
        ctx.clearRect(0,0,w,h);
        const scale=Math.min(w/600,h/235);
        ctx.translate((w-600*scale)/2,(h-235*scale)/2);
        ctx.scale(scale,scale);
        draw(ctx,...values);
      });
    }
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    return {
      update(...parameters){ values=parameters; redraw(); },
      dispose(){
        observer.disconnect();
        if(pending!==null)cancelAnimationFrame(pending);
        section.remove();
      }
    };
  }

  const math1 = {
    67: ['المماس على منحنى التابع التربيعي', (ctx,[coefficient,x],slope) => {
      const px=t=>300+t*49, py=v=>199-v*164/(16*coefficient);
      line(ctx,[[px(-4),py(0)],[px(4),py(0)]],grid);
      line(ctx,[[px(0),py(-1)],[px(0),py(16*coefficient)]],grid);
      ctx.save();
      ctx.beginPath();ctx.rect(91,25,418,185);ctx.clip();
      trace(ctx,100,t=>{const u=t*8-4;return [px(u),py(coefficient*u*u)];},teal,3);
      {
        const y=coefficient*x*x;
        line(ctx,[[px(x-1.6),py(y-1.6*slope)],[px(x+1.6),py(y+1.6*slope)]],gold,3);
        sphere(ctx,px(x),py(y),7,gold);
      }
      ctx.restore();
      text(ctx,'f(x) = '+coefficient+'x²',432,41,pale);
      text(ctx,'f′('+num.format(x)+') = '+num.format(slope),300,221,gold,16);
    }],
    208: ['المساحة تحت y = x²', (ctx,[start,end],area) => {
      const X=x=>85+x*85,Y=y=>195-y*6;
      line(ctx,[[X(0),Y(25)],[X(0),Y(0)],[X(5.2),Y(0)]],grid);
      if(end>=start){
        ctx.beginPath();ctx.moveTo(X(start),Y(0));
        for(let i=0;i<=68;i++){const x=start+(end-start)*i/68;ctx.lineTo(X(x),Y(x*x));}
        ctx.lineTo(X(end),Y(0));ctx.closePath();
        ctx.fillStyle='#387d76';ctx.fill();
      }
      trace(ctx,80,t=>[X(t*5),Y((t*5)**2)],teal,3);
      text(ctx,'a',X(start),214,gold,15);
      text(ctx,'b',X(end)+10,214,teal,15);
      text(ctx,Number.isFinite(area)?'المساحة: '+num.format(area):'حرّك b إلى يمين a',456,42);
    }]
  };

  const math2 = {
    6: ['امتداد شعاع وتبدّل جهته', (ctx,[length,k]) => {
      const scale=7;
      arrow(ctx,[299,142],[299+length*scale,128],gold);
      const end=[299+length*scale*k,142-k*14];
      arrow(ctx,[299,142],end,teal,3);
      text(ctx,'k = '+num.format(k),300,194,pale);
    }],
    10: ['المستوي المولَّد من شعاعين', (ctx,[z]) => {
      plane(ctx);
      arrow(ctx,[300,139],[420,145],blue);
      arrow(ctx,[300,139],[405,88],gold);
      arrow(ctx,[300,139],[335,139-z*24],teal);
      text(ctx,'z = '+num.format(z),302,216);
    }],
    21: ['موضع مركز الأبعاد على القطعة', (ctx,[a,b,weight],position) => {
      const x=v=>77+(v+5)*446/15;
      line(ctx,[[x(a),118],[x(b),118]],grid,6);
      sphere(ctx,x(a),118,10,blue);
      sphere(ctx,x(b),118,10,gold);
      sphere(ctx,x(position),118,13,teal);
      text(ctx,'A',x(a),155,blue);
      text(ctx,'B',x(b),155,gold);
      text(ctx,'G',x(position),87,teal);
      text(ctx,'وزن B: '+num.format(weight)+'٪',300,206);
    }],
    38: ['الزاوية والجداء السلمي', (ctx,[a,b,deg]) => {
      const angle=deg*Math.PI/180;
      const from=[298,162];
      const tip=[298+b*22*Math.cos(angle),162-b*22*Math.sin(angle)];
      arrow(ctx,from,[298+a*22,162],gold);
      arrow(ctx,from,tip,teal);
      line(ctx,[tip,[tip[0],162]],grid,2,[4,4]);
      trace(ctx,35,t=>[298+29*Math.cos(t*angle),162-29*Math.sin(t*angle)],blue);
      text(ctx,num.format(deg)+'°',300,202);
    }],
    64: ['المستقيم وموضع التقاطع', (ctx,[height,direction,t],y) => {
      plane(ctx);
      const X=x=>300+29*x,Y=x=>139-5*x;
      line(ctx,[[X(-5),Y(height-5*direction)],[X(5),Y(height+5*direction)]],teal,3);
      sphere(ctx,X(t),Y(y),8,gold);
      const crossing=-height/direction;
      if (direction&&Math.abs(crossing)<=5)ellipse(ctx,X(crossing),139,8,8,undefined,pale);
    }],
    88: ['العدد ومرافقه في المستوي العقدي', (ctx,[imaginary,real]) => {
      const x=300+real*23, y=116-imaginary*14;
      complexAxes(ctx);
      line(ctx,[[x,y],[x,232-y]],grid,2,[4,5]);
      arrow(ctx,[300,116],[x,y],teal);
      arrow(ctx,[300,116],[x,232-y],gold);
      text(ctx,'z',x+13,y-8,teal);
      text(ctx,'z̄',x+13,240-y,gold);
    }],
    112: ['دوران النقطة حول المبدأ', (ctx,[a,b,deg]) => {
      complexAxes(ctx);
      const r=18*Math.hypot(a,b);
      const origin=Math.atan2(b,a), end=origin+deg*Math.PI/180;
      const point=angle=>[300+r*Math.cos(angle),116-r*Math.sin(angle)];
      if(r===0)return;
      ellipse(ctx,300,116,r,r,undefined,grid);
      arrow(ctx,[300,116],point(origin),gold);
      arrow(ctx,[300,116],point(end),teal);
    }]
  };

  function plane(ctx){
    const points=[[145,150],[337,72],[481,110],[284,188],[145,150]];
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.fillStyle='#284355';ctx.fill();
    line(ctx,points,blue,2);
  }

  function complexAxes(ctx){
    arrow(ctx,[72,116],[527,116],grid,2);
    arrow(ctx,[300,213],[300,20],grid,2);
    text(ctx,'Re',530,137,muted,15);
    text(ctx,'Im',328,23,muted,15);
  }

  function graph(panel, lab, subject) {
    const series = subject === 'الفيزياء' ? physics
      : subject === 'الكيمياء' ? chemistry
      : lab.file === 'math-1' ? math1
      : lab.file === 'math-2' ? math2 : null;
    const model = series?.[lab.page];
    return model && surface(panel.querySelector('.physics-plot'),...model);
  }

  function cell(ctx,x,y,r,core=blue){
    sphere(ctx,x,y,r,'#4ba895');
    ellipse(ctx,x-r*0.17,y+r*0.07,r*0.35,r*0.34,core,'#d4e4ee');
  }

  function chromosome(ctx,x,y,h,color,split=false){
    line(ctx,[[x-h*0.29,y-h/2],[x,y],[x+h*0.29,y+h/2]],color,7);
    if(!split)line(ctx,[[x+h*0.29,y-h/2],[x,y],[x-h*0.29,y+h/2]],color,7);
  }

  function plant(ctx,index){
    const shift=[61,-61,0][index];
    const x=290+shift;
    line(ctx,[[291,186],[290,153],[290+shift*0.32,116],[x,78]],teal,7);
    ellipse(ctx,x-21,102,19,9,'#52b999');
    ellipse(ctx,x+17,86,20,9,'#77caa0');
    ellipse(ctx,x,74,13,8,gold);
    rect(ctx,256,186,69,28,'#895d4f');
    if(shift)arrow(ctx,[shift>0?515:86,66],[x+Math.sign(shift)*28,80],gold,3);
  }

  function wave(ctx,index){
    const phases=[[157,165],[225,164],[252,77],[276,42],[339,166],[470,165]];
    line(ctx,phases,teal,4);
    line(ctx,[[120,163],[490,163]],grid,1,[3,4]);
    const [x,y]=phases[[1,2,4][index]];
    sphere(ctx,x,y,10,gold);
    text(ctx,['جهد الراحة','إزالة الاستقطاب','إعادة الاستقطاب'][index],300,205);
  }

  function signals(ctx,index,type){
    const spots=type==='neuron'?[[140,117],[235,87],[349,121],[460,87]]:[[138,125],[220,77],[304,119],[399,83],[470,122]];
    line(ctx,spots,grid,6);
    for(let i=0;i<spots.length;i++){
      const [x,y]=spots[i];
      if(type==='reflex'&&i===2)rect(ctx,x-10,y-22,20,44,'#4e6f8e',blue);
      sphere(ctx,x,y,i===index?17:10,i===index?gold:teal);
      if(i<spots.length-1){
        const [nx,ny]=spots[i+1];
        arrow(ctx,[x+(nx-x)*0.43,y+(ny-y)*0.43],[x+(nx-x)*0.68,y+(ny-y)*0.68],i===index?gold:grid,2);
      }
    }
    text(ctx,type==='neuron'?'الاستقبال · النقل · الاتصال':'المستقبل · المركز العصبي · العضلة',300,202,muted,16);
  }

  function nucleotide(ctx,index){
    for(let i=0;i<13;i++){
      const t=i/12, x=79+t*444;
      const shape=41*Math.sin(t*tau*2);
      line(ctx,[[x,112-shape],[x,112+shape]],i===5+index?gold:grid,3);
      sphere(ctx,x,112-shape,6,teal);
      sphere(ctx,x,112+shape,6,blue);
    }
  }

  function seed(ctx,index){
    line(ctx,[[298,199],[298,92]],teal,6);
    ellipse(ctx,279,152,25,11,'#519f80');
    ellipse(ctx,316,132,22,10,'#7fbb83');
    if(index===0){
      ellipse(ctx,298,87,26,38,'#8e624a',gold);
      for(let j=0;j<5;j++)for(let i=0;i<3;i++)ellipse(ctx,284+i*14+(j%2)*4,60+j*13,5,4,'#c89461');
    }else{
      for(let i=0;i<6;i++)ellipse(ctx,298+31*Math.cos(i*tau/6),79+24*Math.sin(i*tau/6),16,12,'#b779b0',blue);
      sphere(ctx,298,79,16,gold);
    }
  }

  function comparison(ctx, index, stages, type){
    const count=stages.length;
    const dx=Math.min(142,474/count);
    const start=300-dx*(count-1)/2;
    for(let i=0;i<count;i++){
      const x=start+i*dx;
      const tone=i===index?teal:blue;
      if(i<count-1)line(ctx,[[x+22,108],[x+dx-22,108]],grid,3);
      if(type==='cell')cell(ctx,x,108,i===index?37:30,tone);
      else if(type==='inheritance')chromosome(ctx,x,107,i===index?69:51,tone,i!==index&&i%2===1);
      else {
        ellipse(ctx,x,108,i===index?36:28,i===index?36:28,'#263f57',tone);
        text(ctx,String(i+1),x,108,i===index?gold:pale,24);
      }
    }
    text(ctx,stages[index].slice(0,55),300,200,pale,18);
  }

  function reflexSignal(ctx,index){
    const points=[[322,41],[317,87],[293,132],[257,171]];
    line(ctx,points,pale,14);
    line(ctx,[[257,171],[232,195],[300,195]],pale,13);
    const route=[[300,128],[220,111],[181,69],[242,53],[279,82],[306,112]];
    line(ctx,route,teal,4);
    const p=route[[0,1,2,4,5][index]];
    sphere(ctx,...p,10,gold);
    text(ctx,'مسار مبسّط للمنعكس',425,204,muted,16);
  }

  const biology = {
    20: ['انتقال الإشارة عبر العصبون', (ctx,i)=>signals(ctx,i,'neuron')],
    26: ['اتجاه الرسالة بين المركز والطرف', (ctx,i)=>{
      sphere(ctx,140,109,32,blue);sphere(ctx,458,109,32,gold);
      arrow(ctx,[i===0?419:180,109],[i===0?183:417,109],teal,5);
      text(ctx,'المركز العصبي',140,166);text(ctx,'الطرف',458,166);
    }],
    34: ['تغيّر جهد الغشاء', wave],
    47: ['توزّع الوظائف بين البنى', (ctx,i)=>{
      ellipse(ctx,296,106,82,61,'#64798f',blue);
      ellipse(ctx,345,139,29,25,i===1?gold:'#58728c');
      ellipse(ctx,301,156,15,32,i===2?gold:'#b4bad0');
      ellipse(ctx,272,86,46,26,i===0?teal:'#78899f');
      text(ctx,['القشرة المخية','المخيخ','جذع الدماغ'][i],300,214);
    }],
    59: ['كيف يتحرّك المنعكس؟', reflexSignal],
    63: ['وظائف الدارات العصبية', (ctx,i)=>signals(ctx,i,'neuron')],
    67: ['طبقات الجلد والاستجابة للمثير', (ctx,i)=>{
      rect(ctx,71,91,458,22,'#bb8d71');rect(ctx,71,113,458,31,'#996c70');rect(ctx,71,144,458,27,'#b69560');
      const x=[171,300,429][i];
      arrow(ctx,[x,47],[x,90],gold,3);
      for (let j=0;j<3;j++)sphere(ctx,171+j*129,127+(j%2)*21,j===i?12:7,j===i?teal:blue);
    }],
    73: ['من المثير إلى المستقبل', (ctx,i)=>{
      if(i===0)for(let j=0;j<6;j++)sphere(ctx,96+j*22,112-12*Math.sin(j),7,gold);
      else trace(ctx,100,t=>[71+190*t,112+24*Math.sin(t*tau*5)],gold);
      arrow(ctx,[281,113],[381,113],teal);
      cell(ctx,447,113,47,blue);
      text(ctx,i===0?'مثير كيميائي':'اهتزاز ميكانيكي',165,182,pale,16);
    }],
    81: ['استقبال الضوء أو حركة الرأس', (ctx,i)=>{
      if(i===0){
        for(let j=0;j<3;j++)ellipse(ctx,302+(j-1)*32,111,45-j*6,58-j*13,undefined,[blue,teal,gold][j]);
      }else{
        ellipse(ctx,351,113,57,51,'#50718e',blue);
        ellipse(ctx,327,111,19,29,'#253c51',pale);
        for(const y of [83,113,143])arrow(ctx,[163,y],[295,111],gold,2);
      }
    }],
    94: ['إشارة التغذية الراجعة', (ctx,i)=>{
      cell(ctx,148,101,42,blue);cell(ctx,452,101,42,gold);
      arrow(ctx,[201,94],[398,94],i===0?teal:grid,i===0?5:2);
      arrow(ctx,[398,152],[201,152],i===1?gold:grid,i===1?5:2);
      text(ctx,'التحفيز',300,71);
      text(ctx,'الكبح الراجع',300,182,muted);
    }],
    113: ['انحناء ساق النبات',plant],
    126: ['حجم وشكل تقريبيان للمقارنة', (ctx,i)=>{
      if(i===0){sphere(ctx,300,110,56,blue);ellipse(ctx,299,110,25,28,undefined,gold);}
      else cell(ctx,300,110,78,blue);
      text(ctx,'مخطط بنيوي دون مقياس',300,211,muted,16);
    }],
    133: ['مقارنة مصدر المادة الوراثية', (ctx,i)=>{
      cell(ctx,155,96,39,blue);
      if(i)cell(ctx,445,96,39,gold);
      arrow(ctx,[193,119],[274,160],teal);
      if(i)arrow(ctx,[407,119],[326,160],gold);
      cell(ctx,300,170,41,i?gold:blue);
    }],
    139: ['خلايا في مراحل مختلفة', (ctx,i,stages)=>comparison(ctx,i,stages,'cell')],
    149: ['مخروط أو زهرة',seed],
    170: ['عدد المجموعات الصبغية', (ctx,i)=>{
      chromosome(ctx,282,111,82,blue,true);
      if(i===0)chromosome(ctx,326,111,82,gold,true);
      text(ctx,i===0?'2n':'n',303,196,teal);
    }],
    184: ['تعاقب مراحل الدورة', (ctx,i)=>{
      for(let j=0;j<3;j++){
        const x=166+j*135;
        ellipse(ctx,x,108,j===i?44:37,j===i?44:37,'#244257',j===i?gold:blue);
        sphere(ctx,x+(j===1?27:0),108,9+j*3,teal);
      }
    }],
    197: ['المراحل الأولى للتنامي', (ctx,i)=>{
      ellipse(ctx,300,112,68,64,undefined,blue);
      for(let j=0;j<[1,4,9][i];j++){
        const cols=i===0?1:i===1?2:3;
        const x=300+(j%cols-(cols-1)/2)*29,y=112+(Math.floor(j/cols)-(cols-1)/2)*29;
        cell(ctx,x,y,[25,17,13][i],blue);
      }
    }],
    209: ['اختيار مصدر الدعم', (ctx,i,stages)=>comparison(ctx,i,stages,'steps')],
    225: ['اقتران الأليلات', (ctx,i)=>{
      const keys=[['A','A','a','a'],['A','a','a','a'],['A','a','A','a']][i];
      for(let j=0;j<4;j++){
        const x=252+j%2*92,y=63+Math.floor(j/2)*63;
        rect(ctx,x,y,88,58,'#31465e',blue);
        text(ctx,keys[j%2]+keys[2+Math.floor(j/2)],x+44,y+29,teal,23);
      }
      for(let j=0;j<2;j++){
        text(ctx,keys[j],296+j*92,42,gold,16);
        text(ctx,keys[j+2],230,91+j*63,gold,16);
      }
    }],
    250: ['مقارنة مواقع المورثات', (ctx,i,stages)=>comparison(ctx,i,stages,'inheritance')],
    271: ['من السؤال إلى تقييم الدليل', (ctx,i)=>{
      nucleotide(ctx,i);
      text(ctx,['الهدف','الدليل','الأثر'][i],300,196);
    }],
    280: ['احتمالات الصفة في نموذج متنحٍ', (ctx,i)=>{
      for(let j=0;j<4;j++){
        const x=116+j*122;
        sphere(ctx,x,113,30,i&&j===3?gold:teal);
        text(ctx,(i?['AA','Aa','Aa','aa']:['AA','AA','Aa','Aa'])[j],x,170,pale,20);
      }
    }]
  };

  function molecule(ctx,page,index){
    const parts = {
      122: [
        [['C',-65,0],['C',0,0],['O',62,0]],
        [['C',-63,-32],['C',0,0],['C',61,-31],['O',0,61]],
        [['C',-66,-28],['C',0,0],['C',61,-27],['C',39,57],['O',-41,56]]
      ],
      136: [
        [['C',-101,20],['C',-38,0],['C',28,20],['O',28,-48]],
        [['C',-74,26],['C',0,0],['C',74,26],['O',0,-65]]
      ],
      161: [
        [['R',-80,22],['C',-24,0],['O',-24,-62],['O',42,19],['R′',104,19]],
        [['R',-80,22],['C',0,0],['O',0,-62],['N',73,22]],
        [['R',-80,22],['C',0,0],['O',0,-62],['O',73,22]]
      ],
      175: [
        [['C',-66,0],['N',0,0]], [['C',-68,-22],['N',0,0],['C',68,-22]],
        [['C',-68,-22],['N',0,0],['C',68,-22],['C',0,62]]
      ]
    }[page][index];
    const bonds = {
      122: [[0,1],[1,2],[1,3],[1,4]], 136: [[0,1],[1,2],[index?1:2,3,true]],
      161: [[0,1],[1,2,true],[1,3],[3,4]], 175: [[0,1],[1,2],[1,3]]
    }[page];
    for(const [a,b,double] of bonds){
      if(!parts[a]||!parts[b])continue;
      const [,x,y]=parts[a], [,x2,y2]=parts[b];
      line(ctx,[[300+x,112+y],[300+x2,112+y2]],pale,5);
      if(double)line(ctx,[[310+x,112+y],[310+x2,112+y2]],muted,2);
    }
    for(const [element,x,y] of parts){
      sphere(ctx,300+x,112+y,18,element==='O'?'#f57975':element==='N'?'#7b9bfb':muted);
      text(ctx,element,300+x,112+y,'#102635',16);
    }
    text(ctx,'مخطط يبرز المجموعة الوظيفية',300,218,muted,15);
  }

  function caseScene(panel, lesson, book) {
    const page=lesson.start;
    const model = book === 'bac-sci-biology.pdf' ? biology[page] : null;
    const chemistry = book === 'bac-sci-chemistry.pdf' && [3,122,136,161,175].includes(page);
    if(!model&&!chemistry)return null;
    const anchor=panel.querySelector('.lab-drawing');
    const title=model?.[0] || (page===3?'مكوّنات النواة':'ترتيب الروابط في الصيغة');
    const result=surface(anchor,title,(ctx,index)=>{
      if(model)model[1](ctx,index,lesson.choices);
      else if(page!==3)molecule(ctx,page,index);
      else {
        for(let i=0;i<12+index;i++){
          const a=i*2.399963, r=74*Math.sqrt(i/(12+index));
          sphere(ctx,300+r*Math.cos(a),116+r*Math.sin(a),12,i<6?gold:blue);
        }
        text(ctx,'البروتونات ثابتة · النيوترونات تتغيّر',300,211,muted,16);
      }
    },'lesson-case-scene');
    return result;
  }

  window.ABU_LESSON_SCENES={graph,caseScene};
})();
