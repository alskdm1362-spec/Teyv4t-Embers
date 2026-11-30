#!/usr/bin/env python3
"""v0.49 §1-4 결손 글리치 무늬: 8칸짜리 가로 줄무늬 한 장을 만든다 (dist/assets/fx/loss-noise.webp).
무작위 가로 막대, 칸마다 배치가 다르다. 짙은 남색 바탕 + 청록 · 자홍 · 노랑 · 연보라(채도를 20%쯤 누른 값).
전투원 고유색 줄은 그림에 넣지 않고 CSS(.loss-patch::after)가 --accent로 얹는다.
usage: python3 tools/loss-noise.py [seed]"""
import random,sys,colorsys
from PIL import Image,ImageDraw
CELLS,W,H=8,192,224            # 한 칸 192×224 — 가장 큰 패치를 2배로 그려도 남는 크기
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 49
def mute(hex_,k=.8):
    r,g,b=[int(hex_[i:i+2],16)/255 for i in (1,3,5)];h,l,s=colorsys.rgb_to_hls(r,g,b);r,g,b=colorsys.hls_to_rgb(h,l,s*k);return tuple(round(c*255) for c in (r,g,b))
NAVY=(15,21,58);NAVY2=(22,30,78)
INK=[mute('#35d6dc'),mute('#e04bb8'),mute('#ead24a'),mute('#b3a2ee')]
WEIGHT=[4,3,2,3]
rng=random.Random(SEED);sheet=Image.new('RGB',(CELLS*W,H),NAVY);d=ImageDraw.Draw(sheet)
for c in range(CELLS):
    x0=c*W;y=0
    while y<H:
        h=rng.choice([5,6,6,7,8,8,10,12]);roll=rng.random()
        if roll<.3:pass                                    # 남색 그대로
        elif roll<.4:d.rectangle([x0,y,x0+W-1,y+h-1],fill=NAVY2)
        else:
            for _ in range(1 if rng.random()<.7 else 2):
                col=rng.choices(INK,WEIGHT)[0];w=int(W*rng.uniform(.28,1.0));x=rng.randint(-W//6,W-w+W//6)
                d.rectangle([x0+max(0,x),y,x0+min(W,x+w)-1,y+h-1],fill=col)
        y+=h
sheet.save('dist/assets/fx/loss-noise.webp',lossless=True,method=6);print(sheet.size)
