// dist/layout-tuning.js의 데이터 블록(<layout-data> … </layout-data>)을 다시 쓰는 공용 도구.
// tools/apply-layout.mjs(나모 님이 보낸 배치 수정 반영)가 쓴다. 숫자는 받은 값 그대로 적는다.
import fs from 'node:fs';
const OPEN='/* <layout-data> — tools/apply-layout.mjs가 이 블록을 다시 씁니다. 손으로 고쳐도 됩니다. */',CLOSE='/* </layout-data> */';
const one=v=>JSON.stringify(v);
const perHero=(name,obj,inner)=>`export const ${name}={\n${Object.entries(obj).map(([id,v])=>` ${id}:${inner(v)}`).join(',\n')}\n};`;
export function formatLayoutData({SPRITE_TUNE,SPRITE_NUDGE,LOSS_BOXES,CUTIN_ART,CAMERA_TRACKS={},FX_TUNE={}}){
 return [OPEN,
  '// 전투 스프라이트: foot = 발 x(그림 너비 대비 0~1) · scale = 그림 배율(446px 캔버스 대비) · y = 세로 보정(게임 px, 아래가 +)',
  perHero('SPRITE_TUNE',SPRITE_TUNE,v=>`{\n${Object.entries(v).map(([p,t])=>`  ${p}:${one(t)}`).join(',\n')}}`),
  '// 자리 좌우 보정(전투원 칸 너비 대비). 나모 님 지시(2026-11-28): 야호다 오른쪽, 리니 · 사이노 왼쪽.',
  `export const SPRITE_NUDGE=${one(SPRITE_NUDGE)};`,
  '// 결손 표현: [전투원][자세][부위]. x · y는 사각형 중심, 모두 "그려진 그림" 기준 %, r은 회전(도).',
  '//  눈 = 글리치 패치 {x,y,w,h,r}. 팔다리 = 마스크로 비우는 사각형 + 절단면 띠 {x,y,w,h,r, joint, alpha, feather, band, gap, frags}',
  '//  (joint: 몸과 이어지는 짧은 변 — a 위쪽 / b 아래쪽(회전 전 기준) · alpha 0~0.5 · feather/band/gap은 % · frags 0~3개).',
  '//  팔다리 칸이 없는 자세는 idle 값을 임시로 쓴다(편집 모드의 「임시값 자세」).',
  perHero('LOSS_BOXES',LOSS_BOXES,v=>`{\n${Object.entries(v).map(([p,parts])=>`  ${p}:{${Object.entries(parts).map(([k,b])=>`${k}:${one(b)}`).join(',')}}`).join(',\n')}}`),
  '// 컷인 그림: [전투원][컷인 종류] = {x,y,zoom}. x · y는 그림 상자 대비 %, 없으면 CSS 기본 위치(0 · 0 · 1).',
  perHero('CUTIN_ART',CUTIN_ART,v=>`{${Object.entries(v).map(([k,b])=>`'${k}':${one(b)}`).join(',')}}`),
  '// v0.50 §1 필살기 카메라 트랙: [전투원] = {curve, keys:[{at, ms, zoom, focus, dx, dy, ease, follow}]} (ult-camera.js 참고). 통째로 한 값이다.',
  perHero('CAMERA_TRACKS',CAMERA_TRACKS,v=>v?`{"curve":${v.curve!==false},"keys":[\n${(v.keys||[]).map(k=>'   '+one(k)).join(',\n')}]}`:'null'),
  '// v0.50 §3-4 이펙트 시작 위치: [카드키 | 전투원_ult | 전투원_support] = {at?, dx?, dy?}. 비어 있으면 원래 자리. dx · dy는 게임 px(카메라 이전).',
  `export const FX_TUNE=${one(FX_TUNE)};`,
  CLOSE].join('\n');
}
export function writeLayoutData(file,data){const src=fs.readFileSync(file,'utf8'),a=src.indexOf(OPEN),b=src.indexOf(CLOSE);if(a<0||b<0)throw new Error('layout-data 블록을 찾지 못했습니다: '+file);fs.writeFileSync(file,src.slice(0,a)+formatLayoutData(data)+src.slice(b+CLOSE.length));}
