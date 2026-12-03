#!/usr/bin/env python3
"""가이드 스크린샷 촬영 (v0.47 §6).

  node start.mjs            # 다른 창에서 서버를 먼저 띄운다
  python3 tools/guide-shots.py            # 전부 다시 찍는다
  python3 tools/guide-shots.py raid-1 ap-2  # 이름을 준 화면만 다시 찍는다
  python3 tools/guide-shots.py --sheet docs/V054-GUIDE-SHEET.webp   # 찍지 않고 대조표만 다시 만든다

필요: python playwright(크로미움) · Pillow. 게임 코드는 건드리지 않고 QA 장면(dist/qa-fixtures.js)으로 화면을 고정해 찍는다.
규칙: 1280×720, 화면 후처리 끔, 튜토리얼 말풍선 숨김, 같은 시드(EMBR-QAQA). 강조 표시는 그림에 새기지 않는다(guide.js의 marks).
결과: dist/assets/guide/<이름>.webp  (이름은 guide.js GUIDE_SHOTS가 가리키는 것과 같아야 한다)
"""
import json, subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'dist' / 'assets' / 'guide'
URL = 'http://127.0.0.1:8080/?boot=0'  # v0.52 첫 화면 로딩은 건너뛴다
Q = "document.querySelector"
def click(sel): return f"{Q}('{sel}')?.click()"
def text(t, root='document'): return f"[...{root}.querySelectorAll('button,[role=button]')].find(b=>b.innerText.replace(/\\s+/g,' ').includes('{t}'))?.click()"
PERSON = [click('[data-action="lobby-personnel"]')]
def hero(h, tab): return PERSON + [click(f'[data-action="czn-hero"][data-hero="{h}"]'), click(f'[data-tab="{tab}"]')]
HEROES = ['lohen', 'durin', 'illuga', 'jahoda', 'kinich', 'lyney', 'cyno', 'citlali', 'ganyu', 'collei']

# (이름, 장면 식, 장면을 고친 뒤 저장하기 전에 돌릴 JS(s = 상태), 화면에서 차례로 돌릴 JS들)
SHOTS = [
 ('ap-1', "F.qaFixture('battle')", '', []),
 ('ap-2', "F.qaFixture('battle')", '', ['hover:.hand [data-card]']),
 ('hand-1', "F.qaFixture('battle')", "const d=s.battle.draw;while(s.battle.hand.length<10&&d.length)s.battle.hand.push(d.shift());", []),
 ('intent-2', "F.qaFixture('boss')", "const e=s.battle.enemies[0];e.mimic='lohen';e.intent.gimmick={tag:'의태',hero:'lohen',value:'-40%',text:'로엔을(를) 흉내 냈다. 로엔에게 받는 피해 -40%.'};", []),
 ('shield-1', "F.qaFixture('battle')", "s.shield=206;", []),
 ('shield-2', "F.qaFixture('battle')", "s.shield=120;", ['hover:.hand [data-card^="durin-d_guard"]']),
 ('scar-1', "F.qaFixture('battle')", "s.heroes.lohen.scar=150;s.heroes.durin.scar=90;s.heroes.illuga.scar=40;", []),
 ('scar-2', "F.qaFixture('injury')", '', [click('[data-action="status-hero"][data-hero="lohen"]')]),
 ('scar-3', "F.qaFixture('eyesLoss')", "s.heroes.lohen.body.rightArm=3;", []),  # v0.49: 결손 표현이 보이는 장면으로(2판: 눈 패치 + 비워진 팔과 절단면 띠)
 ('stress-2', "F.qaFixture('collapse')", '', []),
 ('support-1', "F.qaFixture('battle')", '', [click('[data-action="support"][data-hero="lohen"]')]),
 ('ultimate-1', "F.qaFixture('battle')", '', [click('[data-action="ultimate"][data-hero="lohen"]')]),
 ('ultimate-2', "F.qaFixture('battle',{hero:'kinich',pair:['lyney','cyno']})", '', [click('[data-action="ultimate"][data-hero="kinich"]')]),
 ('notation-1', "F.qaFixture('lobby')", '', hero('lohen', 'cards') + [click('.file-content [data-catalog-key="l_breach"]')]),
 ('keywords-1', "F.qaFixture('battle')", "s.battle.hand[1]={uid:'kw1',key:'j_reserve',owner:'durin'};s.battle.hand[1]=s.battle.draw.find(c=>c.key==='d_wave')||s.battle.hand[1];s.battle.hand.splice(1,0,{uid:'lf1',key:'l_frost',owner:'lohen'});", ['hover:.hand [data-card="lf1"]']),
 ('special-1', "F.qaFixture('lobby')", '', hero('lohen', 'cards') + [click('.file-content [data-catalog-key="l_pierce"]'), click('[data-action="related-view"]')]),
 ('branch-1', "F.qaFixture('refine')", '', [click('[data-action="upgrade-select"]')]),
 ('branch-2', "F.qaFixture('lobby')", '', hero('lohen', 'cards') + [click('.file-content [data-catalog-key="l_pierce"]'), text('전술 각성', f"{Q}('#overlay')")]),
 ('ember-1', "F.qaFixture('battle')", "s.battle.hand[0].epiphany=true;", []),
 ('ember-2', "F.qaFixture('battle')", "s.tutorial.active=false;s.battle.hand[0].epiphany=true;for(const e of s.battle.enemies){e.hp=e.maxHp=9000;}", ['tap:.hand [data-card]', 'tap:.enemy .sprite', 'void 0', 'void 0', 'void 0']),
 ('stats-1', "F.qaFixture('lobby')", '', hero('lohen', 'profile')),
 *[(f'hero-{h}-1', "F.qaFixture('lobby')", '', hero(h, 'cards')) for h in HEROES],
 *[(f'hero-{h}-2', "F.qaFixture('lobby')", '', hero(h, 'partner')) for h in HEROES],
 ('map-1', "F.qaFixture('travel')", '', []),
 ('map-2', "F.qaFixture('travel')", '', [click('[data-action="route"]')]),
 ('reward-1', "F.qaFixture('loot')", '', []),
 ('event-1', "F.qaFixture('event')", '', []),
 ('event-2', "F.qaFixture('eventPremium')", '', []),
 ('base-1', "F.qaFixture('base')", '', []),
 ('base-2', "F.qaFixture('camp')", '', []),
 # v0.54 §4-1: 1쪽 = 거점 상점(진열 5개), 1b쪽 = 정예 · 사건의 3택
 ('gear-1', "F.qaFixture('base')", '', [click('[data-action="shop"]')]),
 ('gear-1b', "F.qaFixture('gearOffer')", '', []),
 ('gear-2', "F.qaFixture('equipment')", '', []),
 ('escape-1', "F.qaFixture('lateBase')", '', []),
 ('escape-2', "F.qaFixture('lateBase')", '', [click('[data-action="escape-confirm"]')]),
 ('copy-1', "F.qaFixture('base')", '', [click('[data-action="shop"]'), text('카드 제거', f"{Q}('#overlay')")]),
 ('copy-2', "F.qaFixture('eventRemove')", '', []),
 ('formation-1', "F.qaFixture('formation')", '', [click('[data-action="new-expedition"]')]),
 ('formation-2', "F.qaFixture('formationFree')", '', [click('[data-action="new-expedition"]')]),
 ('records-1', "F.qaFixture('raid')", '', [click('[data-action="save-data"]')]),
 ('formation-3', "F.qaFixture('growth')", "const ids=Object.values(s.collection.saveData).map(l=>l[0]?.id).filter(Boolean);s.collection.presets[0]={saves:[ids[0]||null,ids[1]||null,ids[2]||null]};s.collection.presets[1]={saves:[ids[1]||null,null,null]};", [click('[data-action="lobby-formation"]')]),
 ('records-2', "F.qaFixture('growth')", "const l=s.collection.saveData.lohen;if(l[0]){l[0].fav=true;l[0].locked=true;}", [click('[data-action="save-data"]')]),
 ('domain-2', "F.qaFixture('growth')", "const ids=Object.values(s.collection.saveData).map(l=>l[0]?.id).filter(Boolean);s.collection.domainTeam=[ids[0]||null,ids[1]||null,null];", [click('[data-action="open-domain"]'), click('[data-action="domain-pick"][data-id="1"]')]),
 ('domain-3', "F.qaFixture('growth')", '', [click('[data-action="open-domain"]'), click('[data-action="domain-tab"][data-tab="idle"]')]),
 ('clear-1', "F.qaFixture('ending')", "s.runStats={};const v=[[4210,820,41],[2630,310,33],[980,2140,37]];s.party.forEach((id,i)=>{s.runStats[id]={dmg:v[i][0],block:v[i][1],cards:v[i][2]};});", []),
 ('clear-2', "F.qaFixture('domainResult')", '', [click('[data-action="clear-art"]')]),
 ('raid-1', "F.qaFixture('raidMid')", "const used=new Set(s.collection.raid.used||[]);const ids=Object.values(s.collection.saveData).map(l=>l.find(e=>!used.has(e.id))?.id).filter(Boolean);s.collection.raidTeam=[ids[0]||null,ids[1]||null,null];", [click('[data-action="open-raid"]')]),
 ('raid-2', "F.qaFixture('raidBattle')", '', []),
 ('artifacts-1', "F.qaFixture('growth')", '', hero('lohen', 'artifacts')),
 ('artifacts-2', "F.qaFixture('growth')", '', hero('lohen', 'artifacts') + [click('[data-action="art-slot"]'), click('[data-action="eq-melt"]'), click('[data-action="melt-auto"]'), click('.art-melt .art-cell.marked')]),  # v0.51: 분해는 성유물 장착 화면에서
 ('domain-1', "F.qaFixture('growth')", '', [click('[data-action="open-domain"]')]),
 ('potential-1', "F.qaFixture('growth')", '', hero('lohen', 'potential') + [click('[data-action="pot-node"][data-node="n5"]')]),
 ('ascension-1', "F.qaFixture('growth')", '', [click('[data-action="new-expedition"]')]),
 ('ascension-2', "F.qaFixture('growth')", "for(const e of Object.values(s.collection.saveData).flat())e.ascension=2;", [click('[data-action="open-raid"]')]),
 ('codex-1', "F.qaFixture('lobby')", "s.collection.codex=[...new Set([...(s.collection.codex||[]),'abyss-slime','abyss-tick','abyss-grub','abyss-worm','abyss-mantis','abyss-jelly','hound','wanderer','hunter','angler'])];", [click('[data-action="hub-menu"]'), text('도감')]),
 ('seed-1', None, '', [text('원정 시작')]),
 ('autosave-1', "F.qaFixture('lobby')", '', [click('[data-action="hub-menu"]'), text('설정'), text('저장', f"{Q}('#overlay')")]),
 ('transfer-3', "F.qaFixture('lobby')", '', [click('[data-action="hub-menu"]'), text('설정'), text('저장', f"{Q}('#overlay')"), text('코드', f"{Q}('#overlay')")]),
]
HIDE = "(()=>{const st=document.createElement('style');st.textContent='.clear-v52.cs-anim *{animation:none!important}.postfx-slot{display:none!important}.tutorial-focus,.tutorial-mask,.tutorial-bubble{display:none!important}*{caret-color:transparent!important}';document.head.append(st);})()"
READY = "Promise.all([...document.images].filter(i=>!i.complete).map(i=>new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,2500);}))).then(()=>document.fonts.ready).then(()=>1)"
SEED = 'EMBR-QAQA'

def capture(names):
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True); problems = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome' if pathlib.Path('/usr/bin/google-chrome').exists() else None, args=['--autoplay-policy=no-user-gesture-required'])
        pg = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for name, expr, pre, steps in SHOTS:
            if names and name not in names: continue
            pg.goto(URL); pg.wait_for_timeout(600)
            pg.evaluate("for(const k of Object.keys(localStorage))if(k.startsWith('teyvat-embers'))localStorage.removeItem(k)")
            if expr:
                pg.evaluate("(async()=>{const F=await import('/qa-fixtures.js');const S=await import('/save-seed.js');const s=" + expr + ";" + pre + ";s.collection.seed='" + SEED + "';S.saveStore(localStorage).write(S.packSave(s));return s.phase})()")
            pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(640, 300); pg.wait_for_timeout(900)
            if expr:
                pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.includes('이어하기'))?.click()"); pg.wait_for_timeout(2300)
            pg.evaluate(HIDE)
            for js in steps:  # 'hover:선택자' · 'tap:선택자'는 진짜 포인터로(손패는 포인터 이벤트로만 펼쳐진다), 나머지는 화면에서 돌리는 JS
                if js.startswith('hover:'): pg.hover(js[6:], force=True)
                elif js.startswith('tap:'): pg.click(js[4:], force=True)
                else: pg.evaluate('(()=>{' + js + '})()')
                pg.wait_for_timeout(1000)
            pg.evaluate(READY); pg.wait_for_timeout(500)
            # 찍기 전 확인: 디버그 문구, 빈 그림
            broken = pg.evaluate("[...document.images].filter(i=>i.offsetParent&&i.complete&&!i.naturalWidth).map(i=>i.src.split('/').slice(-2).join('/'))")
            if broken: problems.append(f'{name}: 그림을 못 불러옴 {broken[:3]}')
            if errs: problems.append(f'{name}: {errs[-1][:120]}'); errs.clear()
            tmp = OUT / (name + '.png'); pg.screenshot(path=str(tmp))
            Image.open(tmp).convert('RGB').save(OUT / (name + '.webp'), 'WEBP', quality=80, method=6); tmp.unlink()
            print('shot', name, flush=True)
        b.close()
    for x in problems: print('PROBLEM', x)

def sheet(path):
    """65쪽 전부를 한 장에: 쪽 제목 + 썸네일 + 강조 표시(대조표에만 그린다)."""
    data = json.loads(subprocess.run(['node', '-e', "import('" + (ROOT / 'dist/guide.js').as_uri() + "').then(m=>console.log(JSON.stringify(m.GUIDE.flatMap(c=>c.items.flatMap(it=>it.pages.map((p,i)=>({cat:c.name,id:it.id,title:it.title,n:i+1,of:it.pages.length,shot:p.shot,marks:p.marks,text:p.text.replace(/\\*\\*|<br>|`/g,' ').slice(0,44)})))))))"], capture_output=True, text=True).stdout)
    TW, TH, PAD, CAP, COLS = 384, 216, 10, 40, 8
    rows = (len(data) + COLS - 1) // COLS; W = COLS * (TW + PAD) + PAD; H = rows * (TH + CAP + PAD) + PAD + 36
    im = Image.new('RGB', (W, H), '#0b1119'); d = ImageDraw.Draw(im)
    def font(sz):
        for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/truetype/nanum/NanumGothic.ttf', 'C:/Windows/Fonts/malgun.ttf'):
            try: return ImageFont.truetype(f, sz)
            except Exception: pass
        return ImageFont.load_default()
    f1, f2 = font(13), font(11); d.text((PAD, 8), f'잔불 가이드 스크린샷 대조표 · {len(data)}쪽 · 원은 guide.js의 강조 표시(그림에는 새기지 않음)', fill='#e9d7a8', font=font(15))
    for i, pg in enumerate(data):
        x = PAD + (i % COLS) * (TW + PAD); y = 36 + PAD + (i // COLS) * (TH + CAP + PAD); f = OUT / f"{pg['shot']}.webp"
        if f.exists(): im.paste(Image.open(f).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y))
        else: d.rectangle([x, y, x + TW, y + TH], outline='#ff5f86'); d.text((x + 8, y + 8), '없음: ' + str(pg['shot']), fill='#ff5f86', font=f1)
        for m in pg['marks']:
            cx, cy = x + TW * m['x'] / 100, y + TH * m['y'] / 100; r = TW * m.get('r', 3) / 100
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline='#ffb347', width=2)
            if m['kind'] == 'tap': d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill='#ffb347')
        d.text((x, y + TH + 3), f"{pg['cat']} · {pg['title']} {pg['n']}/{pg['of']}  [{pg['shot']}]", fill='#ffffff', font=f1)
        d.text((x, y + TH + 21), pg['text'], fill='#9fb0b8', font=f2)
    im.save(path, quality=84) if str(path).endswith('.webp') else im.save(path); print('sheet', path, im.size)

if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--sheet']: sheet(args[1])
    else:
        capture(set(args)); sheet(str(ROOT / 'docs' / 'V054-GUIDE-SHEET.webp'))
