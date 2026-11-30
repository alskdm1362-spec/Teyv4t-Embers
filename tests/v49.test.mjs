import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {HEROES,PARTS,createGame} from '../dist/engine.js';
import {SPRITE_TUNE,SPRITE_NUDGE,LOSS_BOXES,CUTIN_ART,LOSS_PARTS,CUTIN_KINDS,TUNABLES,TUNABLE_KINDS,tunable,isSingle,getTunable,setTunable,roundTunable,sameTunable,spriteTune,lossBox,cutinTune,cutinVars,cutinKind,changeLine,formatFeedback,parseFeedback,applyFeedback} from '../dist/layout-tuning.js';
import {CAST_FEET,CAST_FOOT_X,CAST_NUDGE,CAST_SPRITES,spriteFrame,spriteVars,castPose,castArt} from '../dist/cast-art.js';
import {lossParts,lossLayerHTML} from '../dist/loss-glitch.js';
import {sideNavItem} from '../dist/presentation-ui.js';
import {settingsMarkup} from '../dist/menu-ui.js';
import {GUIDE,GUIDE_SHOTS} from '../dist/guide.js';
import {VERSION} from '../dist/version.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8'),exists=name=>fs.existsSync(new URL('../dist/'+name,import.meta.url));
const POSES={lohen:5,durin:5,kinich:5,cyno:5,illuga:5,jahoda:7,lyney:7};

test('v0.49 §2-0 위치값 한곳: sprite numbers live in layout-tuning.js and cast-art.js reads them unchanged',()=>{
 assert.deepEqual(Object.keys(SPRITE_TUNE),Object.keys(HEROES));
 for(const [id,n] of Object.entries(POSES)){assert.equal(Object.keys(SPRITE_TUNE[id]).length,n,id);assert.ok(SPRITE_TUNE[id].idle&&SPRITE_TUNE[id].guard&&SPRITE_TUNE[id].collapse&&SPRITE_TUNE[id].attack1,id);}
 // v0.48까지의 값 그대로(표본): 발 x · 배율(= base × 포즈 비율, 소수 넷째 자리)
 assert.deepEqual(spriteFrame('lohen','guard'),{foot:.343,scale:1.2511,y:0});assert.deepEqual(spriteFrame('cyno'),{foot:.69,scale:1.2646,y:0});assert.equal(spriteFrame('jahoda','draw').scale,+(1.3812*.7062).toFixed(4));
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
 assert.equal(count('sprite.'),39*3+7);assert.equal(count('loss.'),39+7*3*4);assert.equal(count('cutin.'),7*7);assert.equal(TUNABLES.size,296);
 for(const k of ['sprite.lohen.guard.foot','sprite.lohen.guard.y','sprite.lohen.guard.scale','sprite.jahoda.nudge','loss.lyney.idle.eyes','loss.cyno.collapse.leftLeg','cutin.cyno.injury-eye','cutin.kinich.injury-arm','cutin.durin.breakdown-2'])assert.ok(tunable(k),k);
 assert.equal(tunable('loss.lohen.attack1.leftArm'),null,'공격 자세의 팔다리는 1차 범위 밖');
 for(const d of TUNABLES.values()){assert.ok(TUNABLE_KINDS[d.kind],d.key);assert.ok(d.unit&&d.applies,d.key);assert.ok(['sprite','loss','cutin'].includes(d.group));assert.ok(Object.keys(d.fields).length>=1);const v=d.get();assert.ok(isSingle(d)?typeof v==='number':Object.keys(d.fields).every(f=>typeof v[f]==='number'),d.key);}
 assert.equal(tunable('sprite.lohen.guard.foot').kind,'point');assert.equal(tunable('sprite.lohen.guard.scale').kind,'size');assert.equal(tunable('loss.lyney.idle.eyes').kind,'box');assert.equal(tunable('cutin.cyno.injury-eye').kind,'frame');
 // 쓰고 읽기 — 등록부를 거친 값이 게임이 읽는 값이다
 const before=getTunable('sprite.cyno.guard.foot');assert.ok(setTunable('sprite.cyno.guard.foot',.5123));assert.equal(spriteFrame('cyno','guard').foot,.512);assert.equal(CAST_FEET.cyno.guard,.512);setTunable('sprite.cyno.guard.foot',before);assert.equal(spriteFrame('cyno','guard').foot,before);
 setTunable('sprite.lohen.idle.y',-4);assert.match(spriteVars('lohen'),/;--sprite-y:-4$/);setTunable('sprite.lohen.idle.y',0);
 setTunable('cutin.kinich.injury-arm',{x:-6,y:0,zoom:1.12});assert.equal(cutinVars('kinich','injury-arm'),'--cutin-x:-6;--cutin-y:0;--cutin-zoom:1.12');setTunable('cutin.kinich.injury-arm',{x:0,y:0,zoom:1});assert.deepEqual(CUTIN_ART.kinich,{},'기본값으로 돌아오면 표에서 지운다');
 assert.equal(setTunable('loss.nobody.idle.eyes',{x:1}),false);
});

test('v0.49 §1-5 결손 패치 좌표: eyes for every pose, limbs for idle · guard · collapse, all inside the drawn picture',()=>{
 assert.deepEqual([...LOSS_PARTS],PARTS);
 for(const [id,n] of Object.entries(POSES)){assert.equal(Object.keys(LOSS_BOXES[id]).length,n,id);
  for(const [pose,parts] of Object.entries(LOSS_BOXES[id])){assert.ok(SPRITE_TUNE[id][pose],id+'/'+pose);assert.ok(parts.eyes,id+'/'+pose+' eyes');
   assert.deepEqual(Object.keys(parts).sort(),(['idle','guard','collapse'].includes(pose)?[...PARTS]:['eyes']).sort(),id+'/'+pose);
   for(const [part,b] of Object.entries(parts)){for(const k of ['x','y','w','h','r'])assert.equal(typeof b[k],'number',`${id}/${pose}/${part}.${k}`);assert.ok(b.x>0&&b.x<100&&b.y>0&&b.y<100&&b.w>1&&b.w<60&&b.h>1&&b.h<60&&Math.abs(b.r)<=90,`${id}/${pose}/${part}`);}}}
 assert.deepEqual(lossBox('lohen','idle','eyes'),LOSS_BOXES.lohen.idle.eyes);assert.equal(lossBox('lohen','attack2','leftArm'),null);assert.equal(lossBox('nobody','idle','eyes'),null);
});

test('v0.49 §1 결손 글리치: only 결손(3) parts get a patch, on a layer that follows the sprite; the pose decides the box',()=>{
 const s=createGame(3,{tutorial:false}),h=s.heroes.lohen;
 assert.equal(lossLayerHTML('lohen',h),'','다친 곳이 없으면 덮개도 없다');h.body.eyes=2;h.body.leftArm=1;assert.equal(lossLayerHTML('lohen',h),'','경상 · 중상에는 붙이지 않는다');
 h.body.eyes=3;let html=lossLayerHTML('lohen',h);assert.match(html,/^<span class="loss-glitch" data-loss="lohen" aria-hidden="true"><i class="loss-patch" data-part="eyes" style="--x:52;--y:12\.5;--w:11;--h:5;--r:0;--t:\d+ms;--d:-?\d+ms;--o:[\d.]+;--j:-?\d+ms"><\/i><\/span>$/);
 for(const part of PARTS)h.body[part]=3;html=lossLayerHTML('lohen',h);assert.equal((html.match(/class="loss-patch"/g)||[]).length,5);assert.deepEqual(lossParts(h),[...PARTS]);
 // 자세에 좌표가 없는 부위는 숨긴다(.off) — 공격 자세의 팔다리
 html=lossLayerHTML('lohen',h,{pose:'attack1'});assert.equal((html.match(/class="loss-patch off"/g)||[]).length,4);assert.match(html,/class="loss-patch" data-part="eyes" style="--x:80;/);
 html=lossLayerHTML('lohen',h,{pose:'collapse'});assert.equal((html.match(/class="loss-patch off"/g)||[]).length,0);assert.match(html,/--x:61\.5;--y:38\.5;/);
 // 패치마다 속도(0.9~1.1배)와 시작 칸이 다르다. 다시 그려도 같다.
 const times=[...html.matchAll(/--t:(\d+)ms;--d:(-?\d+)ms/g)].map(m=>[+m[1],+m[2]]);assert.equal(times.length,5);for(const [t,d] of times){assert.ok(t>=Math.floor(1067/1.1)&&t<=Math.ceil(1067/.9),'속도 '+t);assert.ok(d<=0&&-d<t);}assert.ok(new Set(times.map(String)).size>=4);assert.equal(html,lossLayerHTML('lohen',h,{pose:'collapse'}));
 // 편집 모드의 결손 강제 켜기 · 고정 패치는 화면 표시만 바꾼다
 const fresh=createGame(3,{tutorial:false}).heroes.durin;assert.match(lossLayerHTML('durin',fresh,{forced:[...PARTS]}),/data-part="rightLeg"/);assert.deepEqual(fresh.body,createGame(3,{tutorial:false}).heroes.durin.body);assert.match(lossLayerHTML('durin',fresh,{forced:['eyes'],still:true}),/^<span class="loss-glitch still"/);
 // 키니치의 아하우에는 붙이지 않는다: 덮개는 .sprite 바로 뒤, 아하우 그림 앞
 const app=src('app.js');assert.match(app,/draggable="false">\$\{glitch\}\$\{id==='kinich'/);assert.match(app,/prefs\.lossGlitch===false\?'':lossLayerHTML\(id,h,\{pose,forced:layoutView\?\.forced\?\.\[id\],still:prefs\.fast\|\|!!layoutView\?\.freeze\}\)/);assert.match(app,/atmosphere\.sync\(\);syncLossGlitch\(\);\}/);
 // 자세가 바뀔 때 패치도 바꾸고, 스프라이트에 거는 움직임은 덮개에도 건다
 const motion=src('motion.js');assert.match(motion,/source\.dataset\.pose=p;setLossPose\(source\.parentElement,p\);/);assert.match(motion,/delete source\.dataset\.pose;setLossPose\(source\.parentElement,null\);/);assert.match(motion,/function twinAnimate\(el,frames,timing\)\{const a=el\.animate\(frames,timing\),twin=lossTwin\(el\);/);assert.doesNotMatch(motion,/source\.animate\(/);
});

test('v0.49 §1-4 무늬와 규칙: one eight-cell stripe sheet, hard-edged rectangles, CSS-only motion, reduced motion and the setting',()=>{
 const css=src('loss-glitch.css'),patch=css.slice(css.indexOf('.loss-patch{'),css.indexOf('@keyframes lossGlitch'));
 assert.match(src('index.html'),/href="loss-glitch\.css"/);assert.ok(exists('assets/fx/loss-noise.webp'));
 // webp 머리말에서 크기를 읽는다(VP8L 무손실): 8칸 × 192, 높이 224
 const buf=fs.readFileSync(new URL('../dist/assets/fx/loss-noise.webp',import.meta.url));assert.equal(buf.toString('ascii',12,16),'VP8L');const bits=buf.readUInt32LE(21),w=(bits&0x3fff)+1,hh=((bits>>14)&0x3fff)+1;assert.equal(w,8*192);assert.equal(hh,224);
 assert.match(patch,/url\(assets\/fx\/loss-noise\.webp\)[^;]*\/800% /);assert.match(patch,/var\(--accent/,'전투원 고유색 줄');assert.match(patch,/animation:lossGlitch calc\(var\(--t,1067ms\)\*2\) steps\(1,end\) var\(--d,0ms\) infinite/);
 for(const banned of [/border(?!-radius)[^;]*:/,/box-shadow/,/blur\(/,/drop-shadow/,/image-rendering/,/backdrop-filter/,/::before|::after/])assert.doesNotMatch(patch,banned,'패치 규칙: '+banned);
 assert.doesNotMatch(css,/image-rendering/,'pixelated 확대를 쓰지 않는다');assert.doesNotMatch(css,/backdrop-filter/);assert.doesNotMatch(css,/[\d.]v[wh]\b/);
 const frames=css.slice(css.indexOf('@keyframes lossGlitch'),css.indexOf('/* 움직임 줄이기'));assert.equal((frames.match(/background-position-x:/g)||[]).length,16+4+1,'16칸 + 떨림 되돌리기 4번 + 끝');assert.equal((frames.match(/px\)/g)||[]).length,6,'떨림은 1~2px, 네 번(고유색 줄 둘이 두 번, 연보라 줄이 두 번)');
 assert.match(css,/\.loss-glitch\.still,\.loss-glitch\.still \.loss-patch\{animation:none\}/);assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{\.loss-glitch,\.loss-patch\{animation:none!important\}\}/);
 assert.match(css,/\.fighter\.retired>\.loss-glitch\{filter:grayscale\(1\) brightness\(\.45\);animation:none\}/);assert.match(css,/\.loss-patch\.off\{opacity:0\}/);assert.match(patch,/transition:opacity 80ms linear/);
 // 매 프레임 JS 계산 없음
 const js=src('loss-glitch.js');assert.doesNotMatch(js,/requestAnimationFrame|setInterval/);
 // 설정 「결손 글리치 표시」: 기본 켬
 const visual=settingsMarkup({volume:.5,music:.8,sfx:1,fast:false,fastDice:false,shake:true,glow:.85},'visual');assert.match(visual,/결손 글리치 표시/);assert.match(visual,/id="lossGlitch" checked/);assert.doesNotMatch(settingsMarkup({volume:.5,music:.8,sfx:1,glow:.85,lossGlitch:false},'visual'),/id="lossGlitch" checked/);
 const app=src('app.js');assert.match(app,/lossGlitch:true/);assert.match(app,/if\(id==='lossGlitch'\)\{prefs\.lossGlitch=e\.target\.checked;/);
 // 컷인 제목: 결손 컷인에만, 설정이 켜져 있을 때만
 assert.match(app,/<h2\$\{injured&&prefs\.lossGlitch!==false\?` class="glitch-title" data-text="\$\{esc\(copy\[0\]\)\}"`:''\}>/);assert.match(app,/setTimeout\(burst,2000\+Math\.random\(\)\*1000\)/);assert.match(css,/\.glitch-title\.burst::before\{[^}]*animation:titleCutA 150ms/);
 // §1-8 효과음은 연결하지 않았다
 for(const f of ['sound-cues.js','sound.js'])assert.doesNotMatch(src(f),/loss[-_ ]?glitch|loss-patch|결손 글리치/i,f);
});

test('v0.49 §2 배치 편집 모드: only behind ?qa=1&edit=1, registry-only, and the copied text applies back to the same keys',()=>{
 const app=src('app.js');assert.match(app,/EDIT_MODE=QA_MODE&&new URLSearchParams\(location\.search\)\.get\('edit'\)==='1'/);assert.match(app,/if\(EDIT_MODE\)import\('\.\/layout-edit\.js'\)/);assert.doesNotMatch(app,/from '\.\/layout-edit\.js'/,'일반 플레이에서는 불러오지 않는다');
 for(const f of ['index.html','menu-ui.js','qa.html'])assert.doesNotMatch(src(f),/layout-edit|edit=1/,f+': 플레이어 메뉴에 나오지 않는다');
 const edit=src('layout-edit.js');for(const k of ["STORE='teyvat-embers-qa-layout-edit'","FIRST=['eyesLoss','eyesSerious','injury','collapse','battle']",'data-le="forced"','data-le="pose"','data-le="cutin-open"','data-le="note"','data-le="copy"','data-le="file"','data-le="clear"','layout-feedback-','confirm(',"e.key==='r'","e.key==='b'","e.key.toLowerCase()==='z'",'e.shiftKey?10','gameScale()'])assert.ok(edit.includes(k),k);
 assert.doesNotMatch(edit,/saveStore|packSave|localStorage\.setItem\((?!STORE)/,'저장 파일(진행 상태)은 건드리지 않는다');assert.doesNotMatch(edit,/import \{[^}]*\b(act|serialize|hydrate)\b[^}]*\} from '\.\/engine\.js'/,'게임 규칙을 실행하지 않는다');
 // 내보내기 글 형식 → 받기 → 같은 키에 그대로
 const from={sprite:getTunable('sprite.cyno.guard.foot'),box:getTunable('loss.lyney.idle.eyes'),cut:getTunable('cutin.kinich.injury-arm')};
 const changes=[{scene:'eyesLoss',key:'loss.lyney.idle.eyes',from:from.box,to:{...from.box,x:43,y:21.8,w:20.5,r:-4},note:'앞머리에 가려 살짝 위로'},{scene:'eyesLoss',key:'sprite.cyno.guard.foot',from:from.sprite,to:.512,note:'방패가 몸보다 앞으로'},{scene:'injury',key:'cutin.kinich.injury-arm',from:from.cut,to:{x:-6,y:0,zoom:1.12},note:''}];
 const text=formatFeedback({version:VERSION,date:'2026-12-01T21:40',changes});
 assert.match(text,/^\[잔불 배치 수정\] 개발판 0\.\d+ · 2026-12-01 21:40 · 기준 해상도 1280×720\n장면 eyesLoss\n- loss\.lyney\.idle\.eyes +x 66\.5→43\.0  y 32\.5→21\.8  w 9\.0→20\.5  r 0→-4  · 앞머리에 가려 살짝 위로\n- sprite\.cyno\.guard\.foot +0\.735→0\.512  · 방패가 몸보다 앞으로\n장면 injury\n- cutin\.kinich\.injury-arm +x 0→-6%  zoom 1\.00→1\.12\n```json\n/);
 assert.doesNotMatch(text.split('```')[0],/ h \d/,'바뀌지 않은 칸은 넣지 않는다');
 const data=parseFeedback(text);assert.deepEqual(data.changes,changes);assert.deepEqual(parseFeedback(JSON.stringify(data)).changes,changes,'파일로 저장한 JSON도 같은 내용');
 const r=applyFeedback({changes:[...changes,{key:'loss.lyney.idle.tail',to:{x:1,y:1,w:1,h:1,r:0}},{key:'sprite.cyno.guard.foot'}]});
 assert.deepEqual(r.applied,changes.map(c=>c.key));assert.deepEqual(r.unknown,['loss.lyney.idle.tail','sprite.cyno.guard.foot'],'없는 키 · 값이 빠진 것은 반영하지 않고 되묻는다');assert.deepEqual(r.moved,[]);
 assert.deepEqual(getTunable('loss.lyney.idle.eyes'),changes[0].to);assert.equal(spriteFrame('cyno','guard').foot,.512);assert.equal(cutinVars('kinich','injury-arm'),'--cutin-x:-6;--cutin-y:0;--cutin-zoom:1.12');
 assert.equal(applyFeedback({changes}).moved.length,3,'기준값이 다르면 알려 준다(그래도 보낸 값 그대로)');
 setTunable('loss.lyney.idle.eyes',from.box);setTunable('sprite.cyno.guard.foot',from.sprite);setTunable('cutin.kinich.injury-arm',from.cut);assert.ok(sameTunable(getTunable('loss.lyney.idle.eyes'),from.box));
 assert.equal(changeLine(tunable('sprite.lohen.guard.scale'),1.2511,1.3),'1.2511→1.3000');assert.deepEqual(roundTunable(tunable('loss.lohen.idle.eyes'),{x:52.04,y:12.46,w:11,h:5,r:.04}),{x:52,y:12.5,w:11,h:5,r:0});
 // 도구: 파일에 쓰지 않고 시험(--dry). 없는 키가 있으면 종료 코드 1
 const tool=fileURLToPath(new URL('../tools/apply-layout.mjs',import.meta.url)),run=input=>spawnSync(process.execPath,[tool,'-','--dry'],{input,encoding:'utf8'});
 const ok=run(text);assert.equal(ok.status,0,ok.stderr);assert.match(ok.stdout,/받은 수정 3건 · 반영 3건/);const bad=run(JSON.stringify({changes:[{key:'ui.hud.x',to:1}]}));assert.equal(bad.status,1);assert.match(bad.stdout,/되물을 것 1건[\s\S]*ui\.hud\.x/);
 const data0=src('layout-tuning.js');assert.match(data0,/\/\* <layout-data>/);assert.match(data0,/\/\* <\/layout-data> \*\//);
});

test('v0.49 왼쪽 메뉴 · 가이드 · 판 번호: the domain-style side menu on 상세 정보 · 도감 · 환경설정, the guide line, and no rule changes',()=>{
 assert.equal(VERSION,'0.49');
 const item=sideNavItem({action:'czn-tab',attrs:'data-tab="cards"',name:'카드',sub:'4장',icon:'cards',current:true});
 assert.match(item,/^<button type="button" class="side-nav-item current active" data-action="czn-tab" data-tab="cards" aria-pressed="true"><span class="sn-icon"><svg/);assert.match(item,/<span class="sn-text"><strong>카드<\/strong><small>4장<\/small><\/span><\/button>$/);
 assert.doesNotMatch(sideNavItem({action:'x',name:'이름'}),/sn-icon|<small>/);
 const app=src('app.js');assert.match(app,/<nav class="file-tabs side-nav" aria-label="상세 정보 메뉴">/);assert.match(app,/<nav class="side-nav codex-nav" aria-label="도감 메뉴"><h2>도감<\/h2>/);for(const tab of ['allies','enemies','records'])assert.ok(app.includes(`['${tab}',`),tab);
 const prefs=settingsMarkup({volume:.5,music:.8,sfx:1,glow:.85},'audio',{seed:'EMBR-TEST'});assert.match(prefs,/<nav class="preferences-nav side-nav" aria-label="환경설정 분류"><h2>환경설정<\/h2>/);assert.equal((prefs.match(/class="side-nav-item/g)||[]).length,3);assert.match(prefs,/data-action="settings-tab" data-section="audio" aria-pressed="true"/);assert.match(prefs,/<small>EMBR-TEST<\/small>/);assert.match(prefs,/data-action="hub-menu" class="preferences-back"/);
 const css=src('feedback-v28.css'),added=css.slice(css.indexOf('/* ===== v0.49 ====='));assert.ok(added.length>500);assert.match(added,/\.side-nav \.side-nav-item\.current\{/);assert.doesNotMatch(added,/backdrop-filter/);assert.doesNotMatch(added.replace(/var\(--v[wh],1v[wh]\)/g,''),/[\d.]v[wh]\b/,'new CSS uses --vw / --vh');
 // 가이드: 「상흔 게이지와 부상」에 한 줄, 결손 장면으로 다시 찍은 스크린샷. 편집 모드는 가이드에 없다.
 const scar=GUIDE.flatMap(c=>c.items).find(i=>i.id==='scar');assert.match(scar.pages.at(-1).text,/\*\*결손\*\*된 부위는 전투 화면에서 깨진 기록처럼 지직거립니다\./);assert.ok(scar.pages.at(-1).marks.length);for(const shot of GUIDE_SHOTS.scar)assert.ok(exists(`assets/guide/${shot}.webp`),shot);
 assert.doesNotMatch(JSON.stringify(GUIDE),/배치 편집|edit=1/);assert.match(fs.readFileSync(new URL('../tools/guide-shots.py',import.meta.url),'utf8'),/\('scar-3', "F\.qaFixture\('eyesLoss'\)"/);
 // §5: 결정 대기 항목은 손대지 않았다
 const engine=src('engine.js');assert.match(engine,/maxTier:3/);assert.match(src('growth.js'),/IDLE_RULES/);
});
