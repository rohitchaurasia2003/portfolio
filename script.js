(function(){
  var root=document.documentElement, btn=document.getElementById('theme');
  var meta=document.querySelector('meta[name="theme-color"]');
  function apply(t){
    root.setAttribute('data-theme',t);
    btn.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme');
    if(meta) meta.setAttribute('content',t==='dark'?'#0D0F1A':'#F5F6FA');
    colors();
  }
  var saved=null; try{saved=localStorage.getItem('theme')}catch(e){}
  btn.addEventListener('click',function(){
    var t=root.getAttribute('data-theme')==='dark'?'light':'dark';
    try{localStorage.setItem('theme',t)}catch(e){}
    apply(t);
  });

  document.getElementById('year').textContent=new Date().getFullYear();

  var copy=document.getElementById('copy'), toast=document.getElementById('toast');
  copy.addEventListener('click',function(){
    var addr=document.getElementById('mail').textContent.trim();
    function done(m){toast.textContent=m;setTimeout(function(){toast.textContent=''},2200)}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(addr).then(function(){done('Email copied')},function(){done('Copy failed. Select the address above.')});
    }else{done('Copy failed. Select the address above.')}
  });

  /* Hero: points in embedding space. Three clusters, one per project. */
  var cv=document.getElementById('space'), ctx=cv.getContext('2d');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=0,H=0,dpr=1,pts=[],mouse={x:-9999,y:-9999},running=false,col={a:'#D9B56B',b:'#8B7CF6',c:'#C9CBDB',l:'#3A3F5E'};
  function colors(){
    var s=getComputedStyle(root);
    col.a=s.getPropertyValue('--gold').trim();col.b=s.getPropertyValue('--violet').trim();
    col.c=s.getPropertyValue('--ink-soft').trim();col.l=s.getPropertyValue('--line-strong').trim();
    if(reduce) draw();
  }
  function build(){
    var r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);
    W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    var wide=W>800, n=wide?96:44, cx=wide?[.5,.62,.9]:[.5,.8,.35], cy=wide?[.18,.88,.9]:[.78,.86,.92];
    pts=[];
    for(var i=0;i<n;i++){
      var k=i%3, ang=Math.random()*6.283, rad=Math.pow(Math.random(),.6)*(wide?95:60);
      var hx=cx[k]*W+Math.cos(ang)*rad, hy=cy[k]*H+Math.sin(ang)*rad*.8;
      pts.push({k:k,hx:hx,hy:hy,x:hx,y:hy,vx:0,vy:0,p:Math.random()*6.283,s:.4+Math.random()*.6});
    }
  }
  function step(t){
    for(var i=0;i<pts.length;i++){
      var p=pts[i], tx=p.hx+Math.cos(t/2600+p.p)*9*p.s, ty=p.hy+Math.sin(t/3100+p.p)*9*p.s;
      p.vx+=(tx-p.x)*.012;p.vy+=(ty-p.y)*.012;
      var dx=p.x-mouse.x, dy=p.y-mouse.y, d=Math.sqrt(dx*dx+dy*dy);
      if(d<150&&d>0.1){var f=(150-d)/150*1.1;p.vx+=dx/d*f;p.vy+=dy/d*f}
      p.vx*=.9;p.vy*=.9;p.x+=p.vx;p.y+=p.vy;
    }
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.lineWidth=1;
    for(var i=0;i<pts.length;i++){
      for(var j=i+1;j<pts.length;j++){
        var a=pts[i],b=pts[j];if(a.k!==b.k)continue;
        var dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;
        if(d<4900){ctx.globalAlpha=(1-d/4900)*.35;ctx.strokeStyle=col.l;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
    }
    for(var m=0;m<pts.length;m++){
      var q=pts[m];ctx.globalAlpha=.9;ctx.fillStyle=q.k===0?col.a:q.k===1?col.b:col.c;
      ctx.beginPath();ctx.arc(q.x,q.y,q.k===2?2:2.6,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function loop(t){if(!running)return;step(t);draw();requestAnimationFrame(loop)}
  build();colors();
  if(reduce){draw()}
  else{
    new IntersectionObserver(function(e){
      var on=e[0].isIntersecting;
      if(on&&!running){running=true;requestAnimationFrame(loop)}else if(!on){running=false}
    }).observe(cv);
    window.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top},{passive:true});
    window.addEventListener('pointerleave',function(){mouse.x=mouse.y=-9999});
  }
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){build();if(reduce)draw()},150)});

  if(saved==='light'||saved==='dark') apply(saved);
})();
