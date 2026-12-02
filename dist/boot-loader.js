/* v0.52 #8 첫 화면 로딩: 게임을 열면 그림 · 글꼴을 먼저 받아 두고 막대로 보여 준다.
   중간에 그림이 늦게 떠서 흐름이 끊기지 않도록, 받은 그림은 Image 객체로 쥐고 있어 같은 문서에서 다시 받지 않는다.
   목록은 assets/preload.json(tools/make-preload.mjs가 만든다). QA 화면(?qa=1)에서는 건너뛴다. */
const Q=new URLSearchParams(location.search),QA=Q.get('qa')==='1'||Q.get('boot')==='0'; // ?boot=0: 가이드 촬영 도구 등 자동 조작에서 로딩 생략
const CONCURRENCY=8,SKIP_AFTER_MS=6000;
export const bootHeld=[];
function finish(root){if(!root||root.dataset.done)return;root.dataset.done='1';root.classList.add('done');document.documentElement.classList.remove('booting');setTimeout(()=>root.remove(),600);window.dispatchEvent(new Event('embers-boot-done'));}
async function boot(){
 const root=document.getElementById('boot-loader');if(!root)return;
 if(QA){finish(root);return;}
 const bar=root.querySelector('.bl-bar i'),label=root.querySelector('.bl-count'),skip=root.querySelector('.bl-skip');
 skip?.addEventListener('click',()=>finish(root));setTimeout(()=>skip?.removeAttribute('hidden'),SKIP_AFTER_MS);
 let files=[];try{files=(await (await fetch('assets/preload.json',{cache:'no-cache'})).json()).files||[];}catch{finish(root);return;}
 let done=0;const total=files.length,tick=()=>{done++;const p=total?done/total:1;if(bar)bar.style.transform=`scaleX(${p})`;if(label)label.textContent=`${Math.round(p*100)}%`;};
 const one=src=>new Promise(res=>{if(/\.(woff2?|ttf)$/i.test(src)){fetch(src).then(r=>r.blob()).catch(()=>null).finally(res);return;}const img=new Image();img.decoding='async';img.onload=img.onerror=()=>res();img.src=src;bootHeld.push(img);});
 let i=0;await Promise.all(Array.from({length:CONCURRENCY},async()=>{while(i<files.length){const src=files[i++];await one(src);tick();if(root.dataset.done)return;}}));
 finish(root);
}
boot();
