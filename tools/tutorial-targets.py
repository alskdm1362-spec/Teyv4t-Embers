#!/usr/bin/env python3
"""튜토리얼 대상 실제 화면 확인 (v0.53 §4-1).

  node start.mjs                       # 다른 창에서 서버를 먼저 띄운다
  python3 tools/tutorial-targets.py    # 첫 클리어 튜토리얼 17단계를 두 갈래로 끝까지 진행해 본다

- 갈래 가: 모든 단계에서 짚은 대상을 누른다(성유물 아이콘도 누름).
- 갈래 나: 성유물 단계에서 아이콘을 누르지 않고 「확인」을 누른다(그 단계와 다음 단계를 함께 넘겨야 한다).
- 각 단계에서 코치가 대상을 짚었는지(강조 고리가 생겼는지)와 끝까지 갔는지를 출력한다. 어느 단계든 대상을 못 찾고 멈추면 종료 코드 1.
- 첫 원정 튜토리얼(TUTORIAL_TARGETS)은 tests/tutorial-targets.test.mjs가 QA 장면 · app.js 소스로 본다.
필요: python playwright(크로미움). 게임 코드는 건드리지 않고 QA 장면(dist/qa-fixtures.js)으로 시작한다.
"""
import json, sys, pathlib
URL = 'http://127.0.0.1:8080/?qa=1'
STEP = r"""(skipIcon)=>{const s=window.__embersQa.getState();const ft=s.collection.farmTutorial;const ring=document.querySelector('#farm-coach .fc-ring');
 const info={step:ft?.step??null,done:!!ft?.done,title:document.querySelector('#farm-coach .fc-callout strong')?.textContent||null};
 if(s.phase==='battle'){for(const e of s.battle.enemies){e.hp=Math.min(e.hp,1);e.ward=0;e.hitWard=0;}const alive=s.battle.enemies.find(e=>e.hp>0);if(alive)for(const c of [...s.battle.hand]){s.battle.ap=9;if(window.__embersQa.run({type:'play',uid:c.uid,target:alive.id})!==false)break;}info.act='battle';return info;}
 if(skipIcon&&ft?.step===7){const ok=document.querySelector('#overlay [data-action="domain-ack"]');if(ok){ok.click();info.act='확인(아이콘 안 누름)';return info;}}
 const next=document.querySelector('#farm-coach .fc-next');if(next){next.click();info.act='다음';return info;}
 if(!ring)return info;const x=+ring.getAttribute('x')+ring.getAttribute('width')/2,y=+ring.getAttribute('y')+ring.getAttribute('height')/2;const t=document.elementFromPoint(x,y)?.closest('[data-action]');info.act=t?t.dataset.action:'없음';if(t)t.click();return info;}"""

def run(pg, skip_icon):
    pg.goto(URL); pg.wait_for_timeout(1500)
    pg.evaluate("(async()=>{const F=await import('/qa-fixtures.js');window.postMessage({source:'embers-qa-controls',type:'load',state:F.qaFixture('ending')},location.origin);})()")
    pg.wait_for_timeout(1500); pg.click('[data-action="finish-expedition"]'); pg.wait_for_timeout(1000)
    seen, stuck, last = {}, 0, None
    for _ in range(80):
        info = pg.evaluate(STEP, skip_icon)
        if info.get('title'): seen.setdefault(info['step'], info['title'])
        if info.get('done'): return True, seen
        stuck = stuck + 1 if (info.get('step'), info.get('act')) == last else 0
        last = (info.get('step'), info.get('act'))
        if stuck > 12: print(f"  단계 {info.get('step')}에서 멈춤: {info}"); return False, seen
        pg.wait_for_timeout(1100)
    return False, seen

def main():
    from playwright.sync_api import sync_playwright
    ok = True
    with sync_playwright() as p:
        chrome = '/usr/bin/google-chrome' if pathlib.Path('/usr/bin/google-chrome').exists() else None
        b = p.chromium.launch(executable_path=chrome)
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        for name, skip in [('가: 아이콘 누름', False), ('나: 아이콘 안 누르고 확인', True)]:
            done, seen = run(pg, skip)
            print(f"갈래 {name}: {'끝까지 진행' if done else '실패'} · 짚은 단계 {sorted(seen)}")
            ok = ok and done
        b.close()
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
