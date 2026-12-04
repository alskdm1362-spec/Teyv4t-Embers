#!/usr/bin/env python3
"""데모 이펙트마다 「키울 때의 중심 높이」 재기 (v0.57 §1).

  node start.mjs                    # 다른 창에서 서버를 먼저 띄운다
  python3 tools/vfx-pivots.py       # dist/vfx-pivots.js를 다시 쓴다

이펙트를 2.5배로 키울 때 과녁 발밑을 중심으로 키우면 몸에 맞는 이펙트가 머리 위로 뜨고,
가슴을 중심으로 키우면 땅에 닿는 이펙트(충격파 · 흙먼지)가 발밑 아래로 가라앉는다.
그래서 이펙트마다 한 바퀴(1.6초) 동안 그려진 픽셀의 밝기(알파) 가중 평균 높이를 재서 그 높이를 중심으로 키운다.
값은 데모 단위(과녁 원점 0, 머리 -62 · 가슴 -22 · 땅 +70)이고 머리~땅 사이로 자른다.
이펙트 그림을 바꾸면 다시 잰다. tests/v57.test.mjs가 모든 데모 이름에 값이 있는지 본다.
"""
import json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'dist' / 'vfx-pivots.js'

MEASURE = """async()=>{const D=await import('./vfx-demo.js'),K=await import('./vfx-kit.js');K.KIT.sky=null;K.KIT.top=null;
 const W=1400,H=1400,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{willReadFrequently:true}),s=2/D.DEMO_S,OX=W/2,OY=H*.62,out={};
 for(const name of D.DEMO_NAMES){const e=D.demoEffect(name,null,{grow:1}),S=s*D.DEMO_S,oy=OY-K.GY(S);let sw=0,sy=0;
  for(let t=0;t<=D.DEMO_LOOP;t+=1/30){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.translate(OX,OY);try{e.draw(c,t,s);}catch(err){}
   const d=c.getImageData(0,0,W,H).data;for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){const a=d[(y*W+x)*4+3];if(a>8){sw+=a;sy+=a*(y-oy)/S;}}}
  const v=sw?sy/sw:-22;out[name]=Math.round(Math.max(K.HEAD,Math.min(K.GY(1),v)));}
 return out;}"""

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.goto('http://127.0.0.1:8080/vfx-lab.html'); pg.wait_for_timeout(1200)
        tab = pg.evaluate(MEASURE); b.close()
    body = ',\n'.join(f' {k}:{v}' for k, v in tab.items())
    OUT.write_text('// v0.57 tools/vfx-pivots.py가 쓴다 — 손으로 고치지 말 것. 데모 이펙트를 키울 때의 중심 높이(데모 단위: 원점 0 · 머리 -62 · 가슴 -22 · 땅 +70).\n'
                   '// 한 바퀴 동안 그려진 픽셀의 알파 가중 평균 높이. 이 높이는 그대로 두고 둘레만 커진다.\n'
                   f'export const DEMO_PIVOT=Object.freeze({{\n{body}\n}});\n', encoding='utf-8')
    print(len(tab), 'pivots →', OUT.relative_to(ROOT)); print(json.dumps(tab, ensure_ascii=False))

if __name__ == '__main__':
    main()
