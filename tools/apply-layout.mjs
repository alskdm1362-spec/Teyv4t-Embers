#!/usr/bin/env node
// v0.49 §2-5: 나모 님이 배치 편집 모드에서 보낸 수정(복사한 글 또는 layout-feedback-*.json)을 dist/layout-tuning.js의 같은 키에 그대로 반영한다.
// 해석하거나 어림잡지 않는다. 등록부에 없는 키는 반영하지 않고 목록으로 알려 준다(되물을 것).
// usage: node tools/apply-layout.mjs <파일> [--dry]     (파일 대신 - 를 주면 표준 입력)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import * as L from '../dist/layout-tuning.js';import {writeLayoutData} from './layout-data.mjs';
const args=process.argv.slice(2),dry=args.includes('--dry'),file=args.find(a=>!a.startsWith('--'));
if(!file){console.error('usage: node tools/apply-layout.mjs <붙여 넣은 글 또는 json 파일 | -> [--dry]');process.exit(2);}
const text=fs.readFileSync(file==='-'?0:file,'utf8'),data=L.parseFeedback(text),result=L.applyFeedback(data);
const target=path.join(path.dirname(fileURLToPath(import.meta.url)),'../dist/layout-tuning.js');
if(!dry&&result.applied.length)writeLayoutData(target,{SPRITE_TUNE:L.SPRITE_TUNE,SPRITE_NUDGE:L.SPRITE_NUDGE,LOSS_BOXES:L.LOSS_BOXES,CUTIN_ART:L.CUTIN_ART,CAMERA_TRACKS:L.CAMERA_TRACKS,FX_TUNE:L.FX_TUNE});
console.log(`받은 수정 ${data.changes.length}건 · 반영 ${result.applied.length}건${dry?' (--dry: 파일은 그대로)':''}`);
for(const key of result.applied)console.log('  반영 '+key+' = '+JSON.stringify(L.getTunable(key)));
if(result.moved.length){console.log(`기준값이 달랐던 것 ${result.moved.length}건 (보낸 값 그대로 반영함):`);for(const m of result.moved)console.log(`  ${m.key}  보낸 쪽 기준 ${JSON.stringify(m.expected)} / 지금 ${JSON.stringify(m.found)}`);}
if(result.unknown.length){console.log(`되물을 것 ${result.unknown.length}건 (등록부에 없는 키 또는 값이 빠짐 — 반영하지 않음):`);for(const key of result.unknown)console.log('  '+key+(result.problems?.[key]?'  — '+result.problems[key].join(', '):''));process.exitCode=1;}
