// Constellation starfield — signature element
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let w, h, stars = [];
const STAR_COUNT_BASE = 140;
const LINK_DIST = 130;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize(){
  w = canvas.width = canvas.offsetWidth * devicePixelRatio;
  h = canvas.height = canvas.offsetHeight * devicePixelRatio;
  canvas.style.width = canvas.offsetWidth + 'px';
}

function initStars(){
  const heroEl = document.querySelector('.hero');
  canvas.style.width = heroEl.offsetWidth + 'px';
  canvas.style.height = heroEl.offsetHeight + 'px';
  resize();
  const count = Math.floor((w*h) / (9000 * devicePixelRatio * devicePixelRatio)) ;
  stars = [];
  const n = Math.max(60, Math.min(STAR_COUNT_BASE, count));
  for(let i=0;i<n;i++){
    stars.push({
      x: Math.random()*w,
      y: Math.random()*h,
      r: Math.random()*1.4 + 0.4,
      vx: (Math.random()-0.5)*0.06,
      vy: (Math.random()-0.5)*0.06,
      tw: Math.random()*Math.PI*2,
      bright: Math.random() > 0.85
    });
  }
}

let mouseX = -9999, mouseY = -9999;
canvas.addEventListener('mousemove', e=>{
  const rect = canvas.getBoundingClientRect();
  mouseX = (e.clientX - rect.left) * devicePixelRatio;
  mouseY = (e.clientY - rect.top) * devicePixelRatio;
});
canvas.addEventListener('mouseleave', ()=>{ mouseX=-9999; mouseY=-9999; });

function draw(){
  ctx.clearRect(0,0,w,h);

  // layered nebula glow — violet + gold
  const grad = ctx.createRadialGradient(w*0.78, h*0.22, 0, w*0.78, h*0.22, w*0.6);
  grad.addColorStop(0, 'rgba(199,125,255,0.10)');
  grad.addColorStop(1, 'rgba(199,125,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,w,h);

  const grad2 = ctx.createRadialGradient(w*0.15, h*0.85, 0, w*0.15, h*0.85, w*0.5);
  grad2.addColorStop(0, 'rgba(255,193,94,0.06)');
  grad2.addColorStop(1, 'rgba(255,193,94,0)');
  ctx.fillStyle = grad2;
  ctx.fillRect(0,0,w,h);

  // links between near stars (constellation)
  const linkDistPx = LINK_DIST * devicePixelRatio;
  for(let i=0;i<stars.length;i++){
    for(let j=i+1;j<stars.length;j++){
      const dx = stars[i].x - stars[j].x, dy = stars[i].y - stars[j].y;
      const dist = Math.sqrt(dx*dx+dy*dy);
      if(dist < linkDistPx){
        const op = (1 - dist/linkDistPx) * 0.18;
        ctx.strokeStyle = `rgba(199,125,255,${op})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.stroke();
      }
    }
    // link to cursor
    const dxm = stars[i].x - mouseX, dym = stars[i].y - mouseY;
    const distm = Math.sqrt(dxm*dxm+dym*dym);
    if(distm < linkDistPx*1.4){
      const op = (1 - distm/(linkDistPx*1.4)) * 0.35;
      ctx.strokeStyle = `rgba(255,193,94,${op})`;
      ctx.beginPath();
      ctx.moveTo(stars[i].x, stars[i].y);
      ctx.lineTo(mouseX, mouseY);
      ctx.stroke();
    }
  }

  // stars
  for(const s of stars){
    s.x += s.vx; s.y += s.vy;
    if(s.x < 0) s.x = w; if(s.x > w) s.x = 0;
    if(s.y < 0) s.y = h; if(s.y > h) s.y = 0;
    if(!prefersReduced) s.tw += 0.02;
    const twinkle = 0.6 + Math.sin(s.tw)*0.4;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r*devicePixelRatio, 0, Math.PI*2);
    ctx.fillStyle = s.bright ? `rgba(255,193,94,${twinkle})` : `rgba(245,241,252,${twinkle*0.8})`;
    ctx.fill();
  }

  if(!prefersReduced) requestAnimationFrame(draw);
}

initStars();
draw();
if(prefersReduced) draw();
window.addEventListener('resize', ()=>{ initStars(); if(prefersReduced) draw(); });