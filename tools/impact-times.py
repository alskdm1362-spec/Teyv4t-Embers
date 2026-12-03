#!/usr/bin/env python3
"""타격 판정 순간 재기 (v0.50 후속).

  node start.mjs                      # 다른 창에서 서버를 먼저 띄운다
  python3 tools/impact-times.py       # 전부 다시 재서 dist/impact-times.js를 새로 쓴다
  python3 tools/impact-times.py lohen kinich   # 이 전투원들만 다시 잰다(나머지는 지금 값 유지)

데미지 숫자 · 타격음 · 흔들림 · 빛무리 · 카메라의 「타격」은 이펙트가 적에게 닿는 순간에 맞춘다.
그 순간을 이펙트마다 잰 표가 dist/impact-times.js다. 이펙트(모양 · 시간 · 날아가는 길)를 바꾸면 그 카드를 다시 잰다.
재는 법(tools/impact-probe.js): QA 전투에서 카드 · 필살기 · 지원을 실제로 돌려 적에게 붙는 이펙트 호출을 모은 뒤,
하나씩 깨끗한 화면에서 0.25배로 다시 틀며 대상 둘레(그림 크기의 0.38배 반지름)의 이펙트 캔버스 밝기를 프레임마다 더한다.
밝기가 그 이펙트 최대의 절반을 처음 넘는 때 = 닿은 순간(앞뒤 프레임 사이는 직선으로 보간).
필요: python playwright(크로미움). 1280×720, 같은 시드.
"""
import json, sys, pathlib, re
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'dist' / 'impact-times.js'
URL = 'http://127.0.0.1:8080/?qa=1'
PROBE = (ROOT / 'tools' / 'impact-probe.js').read_text(encoding='utf8')
HEROES = ['lohen', 'durin', 'illuga', 'jahoda', 'kinich', 'lyney', 'cyno', 'citlali', 'ganyu', 'collei']
FILL = ['lohen', 'durin', 'illuga', 'jahoda']

def fx_keys(page):
    return page.evaluate("import('./layout-tuning.js').then(m=>JSON.parse(JSON.stringify(m.FX_KEYS)))")

def scene(page, hero, key):
    others = [x for x in FILL if x != hero][:2]
    js = """async([hero,others,key])=>{const F=await import('./qa-fixtures.js');const s=F.qaFixture('battle');s.node=8;s.mode='expedition';s.support=6;s.party=[hero,...others];
     for(const id of s.party){const x=s.heroes[id];if(x){x.breakdown=null;x.retired=false;x.lost=0;}}
     Object.assign(s.battle,{ultimates:{},supportUsed:false,ap:9,chooseDiscard:null,pickDraw:null,modeSwitched:false,modeLeft:1});
     for(const e of s.battle.enemies){e.maxHp=99999;e.hp=99999;e.shield=0;}
     s.battle.hand=[{owner:hero,key,uid:'m-'+key}];window.postMessage({source:'embers-qa-controls',type:'load',state:s},'*');return 1;}"""
    page.evaluate(js, [hero, others, key]); page.wait_for_timeout(900)

def table(results):
    out = {}
    for fk, calls in results.items():
        i, r = {}, {}
        for c in calls:
            if c['impact'] is None: continue
            (r if c['repeat'] else i).setdefault(c['index'], c['impact'])
        def lst(d):
            if not d: return []
            n = max(d) + 1; v = []; last = d[min(d)]
            for k in range(n): last = d.get(k, last); v.append(last)
            return v
        e = {}
        if i: e['i'] = lst(i)
        if r: e['r'] = lst(r)
        if e: out[fk] = e
    return out

def current():
    m = re.search(r'IMPACT_MS=Object\.freeze\((\{.*?\})\);', OUT.read_text(encoding='utf8'), re.S)
    return json.loads(m.group(1)) if m else {}

def write(tab):
    body = ',\n'.join(f' {json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in tab.items())
    OUT.write_text(
        "// 타격 판정 순간: 이펙트가 적에게 닿는 때 (이펙트 시작부터 ms, 보통 속도). tools/impact-times.py가 잰 값 — 손으로 고치지 말고 다시 잰다.\n"
        "// i: 타격 순서(index)별, r: 같은 적을 다시 때리는 타격(repeat). 표에 없으면 IMPACT_FALLBACK.\n"
        "export const IMPACT_FALLBACK=90;\n"
        "export const IMPACT_MS=Object.freeze({\n" + body + "\n});\n"
        "export function impactMs(fxKey,{index=0,repeat=false}={}){const e=IMPACT_MS[fxKey],l=e&&(repeat?e.r:e.i);if(!l?.length)return IMPACT_FALLBACK;return l[Math.min(index,l.length-1)]??IMPACT_FALLBACK;}\n",
        encoding='utf8')

def main():
    heroes = [h for h in sys.argv[1:] if h in HEROES] or HEROES
    tab = current() if sys.argv[1:] else {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={'width': 1280, 'height': 720})
        page.goto(URL); page.wait_for_timeout(2500)
        page.evaluate("localStorage.setItem('teyvat-embers-qa-settings',JSON.stringify({volume:0,music:0,sfx:0,glow:.85,postfx:false,camera:true}))")
        page.reload(); page.wait_for_timeout(2500)
        keys = fx_keys(page); res = {}
        for h in heroes:
            for k in keys[h]:
                for fk in [x for x in tab if x == k]: tab.pop(fk)
                scene(page, h, k)
                act = {'type': 'ultimate', 'hero': h} if k.endswith('_ult') else {'type': 'support', 'hero': h} if k.endswith('_support') else {'type': 'play', 'uid': 'm-' + k, '_owner': h}
                page.evaluate(PROBE)
                d = json.loads(page.evaluate(f"window.__impact({json.dumps(act)})"))
                res[k] = d['calls']
                print(h, k, [(c['kind'], c['index'], c['repeat'], c['impact']) for c in d['calls']], flush=True)
        b.close()
    tab.update(table(res)); write(dict(sorted(tab.items())))
    print('썼음', OUT.relative_to(ROOT), len(tab), '칸')

if __name__ == '__main__':
    main()
