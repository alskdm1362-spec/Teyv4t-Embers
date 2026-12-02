#!/usr/bin/env python3
"""튜토리얼 대상 브라우저 검사 (v0.53 §4-1 · v0.54 §4-2). 최종 확인은 이 브라우저 검사다.

  node start.mjs                       # 다른 창에서 서버를 먼저 띄운다
  python3 tools/tutorial-targets.py    # 첫 원정 · 첫 클리어 튜토리얼을 실제 화면에서 끝까지 진행해 본다
  python3 tools/tutorial-targets.py --json out.json   # 결과 표를 파일로도 남긴다(구현 기록용)

첫 원정(TUTORIAL_TARGETS): QA 장면 네 개(전투 1장 · 파트너 전투 · 거점 · 로비)에서 시작해, 단계마다
  (1) 그 단계의 대상 선택자가 실제 화면에 보이는지, (2) 강조 구멍이 대상 수만큼 그려졌는지 확인하고
  (3) 구멍 가운데를 눌러(또는 「다음」) 다음 단계로 간다. 「free」는 적 체력을 1로 줄여 전투를 끝낸다.
  「partner-intro」는 옛 단계다(저장을 읽을 때 partner-select로 바뀐다) — 지나가지 않는 것이 맞다.
첫 클리어(FARM_STEPS): 원정 완주 장면에서 시작한다.
  가: 모든 단계에서 짚은 대상을 누른다.  나: 성유물 단계에서 아이콘을 누르지 않고 「확인」.
  다: 튜토리얼 비경에서 먼저 전멸 → 「pick」으로 돌아와 「다시 도전」 문구 → 다시 돌파해 끝까지.
  모든 갈래: 튜토리얼 비경 전투 화면에 「철수」 버튼이 없어야 한다.
어느 검사든 실패하면 종료 코드 1. 필요: python playwright(크로미움). 게임 코드는 건드리지 않고 QA 장면으로 시작한다.
"""
import json, sys, pathlib
URL = 'http://127.0.0.1:8080/?qa=1'
LOAD = "(async(name)=>{const F=await import('/qa-fixtures.js');window.postMessage({source:'embers-qa-controls',type:'load',state:F.qaFixture(name)},location.origin);})"

# ── 첫 원정 ──
FIRST = r"""async()=>{const {TUTORIAL_TARGETS}=await import('/tutorial-focus.js');const q=window.__embersQa,s=q.getState(),t=s.tutorial||{},step=t.active?t.step:null;
 const info={step,phase:s.phase};if(!step)return info;
 const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight;};
 const find=sel=>sel.startsWith('hand:')?[...document.querySelectorAll('.hand [data-card]')].find(el=>s.battle?.hand.find(c=>c.uid===el.dataset.card)?.key===sel.slice(5)):document.querySelector(sel);
 const sels=TUTORIAL_TARGETS[step]||[];info.targets=sels.map(sel=>[sel,vis(find(sel))]);
 const holes=[...document.querySelectorAll('#tutorial-focus .tutorial-holes rect')];info.holes=holes.length;
 if(step==='free'){for(const e of s.battle.enemies){e.hp=Math.min(e.hp,1);e.ward=0;e.hitWard=0;}const alive=s.battle.enemies.find(e=>e.hp>0);if(alive)for(const c of [...s.battle.hand]){s.battle.ap=9;if(q.run({type:'play',uid:c.uid,target:alive.id})!==false)break;}info.act='전투 끝내기';return info;}
 const next=document.querySelector('#tutorial-focus [data-action="tutorial-next"]');if(next){next.click();info.act='다음';return info;}
 const h=holes[0];if(!h){info.act='구멍 없음';return info;}const x=+h.getAttribute('x')+h.getAttribute('width')/2,y=+h.getAttribute('y')+h.getAttribute('height')/2;
 const el=document.elementFromPoint(x,y),t2=el?.closest('[data-action],[data-card],[data-enemy],[data-skill-card]');info.act=t2?(t2.dataset.action||(t2.dataset.card?'card':t2.dataset.enemy!=null?'enemy':'skill')):'없음';info.click=[x,y];return info;}"""
# 전투 · 보상 사이의 화면은 엔진 명령으로 넘긴다(튜토리얼 단계가 아닌 화면).
FIRST_GAP = r"""()=>{const q=window.__embersQa,s=q.getState();if(s.tutorial?.active&&s.phase==='battle')return 'battle';
 if(s.phase==='reward')q.run({type:'claimReward'});else if(s.phase==='cardReward'){const c=s.cardOffer.candidates[0];q.run({type:'pickCard',hero:c.owner,card:c.key});}else if(s.phase==='refine'){const c=s.upgradeOffer.candidates[0];q.run({type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
 return s.phase;}"""
FIRST_CHAPTERS = [('tutorial', '전투 1장'), ('partner', '파트너 전투'), ('tutorialBase', '거점 → 로비'), ('tutorialLobby', '로비 → 원정')]

def first_run(pg):
    seen, ok = {}, True
    for scene, label in FIRST_CHAPTERS:
        pg.goto(URL); pg.wait_for_timeout(1200); pg.evaluate(LOAD, scene); pg.wait_for_timeout(1500)
        last, stuck, steps = None, 0, []
        for _ in range(60):
            info = pg.evaluate(FIRST)
            step = info.get('step')
            if not step: break
            if step not in seen or not all(v for _, v in seen[step]['targets']) or seen[step]['holes'] < len(seen[step]['targets']):
                seen[step] = {'targets': info.get('targets', []), 'holes': info.get('holes', 0), 'scene': scene}
            if not steps or steps[-1] != step: steps.append(step)
            key = (step, info.get('act'))
            stuck = stuck + 1 if key == last else 0; last = key
            if stuck > 8: print(f"  [{label}] {step}에서 멈춤: {info}"); ok = False; break
            if info.get('click'):
                x, y = info['click']
                if step == 'defense-use':  # 대상 없는 카드는 위로 끌어 올려 쓴다(손패 포인터 조작)
                    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y - 180, steps=10); pg.mouse.up()
                else: pg.mouse.click(x, y)  # 구멍 가운데를 실제 마우스로 누른다
            pg.wait_for_timeout(900)
            if pg.evaluate("()=>window.__embersQa.getState().phase") != 'battle' and scene in ('tutorial', 'partner'):
                break
        print(f"  [{label}] 지나간 단계: {' → '.join(steps) or '없음'}")
    return ok, seen

# ── 첫 클리어 ──
FARM = r"""async(mode)=>{const {FARM_STEP_IDS}=await import('/engine.js');const q=window.__embersQa,s=q.getState();const ft=s.collection.farmTutorial;const ring=document.querySelector('#farm-coach .fc-ring');
 const id=ft?FARM_STEP_IDS[ft.step]:null;
 const info={step:ft?.step??null,id,done:!!ft?.done,retry:!!ft?.retry,title:document.querySelector('#farm-coach .fc-callout strong')?.textContent||null,text:document.querySelector('#farm-coach .fc-callout p')?.textContent||null};
 if(s.phase==='battle'){info.retreat=!!document.querySelector('[data-action="domain-retreat"]');
  if(mode.wipe&&!window.__wiped){s.shield=0;s.hp=1;for(const e of s.battle.enemies){e.atk=Math.max(e.atk||0,99);}q.run({type:'endTurn'});if(q.getState().lastDomainResult)window.__wiped=true;info.act='전멸 시도';return info;}
  for(const e of s.battle.enemies){e.hp=Math.min(e.hp,1);e.ward=0;e.hitWard=0;}const alive=s.battle.enemies.find(e=>e.hp>0);let played=false;if(alive)for(const c of [...s.battle.hand]){s.battle.ap=9;if(q.run({type:'play',uid:c.uid,target:alive.id})!==false){played=true;break;}}
  // 손에 칠 수 있는 카드가 없으면(전멸 뒤 다시 들어온 판 등) 턴을 넘겨 새 손패를 받는다 — 같은 자리에서 멈추지 않게.
  if(!played&&alive&&!q.busy?.())q.run({type:'endTurn'});info.act=played?'battle':'battle-endturn-'+s.battle.turn;return info;}
 if(s.phase==='lobby'&&s.mode==='route'&&document.querySelector('.domain-next [data-action="domain-advance"]')){}
 if(mode.skipIcon&&id==='loot'){const ok=document.querySelector('#overlay [data-action="domain-ack"]');if(ok){ok.click();info.act='확인(아이콘 안 누름)';return info;}}
 const next=document.querySelector('#farm-coach .fc-next');if(next){next.click();info.act='다음';return info;}
 if(!ring)return info;const x=+ring.getAttribute('x')+ring.getAttribute('width')/2,y=+ring.getAttribute('y')+ring.getAttribute('height')/2;const t=document.elementFromPoint(x,y)?.closest('[data-action]');info.act=t?t.dataset.action:'없음';if(t)t.click();return info;}"""
# 비경 중간 화면(다음 전투)은 그대로 누른다 — 여기에도 철수 버튼이 없어야 한다.
MID = r"""()=>{const b=document.querySelector('[data-action="domain-advance"]');if(!b)return null;const r=!!document.querySelector('[data-action="domain-retreat"]');b.click();return r;}"""

def farm(pg, mode):
    pg.goto(URL); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{window.__wiped=false;}")
    pg.evaluate(LOAD, 'ending'); pg.wait_for_timeout(1500)
    pg.click('[data-action="finish-expedition"]'); pg.wait_for_timeout(1000)
    seen, stuck, last, retreat, retry_text, wiped = {}, 0, None, [], None, False
    for _ in range(120):
        mid = pg.evaluate(MID)
        if mid is not None: retreat.append(mid); pg.wait_for_timeout(900); continue
        info = pg.evaluate(FARM, mode)
        if 'retreat' in info: retreat.append(info['retreat'])
        if info.get('retry') and info.get('title') == '다시 도전': retry_text = info.get('text')
        if info.get('act') == '전멸 시도': wiped = True
        if info.get('title'): seen.setdefault(info['id'], info['title'])
        if info.get('done'): return True, seen, retreat, retry_text, wiped
        key = (info.get('step'), info.get('act'))
        stuck = stuck + 1 if key == last else 0; last = key
        if stuck > 12: print(f"  단계 {info.get('id')}에서 멈춤: {info}"); return False, seen, retreat, retry_text, wiped
        pg.wait_for_timeout(1000)
    return False, seen, retreat, retry_text, wiped

def main():
    from playwright.sync_api import sync_playwright
    out = {'first': {}, 'farm': {}}
    ok = True
    with sync_playwright() as p:
        chrome = '/usr/bin/google-chrome' if pathlib.Path('/usr/bin/google-chrome').exists() else None
        b = p.chromium.launch(executable_path=chrome)
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        print('첫 원정 튜토리얼')
        done, seen = first_run(pg)
        targets = pg.evaluate("async()=>Object.keys((await import('/tutorial-focus.js')).TUTORIAL_TARGETS)")
        for step in targets:
            row = seen.get(step)
            if step == 'partner-intro':
                out['first'][step] = {'result': '옛 단계(읽을 때 partner-select로 바뀜)'}; continue
            if not row:
                print(f"  ✗ {step}: 지나가지 않음"); ok = False; out['first'][step] = {'result': '지나가지 않음'}; continue
            good = all(v for _, v in row['targets']) and (row['holes'] >= len(row['targets']) or step in ('cost', 'free'))
            ok = ok and good
            out['first'][step] = {'scene': row['scene'], 'targets': row['targets'], 'holes': row['holes'], 'result': '통과' if good else '실패'}
            print(f"  {'✓' if good else '✗'} {step}: 대상 {sum(1 for _, v in row['targets'] if v)}/{len(row['targets'])} · 구멍 {row['holes']} ({row['scene']})")
        ok = ok and done
        print('첫 클리어 튜토리얼')
        ids = pg.evaluate("async()=>(await import('/engine.js')).FARM_STEP_IDS")
        for name, mode in [('가: 아이콘 누름', {}), ('나: 아이콘 안 누르고 확인', {'skipIcon': True}), ('다: 전멸 → 다시 도전', {'wipe': True})]:
            done, seen, retreat, retry_text, wiped = farm(pg, mode)
            no_retreat = bool(retreat) and not any(retreat)
            good = done and no_retreat and (not mode.get('wipe') or (wiped and retry_text and '다시 도전' in retry_text))
            missing = [i for i in ids if i not in seen and i not in ('battle',)]
            print(f"  {'✓' if good else '✗'} {name}: {'끝까지' if done else '실패'} · 짚은 단계 {len(seen)}/{len(ids) - 1} · 철수 버튼 {'없음' if no_retreat else '있음!' if retreat else '확인 못 함'}"
                  + (f" · 전멸 후 문구 「{retry_text}」" if mode.get('wipe') else '') + (f" · 짚지 않은 단계 {missing}" if missing else ''))
            out['farm'][name] = {'done': done, 'steps_seen': len(seen), 'steps_total': len(ids) - 1, 'no_retreat': no_retreat, 'retry_text': retry_text, 'missing': missing, 'result': '통과' if good else '실패'}
            ok = ok and good
        b.close()
    if '--json' in sys.argv: pathlib.Path(sys.argv[sys.argv.index('--json') + 1]).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    print('결과:', '통과' if ok else '실패')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
