#!/usr/bin/env python3
"""적 동작 · 파트너 패시브 추가타의 타격 순간 재기 (v0.56 §7 · §8).

  node start.mjs                         # 다른 창에서 서버를 먼저 띄운다
  python3 tools/enemy-impact-times.py    # dist/impact-times.js의 "enemy:<동작 이름>" · "echo:<추가타>" 칸만 다시 쓴다

적 동작 이펙트(vfx-demo.js ENEMY_FX)를 아군 하나에 0.25배로 틀며, 과녁(아군) 둘레의 이펙트 캔버스 밝기가
그 이펙트 최대의 절반을 처음 넘는 때를 닿은 순간으로 잰다(tools/impact-times.py와 같은 방법). 40ms 아래로 잡히면(처음부터 과녁에 있는 이펙트) 90ms.
motion.js enemyStep이 이 값만큼 기다린 뒤 피해 숫자 · 흔들림 · 맞는 자세를 보인다. 추가타(echo)는 적 하나에 틀어 그 적 둘레를 잰다.
"""
import json, pathlib, importlib.util
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('impact_times', ROOT / 'tools' / 'impact-times.py')
IT = importlib.util.module_from_spec(spec); spec.loader.exec_module(IT)

PROBE = """async([kind,name,speed])=>{const Q=window.__embersQa,M=Q.motion;const {installTimeWarp}=await import('./time-warp.js');const W=installTimeWarp(window);
 const ally=kind==='echo'?document.querySelector('[data-enemy]'):document.querySelector('.fighter[data-ally]'),anchor=M.unit(ally);M.vfx.clear?.();await new Promise(r=>setTimeout(r,120));
 W.begin(speed);const ts=[],vs=[];let on=true;const s0=performance.now();
 const sample=()=>{if(!on)return;const now=performance.now(),cs=[...document.querySelectorAll('canvas.battle-vfx')],a=anchor.getBoundingClientRect(),fx=parseFloat(getComputedStyle(anchor).getPropertyValue('--foot-x'))||.5,cx=kind==='echo'?a.left+a.width/2:a.left+a.width*fx,cy=kind==='echo'?a.top+a.height*.5:a.bottom-a.height*.3,R=kind==='echo'?Math.max(a.width,a.height)*.38:a.width*.3;let v=0;
  for(const cv of cs){const r=cv.getBoundingClientRect();if(!r.width)continue;const k=cv.width/r.width,x0=Math.max(0,Math.round((cx-R-r.left)*k)),y0=Math.max(0,Math.round((cy-R-r.top)*k)),w=Math.min(cv.width-x0,Math.round(2*R*k)),h=Math.min(cv.height-y0,Math.round(2*R*k));if(w<2||h<2)continue;const d=cv.getContext('2d').getImageData(x0,y0,w,h).data;for(let i=0;i<d.length;i+=16)v+=(d[i]+d[i+1]+d[i+2])*d[i+3];}
  ts.push(now-s0);vs.push(v);requestAnimationFrame(sample);};
 requestAnimationFrame(sample);const o=kind==='echo'?{echo:name,echoFirst:true}:{action:name};await (M.__eff?M.__eff(kind,anchor,o):M.effect(kind,anchor,o));await new Promise(r=>setTimeout(r,1600));on=false;W.end();
 const mx=Math.max(0,...vs);const i=vs.findIndex(v=>v>=mx*.5);let imp=null;if(i===0)imp=ts[0];else if(i>0){const a=vs[i-1],b=vs[i];imp=ts[i-1]+(ts[i]-ts[i-1])*((mx*.5-a)/Math.max(1,b-a));}
 return imp==null?null:Math.round(imp);}"""

def main():
    tab = IT.current()
    with sync_playwright() as p:
        b = p.chromium.launch(); page = b.new_page(viewport={'width': 1280, 'height': 720})
        page.goto(IT.URL); page.wait_for_timeout(2500)
        page.evaluate("localStorage.setItem('teyvat-embers-qa-settings',JSON.stringify({volume:0,music:0,sfx:0,glow:.85,postfx:false,camera:true}))")
        page.reload(); page.wait_for_timeout(2500)
        IT.scene(page, 'lohen', 'l_strike')
        names = page.evaluate("import('./vfx-demo.js').then(m=>Object.keys(m.ENEMY_FX))")
        echoes = page.evaluate("import('./vfx-demo.js').then(m=>Object.keys(m.ECHO_FX))")
        for kind, prefix, lst in (('demo-enemy', 'enemy:', names), ('echo', 'echo:', echoes)):
            for n in lst:
                ms = page.evaluate(PROBE, [kind, n, .25])
                print(prefix + n, ms, flush=True)
                # 과녁 둘레가 처음부터 밝은 이펙트(이빨이 맞물림 · 자기 강화 · 발밑 불)는 절반 밝기가 0~수 ms에 잡힌다 — 그때는 기본 90ms(IMPACT_FALLBACK)
                if ms is not None: tab[prefix + n] = {'i': [ms if ms >= 40 else 90]}
        b.close()
    IT.write(dict(sorted(tab.items()))); print('썼음', len(tab), '칸')

if __name__ == '__main__':
    main()
