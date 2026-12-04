// v0.49 §2-0: 나모 님이 배치 편집 모드(?qa=1&edit=1)로 끌어 고치는 값을 한곳에 모았다.
// 기존 파일(cast-art.js · app.js · motion.js)은 여기서 읽어 간다. 편집 모드와 내보내기는 아래 등록부(TUNABLES)만 본다.
// 받은 수정은 node tools/apply-layout.mjs <붙여 넣은 글 또는 json> 으로 같은 키에 그대로 반영한다(docs/V049-GLITCH-EDIT.md).
/* <layout-data> — tools/apply-layout.mjs가 이 블록을 다시 씁니다. 손으로 고쳐도 됩니다. */
// 전투 스프라이트: foot = 발 x(그림 너비 대비 0~1) · scale = 그림 배율(446px 캔버스 대비) · y = 세로 보정(게임 px, 아래가 +)
export const SPRITE_TUNE={
 lohen:{
  idle:{"foot":0.431,"scale":1.6786,"y":0},
  attack1:{"foot":0.431,"scale":1.6786,"y":0},
  attack2:{"foot":0.431,"scale":1.6786,"y":0},
  attack3:{"foot":0.431,"scale":1.6786,"y":0},
  attack4:{"foot":0.431,"scale":1.6786,"y":0},
  guard:{"foot":0.431,"scale":1.6786,"y":0},
  guard2:{"foot":0.431,"scale":1.6786,"y":0},
  collapse:{"foot":0.431,"scale":1.6786,"y":0}},
 durin:{
  idle:{"foot":0.514,"scale":1.6786,"y":0},
  attack1:{"foot":0.514,"scale":1.6786,"y":0},
  attack2:{"foot":0.514,"scale":1.6786,"y":0},
  attack3:{"foot":0.514,"scale":1.6786,"y":0},
  attack4:{"foot":0.514,"scale":1.6786,"y":0},
  attack5:{"foot":0.514,"scale":1.6786,"y":0},
  guard:{"foot":0.514,"scale":1.6786,"y":0},
  guard2:{"foot":0.514,"scale":1.6786,"y":0},
  collapse:{"foot":0.514,"scale":1.6786,"y":0}},
 illuga:{
  idle:{"foot":0.51,"scale":1.6786,"y":0},
  attack1:{"foot":0.51,"scale":1.6786,"y":0},
  attack2:{"foot":0.51,"scale":1.6786,"y":0},
  buff:{"foot":0.51,"scale":1.6786,"y":0},
  buff2:{"foot":0.51,"scale":1.6786,"y":0},
  buff3:{"foot":0.51,"scale":1.6786,"y":0},
  guard:{"foot":0.51,"scale":1.6786,"y":0},
  guard2:{"foot":0.51,"scale":1.6786,"y":0},
  collapse:{"foot":0.51,"scale":1.6786,"y":0}},
 jahoda:{
  idle:{"foot":0.446,"scale":1.3812,"y":0},
  attack1:{"foot":0.51,"scale":1.0359,"y":0},
  attack2:{"foot":0.515,"scale":1.1255,"y":0},
  buff:{"foot":0.507,"scale":0.9305,"y":0},
  draw:{"foot":0.501,"scale":0.9754,"y":0},
  guard:{"foot":0.362,"scale":1.1794,"y":0},
  collapse:{"foot":0.665,"scale":0.8565,"y":0}},
 kinich:{
  idle:{"foot":0.502,"scale":1.6786,"y":0},
  attack1:{"foot":0.502,"scale":1.6786,"y":0},
  attack2:{"foot":0.502,"scale":1.6786,"y":0},
  guard:{"foot":0.502,"scale":1.6786,"y":0},
  guard2:{"foot":0.502,"scale":1.6786,"y":0},
  collapse:{"foot":0.502,"scale":1.6786,"y":0}},
 lyney:{
  idle:{"foot":0.496,"scale":1.6786,"y":0},
  attack1:{"foot":0.496,"scale":1.6786,"y":0},
  attack2:{"foot":0.496,"scale":1.6786,"y":0},
  buff:{"foot":0.496,"scale":1.6786,"y":0},
  draw:{"foot":0.496,"scale":1.6786,"y":0},
  guard:{"foot":0.496,"scale":1.6786,"y":0},
  buff2:{"foot":0.496,"scale":1.6786,"y":0},
  collapse:{"foot":0.496,"scale":1.6786,"y":0}},
 cyno:{
  idle:{"foot":0.527,"scale":1.6786,"y":0},
  attack1:{"foot":0.527,"scale":1.6786,"y":0},
  attack2:{"foot":0.527,"scale":1.6786,"y":0},
  attack3:{"foot":0.527,"scale":1.6786,"y":0},
  attack4:{"foot":0.527,"scale":1.6786,"y":0},
  attack5:{"foot":0.527,"scale":1.6786,"y":0},
  attack6:{"foot":0.527,"scale":1.6786,"y":0},
  attack7:{"foot":0.527,"scale":1.6786,"y":0},
  guard:{"foot":0.527,"scale":1.6786,"y":0},
  guard2:{"foot":0.527,"scale":1.6786,"y":0},
  collapse:{"foot":0.527,"scale":1.6786,"y":0}},
 citlali:{
  idle:{"foot":0.422,"scale":1.6786,"y":0},
  attack1:{"foot":0.422,"scale":1.6786,"y":0},
  guard:{"foot":0.422,"scale":1.6786,"y":0},
  guard2:{"foot":0.422,"scale":1.6786,"y":0},
  buff:{"foot":0.422,"scale":1.6786,"y":0},
  buff2:{"foot":0.422,"scale":1.6786,"y":0},
  buff3:{"foot":0.422,"scale":1.6786,"y":0},
  collapse:{"foot":0.422,"scale":1.6786,"y":0}},
 ganyu:{
  idle:{"foot":0.421,"scale":1.6786,"y":0},
  attack1:{"foot":0.421,"scale":1.6786,"y":0},
  attack2:{"foot":0.421,"scale":1.6786,"y":0},
  guard:{"foot":0.421,"scale":1.6786,"y":0},
  buff:{"foot":0.421,"scale":1.6786,"y":0},
  buff2:{"foot":0.421,"scale":1.6786,"y":0},
  collapse:{"foot":0.421,"scale":1.6786,"y":0}},
 collei:{
  idle:{"foot":0.394,"scale":1.6786,"y":0},
  attack1:{"foot":0.394,"scale":1.6786,"y":0},
  attack2:{"foot":0.394,"scale":1.6786,"y":0},
  guard:{"foot":0.394,"scale":1.6786,"y":0},
  buff:{"foot":0.394,"scale":1.6786,"y":0},
  buff2:{"foot":0.394,"scale":1.6786,"y":0},
  collapse:{"foot":0.394,"scale":1.6786,"y":0}}
};
// 자리 좌우 보정(전투원 칸 너비 대비). 나모 님 지시(2026-11-28): 야호다 오른쪽, 리니 · 사이노 왼쪽.
export const SPRITE_NUDGE={"lohen":0,"durin":0,"illuga":0,"jahoda":0.07,"kinich":0,"lyney":-0.07,"cyno":-0.07,"citlali":0,"ganyu":0,"collei":0};
// 결손 표현: [전투원][자세][부위]. x · y는 사각형 중심, 모두 "그려진 그림" 기준 %, r은 회전(도).
//  눈 = 글리치 패치 {x,y,w,h,r}. 팔다리 = 마스크로 비우는 사각형 + 절단면 띠 {x,y,w,h,r, joint, alpha, feather, band, gap, frags}
//  (joint: 몸과 이어지는 짧은 변 — a 위쪽 / b 아래쪽(회전 전 기준) · alpha 0~0.5 · feather/band/gap은 % · frags 0~3개).
//  팔다리 칸이 없는 자세는 idle 값을 임시로 쓴다(편집 모드의 「임시값 자세」).
export const LOSS_BOXES={
 lohen:{
  idle:{eyes:{"x":43.2,"y":49.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":48.0,"y":60.5,"w":4,"h":12.9,"r":-14.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":38.3,"y":61.4,"w":4,"h":14.4,"r":8.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":44.5,"y":83.5,"w":5,"h":24.6,"r":-3.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.8,"y":83.7,"w":5,"h":25.1,"r":5.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":50.2,"y":54.1,"w":5.5,"h":2.6,"r":0},leftArm:{"x":52.1,"y":59.5,"w":4,"h":5.6,"r":16.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":38.8,"y":61.4,"w":4,"h":12.7,"r":50.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":52.4,"y":73.2,"w":5,"h":7.6,"r":-60.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":34.5,"y":83.9,"w":5,"h":29.0,"r":29.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":33.5,"y":47.6,"w":5.5,"h":2.6,"r":0},leftArm:{"x":45.8,"y":54.1,"w":4,"h":14.0,"r":-69.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":23.7,"y":54.7,"w":4,"h":10.8,"r":67.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":42.4,"y":81.6,"w":5,"h":28.7,"r":-23.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":29.5,"y":71.3,"w":5,"h":7.5,"r":39.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack3:{eyes:{"x":66.3,"y":47.9,"w":5.5,"h":2.6,"r":0},leftArm:{"x":78.4,"y":58.9,"w":4,"h":17.9,"r":-55.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":57.9,"y":50.0,"w":4,"h":9.0,"r":125.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":65.2,"y":71.8,"w":5,"h":6.2,"r":-19.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":53.4,"y":82.6,"w":5,"h":31.3,"r":24.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack4:{eyes:{"x":61.9,"y":47.7,"w":5.5,"h":2.6,"r":0},leftArm:{"x":66.1,"y":57.6,"w":4,"h":9.8,"r":-13.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":49.0,"y":52.1,"w":4,"h":11.0,"r":92.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":67.2,"y":70.8,"w":5,"h":10.6,"r":-84.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":48.0,"y":83.2,"w":5,"h":30.0,"r":30.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":43.8,"y":47.6,"w":5.5,"h":2.6,"r":0},leftArm:{"x":51.7,"y":59.2,"w":4,"h":11.8,"r":-30.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":38.1,"y":59.0,"w":4,"h":9.8,"r":-9.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":46.5,"y":83.4,"w":5,"h":26.5,"r":4.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":41.1,"y":82.1,"w":5,"h":23.8,"r":5.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard2:{eyes:{"x":36.3,"y":48.9,"w":5.5,"h":2.6,"r":0},leftArm:{"x":37.1,"y":54.8,"w":4,"h":6.5,"r":50.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":25.0,"y":55.8,"w":4,"h":12.5,"r":60.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":42.5,"y":84.2,"w":5,"h":27.9,"r":-19.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":29.6,"y":71.7,"w":5,"h":7.6,"r":60.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":46.3,"y":50.3,"w":5.5,"h":2.6,"r":8},leftArm:{"x":48.0,"y":54.5,"w":4,"h":4.5,"r":56.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.7,"y":56.1,"w":4,"h":7.7,"r":-40.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":45.6,"y":84.0,"w":5,"h":23.6,"r":-8.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.2,"y":84.4,"w":5,"h":24.2,"r":-0.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 durin:{
  idle:{eyes:{"x":51.1,"y":47.6,"w":6.5,"h":3,"r":0},leftArm:{"x":59.3,"y":61.8,"w":4.5,"h":15.0,"r":-17.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.5,"y":61.8,"w":4.5,"h":14.3,"r":2.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":55.0,"y":83.3,"w":5.5,"h":25.9,"r":-8.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.3,"y":84.0,"w":5.5,"h":27.6,"r":10.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":64.1,"y":52.6,"w":6.5,"h":3,"r":0},leftArm:{"x":68.2,"y":58.2,"w":4.5,"h":5.9,"r":-30.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":47.5,"y":55.6,"w":4.5,"h":18.0,"r":84.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.5,"y":76.7,"w":5.5,"h":9.5,"r":-40.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.8,"y":84.7,"w":5.5,"h":25.5,"r":25.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":53.9,"y":42.9,"w":6.5,"h":3,"r":0},leftArm:{"x":61.3,"y":57.2,"w":4.5,"h":18.3,"r":-17.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":41.0,"y":46.0,"w":4.5,"h":12.7,"r":104.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":51.6,"y":79.8,"w":5.5,"h":22.2,"r":14.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.4,"y":83.3,"w":5.5,"h":29.1,"r":11.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack3:{eyes:{"x":44.4,"y":47.8,"w":6.5,"h":3,"r":0},leftArm:{"x":49.8,"y":53.4,"w":4.5,"h":8.0,"r":-36.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":30.3,"y":50.8,"w":4.5,"h":14.6,"r":93.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":48.8,"y":70.7,"w":5.5,"h":9.2,"r":-32.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.4,"y":82.4,"w":5.5,"h":32.2,"r":-14.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack4:{eyes:{"x":53.4,"y":56.5,"w":6.5,"h":3,"r":0},leftArm:{"x":55.8,"y":62.1,"w":4.5,"h":6.9,"r":-24.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":37.1,"y":63.9,"w":4.5,"h":16.4,"r":53.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":52.0,"y":75.3,"w":5.5,"h":7.3,"r":-42.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":46.3,"y":85.3,"w":5.5,"h":25.6,"r":-7.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack5:{eyes:{"x":49.5,"y":45.4,"w":6.5,"h":3,"r":0},leftArm:{"x":63.9,"y":49.0,"w":4.5,"h":19.3,"r":-97.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":41.2,"y":55.1,"w":4.5,"h":8.4,"r":35.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":57.3,"y":72.7,"w":5.5,"h":8.7,"r":-63.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":41.9,"y":83.9,"w":5.5,"h":28.0,"r":19.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":48.9,"y":47.0,"w":6.5,"h":3,"r":0},leftArm:{"x":55.1,"y":48.5,"w":4.5,"h":8.9,"r":-141.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":38.6,"y":54.2,"w":4.5,"h":8.8,"r":59.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":52.9,"y":83.4,"w":5.5,"h":30.4,"r":-13.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44.6,"y":74.6,"w":5.5,"h":12.0,"r":-2.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard2:{eyes:{"x":48.8,"y":44.5,"w":6.5,"h":3,"r":0},leftArm:{"x":51.3,"y":55.2,"w":4.5,"h":6.8,"r":17.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":37.8,"y":58.2,"w":4.5,"h":14.8,"r":32.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":51.8,"y":82.5,"w":5.5,"h":31.3,"r":-16.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.3,"y":72.0,"w":5.5,"h":9.8,"r":24.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":46.8,"y":47.3,"w":6.5,"h":3,"r":6},leftArm:{"x":48.0,"y":55.1,"w":4.5,"h":8.3,"r":25.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":42.5,"y":53.9,"w":4.5,"h":6.1,"r":-35.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":45.8,"y":82.0,"w":5.5,"h":25.2,"r":2.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":41.8,"y":83.5,"w":5.5,"h":28.2,"r":-2.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 illuga:{
  idle:{eyes:{"x":51.8,"y":46.4,"w":6,"h":3,"r":0},leftArm:{"x":58.1,"y":57.6,"w":4.5,"h":12.5,"r":-19.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.0,"y":60.9,"w":4.5,"h":19.0,"r":15.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":55.0,"y":83.2,"w":5.5,"h":25.5,"r":-4.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":46.8,"y":84.1,"w":5.5,"h":27.5,"r":8.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":54.9,"y":47.8,"w":6,"h":3,"r":0},leftArm:{"x":61.5,"y":59.1,"w":4.5,"h":15.3,"r":-29.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":44.3,"y":47.9,"w":4.5,"h":9.8,"r":125.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.1,"y":81.3,"w":5.5,"h":31.0,"r":-19.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.1,"y":75.2,"w":5.5,"h":21.0,"r":35.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":54.4,"y":45.6,"w":6,"h":3,"r":0},leftArm:{"x":62.9,"y":58.4,"w":4.5,"h":15.5,"r":-37.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.6,"y":51.8,"w":4.5,"h":10.4,"r":90.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":51.6,"y":75.2,"w":5.5,"h":9.3,"r":24.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":46.9,"y":83.2,"w":5.5,"h":25.1,"r":12.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  buff:{eyes:{"x":45.6,"y":48.3,"w":6,"h":3,"r":0},leftArm:{"x":46.1,"y":57.1,"w":4.5,"h":9.4,"r":-6.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":29.4,"y":54.8,"w":4.5,"h":13.7,"r":70.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":47.0,"y":72.0,"w":5.5,"h":7.2,"r":-40.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":46.6,"y":83.1,"w":5.5,"h":30.6,"r":-25.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  buff2:{eyes:{"x":49.7,"y":46.2,"w":6,"h":3,"r":0},leftArm:{"x":59.5,"y":58.7,"w":4.5,"h":17.1,"r":-22.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":39.5,"y":51.3,"w":4.5,"h":9.4,"r":83.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":50.7,"y":80.0,"w":5.5,"h":25.1,"r":4.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":47.4,"y":81.8,"w":5.5,"h":28.7,"r":-2.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  buff3:{eyes:{"x":41.1,"y":46.3,"w":6,"h":3,"r":0},leftArm:{"x":50.8,"y":49.5,"w":4.5,"h":13.2,"r":-102.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":34.2,"y":54.8,"w":4.5,"h":7.2,"r":15.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":49.5,"y":82.4,"w":5.5,"h":31.9,"r":-25.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":29.1,"y":81.2,"w":5.5,"h":28.2,"r":21.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":52.9,"y":45.5,"w":6,"h":3,"r":0},leftArm:{"x":58.4,"y":54.1,"w":4.5,"h":5.4,"r":-26.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":50.7,"y":55.8,"w":4.5,"h":10.3,"r":-37.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.9,"y":83.0,"w":5.5,"h":28.7,"r":-25.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44.0,"y":83.5,"w":5.5,"h":28.1,"r":17.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard2:{eyes:{"x":46.0,"y":46.5,"w":6,"h":3,"r":0},leftArm:{"x":50.2,"y":55.9,"w":4.5,"h":12.3,"r":-13.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":36.6,"y":49.6,"w":4.5,"h":6.2,"r":94.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":46.9,"y":71.1,"w":5.5,"h":6.9,"r":-33.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.5,"y":82.6,"w":5.5,"h":30.7,"r":-20.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":47.9,"y":48.1,"w":6,"h":3,"r":6},leftArm:{"x":50.3,"y":58.2,"w":4.5,"h":11.6,"r":24.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.5,"y":59.4,"w":4.5,"h":14.4,"r":25.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":52.7,"y":83.7,"w":5.5,"h":25.7,"r":-13.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.8,"y":84.7,"w":5.5,"h":28.3,"r":17.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 jahoda:{
  idle:{eyes:{"x":47.8,"y":42.4,"w":9,"h":4,"r":0},leftArm:{"x":54.2,"y":56.3,"w":8.2,"h":12.6,"r":-25.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.6,"y":57.2,"w":8,"h":16.1,"r":-5.4,"joint":"a","alpha":0.2,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":51.2,"y":82.5,"w":8,"h":33.5,"r":-9.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":38.5,"y":82.5,"w":9,"h":34.2,"r":15.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  attack1:{eyes:{"x":46.9,"y":19.5,"w":11.3,"h":4.6,"r":5},leftArm:{"x":55,"y":29.5,"w":6,"h":9.8,"r":156,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":32.5,"y":37.5,"w":9,"h":22.7,"r":41.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":1},leftLeg:{"x":52.5,"y":74.5,"w":10,"h":49,"r":1.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":77.5,"y":29,"w":10,"h":49.6,"r":-124.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  attack2:{eyes:{"x":51.6,"y":32.5,"w":9,"h":4,"r":0},leftArm:{"x":57,"y":36,"w":4,"h":7.2,"r":-146.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":61.5,"y":34.5,"w":8,"h":17,"r":-139.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":56,"y":78,"w":10,"h":43.2,"r":13.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":77.5,"y":51.5,"w":9,"h":41.1,"r":-85.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  buff:{eyes:{"x":51.2,"y":13.7,"w":12,"h":6,"r":0},leftArm:{"x":60,"y":26.8,"w":7.5,"h":14,"r":-31,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":35,"y":39,"w":9,"h":29.7,"r":19.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":1},leftLeg:{"x":59,"y":62.1,"w":13,"h":26,"r":-15.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":47.1,"y":74.2,"w":14.5,"h":52.9,"r":-11.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  draw:{eyes:{"x":53.5,"y":16.4,"w":12.1,"h":4.4,"r":0},leftArm:{"x":61.5,"y":33.1,"w":6,"h":11.2,"r":-63.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":65.5,"y":28,"w":9,"h":37.5,"r":-80.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":2},leftLeg:{"x":49.4,"y":73.5,"w":11.1,"h":48.9,"r":16.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":49.9,"y":71.7,"w":14,"h":47.3,"r":-4.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  guard:{eyes:{"x":39.5,"y":37.5,"w":9,"h":4,"r":0},leftArm:{"x":45.5,"y":53,"w":6,"h":7.8,"r":-39.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":41.2,"y":44,"w":7,"h":16.6,"r":-83.1,"joint":"a","alpha":0.15,"feather":2,"band":10,"gap":0,"frags":1},leftLeg:{"x":47.8,"y":81.2,"w":11,"h":41.3,"r":-21.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3},rightLeg:{"x":24.3,"y":83,"w":13.2,"h":38.3,"r":20.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":3}},
  collapse:{eyes:{"x":77,"y":19.5,"w":12.5,"h":5.5,"r":0},leftArm:{"x":86,"y":27.5,"w":8,"h":15.1,"r":172.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":65.9,"y":20.8,"w":9,"h":19.1,"r":175.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":80.1,"y":77.4,"w":15.5,"h":50.4,"r":-20.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":54.9,"y":77,"w":13.2,"h":47.1,"r":16.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 kinich:{
  idle:{eyes:{"x":52.4,"y":44.2,"w":6.5,"h":3,"r":0},leftArm:{"x":56.9,"y":55.6,"w":4.5,"h":14.5,"r":-28.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":42.3,"y":55.6,"w":4.5,"h":14.1,"r":25.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":57.1,"y":80.2,"w":6,"h":26.6,"r":-18.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.0,"y":81.6,"w":6,"h":29.4,"r":17.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":52.9,"y":42.4,"w":6.5,"h":3,"r":0},leftArm:{"x":58.2,"y":46.9,"w":4.5,"h":9.2,"r":-104.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":41.5,"y":51.8,"w":4.5,"h":9.7,"r":54.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.4,"y":80.8,"w":6,"h":27.7,"r":-23.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":39.3,"y":80.2,"w":6,"h":27.1,"r":26.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":47.6,"y":41.9,"w":6.5,"h":3,"r":0},leftArm:{"x":56.9,"y":48.5,"w":4.5,"h":11.4,"r":-80.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.5,"y":52.6,"w":4.5,"h":9.7,"r":28.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":53.6,"y":80.3,"w":6,"h":26.8,"r":-18.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.5,"y":75.1,"w":6,"h":15.0,"r":-3.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":52.4,"y":44.7,"w":6.5,"h":3,"r":0},leftArm:{"x":49.5,"y":54.1,"w":4.5,"h":10.6,"r":53.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":42.5,"y":51.2,"w":4.5,"h":6.4,"r":78.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":58.8,"y":82.8,"w":6,"h":31.5,"r":-24.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.5,"y":78.2,"w":6,"h":23.8,"r":34.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard2:{eyes:{"x":41.7,"y":47.1,"w":6.5,"h":3,"r":0},leftArm:{"x":51.3,"y":55.6,"w":4.5,"h":12.0,"r":-58.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":36.3,"y":57.6,"w":4.5,"h":9.6,"r":10.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":54.2,"y":83.3,"w":6,"h":34.9,"r":-37.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":30.7,"y":79.8,"w":6,"h":22.6,"r":24.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":50.8,"y":47.1,"w":6.5,"h":3,"r":8},leftArm:{"x":54.0,"y":52.6,"w":4.5,"h":5.3,"r":-84.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.5,"y":59.1,"w":4.5,"h":12.4,"r":21.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":53.0,"y":73.8,"w":6,"h":8.4,"r":-32.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.9,"y":82.8,"w":6,"h":25.1,"r":-5.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 lyney:{
  idle:{eyes:{"x":49.7,"y":48.3,"w":5.5,"h":2.6,"r":0},leftArm:{"x":58.5,"y":58.8,"w":4,"h":13.7,"r":-38.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":44.2,"y":61.1,"w":4,"h":14.5,"r":11.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":56.5,"y":84.7,"w":5,"h":26.2,"r":-17.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.8,"y":84.4,"w":5,"h":25.4,"r":15.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":58.2,"y":48.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":69.2,"y":52.8,"w":4,"h":16.5,"r":-92.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":46.5,"y":56.2,"w":4,"h":12.0,"r":64.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":50.8,"y":82.9,"w":5,"h":27.2,"r":9.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.7,"y":71.8,"w":5,"h":5.7,"r":36.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":55.9,"y":50.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":66.2,"y":55.4,"w":4,"h":16.0,"r":-83.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":46.8,"y":57.7,"w":4,"h":6.9,"r":42.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":49.7,"y":84.1,"w":5,"h":26.2,"r":2.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.4,"y":73.0,"w":5,"h":5.6,"r":23.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  buff:{eyes:{"x":51.0,"y":49.4,"w":5.5,"h":2.6,"r":0},leftArm:{"x":60.1,"y":54.2,"w":4,"h":11.4,"r":-87.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":40.2,"y":52.0,"w":4,"h":9.9,"r":113.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":52.2,"y":83.5,"w":5,"h":26.1,"r":-2.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44.8,"y":83.5,"w":5,"h":26.5,"r":9.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  draw:{eyes:{"x":49.7,"y":50.6,"w":5.5,"h":2.6,"r":0},leftArm:{"x":60.5,"y":53.6,"w":4,"h":16.3,"r":-95.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.0,"y":60.2,"w":4,"h":8.4,"r":8.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":49.4,"y":79.4,"w":5,"h":16.8,"r":5.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":45.5,"y":84.4,"w":5,"h":26.7,"r":3.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":42.8,"y":50.2,"w":5.5,"h":2.6,"r":0},leftArm:{"x":51.4,"y":56.4,"w":4,"h":15.4,"r":-77.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":28.0,"y":59.4,"w":4,"h":15.2,"r":56.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":45.0,"y":72.2,"w":5,"h":6.3,"r":-63.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.3,"y":84.7,"w":5,"h":28.9,"r":-22.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  buff2:{eyes:{"x":37.2,"y":50.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":48.0,"y":54.1,"w":4,"h":13.9,"r":-92.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":30.5,"y":52.2,"w":4,"h":7.0,"r":128.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":44.5,"y":78.9,"w":5,"h":16.2,"r":-16.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.9,"y":83.9,"w":5,"h":29.4,"r":-29.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":52.2,"y":51.4,"w":5.5,"h":2.6,"r":6},leftArm:{"x":54.5,"y":58.9,"w":4,"h":5.1,"r":-12.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":48.6,"y":60.0,"w":4,"h":7.8,"r":-21.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":55.2,"y":83.7,"w":5,"h":23.0,"r":-15.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.9,"y":85.1,"w":5,"h":25.6,"r":12.6,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 cyno:{
  idle:{eyes:{"x":52.7,"y":48.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":61.2,"y":61.2,"w":4,"h":15.6,"r":-26.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":46.2,"y":61.2,"w":4,"h":14.5,"r":16.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":56.8,"y":83.8,"w":5,"h":21.0,"r":-5.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":48.3,"y":83.8,"w":5,"h":21.5,"r":13.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":59.6,"y":48.2,"w":5.5,"h":2.6,"r":0},leftArm:{"x":59.6,"y":59.0,"w":4,"h":8.9,"r":-45.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.2,"y":56.8,"w":4,"h":10.6,"r":72.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.0,"y":83.8,"w":5,"h":22.2,"r":-34.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":38.2,"y":71.0,"w":5,"h":11.6,"r":102.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack2:{eyes:{"x":58.5,"y":49.2,"w":5.5,"h":2.6,"r":0},leftArm:{"x":61.0,"y":62.5,"w":4,"h":15.7,"r":-14.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":51.5,"y":58.8,"w":4,"h":9.2,"r":15.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":63.5,"y":82.2,"w":5,"h":25.6,"r":-32.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.3,"y":82.2,"w":5,"h":25.7,"r":33.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack3:{eyes:{"x":62.5,"y":47.8,"w":5.5,"h":2.6,"r":0},leftArm:{"x":64.1,"y":53.8,"w":4,"h":8.3,"r":-122.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":49.2,"y":59.5,"w":4,"h":8.7,"r":36.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":63.8,"y":71.2,"w":5,"h":8.9,"r":-97.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44.8,"y":82.5,"w":5,"h":23.5,"r":36.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack4:{eyes:{"x":47.6,"y":49.4,"w":5.5,"h":2.6,"r":0},leftArm:{"x":52.5,"y":61.2,"w":4,"h":12.7,"r":-40.8,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":38.7,"y":60.9,"w":4,"h":9.8,"r":22.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":47.3,"y":69.8,"w":5,"h":10.4,"r":-112.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":46.0,"y":82.4,"w":5,"h":24.4,"r":-29.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack5:{eyes:{"x":60.0,"y":51.2,"w":5.5,"h":2.6,"r":0},leftArm:{"x":61.2,"y":64.1,"w":4,"h":11.8,"r":-25.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":49.1,"y":62.4,"w":4,"h":8.1,"r":28.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":56.2,"y":76.5,"w":5,"h":7.0,"r":-0.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.4,"y":83.5,"w":5,"h":24.6,"r":31.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack6:{eyes:{"x":56.6,"y":53.2,"w":5.5,"h":2.6,"r":0},leftArm:{"x":63.6,"y":64.8,"w":4,"h":14.5,"r":-44.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":45.8,"y":62.5,"w":4,"h":7.7,"r":41.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.2,"y":73.1,"w":5,"h":6.4,"r":-90.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":42.5,"y":83.3,"w":5,"h":23.5,"r":29.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack7:{eyes:{"x":55.5,"y":50.3,"w":5.5,"h":2.6,"r":0},leftArm:{"x":61.9,"y":59.2,"w":4,"h":9.1,"r":-45.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":45.9,"y":58.6,"w":4,"h":9.3,"r":56.0,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":59.3,"y":72.1,"w":5,"h":4.1,"r":-108.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":49.1,"y":83.0,"w":5,"h":20.5,"r":3.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard:{eyes:{"x":42.7,"y":47.3,"w":5.5,"h":2.6,"r":0},leftArm:{"x":52.8,"y":59.5,"w":4,"h":15.1,"r":-46.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":34.5,"y":50.5,"w":4,"h":7.3,"r":120.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":46.8,"y":72.5,"w":5,"h":7.2,"r":-39.9,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":43.7,"y":82.6,"w":5,"h":27.3,"r":-19.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  guard2:{eyes:{"x":50.6,"y":48.0,"w":5.5,"h":2.6,"r":0},leftArm:{"x":51.7,"y":54.4,"w":4,"h":8.3,"r":-70.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":41.4,"y":55.8,"w":4,"h":5.8,"r":18.1,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":48.3,"y":73.2,"w":5,"h":7.5,"r":-7.7,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44.6,"y":81.9,"w":5,"h":25.2,"r":-10.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  collapse:{eyes:{"x":61.1,"y":53.4,"w":5.5,"h":2.6,"r":8},leftArm:{"x":64.3,"y":57.5,"w":4,"h":4.9,"r":-111.4,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":57.5,"y":56.1,"w":4,"h":6.7,"r":-164.5,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":58.0,"y":85.5,"w":5,"h":15.6,"r":-3.3,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":49.7,"y":86.0,"w":5,"h":17.7,"r":21.2,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}}},
 // v0.55: 신규 3인 — 눈은 자세마다, 팔다리는 대기 자세 값을 임시로(다른 자세는 idle 임시값). 나모 님 검수 대기.
 citlali:{
  idle:{eyes:{"x":43.6,"y":46.8,"w":5,"h":2.5,"r":0},leftArm:{"x":52.1,"y":57.6,"w":4,"h":11,"r":-44,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":36.4,"y":57.4,"w":4,"h":10,"r":43,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":50.7,"y":79,"w":6,"h":28,"r":-18,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":35.6,"y":79,"w":6,"h":29,"r":27,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":46.5,"y":41.6,"w":5,"h":2.5,"r":0}},
  buff:{eyes:{"x":40.4,"y":43.6,"w":5,"h":2.5,"r":0}},
  buff2:{eyes:{"x":48.8,"y":45.2,"w":5,"h":2.5,"r":0}},
  buff3:{eyes:{"x":61.5,"y":42.4,"w":5.5,"h":2.5,"r":0}},
  guard:{eyes:{"x":44.1,"y":45.2,"w":5,"h":2.5,"r":0}},
  guard2:{eyes:{"x":52.6,"y":47.2,"w":5,"h":2.5,"r":0}},
  collapse:{eyes:{"x":44,"y":64.6,"w":5,"h":2.5,"r":0}}},
 ganyu:{
  idle:{eyes:{"x":43.8,"y":49.0,"w":5,"h":2.5,"r":0},leftArm:{"x":50.4,"y":60.9,"w":5,"h":14,"r":-35,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":33.8,"y":61,"w":5,"h":15,"r":40,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":50.7,"y":86.2,"w":5.5,"h":24,"r":-20,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":35.7,"y":86.2,"w":5.5,"h":25,"r":28,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":56.5,"y":45.9,"w":5,"h":2.5,"r":0}},
  attack2:{eyes:{"x":42.5,"y":47.9,"w":5,"h":2.5,"r":0}},
  buff:{eyes:{"x":58.6,"y":45.7,"w":5,"h":2.5,"r":0}},
  buff2:{eyes:{"x":45.2,"y":47.4,"w":5,"h":2.5,"r":0}},
  guard:{eyes:{"x":40.2,"y":48.3,"w":5,"h":2.5,"r":0}},
  collapse:{eyes:{"x":38.8,"y":50.4,"w":5,"h":2.5,"r":0}}},
 collei:{
  idle:{eyes:{"x":54.7,"y":49,"w":5,"h":2.5,"r":0},leftArm:{"x":59.8,"y":61,"w":4.5,"h":12,"r":-29,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightArm:{"x":43.3,"y":61,"w":4.5,"h":11,"r":26,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},leftLeg:{"x":58,"y":83.5,"w":6,"h":26,"r":-11,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0},rightLeg:{"x":44,"y":84.2,"w":6,"h":28,"r":19,"joint":"a","alpha":0,"feather":2,"band":10,"gap":0,"frags":0}},
  attack1:{eyes:{"x":45,"y":48.3,"w":5,"h":2.5,"r":0}},
  attack2:{eyes:{"x":45.5,"y":47.5,"w":5,"h":2.5,"r":0}},
  buff:{eyes:{"x":41.7,"y":46,"w":5,"h":2.5,"r":0}},
  buff2:{eyes:{"x":59.7,"y":50,"w":5,"h":2.5,"r":0}},
  guard:{eyes:{"x":50.8,"y":48.8,"w":5,"h":2.5,"r":0}},
  collapse:{eyes:{"x":51.1,"y":51.1,"w":5,"h":2.5,"r":0}}}
};
// 컷인 그림: [전투원][컷인 종류] = {x,y,zoom}. x · y는 그림 상자 대비 %, 없으면 CSS 기본 위치(0 · 0 · 1).
export const CUTIN_ART={
 lohen:{},
 durin:{},
 illuga:{},
 jahoda:{},
 kinich:{},
 lyney:{},
 cyno:{},
 citlali:{},
 ganyu:{},
 collei:{}
};
// v0.50 §1 필살기 카메라 트랙: [전투원] = {curve, keys:[{at, ms, zoom, focus, dx, dy, ease, follow}]} (ult-camera.js 참고). 통째로 한 값이다.
export const CAMERA_TRACKS={
 lohen:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":268,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-218,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"easeIn","follow":false},
   {"at":"end","ms":0,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":522,"zoom":1.25,"focus":"enemies","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":596,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 durin:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":350,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-80,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"easeIn","follow":true},
   {"at":"hit1","ms":0,"zoom":1.32,"focus":"caster","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"easeIn","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":750,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 illuga:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":350,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-80,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"linear","follow":false},
   {"at":"hit1","ms":0,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":750,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 jahoda:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":350,"zoom":1.35,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-80,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"linear","follow":false},
   {"at":"hit1","ms":0,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":382,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 kinich:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":225,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":-663,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-80,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"linear","follow":false},
   {"at":"hit1","ms":0,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":408,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 lyney:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":350,"zoom":1.36,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.6,"focus":"caster","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":-390,"zoom":1.5,"focus":"caster","dx":0,"dy":0,"ease":"easeIn","follow":false},
   {"at":"hit1","ms":0,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":750,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]},
 cyno:{"curve":true,"keys":[
   {"at":"start","ms":0,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"start","ms":350,"zoom":1.25,"focus":"caster","dx":0,"dy":0,"ease":"hold","follow":false},
   {"at":"cutinOut","ms":0,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"easeIn","follow":false},
   {"at":"hit1","ms":62,"zoom":1.32,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hit1","ms":140,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":250,"zoom":1.25,"focus":"target","dx":0,"dy":0,"ease":"smooth","follow":false},
   {"at":"hitLast","ms":540,"zoom":1,"focus":"center","dx":0,"dy":0,"ease":"smooth","follow":false}]}
};
// v0.50 §3-4 이펙트 시작 위치: [카드키 | 전투원_ult | 전투원_support] = {at?, dx?, dy?}. 비어 있으면 원래 자리. dx · dy는 게임 px(카메라 이전).
export const FX_TUNE={};
/* </layout-data> */
// v0.55: 나모 님 PSD(2026-12-04, 600×533)로 받은 전투 스프라이트는 캔버스를 바꾸지 않았다. 같은 PSD 안의 기존 6명은 게임 그림이 PSD보다
// 평균 1.2477배 크므로(대기 그림 높이 비, 표준편차 0.04), 새 전투원은 캔버스 너비/446에 이 배율을 곱해 같은 크기로 보인다.
export const PSD_GAME_SCALE=Object.freeze({lohen:1.2477,durin:1.2477,illuga:1.2477,kinich:1.2477,lyney:1.2477,cyno:1.2477,citlali:1.2477,ganyu:1.2477,collei:1.2477});

import {DEFAULT_TRACK,copyTrack,roundTrack,trackProblems,trackChangeLine} from './ult-camera.js';
for(const id of Object.keys(CAMERA_TRACKS))if(!CAMERA_TRACKS[id])CAMERA_TRACKS[id]=copyTrack(DEFAULT_TRACK);
export const cameraTrack=id=>CAMERA_TRACKS[id]||DEFAULT_TRACK;
// v0.50 §3-4 이펙트 위치를 고칠 수 있는 카드 · 필살기 · 지원과 그 원래 기준점(cast-vfx.js · battle-vfx.js의 계획에서 옮겨 적음)
export const FX_KEYS=Object.freeze({
 lohen:['l_strike','l_chase','l_pierce','l_breach','lohen_ult','lohen_support'],
 durin:['d_strike','d_wave','d_cinder','d_comet','d_resonance','d_furnace','d_hand','durin_ult','durin_support'],
 illuga:['i_strike','i_riposte','illuga_ult','illuga_support'],
 jahoda:['j_strike','j_dart','jahoda_ult','jahoda_support'],
 kinich:['k_shot','k_loop','k_dash','k_cannon','k_fist','kinich_ult','kinich_support'],
 lyney:['y_arrow','y_cane','y_show','y_curtain','lyney_ult','lyney_support'],
 cyno:['c_thrust','c_claw','cyno_ult','cyno_support'],
 citlali:['ct_shard','ct_rain','citlali_ult','citlali_support'],
 ganyu:['g_arrow','g_repay','g_bloom','ganyu_ult','ganyu_support'],
 collei:['co_shot','co_thorn','co_boomerang','co_weak','co_volley','collei_ult','collei_support'],
});
export const FX_AT=Object.freeze(['body','center','feet']);
const FX_DEFAULT_AT=Object.freeze({citlali_ult:'body',ganyu_ult:'body',d_wave:'feet',d_comet:'feet',d_resonance:'feet',d_furnace:'feet',d_hand:'feet',durin_ult:'feet',illuga_ult:'body',kinich_ult:'body'});
export const fxDefaultAt=key=>FX_DEFAULT_AT[key]||'center';
/** 이펙트 한 번의 위치 보정. at은 고친 경우만(아니면 null = 계획 그대로). */
export function fxTune(key){const t=key&&FX_TUNE[key];return {at:t?.at||null,dx:+t?.dx||0,dy:+t?.dy||0};}
/** 이펙트를 부른 쪽의 옵션 → 위치 키. 필살기 타격 = 전투원_ult, 지원 = 전투원_support, 카드 = 카드키. */
export const fxKeyOf=o=>o?.fxKey||(o?.hero&&o.ultimate?o.hero+'_ult':o?.hero&&o.partner?o.hero+'_support':o?.card||null);
export const LOSS_PARTS=Object.freeze(['eyes','leftArm','rightArm','leftLeg','rightLeg']);
export const CUTIN_KINDS=Object.freeze({ultimate:'필살기',support:'지원','breakdown-1':'붕괴 1단계','breakdown-2':'붕괴 2단계','injury-eye':'결손 · 눈','injury-arm':'결손 · 팔','injury-leg':'결손 · 다리'});
const CUTIN_DEFAULT=Object.freeze({x:0,y:0,zoom:1});
/** 전투 그림 한 장의 발 위치 · 배율 · 세로 보정. 그 자세 값이 없으면 대기 자세 값을 쓴다. */
export function spriteTune(id,pose='idle'){const t=SPRITE_TUNE[id];if(!t)return {foot:.5,scale:1,y:0};const p=t[pose]||t.idle;return {foot:t[pose]?.foot??t.idle?.foot??.5,scale:p.scale,y:p.y||0};}
// v0.49 2판 §1-6: 팔다리는 패치로 덮지 않고 마스크로 비운다. 한 칸 = {x,y,w,h,r, joint, alpha, feather, band, gap, frags}.
export const LOSS_LIMBS=Object.freeze(['leftArm','rightArm','leftLeg','rightLeg']);
export const isLimb=part=>LOSS_LIMBS.includes(part);
/** 팔다리 칸의 기본값: 절단면 위쪽 변(a) · 완전히 비움 · 바깥 세 변 흐림 2% · 띠 두께 10% · 간격 0 · 파편 0개 */
export const LIMB_DEFAULT=Object.freeze({joint:'a',alpha:0,feather:2,band:10,gap:0,frags:0});
/** 그 자세에 자기 좌표가 있는가 */
export const lossOwn=(id,pose,part)=>!!LOSS_BOXES[id]?.[pose]?.[part];
/** 임시값 자세: 팔다리 좌표가 아직 없어 idle 값을 빌려 쓰는 칸(§1-6 측정 범위). 편집 모드가 따로 모아 보여 준다. */
export const lossTemp=(id,pose,part)=>isLimb(part)&&!lossOwn(id,pose,part)&&lossOwn(id,'idle',part);
/** 결손 좌표. 눈은 그 자세 값만, 팔다리는 없으면 idle 값(임시). 팔다리는 기본값을 채워서 돌려준다. */
export function lossBox(id,pose,part){const limb=isLimb(part),b=LOSS_BOXES[id]?.[pose]?.[part]||(limb?LOSS_BOXES[id]?.idle?.[part]:null);if(!b||!limb)return b||null;
 const out={x:b.x,y:b.y,w:b.w,h:b.h,r:b.r||0};for(const k of Object.keys(LIMB_DEFAULT))out[k]=b[k]??LIMB_DEFAULT[k];if(b.maskImage)out.maskImage=b.maskImage;return out;}
/** app.js의 컷인 종류(ultimate · support · breakdown · injury-eyes · injury-leftArm …)를 표의 열 이름으로. */
export const cutinKind=(kind,stage)=>kind==='breakdown'?'breakdown-'+(stage===2?2:1):kind==='injury-eyes'?'injury-eye':kind.startsWith('injury-')?(/Arm$/.test(kind)?'injury-arm':'injury-leg'):kind;
export const cutinTune=(id,kind)=>({...CUTIN_DEFAULT,...(CUTIN_ART[id]?.[kind]||{})});
/** .cutin-art에 거는 CSS 변수. 기본값(0 · 0 · 1)이면 아무것도 걸지 않아 CSS 기본 위치 그대로다. */
export function cutinVars(id,kind){const t=cutinTune(id,kind);return t.x||t.y||t.zoom!==1?`--cutin-x:${t.x};--cutin-y:${t.y};--cutin-zoom:${t.zoom}`:'';}

// ── 등록부 ──────────────────────────────────────────────────────────────
// 값마다: 고정 키 · 종류 · 단위 · 칸(자릿수 · 방향키 한 번의 크기) · 어디에 적용되는지. 종류는 나중에 fx · ui를 더할 수 있게 열어 둔다.
export const TUNABLE_KINDS={point:'점',box:'상자',lossbox:'결손 상자',size:'크기',frame:'그림틀',track:'카메라 트랙',choice:'고르기'};
const F=(digits,step,extra={})=>({digits,step,...extra});
function buildRegistry(){
 const out=new Map(),add=d=>out.set(d.key,Object.freeze(d));
 for(const [id,poses] of Object.entries(SPRITE_TUNE)){
  add({key:`sprite.${id}.nudge`,group:'sprite',kind:'point',hero:id,part:'nudge',unit:'전투원 칸 너비 대비',fields:{'':F(3,.01)},applies:'.fighter의 --nudge',get:()=>SPRITE_NUDGE[id]||0,set:v=>{SPRITE_NUDGE[id]=v;}});
  for(const pose of Object.keys(poses)){
   const at=()=>SPRITE_TUNE[id][pose];
   add({key:`sprite.${id}.${pose}.foot`,group:'sprite',kind:'point',hero:id,pose,part:'foot',unit:'그림 너비 대비 0~1',fields:{'':F(3,.001)},applies:'.fighter .sprite의 --foot-x',get:()=>at().foot,set:v=>{at().foot=v;}});
   add({key:`sprite.${id}.${pose}.y`,group:'sprite',kind:'point',hero:id,pose,part:'y',unit:'게임 px (아래가 +)',fields:{'':F(1,1)},applies:'.fighter .sprite의 --sprite-y',get:()=>at().y||0,set:v=>{at().y=v;}});
   add({key:`sprite.${id}.${pose}.scale`,group:'sprite',kind:'size',hero:id,pose,part:'scale',unit:'배 (446px 캔버스 = 1)',fields:{'':F(4,.01)},applies:'.fighter .sprite의 --sprite-scale',get:()=>at().scale,set:v=>{at().scale=v;}});
  }
 }
 const BOX={x:F(1,1,{fixed:true}),y:F(1,1,{fixed:true}),w:F(1,1,{fixed:true,min:.5}),h:F(1,1,{fixed:true,min:.5}),r:F(1,1)};
 // 눈: 패치 상자(자세마다 자기 값). 팔다리: 결손 상자(모든 자세 — 자기 값이 없으면 idle 값을 임시로 보여 주고, 고치면 그 자세 값이 된다).
 for(const [id,poses] of Object.entries(SPRITE_TUNE))for(const pose of Object.keys(poses)){
  if(LOSS_BOXES[id]?.[pose]?.eyes)add({key:`loss.${id}.${pose}.eyes`,group:'loss',kind:'box',hero:id,pose,part:'eyes',unit:'그려진 그림 대비 % · 회전은 도',fields:BOX,applies:'.loss-patch의 --x --y --w --h --r',
   get:()=>{const b=LOSS_BOXES[id][pose].eyes;return {x:b.x,y:b.y,w:b.w,h:b.h,r:b.r||0};},set:v=>{LOSS_BOXES[id][pose].eyes={x:v.x,y:v.y,w:v.w,h:v.h,r:v.r||0};}});
  for(const part of LOSS_LIMBS)if(LOSS_BOXES[id]?.idle?.[part])add({key:`loss.${id}.${pose}.${part}`,group:'loss',kind:'lossbox',hero:id,pose,part,unit:'그려진 그림 대비 % · 회전은 도 · alpha 0~0.5 · frags 개수',
   fields:{...BOX,joint:{enum:['a','b']},alpha:F(2,.05,{min:0,max:.5}),feather:F(1,.5,{min:0,max:10}),band:F(1,1,{min:1,max:40}),gap:F(1,1,{min:0,max:40}),frags:F(0,1,{min:0,max:3})},
   applies:'스프라이트 img의 mask-image(비우기) · .loss-band(절단면 띠) · .loss-frag(파편)',temp:()=>lossTemp(id,pose,part),
   // unset: 그 자세의 자기 값을 지워 다시 idle 임시값을 쓰게 한다(편집 모드에서 임시값 자세를 원래대로 되돌릴 때).
   unset:()=>{if(pose!=='idle'&&LOSS_BOXES[id][pose])delete LOSS_BOXES[id][pose][part];},
   get:()=>lossBox(id,pose,part),set:v=>{const keep=lossBox(id,pose,part)?.maskImage;(LOSS_BOXES[id][pose]??={})[part]={x:v.x,y:v.y,w:v.w,h:v.h,r:v.r||0,joint:v.joint,alpha:v.alpha,feather:v.feather,band:v.band,gap:v.gap,frags:v.frags,...(keep?{maskImage:keep}:{})};}});
 }
 for(const id of Object.keys(SPRITE_TUNE))for(const kind of Object.keys(CUTIN_KINDS))
  add({key:`cutin.${id}.${kind}`,group:'cutin',kind:'frame',hero:id,part:kind,unit:'그림 상자 대비 % · 확대는 배',fields:{x:F(1,1,{suffix:'%'}),y:F(1,1,{suffix:'%'}),zoom:F(2,.01,{fixed:true})},applies:'.cutin-art의 --cutin-x --cutin-y --cutin-zoom',
   get:()=>cutinTune(id,kind),set:v=>{CUTIN_ART[id]??={};if(!v.x&&!v.y&&v.zoom===1)delete CUTIN_ART[id][kind];else CUTIN_ART[id][kind]={x:v.x,y:v.y,zoom:v.zoom};}});
 // v0.50 §1 필살기 카메라 트랙 — 키 하나만 고쳐도 트랙 통째로 한 값(§3-3)
 for(const id of Object.keys(SPRITE_TUNE))
  add({key:`camera.${id}.ult`,group:'camera',kind:'track',hero:id,part:'ult',unit:'키: 기준 순간+ms · 줌 1.0~1.6 · 초점 · dx dy(게임 px) · 잇는 방식',fields:{'':{track:true}},applies:'필살기 연출 동안 .battle-field · #game::before · 이펙트 캔버스의 카메라',
   get:()=>roundTrack(cameraTrack(id)),set:v=>{CAMERA_TRACKS[id]=roundTrack(v);}});
 // v0.50 §3-4 이펙트 시작 위치 — 카드(필살기 · 지원)마다 기준점(at)과 dx · dy
 const fxSet=(key,patch)=>{const cur={...(FX_TUNE[key]||{}),...patch};if(!cur.at||cur.at===fxDefaultAt(key))delete cur.at;if(!cur.dx)delete cur.dx;if(!cur.dy)delete cur.dy;if(Object.keys(cur).length)FX_TUNE[key]=cur;else delete FX_TUNE[key];};
 for(const [id,keys] of Object.entries(FX_KEYS))for(const key of keys){
  add({key:`fx.${key}.at`,group:'fx',kind:'choice',hero:id,part:key,unit:'기준점: body(몸) · center(가운데) · feet(발)',fields:{'':{enum:[...FX_AT]}},applies:'battle-vfx.js 이펙트 계획의 at',get:()=>FX_TUNE[key]?.at||fxDefaultAt(key),set:v=>fxSet(key,{at:v})});
  for(const ax of ['dx','dy'])add({key:`fx.${key}.${ax}`,group:'fx',kind:'point',hero:id,part:key,unit:'게임 px (카메라 이전, 아래 · 오른쪽이 +)',fields:{'':F(0,1,{min:-400,max:400})},applies:'이펙트 시작점',get:()=>+FX_TUNE[key]?.[ax]||0,set:v=>fxSet(key,{[ax]:v})});
 }
 return out;
}
export const TUNABLES=buildRegistry();
export const tunable=key=>TUNABLES.get(key)||null;
export const isSingle=d=>Object.prototype.hasOwnProperty.call(d.fields,'');
const round=(v,f)=>f.track?roundTrack(v):f.enum?(f.enum.includes(v)?v:f.enum[0]):+Math.min(f.max??Infinity,Math.max(f.min??-Infinity,+v||0)).toFixed(f.digits);
/** 등록부의 자릿수로 맞춘 값. 숫자 하나짜리는 숫자, 나머지는 칸 이름이 든 객체. */
export function roundTunable(d,value){return isSingle(d)?round(value,d.fields['']):Object.fromEntries(Object.entries(d.fields).map(([k,f])=>[k,round(value?.[k],f)]));}
/** 저장된 값 그대로(자릿수가 더 많아도) 돌려준다. */
export function getTunable(key){const d=TUNABLES.get(key);return d?d.get():undefined;}
export function setTunable(key,value){const d=TUNABLES.get(key);if(!d)return false;d.set(roundTunable(d,value));return true;}
export const sameTunable=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

// ── 내보내기 · 받기 (편집 모드와 tools/apply-layout.mjs가 같이 쓴다) ──────────
const show=(v,f)=>f.enum?String(v):(f.fixed?(+v).toFixed(f.digits):String(+(+v).toFixed(f.digits)));
/** 한 줄 요약: 바뀐 칸만. 예) x 41.2→43.0  y 22.5→21.8  r 0→-4 */
export function changeLine(d,from,to){if(isSingle(d)){const f=d.fields[''];if(f.track)return trackChangeLine(from,to);if(f.enum)return `${from}→${to}`;return `${(+from).toFixed(f.digits)}→${(+to).toFixed(f.digits)}`;}
 return Object.entries(d.fields).filter(([k])=>k in to&&k in from&&from[k]!==to[k]).map(([k,f])=>`${k} ${show(from[k],f)}→${show(to[k],f)}${f.suffix||''}`).join('  ');}
/** 2판 §2-4: 칸이 여럿인 값은 바뀐 칸만 내보낸다. full=true(임시값 자세를 처음 고칠 때)는 to를 통째로. */
export function changedFields(d,from,to,full=false){if(isSingle(d))return {from,to};const keys=Object.keys(d.fields).filter(k=>from?.[k]!==to[k]),pick=(v,ks)=>Object.fromEntries(ks.map(k=>[k,v[k]]));return {from:pick(from,full?Object.keys(d.fields):keys),to:pick(to,full?Object.keys(d.fields):keys)};}
/** changes: [{scene,key,from,to,note}] → 사람이 읽는 줄 + 기계가 읽는 JSON */
export function formatFeedback({version,date,resolution='1280×720',changes}){
 const scenes=[...new Set(changes.map(c=>c.scene||''))],width=Math.max(0,...changes.map(c=>c.key.length)),lines=[`[잔불 배치 수정] 개발판 ${version} · ${date.replace('T',' ')} · 기준 해상도 ${resolution}`];
 for(const s of scenes){lines.push('장면 '+(s||'(없음)'));for(const c of changes.filter(x=>(x.scene||'')===s)){const d=TUNABLES.get(c.key);lines.push(`- ${c.key.padEnd(width)}  ${d?changeLine(d,c.from,c.to):JSON.stringify(c.to)}${c.note?'  · '+c.note:''}`);}}
 return lines.join('\n')+'\n```json\n'+JSON.stringify({version,date,changes})+'\n```\n';
}
/** 붙여 넣은 글(또는 json 파일 내용)에서 JSON을 꺼낸다. */
export function parseFeedback(text){const s=String(text),block=s.match(/```json\s*([\s\S]*?)```/),raw=block?block[1]:s.slice(s.indexOf('{'),s.lastIndexOf('}')+1),data=JSON.parse(raw);if(!Array.isArray(data.changes))throw new Error('changes 목록이 없습니다.');return data;}
/** 같은 키에 그대로 반영한다. 등록부에 없는 키는 반영하지 않고 돌려준다. base가 다르면(그 사이 값이 바뀜) 알려만 준다.
 *  칸이 여럿인 값은 to에 든 칸만 지금 값 위에 덮는다(2판: 바뀐 칸만 온다). 모르는 칸 이름이나 형이 다른 값이 섞이면 그 키는 반영하지 않는다. */
export function applyFeedback(data){const applied=[],unknown=[],moved=[],problems={};
 const okField=(f,v)=>f&&(f.enum?f.enum.includes(v):typeof v==='number'&&Number.isFinite(v));
 for(const c of data.changes){const d=TUNABLES.get(c.key);
  if(!d||c.to==null){unknown.push(c.key);if(d)problems[c.key]=['값이 빠졌습니다'];continue;}
  if(isSingle(d)){const f=d.fields[''],bad=f.track?trackProblems(c.to):!okField(f,c.to)?['값의 형이 맞지 않습니다']:d.group==='fx'&&!f.enum&&(c.to<f.min||c.to>f.max)?[`${c.to} (${f.min}~${f.max})`]:[];if(bad.length){unknown.push(c.key);problems[c.key]=bad;continue;}const now=roundTunable(d,d.get());if(c.from!=null&&!sameTunable(roundTunable(d,c.from),now))moved.push({key:c.key,expected:c.from,found:now});d.set(roundTunable(d,c.to));applied.push(c.key);continue;}
  const keys=typeof c.to==='object'?Object.keys(c.to):[];if(!keys.length||keys.some(k=>!okField(d.fields[k],c.to[k]))){unknown.push(c.key);continue;}
  const now=roundTunable(d,d.get());if(c.from&&typeof c.from==='object'){const want=roundTunable(d,{...now,...c.from});if(Object.keys(c.from).some(k=>k in d.fields&&want[k]!==now[k]))moved.push({key:c.key,expected:c.from,found:Object.fromEntries(Object.keys(c.from).map(k=>[k,now[k]]))});}
  d.set(roundTunable(d,{...now,...c.to}));applied.push(c.key);}
 return {applied,unknown,moved,problems};}
