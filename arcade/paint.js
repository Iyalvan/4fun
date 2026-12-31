'use strict';

// A single transparent canvas above the scenery keeps both moving objects in
// the same frame. All coordinates from the games are fractions of the board.
const paintArcade = (() => {
  const canvas = $('actors');
  const ctx = canvas.getContext('2d');
  const sprites = new Map();
  let scene;

  function resize() {
    if (!scene || !canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
      paint();
    }
  }

  new ResizeObserver(resize).observe(canvas);

  function load() {
    if (sprites.size) return;
    for (const name of ['blue','red','yellow','bunny','log','basket']) {
      const img = new Image();
      sprites.set(name,img);
      img.onload = paint;
      img.src = 'arcade/' + name + '.svg';
    }
  }

  function sprite(name,x,y,w,h,angle=0) {
    const img = sprites.get(name);
    if (!img.complete || !img.naturalWidth) return;
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const width = scale * img.naturalWidth, height = scale * img.naturalHeight;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.drawImage(img,-width/2,-height/2,width,height);
    ctx.restore();
  }

  function shade(x,y,r,opacity=.22) {
    ctx.save();
    ctx.fillStyle = 'rgba(33,30,74,' + opacity + ')';
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*.21,0,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  function paint() {
    if (!scene) return;
    const {game,heroX,lean,lift,phase,object,x,y,dim} = scene;
    const w = canvas.width, h = canvas.height;
    const s = Math.min(w,h);
    ctx.clearRect(0,0,w,h);
    if (game === 'hop') {
      // The shadow stays on the ground through take-off, apex and landing.
      const size = Math.min(.28 * h,.32 * w);
      const ground = .84*h;
      const cx = (.22 + .045*lift) * w;
      shade(cx,ground,size*(.41-.19*lift),.28-.15*lift);
      if (object) {
        const width = Math.min(.17*w,.205*h);
        shade(x*w,ground,width*.46);
        sprite(object,x*w,ground-width*.33,width,width*.69);
      }
      const angle = phase < 0 ? 0 : (phase-.5)*.48;
      ctx.globalAlpha = dim ? .74 : 1;
      sprite('bunny',cx,ground-size/2-.47*h*lift,size*.8,size,angle);
    } else {
      const px = w*heroX;
      const drive = game === 'drive';
      if (object) {
        if (drive) {
          sprite(object,x*w,y*h,.191*w,.226*h,Math.PI);
        } else {
          ctx.fillStyle = '#4a2345';
          ctx.font = Math.round(.157*s) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(object,x*w,y*h);
        }
      }
      const py = (drive ? .82 : .84)*h;
      if (drive) {
        shade(px,py+.101*h,Math.min(.086*w,.079*h),.42);
        ctx.globalAlpha = dim ? .74 : 1;
        sprite('blue',px,py,.21*w,.232*h,lean*.20);
      } else {
        const width = Math.min(.278*w,.336*h);
        shade(px,py+width*.30,width*.49);
        ctx.globalAlpha = dim ? .74 : 1;
        sprite('basket',px,py,width,width*.63,lean*.13);
      }
    }
    ctx.globalAlpha = 1;
  }

  return {
    start() {
      canvas.hidden = false;
      load();
    },
    draw(next) {
      const first = !scene;
      scene = next;
      if (first) resize();
      paint();
    },
    stop() {
      scene = null;
      canvas.hidden = true;
    }
  };
})();
