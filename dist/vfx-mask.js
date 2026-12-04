// v0.41 나모 님: 카드 영역은 항상 앞. 이펙트 층은 화면 전체를 덮는 캔버스라서, 그린 뒤 손패 카드 자리만 지워 카드가 이펙트 위에 보이게 한다.
// (결합 빛처럼 카드 위에서 터져야 하는 연출은 부르지 않는다.)
export function maskCards(c){const cards=document.querySelectorAll('.hand [data-card]');if(!cards.length)return;const k=c.canvas.width/Math.max(1,innerWidth);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
 for(const el of cards){const r=el.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)continue;c.clearRect(Math.floor(r.left*k),Math.floor(r.top*k),Math.ceil(r.width*k)+1,Math.ceil(r.height*k)+1);}c.restore();}
// v0.57 이펙트를 2.5배로 키우면서 땅에 닿는 부분이 손패 줄(파티 목록 · 턴 종료 버튼 포함)까지 내려온다.
// 손패 카드 윗줄 아래로 넘친 이펙트는 UI_KEEP만 남기고 옅게(위로 UI_FADE px 동안 서서히). 카드 자리는 maskCards가 아예 지운다.
export const UI_KEEP=.35,UI_FADE=36;
export function fadeBelowHand(c){const cards=document.querySelectorAll('.hand [data-card]');let top=Infinity;for(const el of cards){const r=el.getBoundingClientRect();if(r.width>=4&&r.bottom>0)top=Math.min(top,r.top);}if(!isFinite(top)||top>=innerHeight)return;
 const k=c.canvas.width/Math.max(1,innerWidth),y0=Math.max(0,(top-UI_FADE)*k),y1=top*k;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${1-UI_KEEP})`);c.fillStyle=g;c.fillRect(0,y0,c.canvas.width,y1-y0+1);c.fillStyle=`rgba(0,0,0,${1-UI_KEEP})`;c.fillRect(0,y1,c.canvas.width,c.canvas.height-y1);c.restore();}
