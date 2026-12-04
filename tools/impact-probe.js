// 1) 행동을 실제로 돌려 적에게 붙는 이펙트 호출(종류 · 옵션)을 모은다  2) 하나씩 깨끗한 화면에서 다시 틀며 대상 둘레의 밝기를 잰다.
window.__impact=async(action,speed=.25)=>{const Q=window.__embersQa,M=Q.motion;const calls=[];if(!M.__eff)M.__eff=M.effect.bind(M);
 M.effect=(kind,anchor,o={})=>{const p=M.__eff(kind,anchor,o);const en=anchor?.closest?.('[data-enemy]');if(en&&o.stage!=='far'&&kind!=='echo'&&kind!=='demo-common')calls.push({kind,o,enemy:en.dataset.enemy,index:o.index??0,repeat:!!o.repeat,aoeO:o.aoe&&o.index>0?{...o,index:0,echoFirst:true}:null});return p;};
 const st=Q.getState(),e=st.battle.enemies.find(e=>e.hp>0);const t0=performance.now();Q.run({...action,target:action.target||e?.id});
 await new Promise(r=>setTimeout(r,300));await new Promise(r=>{const f=()=>document.body.classList.contains('motion-busy')&&performance.now()-t0<12000?setTimeout(f,50):r();f();});M.effect=M.__eff;await new Promise(r=>setTimeout(r,900));
 const {installTimeWarp}=await import('./time-warp.js');const W=installTimeWarp(window);const out=[];
 for(const c of calls){const anchor=M.unit(document.querySelector(`[data-enemy="${c.enemy}"]`));if(!anchor)continue;M.vfx.clear?.();await new Promise(r=>setTimeout(r,120));
  W.begin(speed);const ts=[],vs=[];let on=true;const s0=performance.now();
  const sample=()=>{if(!on)return;const now=performance.now(),cs=[...document.querySelectorAll('canvas.battle-vfx, canvas.supplied-vfx, #bespoke-vfx, canvas.judgment-vfx')],a=anchor.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height*.5,R=Math.max(a.width,a.height)*.38;let v=0;
   for(const cv of cs){const r=cv.getBoundingClientRect();if(!r.width)continue;const k=cv.width/r.width,x0=Math.max(0,Math.round((cx-R-r.left)*k)),y0=Math.max(0,Math.round((cy-R-r.top)*k)),w=Math.min(cv.width-x0,Math.round(2*R*k)),h=Math.min(cv.height-y0,Math.round(2*R*k));if(w<2||h<2)continue;let d;try{d=cv.getContext('2d').getImageData(x0,y0,w,h).data;}catch{continue;}for(let i=0;i<d.length;i+=16)v+=(d[i]+d[i+1]+d[i+2])*d[i+3];}
   ts.push(now-s0);vs.push(v);requestAnimationFrame(sample);};
  requestAnimationFrame(sample);await M.__eff(c.kind,anchor,c.aoeO||c.o);await new Promise(r=>setTimeout(r,1400));on=false;W.end();
  const mx=Math.max(0,...vs);const i=vs.findIndex(v=>v>=mx*.5);let imp=null;if(i===0)imp=ts[0];else if(i>0){const a=vs[i-1],b=vs[i];imp=ts[i-1]+(ts[i]-ts[i-1])*((mx*.5-a)/Math.max(1,b-a));}
  out.push({kind:c.kind,index:c.index,repeat:c.repeat,impact:imp==null?null:Math.round(imp),max:mx,curve:ts.map((t,j)=>[Math.round(t),Math.round(vs[j]/Math.max(1,mx)*100)]).filter((_,j)=>j%2===0).slice(0,30)});}
 return JSON.stringify({calls:out,floats:[]});};
1;
