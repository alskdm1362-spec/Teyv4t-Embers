// v0.50 §3-1 연출 타임라인의 「느리게 · 멈춤 · 한 프레임」 — 편집 모드(?qa=1&edit=1)에서만 쓴다. 본편에는 불러오지 않는다.
// 게임의 연출은 performance.now · requestAnimationFrame · setTimeout · 웹 애니메이션(WAAPI · CSS 애니메이션)으로 시간을 잰다.
// 켜 있는 동안 이 넷을 「가상 시계」에 묶는다: 가상 시계가 0.25배로 가면 이펙트 · 움직임 · 기다림이 모두 0.25배로, 멈추면 모두 멈춘다.
// 소리는 묶지 않는다(편집 모드는 소리를 끈 채 쓰는 것을 권함).
export function installTimeWarp(win=window){
 if(win.__timeWarp)return win.__timeWarp;
 const perf=win.performance,real={now:perf.now.bind(perf),raf:win.requestAnimationFrame.bind(win),setTimeout:win.setTimeout.bind(win),clearTimeout:win.clearTimeout.bind(win),animate:win.Element.prototype.animate};
 const W={on:false,speed:1,paused:false,base:0,vbase:0,timers:new Map(),seq:2e9,ticking:false,listeners:new Set()};
 const vnow=()=>W.on?W.vbase+(W.paused?0:(real.now()-W.base)*W.speed):real.now();
 const rebase=()=>{W.vbase=vnow();W.base=real.now();};
 perf.now=()=>vnow();
 win.requestAnimationFrame=cb=>real.raf(t=>cb(W.on?vnow():t));
 win.setTimeout=(fn,ms=0,...args)=>{if(!W.on)return real.setTimeout(fn,ms,...args);const id=W.seq++;W.timers.set(id,{due:vnow()+Math.max(0,+ms||0),fn,args});tick();return id;};
 win.clearTimeout=id=>{if(W.timers.has(id))W.timers.delete(id);else real.clearTimeout(id);};
 win.Element.prototype.animate=function(...a){const anim=real.animate.apply(this,a);if(W.on)try{anim.playbackRate=W.paused?0:W.speed;}catch{}return anim;};
 const rateAll=()=>{if(!W.on)return;const r=W.paused?0:W.speed;for(const a of win.document.getAnimations())if(a.playbackRate!==r)try{a.playbackRate=r;}catch{}};
 const fire=()=>{const t=vnow();for(const [id,x] of [...W.timers].sort((p,q)=>p[1].due-q[1].due)){if(x.due>t)break;W.timers.delete(id);try{typeof x.fn==='function'?x.fn(...x.args):0;}catch(e){console.error(e);}}};
 function tick(){if(W.ticking||!W.on)return;W.ticking=true;real.raf(function loop(){if(!W.on){W.ticking=false;return;}fire();rateAll();for(const f of W.listeners)f(vnow());real.raf(loop);});}
 const api={
  get on(){return W.on;},get speed(){return W.speed;},get paused(){return W.paused;},now:vnow,
  /** 켜기: 지금부터 setTimeout · 애니메이션이 가상 시계를 따른다. */
  begin(speed=W.speed){if(W.on)return api.setSpeed(speed);W.speed=speed;W.paused=false;W.base=real.now();W.vbase=W.base;W.on=true;tick();rateAll();return api;},
  /** 끄기: 남은 기다림은 진짜 타이머로 넘기고, 애니메이션 속도를 1로. 가상 시계는 진짜 시계로 돌아간다. */
  end(){if(!W.on)return api;const t=vnow();W.on=false;for(const [,x] of W.timers)real.setTimeout(x.fn,Math.max(0,x.due-t),...x.args);W.timers.clear();for(const a of win.document.getAnimations())try{a.playbackRate=1;}catch{}return api;},
  setSpeed(s){rebase();W.speed=Math.max(.01,+s||1);rateAll();return api;},
  pause(){if(!W.on||W.paused)return api;rebase();W.paused=true;rateAll();return api;},
  resume(){if(!W.on||!W.paused)return api;W.base=real.now();W.paused=false;rateAll();return api;},
  /** 멈춘 채로 한 프레임(ms) 앞으로: 가상 시계 · 애니메이션 · 기다림이 함께 간다. */
  step(ms=1000/60){if(!W.on)return api;if(!W.paused)api.pause();W.vbase+=ms;for(const a of win.document.getAnimations())try{if(a.currentTime!=null)a.currentTime=+a.currentTime+ms;}catch{}fire();return api;},
  onTick(f){W.listeners.add(f);return ()=>W.listeners.delete(f);},
  real};
 win.__timeWarp=api;return api;
}
