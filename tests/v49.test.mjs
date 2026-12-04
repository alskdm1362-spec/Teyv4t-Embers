import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {HEROES,PARTS,createGame} from '../dist/engine.js';
import {SPRITE_TUNE,SPRITE_NUDGE,LOSS_BOXES,CUTIN_ART,LOSS_PARTS,CUTIN_KINDS,LOSS_LIMBS,LIMB_DEFAULT,TUNABLES,TUNABLE_KINDS,tunable,isSingle,isLimb,getTunable,setTunable,roundTunable,sameTunable,spriteTune,lossBox,lossTemp,cutinTune,cutinVars,cutinKind,changeLine,changedFields,formatFeedback,parseFeedback,applyFeedback} from '../dist/layout-tuning.js';
import {CAST_FEET,CAST_FOOT_X,CAST_NUDGE,CAST_SPRITES,spriteFrame,spriteVars,castPose,castArt} from '../dist/cast-art.js';
import {lossParts,lossLayerHTML,lossMaskStyle,lossMaskSVG,lossMaskValue,limbPieces} from '../dist/loss-glitch.js';
import {sideNavItem} from '../dist/presentation-ui.js';
import {settingsMarkup} from '../dist/menu-ui.js';
import {GUIDE,GUIDE_SHOTS} from '../dist/guide.js';
import {VERSION} from '../dist/version.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8'),exists=name=>fs.existsSync(new URL('../dist/'+name,import.meta.url));
const POSES={lohen:8,durin:9,kinich:6,cyno:11,illuga:9,jahoda:7,lyney:8}; // v0.56: 12-04 PSD 자세로 바꿈(야호다는 PSD에 없어 그대로)

test('v0.49 §2-0 위치값 한곳: sprite numbers live in layout-tuning.js and cast-art.js reads them unchanged',()=>{
 assert.deepEqual(Object.keys(SPRITE_TUNE),Object.keys(HEROES));
 for(const [id,n] of Object.entries(POSES)){assert.equal(Object.keys(SPRITE_TUNE[id]).length,n,id);assert.ok(SPRITE_TUNE[id].idle&&SPRITE_TUNE[id].guard&&SPRITE_TUNE[id].collapse&&SPRITE_TUNE[id].attack1,id);}
 // 표본: v0.56 PSD 그림은 한 캔버스라 자세마다 발 x · 배율이 같다. 야호다는 v0.48 값 그대로(배율 = base × 포즈 비율, 소수 넷째 자리)
 assert.deepEqual(spriteFrame('lohen','guard'),{foot:.431,scale:1.6786,y:0});assert.deepEqual(spriteFrame('cyno'),{foot:.527,scale:1.6786,y:0});assert.equal(spriteFrame('jahoda','draw').scale,+(1.3812*.7062).toFixed(4));
 assert.deepEqual(spriteFrame('lohen','no-such-pose'),spriteFrame('lohen','idle'),'없는 자세는 대기 자세 값');
 for(const [id,poses] of Object.entries(SPRITE_TUNE))for(const [pose,t] of Object.entries(poses)){assert.equal(t.y,0,'세로 보정 기본값은 0');assert.equal(CAST_FEET[id][pose],t.foot);if(pose!=='idle')assert.ok(Math.abs(CAST_SPRITES[id].base*CAST_SPRITES[id].poses[pose]-t.scale)<1e-9);}
 assert.equal(CAST_SPRITES.durin.base,SPRITE_TUNE.durin.idle.scale);assert.equal(CAST_FOOT_X.lyney,SPRITE_TUNE.lyney.idle.foot);assert.equal(CAST_NUDGE,SPRITE_NUDGE);assert.deepEqual(Object.keys(CAST_SPRITES),Object.keys(HEROES));
 assert.equal(spriteVars('jahoda'),'--foot-x:0.446;--sprite-scale:1.3812;--nudge:0.07','y가 0이면 변수를 더 걸지 않는다(예전 문자열 그대로)');
 // 컷인 그림: 값이 없으면 CSS 기본 위치
 for(const id of Object.keys(HEROES)){assert.deepEqual(CUTIN_ART[id],{});for(const kind of Object.keys(CUTIN_KINDS)){assert.deepEqual(cutinTune(id,kind),{x:0,y:0,zoom:1});assert.equal(cutinVars(id,kind),'');}}
 assert.equal(cutinKind('breakdown',2),'breakdown-2');assert.equal(cutinKind('breakdown',1),'breakdown-1');assert.equal(cutinKind('injury-eyes'),'injury-eye');assert.equal(cutinKind('injury-leftArm'),'injury-arm');assert.equal(cutinKind('injury-rightLeg'),'injury-leg');assert.equal(cutinKind('ultimate'),'ultimate');
 const css=src('feedback-v28.css');assert.match(css,/\.in-battle \.fighter \.sprite\{top:calc\(var\(--sprite-y,0\)\*1px\)\}/);assert.match(css,/\.skill-scene \.cutin-art\{translate:calc\(var\(--cutin-x,0\)\*1%\) calc\(var\(--cutin-y,0\)\*1%\);scale:var\(--cutin-zoom,1\)\}/);
});

test('v0.49 §2-0 등록부: every draggable value has a fixed key, a kind, a unit and a place it applies to',()=>{
 const keys=[...TUNABLES.keys()],count=p=>keys.filter(k=>k.startsWith(p)).length;
 assert.equal(count('sprite.'),80*3+10);assert.equal(count('loss.'),80+80*4,'눈 80 + 팔다리는 모든 자세(2판) — v0.56 PSD 자세 80장');assert.equal(count('cutin.'),10*7);assert.equal(TUNABLES.size-[...TUNABLES.keys()].filter(k=>/^(camera|fx)\./.test(k)).length,720,'칸 수(camera · fx 제외) — v0.55 568 + v0.56 PSD 자세 19장 × 8');
 for(const k of ['sprite.lohen.guard.foot','sprite.lohen.guard.y','sprite.lohen.guard.scale','sprite.jahoda.nudge','loss.lyney.idle.eyes','loss.cyno.collapse.leftLeg','cutin.cyno.injury-eye','cutin.kinich.injury-arm','cutin.durin.breakdown-2'])assert.ok(tunable(k),k);
 assert.equal(tunable('loss.lohen.attack1.leftArm').kind,'lossbox','2판: 공격 자세의 팔다리도 등록부에 있다');assert.equal(TUNABLE_KINDS.lossbox,'결손 상자');
 for(const d of TUNABLES.values()){assert.ok(TUNABLE_KINDS[d.kind],d.key);assert.ok(d.unit&&d.applies,d.key);if(['camera','fx'].includes(d.group))continue;assert.ok(['sprite','loss','cutin'].includes(d.group));assert.ok(Object.keys(d.fields).length>=1);const v=d.get();assert.ok(isSingle(d)?typeof v==='number':Object.entries(d.fields).every(([f,spec])=>spec.enum?spec.enum.includes(v[f]):typeof v[f]==='number'),d.key);}
 assert.equal(tunable('sprite.lohen.guard.foot').kind,'point');assert.equal(tunable('sprite.lohen.guard.scale').kind,'size');assert.equal(tunable('loss.lyney.idle.eyes').kind,'box');assert.equal(tunable('cutin.cyno.injury-eye').kind,'frame');
 // 쓰고 읽기 — 등록부를 거친 값이 게임이 읽는 값이다
 const before=getTunable('sprite.cyno.guard.foot');assert.ok(setTunable('sprite.cyno.guard.foot',.5123));assert.equal(spriteFrame('cyno','guard').foot,.512);assert.equal(CAST_FEET.cyno.guard,.512);setTunable('sprite.cyno.guard.foot',before);assert.equal(spriteFrame('cyno','guard').foot,before);
 setTunable('sprite.lohen.idle.y',-4);assert.match(spriteVars('lohen'),/;--sprite-y:-4$/);setTunable('sprite.lohen.idle.y',0);
 setTunable('cutin.kinich.injury-arm',{x:-6,y:0,zoom:1.12});assert.equal(cutinVars('kinich','injury-arm'),'--cutin-x:-6;--cutin-y:0;--cutin-zoom:1.12');setTunable('cutin.kinich.injury-arm',{x:0,y:0,zoom:1});assert.deepEqual(CUTIN_ART.kinich,{},'기본값으로 돌아오면 표에서 지운다');
 assert.equal(setTunable('loss.nobody.idle.eyes',{x:1}),false);
});

test('v0.49 §1-5 · §1-6 결손 좌표: eyes and limbs for every pose, limbs carry the cut side and the mask numbers, idle is the fallback',()=>{
 assert.deepEqual([...LOSS_PARTS],PARTS);assert.deepEqual([...LOSS_LIMBS],PARTS.filter(p=>p!=='eyes'));assert.deepEqual({...LIMB_DEFAULT},{joint:'a',alpha:0,feather:2,band:10,gap:0,frags:0});
 let limbs=0;
 for(const [id,n] of Object.entries(POSES)){assert.equal(Object.keys(LOSS_BOXES[id]).length,n,id);
  for(const [pose,parts] of Object.entries(LOSS_BOXES[id])){assert.ok(SPRITE_TUNE[id][pose],id+'/'+pose);assert.deepEqual(Object.keys(parts).sort(),[...PARTS].sort(),id+'/'+pose+': 다섯 부위 모두');
   for(const [part,b] of Object.entries(parts)){for(const k of ['x','y','w','h','r'])assert.equal(typeof b[k],'number',`${id}/${pose}/${part}.${k}`);assert.ok(b.x>0&&b.x<100&&b.y>0&&b.y<100&&b.w>1&&b.w<60&&b.h>1&&b.h<60&&Math.abs(b.r)<=180,`${id}/${pose}/${part}`);
    if(part==='eyes'){assert.deepEqual(Object.keys(b),['x','y','w','h','r']);continue;}
    limbs++;assert.deepEqual(Object.keys(b),['x','y','w','h','r','joint','alpha','feather','band','gap','frags'],`${id}/${pose}/${part}`);assert.ok(['a','b'].includes(b.joint));
    // 12-01: 나모 님 검수 값이 들어오면서 처음 값(비움 0 · 흐림 2 · 띠 10 · 간격 0 · 파편 0)에서 바뀐 칸이 있다 — 등록부 범위 안인지만 본다
    {const F=tunable(`loss.${id}.${pose}.${part}`).fields;for(const f of ['alpha','feather','band','gap','frags'])assert.ok(typeof b[f]==='number'&&b[f]>=F[f].min&&b[f]<=F[f].max,`${id}/${pose}/${part}.${f}=${b[f]}`);}}}}
 assert.equal(limbs,58*4,'v0.56: 바꾼 여섯 명은 모든 자세 51장 + 야호다 7장 — 임의 지정, 나모 님 검수 대기');
 assert.deepEqual(lossBox('lohen','idle','eyes'),LOSS_BOXES.lohen.idle.eyes);assert.equal(lossBox('nobody','idle','eyes'),null);assert.ok(isLimb('leftArm')&&!isLimb('eyes'));
 // 좌표가 없는 자세의 팔다리는 idle 값을 임시로 쓴다(눈은 그렇지 않다). 고치면 그 자세의 값이 되고, unset으로 다시 임시값으로.
 const key='loss.cyno.attack1.leftLeg',d=tunable(key),own=LOSS_BOXES.cyno.attack1.leftLeg;assert.equal(d.temp(),false);
 delete LOSS_BOXES.cyno.attack1.leftLeg;assert.equal(lossTemp('cyno','attack1','leftLeg'),true);assert.equal(d.temp(),true);assert.deepEqual(lossBox('cyno','attack1','leftLeg'),lossBox('cyno','idle','leftLeg'));assert.deepEqual(getTunable(key),lossBox('cyno','idle','leftLeg'));
 setTunable(key,{...getTunable(key),gap:3});assert.equal(d.temp(),false);assert.equal(LOSS_BOXES.cyno.attack1.leftLeg.gap,3);assert.equal(LOSS_BOXES.cyno.idle.leftLeg.gap,0,'idle 값은 그대로');
 d.unset();assert.equal(d.temp(),true);LOSS_BOXES.cyno.attack1.leftLeg=own;assert.equal(d.temp(),false);
 const eyes=LOSS_BOXES.cyno.attack1.eyes;delete LOSS_BOXES.cyno.attack1.eyes;assert.equal(lossBox('cyno','attack1','eyes'),null,'눈은 빌려 쓰지 않는다');LOSS_BOXES.cyno.attack1.eyes=eyes;
 // 자릿수 · 범위: alpha 0~0.5, 파편 0~3, 절단면은 a/b만
 assert.deepEqual(roundTunable(d,{...own,alpha:.9,frags:7,gap:-2,joint:'z',band:0}),{...roundTunable(d,own),alpha:.5,frags:3,gap:0,joint:'a',band:1});
});

test('v0.49 §1 결손 표현: only 결손(3) parts show; eyes get a patch, limbs get a mask on the picture and a thin band at the cut',()=>{
 const s=createGame(3,{tutorial:false}),h=s.heroes.lohen;
 assert.equal(lossLayerHTML('lohen',h),'','다친 곳이 없으면 덮개도 없다');assert.equal(lossMaskStyle('lohen',h),'');h.body.eyes=2;h.body.leftArm=1;assert.equal(lossLayerHTML('lohen',h),'','경상 · 중상에는 붙이지 않는다');assert.equal(lossMaskStyle('lohen',h),'');
 h.body.eyes=3;let html=lossLayerHTML('lohen',h);assert.match(html,/^<span class="loss-glitch" data-loss="lohen" aria-hidden="true"><i class="loss-patch" data-part="eyes" style="--x:43\.2;--y:49;--w:5\.5;--h:2\.6;--r:0;--t:\d+ms;--d:-?\d+ms;--o:[\d.]+;--j:-?\d+ms"><\/i><\/span>$/);
 assert.equal(lossMaskStyle('lohen',h),'','눈은 마스크로 비우지 않는다(§1-5)');
 for(const part of PARTS)h.body[part]=3;html=lossLayerHTML('lohen',h);assert.deepEqual(lossParts(h),[...PARTS]);
 // 눈 패치 1 + 팔다리마다 절단면 띠 1 · 파편 자리 3(기본 0개라 모두 꺼짐). 팔다리를 통째로 덮는 패치는 없다(1판 방식 폐기).
 assert.equal((html.match(/<i /g)||[]).length,1+4*4);assert.equal((html.match(/class="loss-patch loss-band" data-part="\w+" data-piece="band"/g)||[]).length,4);assert.equal((html.match(/class="loss-patch loss-frag off"/g)||[]).length,12);assert.equal((html.match(/class="loss-patch" /g)||[]).length,1);
 // 2판: 공격 자세에서도 숨기지 않는다 — 띠도 마스크도 그 자세 값으로
 for(const pose of ['attack1','attack2','guard','collapse']){const out=lossLayerHTML('lohen',h,{pose});assert.equal((out.match(/class="loss-patch loss-band"/g)||[]).length,4,pose);assert.doesNotMatch(out,/loss-band off/);assert.match(lossMaskStyle('lohen',h,{pose}),/^--loss-mask:url\('data:image\/svg\+xml,/,pose);assert.notEqual(lossMaskStyle('lohen',h,{pose}),lossMaskStyle('lohen',h),pose+': 자세마다 다른 마스크');}
 assert.match(lossLayerHTML('lohen',h,{pose:'attack1'}),/class="loss-patch" data-part="eyes" style="--x:50\.2;/);assert.match(lossLayerHTML('lohen',h,{pose:'collapse'}),/--x:46\.3;--y:50\.3;/);
 // 패치마다 속도(0.9~1.1배)와 시작 칸이 다르다. 다시 그려도 같다.
 html=lossLayerHTML('lohen',h,{pose:'collapse'});const times=[...html.matchAll(/--t:(\d+)ms;--d:(-?\d+)ms/g)].map(m=>[+m[1],+m[2]]);assert.equal(times.length,17);for(const [t,d] of times){assert.ok(t>=Math.floor(1067/1.1)&&t<=Math.ceil(1067/.9),'속도 '+t);assert.ok(d<=0&&-d<t);}assert.ok(new Set(times.map(String)).size>=12);assert.equal(html,lossLayerHTML('lohen',h,{pose:'collapse'}));
 // 띠 · 파편의 자리: 절단면(joint)에서 팔다리 쪽으로. 두께 = 길이의 band%, 폭 = 110%, 간격만큼 떨어지고, 파편은 70 · 50 · 35% 크기로 띠 두께의 1.5배씩
 const near=(a,b)=>Object.keys(b).every(k=>Math.abs(a[k]-b[k])<1e-9),box={x:50,y:50,w:10,h:40,r:0,joint:'a',alpha:0,feather:2,band:10,gap:0,frags:0};
 assert.ok(near(limbPieces(box).band,{x:50,y:32,w:11,h:4,r:0}));assert.deepEqual(limbPieces(box).frags,[]);assert.ok(near(limbPieces(box).joint,{x:50,y:30}));
 assert.ok(near(limbPieces({...box,gap:4}).band,{x:50,y:36,w:11,h:4}),'간격 4: 몸과 띠 사이가 빈다');assert.ok(near(limbPieces({...box,joint:'b'}).band,{x:50,y:68,w:11,h:4}),'절단면을 뒤집으면 아래쪽 변에서 위로');
 const fr=limbPieces({...box,frags:3}).frags;assert.equal(fr.length,3);assert.ok(near(fr[0],{x:50,y:38,w:7.7,h:2.8,a:.8})&&near(fr[1],{x:50,y:44,w:5.5,h:2,a:.55})&&near(fr[2],{x:50,y:50,w:3.85,h:1.4,a:.3}));
 assert.ok(near(limbPieces({...box,r:90}).band,{x:68,y:50}),'회전 90도: 위쪽 변이 오른쪽으로 간다');assert.equal(limbPieces({...box,frags:9}).frags.length,3);
 html=lossLayerHTML('lohen',h);const real=lossBox('lohen','idle','leftLeg');setTunable('loss.lohen.idle.leftLeg',{...real,frags:2,gap:4});const more=lossLayerHTML('lohen',h);assert.equal((more.match(/loss-frag off/g)||[]).length,10);assert.match(more,/data-piece="f0" style="[^"]*;--a:0\.8"/);assert.notEqual(more,html);setTunable('loss.lohen.idle.leftLeg',real);assert.equal(lossLayerHTML('lohen',h),html);
 // 마스크: 흰 바탕에 결손 팔다리의 회전 사각형만 어둡게(투명도만큼 남김). 바깥 세 변은 흐리고, 절단면은 그 너머로 늘린 뒤 잘라 칼같이.
 const svg=lossMaskSVG([{...box,r:-30}]);assert.match(svg,/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100" preserveAspectRatio="none">/);assert.match(svg,/<mask id="m"[^>]*><rect width="100" height="100" fill="#fff"\/>/);
 assert.match(svg,/<feGaussianBlur stdDeviation="1"\/>/);assert.match(svg,/<clipPath id="c0"><rect x="-14" y="-20" width="28" height="49"\/><\/clipPath>/,'절단면(위쪽 변, y=-20)에서 자른다');assert.match(svg,/<g transform="translate\(50 50\) rotate\(-30\)"><g clip-path="url\(#c0\)"><rect x="-7" y="-29" width="14" height="51" fill="rgb\(0,0,0\)" filter="url\(#f0\)"\/>/,'사각형은 절단면 너머로 늘려 그리고, 바깥 세 변은 흐림만큼 넓힌다(안쪽은 끝까지 비운다)');
 assert.match(lossMaskSVG([{...box,joint:'b'}]),/<clipPath id="c0"><rect x="-14" y="-29" width="28" height="49"\/>/);assert.match(lossMaskSVG([{...box,alpha:.4}]),/fill="rgb\(102,102,102\)"/,'투명도 0.4 → 그만큼 남는다');assert.doesNotMatch(lossMaskSVG([{...box,feather:0}]),/filter/);assert.match(lossMaskSVG([{...box,feather:0}]),/<rect x="-5" y="-21" width="10" height="41" fill=/);assert.match(lossMaskSVG([{...box,joint:'b'}]),/<rect x="-7" y="-22" width="14" height="51" fill=/);
 assert.equal(lossMaskValue('lohen','idle',['eyes']),'');assert.equal(lossMaskValue('lohen','idle',['leftArm','rightLeg']),lossMaskValue('lohen','idle',['leftArm','rightLeg']),'캐시');assert.notEqual(lossMaskValue('lohen','idle',['leftArm']),lossMaskValue('lohen','idle',['rightLeg']));
 // 나중에 그림 마스크로 바꿔 끼울 자리: maskImage가 있으면 그 부위는 사각형 대신 그 그림을 한 겹 더 건다
 LOSS_BOXES.lohen.idle.leftArm.maskImage='assets/cast36/lohen/mask-leftArm.webp';assert.equal(lossMaskValue('lohen','idle',['leftArm']),'url("assets/cast36/lohen/mask-leftArm.webp")');assert.match(lossMaskValue('lohen','idle',['leftArm','rightLeg']),/^url\("data:image\/svg\+xml,[^"]+"\),url\("assets\/cast36\/lohen\/mask-leftArm\.webp"\)$/);
 setTunable('loss.lohen.idle.leftArm',{...getTunable('loss.lohen.idle.leftArm'),gap:1});assert.equal(LOSS_BOXES.lohen.idle.leftArm.maskImage,'assets/cast36/lohen/mask-leftArm.webp','값을 고쳐도 그림 마스크 경로는 남는다');delete LOSS_BOXES.lohen.idle.leftArm.maskImage;setTunable('loss.lohen.idle.leftArm',{...getTunable('loss.lohen.idle.leftArm'),gap:0});
 // 편집 모드의 결손 강제 켜기(부위별) · 고정 패치는 화면 표시만 바꾼다
 const fresh=createGame(3,{tutorial:false}).heroes.durin;assert.match(lossLayerHTML('durin',fresh,{forced:['rightLeg']}),/^<span class="loss-glitch" data-loss="durin" aria-hidden="true"><i class="loss-patch loss-band" data-part="rightLeg"/);assert.match(lossMaskStyle('durin',fresh,{forced:['rightLeg']}),/^--loss-mask:/);assert.deepEqual(fresh.body,createGame(3,{tutorial:false}).heroes.durin.body);assert.match(lossLayerHTML('durin',fresh,{forced:['eyes'],still:true}),/^<span class="loss-glitch still"/);
 // §1-3 스프라이트 상자: .sprite는 상자(span)이고 그림은 그 안. 마스크는 그림에, 그림자 · 배율 · 움직임은 상자에. 덮개는 상자 바로 뒤, 아하우 그림 앞.
 const app=src('app.js');assert.match(app,/<span class="sprite\$\{lock&&lock!=='idle'\?' posed':''\}" data-anchor-x="\$\{f\.foot\}"[^>]*><img\$\{mask\?` style="\$\{mask\}"`:''\} src=/);assert.match(app,/draggable="false"><\/span>\$\{glitch\}\$\{id==='kinich'/);
 assert.match(app,/lossOn=prefs\.lossGlitch!==false,glitch=lossOn\?lossLayerHTML\(id,h,\{pose,forced:layoutView\?\.forced\?\.\[id\],still:prefs\.fast\|\|!!layoutView\?\.freeze\}\):'',mask=lossOn\?lossMaskStyle\(id,h,\{pose,forced:layoutView\?\.forced\?\.\[id\]\}\):''/,'설정을 끄면 덮개도 마스크도 없다');assert.match(app,/atmosphere\.sync\(\);syncLossGlitch\(\);\}/);
 const css=src('loss-glitch.css');assert.match(css,/\.fighter span\.sprite\{display:inline-block/);assert.match(css,/\.fighter span\.sprite>img\{display:block;width:100%;height:100%;object-fit:contain;/);assert.match(css,/\.in-battle \.fighter span\.sprite>img\{object-position:center bottom\}/);
 const maskRule=css.slice(css.indexOf('.fighter span.sprite>img[style*="--loss-mask"]{'));assert.match(maskRule,/^[^}]*mask-image:var\(--loss-mask\);mask-size:var\(--mw,100%\) var\(--mh,100%\);mask-position:var\(--mx,0\) var\(--my,0\);mask-repeat:no-repeat;mask-composite:intersect\}/);
 for(const f of ['style.css','combat-ui.css','cast-art.css','feedback-v17.css','feedback-v28.css','loss-glitch.css'])assert.doesNotMatch(src(f),/\.sprite\s*>?\s*img[^{]*\{[^}]*(drop-shadow|filter:)/,f+': 그림자는 그림(img)이 아니라 상자에');
 // 자세가 바뀔 때 그림 · 띠 · 마스크를 같은 자리에서 바꾸고, 스프라이트에 거는 움직임은 덮개에도 건다
 const motion=src('motion.js');assert.match(motion,/img\.src=castPose\(owner,p\);/);assert.match(motion,/source\.dataset\.pose=p;setLossPose\(source\.parentElement,p\);/);assert.match(motion,/delete source\.dataset\.pose;setLossPose\(source\.parentElement,null\);/);assert.match(motion,/function twinAnimate\(el,frames,timing\)\{const a=el\.animate\(frames,timing\),twin=lossTwin\(el\);/);assert.doesNotMatch(motion,/source\.animate\(/);
 const js=src('loss-glitch.js');assert.match(js,/export function setLossPose\(fighter,pose\)\{[\s\S]*?applyLoss\(fighter,layer,p\);\s*placeLossLayer\(layer\);/);assert.match(js,/img\.style\.setProperty\('--loss-mask',v\)/);
});

test('v0.49 §1-4 무늬와 규칙: one eight-cell stripe sheet, hard-edged rectangles, CSS-only motion, reduced motion and the setting',()=>{
 const css=src('loss-glitch.css'),patch=css.slice(css.indexOf('.loss-patch{'),css.indexOf('@keyframes lossGlitch'));
 assert.match(src('index.html'),/href="loss-glitch\.css"/);assert.ok(exists('assets/fx/loss-noise.webp'));
 // webp 머리말에서 크기를 읽는다(VP8L 무손실): 8칸 × 192, 높이 224
 const buf=fs.readFileSync(new URL('../dist/assets/fx/loss-noise.webp',import.meta.url));assert.equal(buf.toString('ascii',12,16),'VP8L');const bits=buf.readUInt32LE(21),w=(bits&0x3fff)+1,hh=((bits>>14)&0x3fff)+1;assert.equal(w,8*192);assert.equal(hh,224);
 assert.match(patch,/url\(assets\/fx\/loss-noise\.webp\)[^;]*\/800% /);assert.match(patch,/var\(--accent/,'전투원 고유색 줄');assert.match(patch,/animation:lossGlitch calc\(var\(--t,1067ms\)\*2\) steps\(1,end\) var\(--d,0ms\) infinite/);
 for(const banned of [/border(?!-radius)[^;]*:/,/box-shadow/,/blur\(/,/drop-shadow/,/image-rendering/,/backdrop-filter/,/::before|::after/])assert.doesNotMatch(patch,banned,'패치 규칙: '+banned);
 assert.doesNotMatch(css,/image-rendering:\s*pixelated/,'pixelated 확대를 쓰지 않는다');assert.doesNotMatch(css,/backdrop-filter/);assert.doesNotMatch(css,/[\d.]v[wh]\b/);
 const frames=css.slice(css.indexOf('@keyframes lossGlitch'),css.indexOf('/* 움직임 줄이기'));assert.equal((frames.match(/background-position-x:/g)||[]).length,16+4+1,'16칸 + 떨림 되돌리기 4번 + 끝');assert.equal((frames.match(/px\)/g)||[]).length,6,'떨림은 1~2px, 네 번(고유색 줄 둘이 두 번, 연보라 줄이 두 번)');
 assert.match(css,/\.loss-glitch\.still,\.loss-glitch\.still \.loss-patch\{animation:none\}/);assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{\.loss-glitch,\.loss-patch\{animation:none!important\}\}/);
 assert.match(css,/\.fighter\.retired>\.loss-glitch\{filter:grayscale\(1\) brightness\(\.45\);animation:none\}/);assert.match(css,/\.loss-patch\.off\{opacity:0\}/);assert.match(css,/\.loss-band\{min-height:calc\(3px \/ var\(--scale,1\) \/ var\(--ls,1\)\)\}/,'띠는 화면에서 3px보다 얇아지지 않는다');assert.match(css,/\.loss-frag\{opacity:var\(--a,1\)\}/);assert.match(css,/\.loss-frag\.off\{display:none\}/);assert.match(patch,/transition:opacity 80ms linear/);
 // 매 프레임 JS 계산 없음
 const js=src('loss-glitch.js');assert.doesNotMatch(js,/requestAnimationFrame|setInterval/);
 // 설정 「결손 표현 표시」(2판에서 이름 바뀜): 기본 켬. 끄면 글리치 · 마스크 · 제목 글리치가 모두 사라진다.
 const visual=settingsMarkup({volume:.5,music:.8,sfx:1,fast:false,fastDice:false,shake:true,glow:.85},'visual');assert.match(visual,/결손 표현 표시/);assert.doesNotMatch(visual,/결손 글리치 표시/);assert.match(visual,/id="lossGlitch" checked/);assert.doesNotMatch(settingsMarkup({volume:.5,music:.8,sfx:1,glow:.85,lossGlitch:false},'visual'),/id="lossGlitch" checked/);
 const app=src('app.js');assert.match(app,/lossGlitch:true/);assert.match(app,/if\(id==='lossGlitch'\)\{prefs\.lossGlitch=e\.target\.checked;/);
 // 컷인 제목: 결손 컷인에만, 설정이 켜져 있을 때만
 assert.match(app,/<h2\$\{injured&&prefs\.lossGlitch!==false\?` class="glitch-title" data-text="\$\{esc\(copy\[0\]\)\}"`:''\}>/);assert.match(app,/setTimeout\(burst,2000\+Math\.random\(\)\*1000\)/);assert.match(css,/\.glitch-title\.burst::before\{[^}]*animation:titleCutA 150ms/);
 // §1-8 효과음은 연결하지 않았다
 for(const f of ['sound-cues.js','sound.js'])assert.doesNotMatch(src(f),/loss[-_ ]?glitch|loss-patch|결손 글리치/i,f);
});

test('v0.49 §2 배치 편집 모드: only behind ?qa=1&edit=1, registry-only, and the copied text applies back to the same keys',()=>{
 const app=src('app.js');assert.match(app,/EDIT_MODE=QA_MODE&&new URLSearchParams\(location\.search\)\.get\('edit'\)==='1'/);assert.match(app,/if\(EDIT_MODE\)import\('\.\/layout-edit\.js'\)/);assert.doesNotMatch(app,/from '\.\/layout-edit\.js'/,'일반 플레이에서는 불러오지 않는다');
 for(const f of ['index.html','menu-ui.js'])assert.doesNotMatch(src(f),/layout-edit|edit=1/,f+': 플레이어 메뉴에 나오지 않는다');
 const edit=src('layout-edit.js');for(const k of ["STORE='teyvat-embers-qa-layout-edit'","FIRST=['eyesLoss','eyesSerious','injury','collapse','battle']",'data-le-force=','data-le="flip"','data-le="nomask"','data-le-drag="gap"','임시값 자세','절단면 뒤집기',"e.key==='m'",'changedFields(tunable(key),orig.get(key),c.to,origTemp.has(key))','type="range"','data-le="pose"','data-le="cutin-open"','data-le="note"','data-le="copy"','data-le="file"','data-le="clear"','layout-feedback-','confirm(',"e.key==='r'","e.key==='b'","e.key.toLowerCase()==='z'",'e.shiftKey?10','gameScale()'])assert.ok(edit.includes(k),k);
 assert.doesNotMatch(edit,/saveStore|packSave|localStorage\.setItem\((?!STORE)/,'저장 파일(진행 상태)은 건드리지 않는다');assert.doesNotMatch(edit,/import \{[^}]*\b(act|serialize|hydrate)\b[^}]*\} from '\.\/engine\.js'/,'게임 규칙을 실행하지 않는다');
 // 내보내기 글 형식 → 받기 → 같은 키에 그대로
 const from={sprite:getTunable('sprite.cyno.guard.foot'),box:getTunable('loss.lyney.idle.eyes'),cut:getTunable('cutin.kinich.injury-arm')};
 const changes=[{scene:'eyesLoss',key:'loss.lyney.idle.eyes',from:from.box,to:{...from.box,x:43,y:21.8,w:20.5,r:-4},note:'앞머리에 가려 살짝 위로'},{scene:'eyesLoss',key:'sprite.cyno.guard.foot',from:from.sprite,to:.512,note:'방패가 몸보다 앞으로'},{scene:'injury',key:'cutin.kinich.injury-arm',from:from.cut,to:{x:-6,y:0,zoom:1.12},note:''}];
 const text=formatFeedback({version:VERSION,date:'2026-12-01T21:40',changes});
 assert.match(text,/^\[잔불 배치 수정\] 개발판 0\.\d+ · 2026-12-01 21:40 · 기준 해상도 1280×720\n장면 eyesLoss\n- loss\.lyney\.idle\.eyes +x 49\.7→43\.0  y 48\.3→21\.8  w 5\.5→20\.5  r 0→-4  · 앞머리에 가려 살짝 위로\n- sprite\.cyno\.guard\.foot +0\.527→0\.512  · 방패가 몸보다 앞으로\n장면 injury\n- cutin\.kinich\.injury-arm +x 0→-6%  zoom 1\.00→1\.12\n```json\n/);
 assert.doesNotMatch(text.split('```')[0],/ h \d/,'바뀌지 않은 칸은 넣지 않는다');
 const data=parseFeedback(text);assert.deepEqual(data.changes,changes);assert.deepEqual(parseFeedback(JSON.stringify(data)).changes,changes,'파일로 저장한 JSON도 같은 내용');
 const r=applyFeedback({changes:[...changes,{key:'loss.lyney.idle.tail',to:{x:1,y:1,w:1,h:1,r:0}},{key:'sprite.cyno.guard.foot'}]});
 assert.deepEqual(r.applied,changes.map(c=>c.key));assert.deepEqual(r.unknown,['loss.lyney.idle.tail','sprite.cyno.guard.foot'],'없는 키 · 값이 빠진 것은 반영하지 않고 되묻는다');assert.deepEqual(r.moved,[]);
 assert.deepEqual(getTunable('loss.lyney.idle.eyes'),changes[0].to);assert.equal(spriteFrame('cyno','guard').foot,.512);assert.equal(cutinVars('kinich','injury-arm'),'--cutin-x:-6;--cutin-y:0;--cutin-zoom:1.12');
 assert.equal(applyFeedback({changes}).moved.length,3,'기준값이 다르면 알려 준다(그래도 보낸 값 그대로)');
 setTunable('loss.lyney.idle.eyes',from.box);setTunable('sprite.cyno.guard.foot',from.sprite);setTunable('cutin.kinich.injury-arm',from.cut);assert.ok(sameTunable(getTunable('loss.lyney.idle.eyes'),from.box));
 // 2판 §2-4: 칸이 여럿인 값은 바뀐 칸만 내보내고, 받는 쪽은 그 칸만 지금 값 위에 덮는다
 const limbKey='loss.cyno.guard.leftLeg',limb=tunable(limbKey),limb0=getTunable(limbKey),limb1={...limb0,gap:4,band:8},part=changedFields(limb,limb0,limb1);
 assert.deepEqual(part,{from:{band:10,gap:0},to:{band:8,gap:4}});assert.equal(Object.keys(changedFields(limb,limb0,limb1,true).to).length,11,'임시값 자세를 처음 고치면 to를 통째로');assert.deepEqual(changedFields(tunable('sprite.cyno.guard.foot'),.735,.5),{from:.735,to:.5});
 const limbText=formatFeedback({version:VERSION,date:'2026-12-01T21:40',changes:[{scene:'injury',key:limbKey,...part,note:'붙은 쪽보다 떠 있는 쪽'},{scene:'injury',key:'loss.cyno.guard.rightArm',from:{joint:'a'},to:{joint:'b'},note:''}]});
 assert.match(limbText,/\n- loss\.cyno\.guard\.leftLeg +band 10→8  gap 0→4  · 붙은 쪽보다 떠 있는 쪽\n- loss\.cyno\.guard\.rightArm +joint a→b\n/);assert.match(limbText,/"from":\{"band":10,"gap":0\},"to":\{"band":8,"gap":4\}/);
 const arm0=getTunable('loss.cyno.guard.rightArm'),lr=applyFeedback(parseFeedback(limbText));assert.deepEqual(lr,{applied:[limbKey,'loss.cyno.guard.rightArm'],unknown:[],moved:[],problems:{}});assert.deepEqual(getTunable(limbKey),limb1,'나머지 칸은 그대로');assert.equal(getTunable('loss.cyno.guard.rightArm').joint,'b');
 assert.deepEqual(applyFeedback({changes:[{key:limbKey,from:{gap:0},to:{gap:6}}]}).moved,[{key:limbKey,expected:{gap:0},found:{gap:4}}]);
 assert.deepEqual(applyFeedback({changes:[{key:limbKey,to:{joint:'c'}},{key:limbKey,to:{nope:1}},{key:limbKey,to:{}},{key:limbKey,to:{gap:'4'}}]}).unknown,[limbKey,limbKey,limbKey,limbKey],'모르는 칸 · 형이 다른 값은 반영하지 않는다');
 setTunable(limbKey,limb0);setTunable('loss.cyno.guard.rightArm',arm0);assert.deepEqual(getTunable(limbKey),limb0);
 assert.equal(changeLine(tunable('sprite.lohen.guard.scale'),1.2511,1.3),'1.2511→1.3000');assert.deepEqual(roundTunable(tunable('loss.lohen.idle.eyes'),{x:52.04,y:12.46,w:11,h:5,r:.04}),{x:52,y:12.5,w:11,h:5,r:0});
 // 도구: 파일에 쓰지 않고 시험(--dry). 없는 키가 있으면 종료 코드 1
 const tool=fileURLToPath(new URL('../tools/apply-layout.mjs',import.meta.url)),run=input=>spawnSync(process.execPath,[tool,'-','--dry'],{input,encoding:'utf8'});
 const ok=run(text);assert.equal(ok.status,0,ok.stderr);assert.match(ok.stdout,/받은 수정 3건 · 반영 3건/);const bad=run(JSON.stringify({changes:[{key:'ui.hud.x',to:1}]}));assert.equal(bad.status,1);assert.match(bad.stdout,/되물을 것 1건[\s\S]*ui\.hud\.x/);
 const data0=src('layout-tuning.js');assert.match(data0,/\/\* <layout-data>/);assert.match(data0,/\/\* <\/layout-data> \*\//);
});

test('v0.49 왼쪽 메뉴 · 가이드 · 판 번호: the domain-style side menu on 상세 정보 · 도감 · 환경설정, the guide line, and no rule changes',()=>{
 assert.match(VERSION,/^0\.(49|[5-9]\d)$/);
 const item=sideNavItem({action:'czn-tab',attrs:'data-tab="cards"',name:'카드',sub:'4장',icon:'cards',current:true});
 assert.match(item,/^<button type="button" class="side-nav-item current active" data-action="czn-tab" data-tab="cards" aria-pressed="true"><span class="sn-icon"><svg/);assert.match(item,/<span class="sn-text"><strong>카드<\/strong><small>4장<\/small><\/span><\/button>$/);
 assert.doesNotMatch(sideNavItem({action:'x',name:'이름'}),/sn-icon|<small>/);
 const app=src('app.js');assert.match(app,/<nav class="file-tabs side-nav" aria-label="상세 정보 메뉴">/);assert.match(app,/<nav class="side-nav codex-nav" aria-label="도감 메뉴"><h2>도감<\/h2>/);for(const tab of ['allies','enemies','records'])assert.ok(app.includes(`['${tab}',`),tab);
 const prefs=settingsMarkup({volume:.5,music:.8,sfx:1,glow:.85},'audio',{seed:'EMBR-TEST'});assert.match(prefs,/<nav class="preferences-nav side-nav" aria-label="환경설정 분류"><h2>환경설정<\/h2>/);assert.equal((prefs.match(/class="side-nav-item/g)||[]).length,3);assert.match(prefs,/data-action="settings-tab" data-section="audio" aria-pressed="true"/);assert.doesNotMatch(prefs,/<small>EMBR-TEST<\/small>/,'후속: 보조 설명 줄 없음');assert.match(prefs,/data-action="hub-menu" class="preferences-back"/);
 const css=src('feedback-v28.css'),added=css.slice(css.indexOf('/* ===== v0.49 ====='));assert.ok(added.length>500);assert.match(added,/\.side-nav \.side-nav-item\.current\{/);assert.doesNotMatch(added,/backdrop-filter/);assert.doesNotMatch(added.replace(/var\(--v[wh],1v[wh]\)/g,''),/[\d.]v[wh]\b/,'new CSS uses --vw / --vh');
 // 가이드: 「상흔 게이지와 부상」에 한 줄, 결손 장면으로 다시 찍은 스크린샷. 편집 모드는 가이드에 없다.
 const scar=GUIDE.flatMap(c=>c.items).find(i=>i.id==='scar');assert.match(scar.pages.at(-1).text,/\*\*결손\*\*된 부위는 전투 화면에서 지워진 기록처럼 끊겨 보입니다\./);assert.ok(scar.pages.at(-1).marks.length);for(const shot of GUIDE_SHOTS.scar)assert.ok(exists(`assets/guide/${shot}.webp`),shot);
 assert.doesNotMatch(JSON.stringify(GUIDE),/배치 편집|edit=1/);assert.match(fs.readFileSync(new URL('../tools/guide-shots.py',import.meta.url),'utf8'),/\('scar-3', "F\.qaFixture\('eyesLoss'\)"/);
 // §5: 결정 대기 항목은 손대지 않았다
 const engine=src('engine.js');assert.match(engine,/maxTier:3/);assert.match(src('growth.js'),/IDLE_RULES/);
});

test('v0.49 후속(12-01): QA 화면의 「배치 편집」 탭, 보조 설명 없는 왼쪽 메뉴, 상자 없는 닫기 · 뒤로가기',()=>{
 // 배치 편집 모드는 QA 화면의 탭으로 들어간다(주소를 직접 칠 필요 없음). 탭을 열 때 처음 불러온다.
 const qa=src('qa.html'),qajs=src('qa.js');assert.match(qa,/<button type="button" role="tab" data-tab="layout" aria-selected="false">배치 편집<\/button>/);assert.match(qa,/<section class="pane pane-layout" data-pane="layout" hidden>/);assert.match(qa,/<iframe id="layout-frame" title="배치 편집 모드" allow="clipboard-write"><\/iframe>/,'src는 탭을 열 때 넣는다');assert.match(qa,/href="\.\/\?qa=1&amp;edit=1" target="_blank"/);
 assert.match(qajs,/LAYOUT_SRC='\.\/\?qa=1&edit=1'/);assert.match(qajs,/if\(tab==='layout'&&!layout\.getAttribute\('src'\)\)layout\.src=LAYOUT_SRC;/);assert.match(qajs,/else if\(h==='edit'\)show\('layout'\);/);assert.match(qajs,/tab==='layout'\?'#edit'/);
 assert.match(src('qa.css'),/\.pane-layout #layout-frame\{/);assert.doesNotMatch(src('index.html'),/edit=1/);
 // 상세 정보 · 도감 · 환경설정의 왼쪽 메뉴: 이름만(작은 보조 설명 줄 없음). 비경 창은 그대로.
 const app=src('app.js');assert.match(app,/sideNavItem\(\{action:'czn-tab',attrs:`data-tab="\$\{k\}"`,name,icon:ic,current:cznTab===k\}\)/);assert.match(app,/sideNavItem\(\{action:'codex-tab',attrs:`data-tab="\$\{k\}"`,name,icon:ic,current:tab===k\}\)/);
 const prefs=settingsMarkup({volume:.5,music:.8,sfx:1,glow:.85},'visual',{seed:'EMBR-TEST'}),nav=prefs.slice(prefs.indexOf('<nav'),prefs.indexOf('</nav>'));assert.equal((nav.match(/class="side-nav-item/g)||[]).length,3);assert.doesNotMatch(nav,/<small>/);
 // 닫기(×): 상자 없이, 내용에서 더 떨어진 모서리 쪽으로. 상세 정보의 뒤로가기: 제목 왼쪽의 상자 없는 세모.
 const css=src('feedback-v28.css'),added=css.slice(css.indexOf('/* ===== v0.49 후속 (나모 님 12-01)'));assert.ok(added.length>400);
 assert.match(added,/#overlay \.modal\.modern-surface \.surface-close,\.media-viewer>\.surface-close\{border:0!important;background:none!important;clip-path:none!important;/);
 assert.match(added,/>\.surface-header \.surface-close\{translate:calc\(2\.6 \* var\(--vw\)\) calc\(-1\.4 \* var\(--vh\)\)\}/);
 assert.match(added,/\.personnel-file \.file-back\{left:9\.4%!important;[^}]*border:0!important;background:none!important;clip-path:none!important;/);
 assert.doesNotMatch(added,/backdrop-filter/);assert.doesNotMatch(added.replace(/var\(--v[wh]\)/g,''),/[\d.]v[wh]\b/);
});
