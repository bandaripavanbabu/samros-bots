// Original interactive point cloud. Fibonacci sampling, depth sorting, surface lighting and mouse tracking.
(() => {
  const canvas = document.querySelector('#sphere'), ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const points = [], count = 8400;
  for(let i=0;i<count;i++){
    const y=1-2*(i+.5)/count, a=i*2.399963, r=Math.sqrt(1-y*y);
    points.push([Math.cos(a)*r,y,Math.sin(a)*r]);
  }
  let dx=0,dy=0,x=0,y=0,visible=true;
  const size = () => {
    canvas.width=canvas.height=Math.min(1440,Math.round(canvas.clientWidth*devicePixelRatio));
  };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;}).observe(canvas);
  addEventListener('pointermove',e=>{
    const box=canvas.getBoundingClientRect();
    dx=Math.max(-.52,Math.min(.52,(e.clientX-box.left)/box.width-.5));
    dy=Math.max(-.32,Math.min(.32,(e.clientY-box.top)/box.height-.5));
  });
  let previous=-100, lastTheme;
  function frame(ms){
    requestAnimationFrame(frame);
    if(!visible||ms-previous<38||!canvas.width)return;
    if(reduce.matches && previous>0 && lastTheme===canvas.width+document.documentElement.dataset.theme)return;
    previous=ms; lastTheme=canvas.width+document.documentElement.dataset.theme;
    const t=reduce.matches?0:ms*.001, w=canvas.width, radius=w*.398;
    x+=((reduce.matches?0:dx)-x)*.11;y+=((reduce.matches?0:dy)-y)*.11;
    ctx.setTransform(radius,0,0,radius,w/2,w/2+radius*.034*Math.sin(2*t));
    ctx.clearRect(-2,-2,4,4);
    ctx.rotate(-.12+Math.sin(t)*.035);
    const yaw=x+.09*Math.sin(t),pitch=y+.045*Math.cos(1.6*t);
    const bins=Array.from({length:30},()=>[]);
    for(const [a,b,c] of points){
      const u=a*Math.cos(yaw)+c*Math.sin(yaw),z=c*Math.cos(yaw)-a*Math.sin(yaw);
      const v=b*Math.cos(pitch)+z*Math.sin(pitch),depth=z*Math.cos(pitch)-b*Math.sin(pitch);
      if(depth<-.04)continue;
      const pulse=1+.024*Math.sin(7*a+5*b+t*2)*Math.cos(4*c-t);
      const brightness=Math.max(0,Math.min(1,.45+.36*depth-.24*u-.41*v+.08*Math.sin(b*8+t)));
      const idx=Math.floor(brightness*29);
      const dot=(.009+.013*depth)*(.9+.14*Math.cos(7*b+3*t));
      bins[idx].push([u*pulse,v*pulse,dot]);
    }
    for(const [i,bin] of bins.entries()){
      ctx.fillStyle='hsl('+(169-i*.56)+' 64% '+(12+1.75*i)+'%)';
      ctx.beginPath();
      for(const [u,v,r] of bin){ctx.moveTo(u+r,v);ctx.arc(u,v,r,0,Math.PI*2);}
      ctx.fill();
    }
    ctx.translate(Math.sin(yaw)*.8,Math.sin(pitch)*.8);
    const blink=reduce.matches?1:1-.97*Math.pow(Math.max(0,Math.cos(t*1.72+2)),160);
    for(const sign of [-1,1]){
      ctx.save();ctx.translate(sign*.255,-.055);
      ctx.fillStyle='hsl(168 60% 7%)';
      ctx.beginPath();ctx.ellipse(0,0,.097,.183*blink,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='hsl(145 85% 94%)';ctx.beginPath();ctx.ellipse(-.025,-.072*blink,.027,.038*blink,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle='hsl(168 60% 7%)';ctx.lineWidth=.037;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-.096,.208);ctx.quadraticCurveTo(0,.30,.096,.208);ctx.stroke();
  }
  size();requestAnimationFrame(frame);
})();
