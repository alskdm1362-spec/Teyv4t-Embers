// v0.41 나모 님: 카드 영역은 항상 앞. 이펙트 층은 화면 전체를 덮는 캔버스라서, 그린 뒤 손패 카드 자리만 지워 카드가 이펙트 위에 보이게 한다.
// (결합 빛처럼 카드 위에서 터져야 하는 연출은 부르지 않는다.)
export function maskCards(c){const cards=document.querySelectorAll('.hand [data-card]');if(!cards.length)return;const k=c.canvas.width/Math.max(1,innerWidth);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
 for(const el of cards){const r=el.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)continue;c.clearRect(Math.floor(r.left*k),Math.floor(r.top*k),Math.ceil(r.width*k)+1,Math.ceil(r.height*k)+1);}c.restore();}
