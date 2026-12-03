/* v0.36 stage 4: card lists from the planning docs (4차 §5·§1, 11-28 전술 각성 분기).
   Coefficients are percentages: damage of ATK, shields of DEF, healing of DEF (v0.55 §2-1).
   Every card is data: `ops` run in order when the card is played; branches A-D replace parts of it.
   Branch lines follow the doc: A 안정(수치) / B 자원 / C 변형 / D 빌드. */

const D=(pct,o={})=>({op:'dmg',pct,...o});
const ALL=(pct,o={})=>({op:'dmg',pct,aoe:true,...o});
const SH=(pct,o={})=>({op:'shield',pct,...o});
const op=(name,o={})=>({op:name,...o});

function card(owner,key,name,cost,type,target,art,text,ops,extra={}){
 return {key,owner,name,cost,type,target,art,text,ops,v2:true,keywords:extra.keywords||[],...extra};
}

export const V2_CARDS={};
export const V2_BRANCHES={};
const add=(c,branches)=>{V2_CARDS[c.key]=c;if(branches)V2_BRANCHES[c.key]=branches;};
// A branch is {title,text,...overrides}. Overrides replace the base field (ops, cost, keywords, extras).
const br=(title,text,o={})=>({title,text,...o});

/* ---------------- 로엔 — 서리 파편 (v0.43: 레노아의 탄환 구조) ----------------
   서리 파편은 쓰면 소멸하고, 손에서 버린 카드 더미로 가면 추가공격을 한 뒤 더미에 남아 다시 돌아온다. */
const FROST=(n=1,o={})=>op('create',{card:'l_frost',n,...o});
add(card('lohen','l_frost','서리 파편',1,'attack','enemy',9,'피해 160%. 손패에서 버린 카드 더미로 갈 때마다 마지막 대상에게 추가공격 피해 120%.',[D(160)],{keywords:['exhaust'],generated:true,frost:true}));
add(card('lohen','l_strike','정확한 일격',1,'attack','enemy',1,'피해 100%.',[D(100)]),{
 A:br('정확한 일격 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('정확한 일격 · 자원','피해 100%. 손패에 서리 파편이 있으면 1장 드로우.',{ops:[D(100),op('if',{cond:'frostInHand1',ops:[op('draw',{n:1})]})]}),
 C:br('정확한 일격 · 변형','피해 65% × 2회.',{ops:[D(65,{hits:2})]}),
 D:br('정확한 일격 · 빌드','피해 100%. 버려질 때: 서리 파편 1장 생성.',{onDiscard:[FROST(1)]}),
});
add(card('lohen','l_guard','방어 태세',1,'guard','none',4,'공격력 기반 보호막 60%.',[SH(60,{basis:'atk'})]),{
 A:br('방어 태세 · 안정','공격력 기반 보호막 80%.',{ops:[SH(80,{basis:'atk'})]}),
 B:br('방어 태세 · 자원','공격력 기반 보호막 60%.',{cost:0,keywords:['exhaust']}),
 C:br('방어 태세 · 변형','공격력 기반 보호막 45%. 서리 파편 1장 생성.',{ops:[SH(45,{basis:'atk'}),FROST(1)]}),
 D:br('방어 태세 · 빌드','공격력 기반 보호막 60%. 보존: 보호막 +30%.',{keywords:['retain'],ops:[SH(60,{basis:'atk',retainPct:30})]}),
});
add(card('lohen','l_pierce','서릿발 관통',1,'attack','enemy',3,'피해 140%. 서리 파편 1장 생성.',[D(140),FROST(1)]),{
 A:br('서릿발 관통 · 안정','피해 180%. 서리 파편 1장 생성.',{ops:[D(180),FROST(1)]}),
 B:br('서릿발 관통 · 자원','피해 140%. 서리 파편 1장 생성. 1장 드로우.',{ops:[D(140),FROST(1),op('draw',{n:1})]}),
 C:br('서릿발 관통 · 변형','피해 100%. 서리 파편 2장 생성.',{ops:[D(100),FROST(2)]}),
 D:br('서릿발 관통 · 빌드','피해 140%. 서리 파편 1장 생성. 뽑을 카드 더미에 서리 파편 1장을 섞어 넣는다.',{ops:[D(140),FROST(1),FROST(1,{to:'draw'})]}),
});
add(card('lohen','l_aim','서리 벼리기',0,'skill','none',2,'손패의 카드를 2장까지 버리고, 버린 수만큼 서리 파편 생성.',[op('discard',{n:2,optional:true,createEqual:'l_frost'})]),{
 A:br('서리 벼리기 · 안정','손패의 카드를 3장까지 버리고, 버린 수만큼 서리 파편 생성.',{ops:[op('discard',{n:3,optional:true,createEqual:'l_frost'})]}),
 B:br('서리 벼리기 · 자원','손패의 카드를 2장까지 버리고, 버린 수만큼 서리 파편 생성. 1장 드로우.',{ops:[op('discard',{n:2,optional:true,createEqual:'l_frost',then:[op('draw',{n:1})]})]}),
 C:br('서리 벼리기 · 변형','손패의 카드 1장을 버리고 서리 파편 2장 생성.',{ops:[op('discard',{n:1,optional:true,createEqual:'l_frost',createTimes:2})]}),
 D:br('서리 벼리기 · 빌드','손패의 카드를 2장까지 버리고, 버린 수만큼 서리 파편 생성. 이번 턴 서리 파편 추가공격 피해 +30%.',{ops:[op('frostBoost',{pct:30}),op('discard',{n:2,optional:true,createEqual:'l_frost'})]}),
});
add(card('lohen','l_chase','추격의 창끝',1,'attack','enemy',5,'피해 220%. 손패에 서리 파편이 있으면 1장 버리고 피해 100%.',[D(220),op('frostSpend',{n:1,ops:[D(100)]})]),{
 A:br('추격의 창끝 · 안정','피해 280%. 손패에 서리 파편이 있으면 1장 버리고 피해 100%.',{ops:[D(280),op('frostSpend',{n:1,ops:[D(100)]})]}),
 B:br('추격의 창끝 · 자원','피해 220%. 손패에 서리 파편이 있으면 1장 버리고 피해 100%, 1장 드로우.',{ops:[D(220),op('frostSpend',{n:1,ops:[D(100),op('draw',{n:1})]})]}),
 C:br('추격의 창끝 · 변형','피해 160%. 손패의 서리 파편을 2장까지 버리고 버린 수만큼 피해 100%.',{ops:[D(160),op('frostSpend',{n:2,each:true,ops:[D(100)]})]}),
 D:br('추격의 창끝 · 빌드','피해 220%. 손패에 서리 파편이 있으면 1장 버리고 피해 100%. 처치 시 행동력 +1.',{ops:[D(220),op('frostSpend',{n:1,ops:[D(100)]}),op('ifKill',{ops:[op('ap',{n:1})]})]}),
});
add(card('lohen','l_shatter','쇄빙 연격',1,'attack','enemy',7,'피해 60% × 3회. 손패의 서리 파편 1장당 기본 피해 +20%.',[D(60,{hits:3,perFrost:20})]),{
 A:br('쇄빙 연격 · 안정','피해 60% × 4회. 손패의 서리 파편 1장당 기본 피해 +20%.',{ops:[D(60,{hits:4,perFrost:20})]}),
 B:br('쇄빙 연격 · 자원','피해 60% × 3회. 손패의 서리 파편 1장당 기본 피해 +20%. 1장 드로우.',{ops:[D(60,{hits:3,perFrost:20}),op('draw',{n:1})]}),
 C:br('쇄빙 연격 · 변형','전체 피해 40% × 3회. 손패의 서리 파편 1장당 기본 피해 +15%.',{target:'all',ops:[ALL(40,{hits:3,perFrost:15})]}),
 D:br('쇄빙 연격 · 빌드','피해 60% × 3회. 손패의 서리 파편 1장당 기본 피해 +30%.',{ops:[D(60,{hits:3,perFrost:30})]}),
});
add(card('lohen','l_breach','빙열 돌파',1,'attack','enemy',6,'피해 300%. 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +50%.',[D(300,{perFrost:50}),op('shatter',{pct:0})],{keywords:['retain']}),{
 A:br('빙열 돌파 · 안정','피해 380%. 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +50%.',{ops:[D(380,{perFrost:50}),op('shatter',{pct:0})]}),
 B:br('빙열 돌파 · 자원','피해 300%. 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +50%, 1장 드로우.',{ops:[D(300,{perFrost:50}),op('shatter',{pct:0,drawEach:true})]}),
 C:br('빙열 돌파 · 변형','전체 피해 150%. 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +30%. 이번 추가공격은 적 전체를 노린다.',{target:'all',ops:[ALL(150,{perFrost:30}),op('shatter',{pct:0,aoe:true})]}),
 D:br('빙열 돌파 · 빌드','피해 300%. 보존한 턴 수만큼 피해 +60%(최대 3). 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +50%.',{ops:[D(300,{perFrost:50,perRetain:60,perMax:3}),op('shatter',{pct:0})]}),
});
add(card('lohen','l_javelin','결빙 투창',1,'skill','none',8,'뽑을 카드 더미에 서리 파편 2장을 섞어 넣는다. 1장 드로우.',[FROST(2,{to:'draw'}),op('draw',{n:1})]),{
 A:br('결빙 투창 · 안정','뽑을 카드 더미에 서리 파편 3장을 섞어 넣는다. 1장 드로우.',{ops:[FROST(3,{to:'draw'}),op('draw',{n:1})]}),
 B:br('결빙 투창 · 자원','뽑을 카드 더미에 서리 파편 2장을 섞어 넣는다. 1장 드로우.',{cost:0,keywords:['exhaust']}),
 C:br('결빙 투창 · 변형','서리 파편 1장 생성. 뽑을 카드 더미에 서리 파편 1장을 섞어 넣는다.',{ops:[FROST(1),FROST(1,{to:'draw'})]}),
 D:br('결빙 투창 · 빌드','뽑을 카드 더미에 서리 파편 2장을 섞어 넣는다. 2장 드로우.',{ops:[FROST(2,{to:'draw'}),op('draw',{n:2})]}),
});

/* ---------------- 두린 — 서브어태커 · 광역 (패시브 협공) ---------------- */
add(card('durin','d_resonance','타다 남은 불티',0,'attack','all',9,'전체 피해 30%. 균열 1. 감응: 뽑으면 1장 드로우.',[ALL(30,{crack:1})],{keywords:['sense','exhaust','evaporate'],generated:true,sense:{draw:1}}));
add(card('durin','d_strike','용의 발톱',1,'attack','enemy',1,'피해 100%.',[D(100)]),{
 A:br('용의 발톱 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('용의 발톱 · 자원','피해 100%. 처치 시 행동력 +1.',{ops:[D(100),op('ifKill',{ops:[op('ap',{n:1})]})]}),
 C:br('용의 발톱 · 변형','전체 피해 60%.',{target:'all',ops:[ALL(60)]}),
 D:br('용의 발톱 · 빌드','피해 100%. 균열 대상이면 피해 +60%.',{ops:[D(100,{ifCrack:60})]}),
});
add(card('durin','d_guard','비늘의 수호',1,'guard','none',4,'공격력 기반 보호막 60%.',[SH(60,{basis:'atk'})]),{
 A:br('비늘의 수호 · 안정','공격력 기반 보호막 80%.',{ops:[SH(80,{basis:'atk'})]}),
 B:br('비늘의 수호 · 자원','공격력 기반 보호막 60%. 다음 카드 비용 -1.',{ops:[SH(60,{basis:'atk'}),op('costNext',{n:1,count:1})]}),
 C:br('비늘의 수호 · 변형','공격력 기반 보호막 60%.',{cost:0,keywords:['exhaust']}),
 D:br('비늘의 수호 · 빌드','공격력 기반 보호막 60%. 이번 턴 협공 확률 +25%.',{ops:[SH(60,{basis:'atk'}),op('assistBoost',{chance:.25})]}),
});
add(card('durin','d_wave','흑염의 날개',1,'attack','all',3,'전체 피해 60%. 뽑을 카드 더미에 「타다 남은 불티」 1장을 섞어 넣는다.',[ALL(60),op('create',{card:'d_resonance',n:1,to:'draw'})]),{
 A:br('흑염의 날개 · 안정','전체 피해 80%. 뽑을 카드 더미에 「타다 남은 불티」 1장을 섞어 넣는다.',{ops:[ALL(80),op('create',{card:'d_resonance',n:1,to:'draw'})]}),
 B:br('흑염의 날개 · 자원','전체 피해 60%. 뽑을 카드 더미에 「타다 남은 불티」 2장을 섞어 넣는다.',{ops:[ALL(60),op('create',{card:'d_resonance',n:2,to:'draw'})]}),
 C:br('흑염의 날개 · 변형','전체 피해 60%. 균열 1. 뽑을 카드 더미에 「타다 남은 불티」 1장을 섞어 넣는다.',{ops:[ALL(60,{crack:1}),op('create',{card:'d_resonance',n:1,to:'draw'})]}),
 D:br('흑염의 날개 · 빌드','전체 피해 160%.',{cost:3,keywords:['exhaust'],ops:[ALL(160)]}),
});
add(card('durin','d_charge','용의 숨결',0,'skill','none',2,'다음 두린 공격 피해 +50%.',[op('buffNext',{pct:50})],{keywords:['exhaust']}),{
 A:br('용의 숨결 · 안정','다음 두린 공격 피해 +70%.',{ops:[op('buffNext',{pct:70})]}),
 B:br('용의 숨결 · 자원','다음 두린 공격 피해 +50%. 1장 드로우.',{ops:[op('buffNext',{pct:50}),op('draw',{n:1})]}),
 C:br('용의 숨결 · 변형','다음 두린 공격 피해 +50%. 「타다 남은 불티」 1장 생성.',{ops:[op('buffNext',{pct:50}),op('create',{card:'d_resonance',n:1})]}),
 D:br('용의 숨결 · 빌드','이번 턴 협공 상한 +1.',{ops:[op('assistBoost',{cap:1})]}),
});
add(card('durin','d_cinder','잿빛 소나기',1,'attack','all',5,'전체 피해 60%. 보존: 피해 +40%.',[ALL(60,{retainPct:40})],{keywords:['retain']}),{
 A:br('잿빛 소나기 · 안정','전체 피해 80%. 보존: 피해 +40%.',{ops:[ALL(80,{retainPct:40})]}),
 B:br('잿빛 소나기 · 자원','전체 피해 60%. 보존: 피해 +40%, 비용 0.',{costRule:'retained0'}),
 C:br('잿빛 소나기 · 변형','전체 피해 60%. 균열 1. 보존: 피해 +40%.',{ops:[ALL(60,{retainPct:40,crack:1})]}),
 D:br('잿빛 소나기 · 빌드','전체 피해 60%. 보존한 턴 수만큼 피해 +40%(최대 3).',{ops:[ALL(60,{perRetain:40,perMax:3})]}),
});
add(card('durin','d_furnace','용광로의 맥동',1,'attack','all',6,'전체 피해 45%. 다음 카드 비용 -1.',[ALL(45),op('costNext',{n:1,count:1})]),{
 A:br('용광로의 맥동 · 안정','전체 피해 60%. 다음 카드 비용 -1.',{ops:[ALL(60),op('costNext',{n:1,count:1})]}),
 B:br('용광로의 맥동 · 자원','전체 피해 45%. 다음 2장 비용 -1.',{ops:[ALL(45),op('costNext',{n:1,count:2})]}),
 C:br('용광로의 맥동 · 변형','지속: 턴 시작 시 다음 카드 비용 -1.',{type:'skill',target:'none',keywords:['unique'],ops:[op('persist',{ops:[op('costNext',{n:1,count:1})]})]}),
 D:br('용광로의 맥동 · 빌드','전체 피해 45%. 다음 3코스트 이상 카드 피해 +50%.',{ops:[ALL(45),op('bigNext',{pct:50})]}),
});
add(card('durin','d_comet','낙성의 불길',3,'attack','all',7,'전체 피해 180%. 행동력 1 환급. 「타다 남은 불티」 1장 생성.',[ALL(180),op('ap',{n:1}),op('create',{card:'d_resonance',n:1})],{keywords:['unique']}),{
 A:br('낙성의 불길 · 안정','전체 피해 230%. 행동력 1 환급. 「타다 남은 불티」 1장 생성.',{ops:[ALL(230),op('ap',{n:1}),op('create',{card:'d_resonance',n:1})]}),
 B:br('낙성의 불길 · 자원','전체 피해 180%. 행동력 2 환급. 「타다 남은 불티」 1장 생성.',{ops:[ALL(180),op('ap',{n:2}),op('create',{card:'d_resonance',n:1})]}),
 C:br('낙성의 불길 · 변형','전체 피해 130%. 「타다 남은 불티」 1장 생성.',{cost:2,ops:[ALL(130),op('create',{card:'d_resonance',n:1})]}),
 D:br('낙성의 불길 · 빌드','지속: 턴 시작 시 전체 피해 60%. 대신 두린 공격 카드를 쓸 수 없다.',{type:'skill',target:'none',ops:[op('persist',{ops:[ALL(60)],lock:'durinAttack'})]}),
});
add(card('durin','d_hand','공명하는 손',1,'attack','all',8,'전체 피해 45%. 연계: 동료가 공격 카드를 쓰면 전체 피해 45% (턴당 1회).',[ALL(45)],{keywords:['chain'],chain:{on:'attack',ops:[ALL(45)],perTurn:1}}),{
 A:br('공명하는 손 · 안정','전체 피해 60%. 연계: 전체 피해 60% (턴당 1회).',{ops:[ALL(60)],chain:{on:'attack',ops:[ALL(60)],perTurn:1}}),
 B:br('공명하는 손 · 자원','전체 피해 45%. 연계: 전체 피해 45%, 1장 드로우 (턴당 1회).',{chain:{on:'attack',ops:[ALL(45),op('draw',{n:1})],perTurn:1}}),
 C:br('공명하는 손 · 변형','전체 피해 45%. 연계: 전체 피해 45% (턴당 2회).',{chain:{on:'attack',ops:[ALL(45)],perTurn:2}}),
 D:br('공명하는 손 · 빌드','전체 피해 45%. 연계: 전체 피해 45%, 발동할 때마다 다음 발동 +20%(전투 중 최대 5) (턴당 1회).',{chain:{on:'attack',ops:[ALL(45,{chainGrow:20,perMax:5})],perTurn:1}}),
});

/* ---------------- 야호다 — 행동력 중심 ---------------- */
add(card('jahoda','j_spring','여분의 태엽',0,'skill','none',8,'행동력 +1.',[op('ap',{n:1})],{keywords:['exhaust','evaporate'],generated:true}));
add(card('jahoda','j_strike','기습',1,'attack','enemy',1,'피해 100%.',[D(100)]),{
 A:br('기습 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('기습 · 자원','피해 100%. 1장 드로우.',{ops:[D(100),op('draw',{n:1})]}),
 C:br('기습 · 변형','피해 100%. 균열 1.',{ops:[D(100,{crack:1})]}),
 D:br('기습 · 빌드','피해 100%. 이번 턴 행동력을 회복한 적이 있으면 비용 0.',{costRule:'apRestored0'}),
});
add(card('jahoda','j_wind','태엽 감기',0,'skill','none',3,'행동력 +1.',[op('ap',{n:1})],{keywords:['exhaust']}),{
 A:br('태엽 감기 · 안정','행동력 +1. 1장 드로우.',{ops:[op('ap',{n:1}),op('draw',{n:1})]}),
 B:br('태엽 감기 · 자원','행동력 +1 (턴당 1회).',{keywords:[],perTurnUse:1}),
 C:br('태엽 감기 · 변형','행동력 +1.',{keywords:['opening','exhaust']}),
 D:br('태엽 감기 · 빌드','행동력 +2. 다음 턴 행동력 -1.',{ops:[op('ap',{n:2}),op('apNext',{n:-1})]}),
});
// v0.54 후속(나모 님 12-03): 퓨어 서포터 방어력 60에서 150%가 일루가 1코(80)를 넘어, 방어력 기반 보호막 150 → 125%(안정 200 → 175%). 「모자 인사」도 같이.
add(card('jahoda','j_cache','은닉 보급품',1,'guard','none',6,'방어력 기반 보호막 125%. 손패에 「여분의 태엽」 생성 (전투당 2회).',[SH(125),op('create',{card:'j_spring',n:1,battleCap:2})]),{
 A:br('은닉 보급품 · 안정','방어력 기반 보호막 175%. 「여분의 태엽」 생성 (전투당 2회).',{ops:[SH(175),op('create',{card:'j_spring',n:1,battleCap:2})]}),
 B:br('은닉 보급품 · 자원','방어력 기반 보호막 125%. 「여분의 태엽」 생성 (전투당 3회).',{ops:[SH(125),op('create',{card:'j_spring',n:1,battleCap:3})]}),
 C:br('은닉 보급품 · 변형','방어력 기반 보호막 125%. 보존이 붙은 「여분의 태엽」 생성 (전투당 2회).',{ops:[SH(125),op('create',{card:'j_spring',n:1,battleCap:2,retain:true})]}),
 D:br('은닉 보급품 · 빌드','방어력 기반 보호막 125%, 손패 1장당 +20%. 「여분의 태엽」 생성 (전투당 2회).',{ops:[SH(125,{perHand:20}),op('create',{card:'j_spring',n:1,battleCap:2})]}),
});
add(card('jahoda','j_energy','행동 지원',1,'skill','none',5,'행동력 +2.',[op('ap',{n:2})],{keywords:['initiative','exhaust']}),{
 A:br('행동 지원 · 안정','행동력 +3.',{ops:[op('ap',{n:3})]}),
 B:br('행동 지원 · 자원','행동력 +2. 1장 드로우.',{ops:[op('ap',{n:2}),op('draw',{n:1})]}),
 C:br('행동 지원 · 변형','행동력 +2.',{keywords:['opening','exhaust']}),
 D:br('행동 지원 · 빌드','행동력 +2. 이번 턴 다음 카드 비용 -1.',{ops:[op('ap',{n:2}),op('costNext',{n:1,count:1})]}),
});
add(card('jahoda','j_reserve','예비 동력',1,'skill','none',2,'다음 턴 행동력 +1. 보존: +2.',[op('apNext',{n:1,retainN:1})],{keywords:['retain']}),{
 A:br('예비 동력 · 안정','다음 턴 행동력 +2. 보존: +3.',{ops:[op('apNext',{n:2,retainN:1})]}),
 B:br('예비 동력 · 자원','다음 턴 행동력 +1. 보존: +2.',{cost:0}),
 C:br('예비 동력 · 변형','다음 턴 행동력 +1, 1장 드로우 추가. 보존: 행동력 +2.',{ops:[op('apNext',{n:1,retainN:1}),op('drawNext',{n:1})]}),
 D:br('예비 동력 · 빌드','지속: 매 턴 처음 0코스트 카드를 쓰면 행동력 +1.',{keywords:['unique'],ops:[op('persist',{watch:'firstZero'})]}),
});
add(card('jahoda','j_draw','재정비',0,'skill','none',7,'2장 뽑고 1장 버린다.',[op('draw',{n:2}),op('discard',{n:1})],{keywords:['exhaust']}),{
 A:br('재정비 · 안정','3장 뽑고 1장 버린다.',{ops:[op('draw',{n:3}),op('discard',{n:1})]}),
 B:br('재정비 · 자원','2장 뽑는다.',{ops:[op('draw',{n:2})]}),
 C:br('재정비 · 변형','2장 뽑고 1장 버린다.',{cost:1,keywords:[]}),
 D:br('재정비 · 빌드','2장 뽑고 1장 버린다. 버린 카드가 동료 카드면 행동력 +1.',{ops:[op('draw',{n:2}),op('discard',{n:1,allyAp:1})]}),
});
add(card('jahoda','j_dart','독 묻은 다트',1,'attack','enemy',4,'피해 110%. 균열 2.',[D(110,{crack:2})]),{
 A:br('독 묻은 다트 · 안정','피해 140%. 균열 2.',{ops:[D(140,{crack:2})]}),
 B:br('독 묻은 다트 · 자원','피해 110%. 균열 3.',{ops:[D(110,{crack:3})]}),
 C:br('독 묻은 다트 · 변형','피해 60%. 균열 1.',{cost:0,ops:[D(60,{crack:1})]}),
 D:br('독 묻은 다트 · 빌드','피해 110%. 균열 2. 균열 5인 적에게 피해 2배.',{ops:[D(110,{crack:2,crackMaxDouble:true})]}),
});

/* ---------------- 일루가 — 공용 보호막 · 등불 (v0.48: 행동력 1당 방어력 100%) ---------------- */
add(card('illuga','i_strike','등불 휘두르기',1,'attack','enemy',3,'방어력 기반 피해 100%.',[D(100,{basis:'def'})]),{
 A:br('등불 휘두르기 · 안정','방어력 기반 피해 130%.',{ops:[D(130,{basis:'def'})]}),
 B:br('등불 휘두르기 · 자원','방어력 기반 피해 100%. 방어력 기반 보호막 80%.',{ops:[D(100,{basis:'def'}),SH(80)]}),
 C:br('등불 휘두르기 · 변형','방어력 기반 전체 피해 60%.',{target:'all',ops:[ALL(60,{basis:'def'})]}),
 D:br('등불 휘두르기 · 빌드','방어력 기반 피해 100%. 보호막이 있으면 피해 +60%.',{ops:[D(100,{basis:'def',ifShield:60})]}),
});
add(card('illuga','i_guard','등불 밝히기',1,'guard','none',6,'방어력 기반 보호막 100%.',[SH(100)]),{
 A:br('등불 밝히기 · 안정','방어력 기반 보호막 135%.',{ops:[SH(135)]}),
 B:br('등불 밝히기 · 자원','방어력 기반 보호막 70%.',{cost:0,keywords:['exhaust'],ops:[SH(70)]}),
 C:br('등불 밝히기 · 변형','방어력 기반 보호막 100%. 상흔이 있는 아군이 있으면 +40%.',{ops:[SH(100,{scarPct:40})]}),
 D:br('등불 밝히기 · 빌드','방어력 기반 보호막 100%, 손패 1장당 +12%.',{ops:[SH(100,{perHand:12})]}),
});
add(card('illuga','i_counter','되비추는 빛',2,'guard','none',4,'방어력 기반 보호막 200%. 되비춤 100%.',[SH(200),op('reflect',{pct:100})]),{
 A:br('되비추는 빛 · 안정','방어력 기반 보호막 260%. 되비춤 130%.',{ops:[SH(260),op('reflect',{pct:130})]}),
 B:br('되비추는 빛 · 자원','방어력 기반 보호막 130%. 되비춤 100%.',{cost:1,ops:[SH(130),op('reflect',{pct:100})]}),
 C:br('되비추는 빛 · 변형','방어력 기반 보호막 200%. 되비춤 100%이 적 전체를 노린다.',{ops:[SH(200),op('reflect',{pct:100,aoe:true})]}),
 D:br('되비추는 빛 · 빌드','방어력 기반 보호막 200%. 되비춤 100%. 되비춤 발동 시 행동력 +1 (턴당 1회).',{ops:[SH(200),op('reflect',{pct:100,ap:1})]}),
});
add(card('illuga','i_cover','길잡이 불빛',0,'skill','ally',2,'선택한 동료가 다음에 받을 정신부담 10 감소. 방어력 기반 보호막 50%.',[op('cover',{stress:10,shieldPct:50})],{keywords:['exhaust']}),{
 A:br('길잡이 불빛 · 안정','선택한 동료가 다음에 받을 정신부담 10 감소, 방어력 기반 보호막 100%.',{ops:[op('cover',{stress:10,shieldPct:100})]}),
 B:br('길잡이 불빛 · 자원','선택한 동료가 다음에 받을 정신부담 10 감소, 보호막 50%. 1장 드로우.',{ops:[op('cover',{stress:10,shieldPct:50}),op('draw',{n:1})]}),
 C:br('길잡이 불빛 · 변형','파티 전원이 다음에 받을 정신부담 10 감소, 보호막 50%.',{cost:1,target:'none',ops:[op('cover',{stress:10,shieldPct:50,all:true})]}),
 D:br('길잡이 불빛 · 빌드','선택한 동료가 다음에 받을 정신부담 10 감소, 보호막 50%. 그 동료의 다음 공격 피해 +40%.',{ops:[op('cover',{stress:10,shieldPct:50,buff:40})]}),
});
add(card('illuga','i_lantern','등불의 온기',1,'skill','none',1,'방어력 기반 회복 100%. 상흔도 같은 양 감소.',[op('heal',{pct:100,scar:'self'})]),{
 A:br('등불의 온기 · 안정','방어력 기반 회복 150%. 상흔도 같은 양 감소.',{ops:[op('heal',{pct:150,scar:'self'})]}),
 B:br('등불의 온기 · 자원','방어력 기반 회복 100%. 상흔도 같은 양 감소.',{cost:0,keywords:['exhaust']}),
 C:br('등불의 온기 · 변형','방어력 기반 회복 100%. 파티 전원의 상흔이 같은 양 감소.',{ops:[op('heal',{pct:100,scarAll:true})]}),
 D:br('등불의 온기 · 빌드','방어력 기반 회복 100%. 넘친 회복량만큼 보호막.',{ops:[op('heal',{pct:100,scar:'self',overShield:true})]}),
});
add(card('illuga','i_riposte','빛의 응수',1,'attack','enemy',5,'보호막을 소모해 그 80%만큼 피해.',[D(80,{basis:'shield'})]),{
 A:br('빛의 응수 · 안정','보호막을 소모해 그 110%만큼 피해.',{ops:[D(110,{basis:'shield'})]}),
 B:br('빛의 응수 · 자원','보호막의 70%를 소모해 그 80%만큼 피해. 보호막 30%는 남는다.',{ops:[D(80,{basis:'shield',keepShield:.3})]}),
 C:br('빛의 응수 · 변형','보호막을 소모해 그 60%만큼 전체 피해.',{target:'all',ops:[D(60,{basis:'shield',aoe:true})]}),
 D:br('빛의 응수 · 빌드','보호막을 소모해 그 80%만큼 피해. 보존: 피해 +50%.',{keywords:['retain'],ops:[D(80,{basis:'shield',retainPct:50})]}),
});
add(card('illuga','i_watch','꺼지지 않는 등대',2,'guard','none',7,'방어력 기반 보호막 200%. 보존: 보호막 250%.',[SH(200,{retainPct:50})],{keywords:['unique','retain']}),{
 A:br('꺼지지 않는 등대 · 안정','방어력 기반 보호막 260%. 보존: 보호막 320%.',{ops:[SH(260,{retainPct:60})]}),
 B:br('꺼지지 않는 등대 · 자원','방어력 기반 보호막 130%. 보존: 보호막 160%.',{cost:1,ops:[SH(130,{retainPct:30})]}),
 C:br('꺼지지 않는 등대 · 변형','방어력 기반 보호막 200%. 보존: 보호막 250%. 이번 턴 받는 정신부담 무효.',{ops:[SH(200,{retainPct:50}),op('stressImmune')]}),
 D:br('꺼지지 않는 등대 · 빌드','지속: 턴 시작 시 방어력 기반 보호막 60%.',{keywords:['unique'],ops:[op('persist',{ops:[SH(60)]})]}),
});

/* ---------------- 키니치 — 모드에 따라 생성되는 특수 카드 (v0.43: 테네브리아의 리듬 구조) ----------------
   덱의 카드는 어느 모드에서나 온전히 쓰인다. 「추적」 모드에서는 「추적 사격」이, 「분쇄」 모드에서는 「비늘 포격」이 생성된다. */
const M=(pct,hits,o={})=>({op:'dmg',pct,hits,multi:true,...o});
const HUNT=(n=1,o={})=>op('hunt',{n,...o});
add(card('kinich','k_ajaw','아쥬의 참견',0,'skill','none',1,'추적흔 +2.',[op('track',{n:2})],{keywords:['exhaust','evaporate'],generated:true}));
add(card('kinich','k_shot','추적 사격',1,'attack','enemy',10,'「추적」 피해 40% × 3회. 타당 추적흔 1.',[M(40,3)],{keywords:['exhaust'],generated:true,mode:'chase',hunt:true}));
add(card('kinich','k_cannon','비늘 포격',1,'attack','enemy',8,'「분쇄」 피해 60%, 추적흔 1당 +35%. 추적흔을 소모한다.',[D(60,{perTrack:35,trackUse:'all'})],{keywords:['exhaust'],generated:true,mode:'crush',hunt:true}));
add(card('kinich','k_dash','정글 질주',1,'attack','enemy',5,'피해 100%.',[D(100)],{basic:true}),{
 A:br('정글 질주 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('정글 질주 · 자원','피해 100%. 추적흔 5 이상이면 1장 드로우.',{ops:[D(100),op('if',{cond:'track5',ops:[op('draw',{n:1})]})]}),
 C:br('정글 질주 · 변형','피해 35% × 3회. 타당 추적흔 1.',{ops:[M(35,3)]}),
 D:br('정글 질주 · 빌드','피해 100%. 추적흔 +1.',{ops:[D(100),op('track',{n:1})]}),
});
add(card('kinich','k_dodge','회피 기동',1,'guard','none',9,'공격력 기반 보호막 60%.',[SH(60,{basis:'atk'})]),{
 A:br('회피 기동 · 안정','공격력 기반 보호막 80%.',{ops:[SH(80,{basis:'atk'})]}),
 B:br('회피 기동 · 자원','공격력 기반 보호막 60%.',{cost:0,keywords:['exhaust']}),
 C:br('회피 기동 · 변형','공격력 기반 보호막 60%. 추적흔 +2.',{ops:[SH(60,{basis:'atk'}),op('track',{n:2})]}),
 D:br('회피 기동 · 빌드','공격력 기반 보호막 60%. 이번 턴 전환 1회 추가.',{ops:[SH(60,{basis:'atk'}),op('modeExtra',{n:1})]}),
});
add(card('kinich','k_loop','고리 선회',1,'attack','enemy',2,'피해 40% × 2회. 지금 모드의 특수 카드 1장 생성.',[M(40,2),HUNT(1)]),{
 A:br('고리 선회 · 안정','피해 40% × 3회. 지금 모드의 특수 카드 1장 생성.',{ops:[M(40,3),HUNT(1)]}),
 B:br('고리 선회 · 자원','피해 40% × 2회. 지금 모드의 특수 카드 1장 생성. 1장 드로우.',{ops:[M(40,2),HUNT(1),op('draw',{n:1})]}),
 C:br('고리 선회 · 변형','무작위 적에게 피해 40% × 3회. 지금 모드의 특수 카드 1장 생성.',{target:'none',ops:[M(40,3,{random:true}),HUNT(1)]}),
 D:br('고리 선회 · 빌드','피해 40% × 2회. 지금 모드의 특수 카드 1장 생성. 사용 후 전환한다(턴당 횟수와 별도).',{ops:[M(40,2),HUNT(1),op('autoSwitch')]}),
});
add(card('kinich','k_fist','맹렬한 주먹',1,'attack','enemy',4,'피해 140%. 추적흔 5 이상이면 비용 0.',[D(140)],{costRule:'track5'}),{
 A:br('맹렬한 주먹 · 안정','피해 180%. 추적흔 5 이상이면 비용 0.',{ops:[D(180)]}),
 B:br('맹렬한 주먹 · 자원','피해 140%. 추적흔 3 이상이면 비용 0.',{costRule:'track3'}),
 C:br('맹렬한 주먹 · 변형','피해 140%. 균열 2. 추적흔 5 이상이면 비용 0.',{ops:[D(140,{crack:2})]}),
 D:br('맹렬한 주먹 · 빌드','피해 140%, 추적흔 1당 +10%(소모하지 않음). 추적흔 5 이상이면 비용 0.',{ops:[D(140,{perTrackBonus:10})]}),
});
add(card('kinich','k_instinct','야수의 직감',1,'skill','none',6,'다음 연타 카드 타수 +2. 보존: +3.',[op('bonusHits',{n:2,retainN:1})],{keywords:['retain']}),{
 A:br('야수의 직감 · 안정','다음 연타 카드 타수 +3. 보존: +4.',{ops:[op('bonusHits',{n:3,retainN:1})]}),
 B:br('야수의 직감 · 자원','다음 연타 카드 타수 +2. 보존: +3.',{cost:0}),
 C:br('야수의 직감 · 변형','이번 턴 모든 연타 카드 타수 +1.',{ops:[op('multiPlus',{n:1})]}),
 D:br('야수의 직감 · 빌드','다음 「비늘 포격」 피해 +80%.',{ops:[op('crushNext',{pct:80})]}),
});
add(card('kinich','k_blessing','대령왕의 가호',2,'skill','none',7,'이번 턴 두 모드의 파트너 지원을 동시에 받는다. 「추적 사격」과 「비늘 포격」을 1장씩 생성.',[op('bothModes'),HUNT(1,{both:true})],{keywords:['unique']}),{
 A:br('대령왕의 가호 · 안정','이번 턴 두 모드의 파트너 지원을 동시에 받는다. 「추적 사격」과 「비늘 포격」을 1장씩 생성. 키니치 피해 +20%.',{ops:[op('bothModes'),HUNT(1,{both:true}),op('turnDmg',{pct:20})]}),
 B:br('대령왕의 가호 · 자원','이번 턴 두 모드의 파트너 지원을 동시에 받는다. 「추적 사격」과 「비늘 포격」을 1장씩 생성.',{cost:1}),
 C:br('대령왕의 가호 · 변형','이번 턴 두 모드의 파트너 지원을 동시에 받는다. 「추적 사격」과 「비늘 포격」을 1장씩 생성.',{keywords:['unique','opening']}),
 D:br('대령왕의 가호 · 빌드','지속: 턴 시작 시 추적흔 +2.',{ops:[op('persist',{ops:[op('track',{n:2})]})]}),
});
add(card('kinich','k_hook','갈고리 도약',0,'skill','none',3,'뽑을 카드 더미에 「추적 사격」 2장과 「비늘 포격」 1장을 섞어 넣는다. 1장 드로우.',[op('create',{card:'k_shot',n:2,to:'draw'}),op('create',{card:'k_cannon',n:1,to:'draw'}),op('draw',{n:1})],{keywords:['opening','exhaust']}),{
 A:br('갈고리 도약 · 안정','뽑을 카드 더미에 「추적 사격」 2장과 「비늘 포격」 1장을 섞어 넣는다. 2장 드로우.',{ops:[op('create',{card:'k_shot',n:2,to:'draw'}),op('create',{card:'k_cannon',n:1,to:'draw'}),op('draw',{n:2})]}),
 B:br('갈고리 도약 · 자원','뽑을 카드 더미에 「추적 사격」 2장과 「비늘 포격」 1장을 섞어 넣는다. 1장 드로우. 이번 턴 전환 1회 추가.',{ops:[op('create',{card:'k_shot',n:2,to:'draw'}),op('create',{card:'k_cannon',n:1,to:'draw'}),op('draw',{n:1}),op('modeExtra',{n:1})]}),
 C:br('갈고리 도약 · 변형','뽑을 카드 더미에 「추적 사격」 3장을 섞어 넣는다. 1장 드로우. 추적흔 +2.',{ops:[op('create',{card:'k_shot',n:3,to:'draw'}),op('draw',{n:1}),op('track',{n:2})]}),
 D:br('갈고리 도약 · 빌드','뽑을 카드 더미에 「추적 사격」 1장과 「비늘 포격」 2장을 섞어 넣는다. 1장 드로우. 다음 카드 비용 -1.',{ops:[op('create',{card:'k_shot',n:1,to:'draw'}),op('create',{card:'k_cannon',n:2,to:'draw'}),op('draw',{n:1}),op('costNext',{n:1,count:1})]}),
});

/* ---------------- 리니 — 드로우 중심 ---------------- */
add(card('lyney','y_tophat','마술 모자',0,'skill','none',2,'1장 드로우.',[op('draw',{n:1}),op('hatUsed')],{keywords:['exhaust'],generated:true}));
add(card('lyney','y_arrow','소품 화살',1,'attack','enemy',3,'피해 100%.',[D(100)]),{
 A:br('소품 화살 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('소품 화살 · 자원','피해 100%. 1장 드로우.',{ops:[D(100),op('draw',{n:1})]}),
 C:br('소품 화살 · 변형','피해 100%. 「마술 모자」 1장 생성.',{ops:[D(100),op('create',{card:'y_tophat',n:1})]}),
 D:br('소품 화살 · 빌드','피해 100%, 손패 1장당 +10%.',{ops:[D(100,{perHand:10})]}),
});
add(card('lyney','y_trick','카드 마술',1,'skill','none',6,'2장 드로우.',[op('draw',{n:2})]),{
 A:br('카드 마술 · 안정','3장 드로우.',{ops:[op('draw',{n:3})]}),
 B:br('카드 마술 · 자원','1장 드로우.',{cost:0,ops:[op('draw',{n:1})]}),
 C:br('카드 마술 · 변형','뽑을 카드 더미에서 1장을 골라 손으로 가져온다.',{ops:[op('pickDraw',{n:1})]}),
 D:br('카드 마술 · 빌드','2장 드로우. 그중 생성 카드가 있으면 1장 더.',{ops:[op('draw',{n:2,bonusIfGenerated:1})]}),
});
add(card('lyney','y_hat','모자 인사',1,'guard','none',8,'방어력 기반 보호막 125%. 1장 드로우.',[SH(125),op('draw',{n:1})]),{
 A:br('모자 인사 · 안정','방어력 기반 보호막 175%. 1장 드로우.',{ops:[SH(175),op('draw',{n:1})]}),
 B:br('모자 인사 · 자원','방어력 기반 보호막 125%. 2장 드로우.',{ops:[SH(125),op('draw',{n:2})]}),
 C:br('모자 인사 · 변형','방어력 기반 보호막 125%. 1장 드로우. 「마술 모자」 1장 생성.',{ops:[SH(125),op('draw',{n:1}),op('create',{card:'y_tophat',n:1})]}),
 D:br('모자 인사 · 빌드','방어력 기반 보호막 125%, 손패 1장당 +15%. 1장 드로우.',{ops:[SH(125,{perHand:15}),op('draw',{n:1})]}),
});
add(card('lyney','y_cane','지팡이 묘기',1,'attack','enemy',4,'피해 120%. 손패에 「마술 모자」 생성.',[D(120),op('create',{card:'y_tophat',n:1})]),{
 A:br('지팡이 묘기 · 안정','피해 150%. 손패에 「마술 모자」 생성.',{ops:[D(150),op('create',{card:'y_tophat',n:1})]}),
 B:br('지팡이 묘기 · 자원','피해 120%. 「마술 모자」 2장 생성.',{ops:[D(120),op('create',{card:'y_tophat',n:2})]}),
 C:br('지팡이 묘기 · 변형','전체 피해 70%. 손패에 「마술 모자」 생성.',{target:'all',ops:[ALL(70),op('create',{card:'y_tophat',n:1})]}),
 D:br('지팡이 묘기 · 빌드','피해 120%. 「마술 모자」 생성. 이번 턴 「마술 모자」를 쓸 때마다 무작위 적에게 피해 30%.',{ops:[D(120),op('create',{card:'y_tophat',n:1}),op('hatProc',{pct:30})]}),
});
add(card('lyney','y_entrance','깜짝 등장',1,'skill','none',5,'3장 뽑고 1장 버린다.',[op('draw',{n:3}),op('discard',{n:1})]),{
 A:br('깜짝 등장 · 안정','4장 뽑고 1장 버린다.',{ops:[op('draw',{n:4}),op('discard',{n:1})]}),
 B:br('깜짝 등장 · 자원','2장 뽑고 1장 버린다.',{cost:0,ops:[op('draw',{n:2}),op('discard',{n:1})]}),
 C:br('깜짝 등장 · 변형','3장 뽑고 1장 버린다. 동료 카드를 버리면 행동력 +1.',{ops:[op('draw',{n:3}),op('discard',{n:1,allyAp:1})]}),
 D:br('깜짝 등장 · 빌드','3장 뽑고 1장을 뽑을 카드 더미 맨 위로 올린다.',{ops:[op('draw',{n:3}),op('discard',{n:1,toTop:true})]}),
});
add(card('lyney','y_show','대마술 · 불꽃 쇼',2,'attack','all',7,'전체 피해 70%, 손패 1장당 +8%.',[ALL(70,{perHand:8})]),{
 A:br('불꽃 쇼 · 안정','전체 피해 95%, 손패 1장당 +8%.',{ops:[ALL(95,{perHand:8})]}),
 B:br('불꽃 쇼 · 자원','전체 피해 70%, 손패 1장당 +12%.',{ops:[ALL(70,{perHand:12})]}),
 C:br('불꽃 쇼 · 변형','전체 피해 45%, 손패 1장당 +8%.',{cost:1,ops:[ALL(45,{perHand:8})]}),
 D:br('불꽃 쇼 · 빌드','전체 피해 70%, 손패 1장당 +8%, 이번 턴 뽑은 카드 1장당 +10%.',{ops:[ALL(70,{perHand:8,perDrawn:10})]}),
});
add(card('lyney','y_curtain','커튼콜',2,'attack','all',9,'손패를 전부 버리고 버린 장수당 전체 피해 35%.',[op('discardHand',{perPct:35})],{keywords:['unique']}),{
 A:br('커튼콜 · 안정','손패를 전부 버리고 버린 장수당 전체 피해 45%.',{ops:[op('discardHand',{perPct:45})]}),
 B:br('커튼콜 · 자원','손패를 전부 버리고 버린 장수당 전체 피해 35%. 그 뒤 2장 드로우.',{ops:[op('discardHand',{perPct:35,thenDraw:2})]}),
 C:br('커튼콜 · 변형','버리지 않고 손패 1장당 전체 피해 17%.',{ops:[op('discardHand',{perPct:17,keep:true})]}),
 D:br('커튼콜 · 빌드','손패를 전부 버리고 버린 장수당 전체 피해 60%.',{keywords:['unique','finale'],ops:[op('discardHand',{perPct:60})]}),
});
add(card('lyney','y_gift','깜짝 선물',0,'skill','none',1,'행동력 +1.',[op('ap',{n:1})],{keywords:['unique','exhaust']}),{
 A:br('깜짝 선물 · 안정','행동력 +1. 1장 드로우.',{ops:[op('ap',{n:1}),op('draw',{n:1})]}),
 B:br('깜짝 선물 · 자원','행동력 +2.',{ops:[op('ap',{n:2})]}),
 C:br('깜짝 선물 · 변형','행동력 +1.',{keywords:['unique','opening','exhaust']}),
 D:br('깜짝 선물 · 빌드','행동력 +1.',{keywords:['unique','recall']}),
});
add(card('lyney','y_shuffle','셔플',0,'skill','none',10,'손패 최대 3장을 버리고 그만큼 드로우.',[op('discard',{n:3,optional:true,thenDrawEqual:true})],{keywords:['exhaust']}),{
 A:br('셔플 · 안정','손패 최대 4장을 버리고 그만큼 드로우.',{ops:[op('discard',{n:4,optional:true,thenDrawEqual:true})]}),
 B:br('셔플 · 자원','손패 최대 3장을 버리고 버린 수 +1장 드로우.',{ops:[op('discard',{n:3,optional:true,thenDrawEqual:true,extraDraw:1})]}),
 C:br('셔플 · 변형','손패 전부를 덱에 섞고 같은 수만큼 드로우. 사용 불가 카드는 버린다.',{ops:[op('shuffleHand')]}),
 D:br('셔플 · 빌드','손패 최대 3장을 버리고 그만큼 드로우. 3장을 버렸으면 행동력 +1.',{ops:[op('discard',{n:3,optional:true,thenDrawEqual:true,apAt:3})]}),
});

/* ---------------- 사이노 — 명암 결합 한방 ---------------- */
/* v0.37 사이노 — 로스바이세(CZN) 명멸검 구조를 따른다 (cznmetadecks.com/ko/characters/rossweisse).
   「심판」은 턴이 시작되면 손으로 와서 「죄」(맨 왼쪽)·「명계」(맨 오른쪽)·「의식」으로 나뉜다(턴당 1회).
   손에 죄·명계와 사용 불가 카드만 남으면 다시 「심판」으로 결합하고, 의식의 판정 1당 이번 턴 심판 피해 +80%.
   죄·명계는 손에 있는 동안 조건이 맞으면 저절로 발동한다(무작위 적 피해, 의식 판정 +1). 조건은 심판의 분기를 따른다. */
add(card('cyno','c_sin','심판 · 죄',2,'attack','none',9,'무작위 적에게 피해 80%, 의식의 판정 +1. 사이노 카드를 쓸 때마다 이 효과가 발동한다(턴당 2회). 손패 맨 왼쪽에 놓인다.',[D(80,{random:true,preferAim:true}),op('verdict',{n:1})],{keywords:['unique','retain'],generated:true,shard:true,verdictPart:'sin'}));
add(card('cyno','c_dark','심판 · 명계',2,'attack','none',12,'무작위 적에게 피해 80%, 의식의 판정 +1. 동료 카드를 2장 쓸 때마다 이 효과가 발동한다(턴당 2회). 손패 맨 오른쪽에 놓인다.',[D(80,{random:true,preferAim:true}),op('verdict',{n:1})],{keywords:['unique','retain'],generated:true,shard:true,verdictPart:'dark'}));
add(card('cyno','c_rite','심판 · 의식',0,'skill','none',11,'판정 1~20. 「심판」으로 결합할 때 판정 1당 이번 턴 심판의 기본 피해 +80%.',[],{keywords:['unplayable','retain'],generated:true,shard:true,verdictPart:'rite'}));
add(card('cyno','c_thrust','창 찌르기',1,'attack','enemy',6,'피해 100%.',[D(100)]),{
 A:br('창 찌르기 · 안정','피해 130%.',{ops:[D(130)]}),
 B:br('창 찌르기 · 자원','피해 100%. 처치 시 행동력 +1.',{ops:[D(100),op('ifKill',{ops:[op('ap',{n:1})]})]}),
 C:br('창 찌르기 · 변형','피해 60%.',{cost:0,ops:[D(60)]}),
 D:br('창 찌르기 · 빌드','피해 100%. 의식의 판정 +1.',{ops:[D(100),op('verdict',{n:1})]}),
});
add(card('cyno','c_claw','검은 발톱',1,'attack','enemy',4,'피해 120%. 조준점 대상이면 +50%.',[D(120,{ifAim:50})]),{
 A:br('검은 발톱 · 안정','피해 150%. 조준점 대상이면 +50%.',{ops:[D(150,{ifAim:50})]}),
 B:br('검은 발톱 · 자원','피해 120%. 조준점 대상이면 +50%, 1장 드로우.',{ops:[D(120,{ifAim:50}),op('if',{cond:'aimTarget',ops:[op('draw',{n:1})]})]}),
 C:br('검은 발톱 · 변형','피해 120%. 조준점 대상이면 +50%. 대상에게 조준점 부여.',{ops:[D(120,{ifAim:50}),op('aim')]}),
 D:br('검은 발톱 · 빌드','피해 60% × 3회.',{ops:[D(60,{hits:3})]}),
});
add(card('cyno','c_gaze','심판관의 응시',1,'skill','none',3,'의식의 판정 +3.',[op('verdict',{n:3})]),{
 A:br('심판관의 응시 · 안정','의식의 판정 +4.',{ops:[op('verdict',{n:4})]}),
 B:br('심판관의 응시 · 자원','의식의 판정 +3. 1장 드로우.',{ops:[op('verdict',{n:3}),op('draw',{n:1})]}),
 C:br('심판관의 응시 · 변형','의식의 판정 +2.',{cost:0,keywords:['exhaust'],ops:[op('verdict',{n:2})]}),
 D:br('심판관의 응시 · 빌드','의식의 판정 +2. 다음 턴 시작 시 판정 +2.',{ops:[op('verdict',{n:2}),op('verdictCarry',{n:2})]}),
});
add(card('cyno','c_judgment','심판',0,'attack','enemy',10,'피해 400%. 결합한 턴에는 의식의 판정 1당 +80%.',[D(400,{verdictWhole:true})],{keywords:['unique','verdict'],combined:true,verdictPart:'whole'}),{
 A:br('심판 · 안정','피해 600%. 죄·명계의 피해 120%.',{ops:[D(600,{verdictWhole:true})],verdictPct:120}),
 B:br('심판 · 자원','피해 600%. 죄는 능력으로 카드를 버릴 때, 명계는 능력으로 카드를 뽑을 때 발동하고 피해 120%.',{ops:[D(600,{verdictWhole:true})],verdictPct:120,verdictRule:'cycle'}),
 C:br('심판 · 변형','피해 400%, 방어력 기반 보호막 120%. 죄는 사이노가 피격될 때, 명계는 보호막을 얻을 때 발동(턴당 1회)하고 피해 240%.',{ops:[D(400,{verdictWhole:true}),SH(120)],verdictPct:240,verdictRule:'aegis'}),
 D:br('심판 · 빌드','보유 행동력을 전부 소모. 피해 400% + 행동력 1당 120%. 죄는 능력으로 행동력을 얻을 때, 명계는 비용 1 이상 카드를 쓸 때 발동하고 피해 120%.',{xCost:true,keywords:['unique','verdict','finale'],ops:[D(400,{verdictWhole:true,judgment:true,perAp:120,perShard:0})],verdictPct:120,verdictRule:'unbound'}),
});
add(card('cyno','c_stance','침묵의 자세',1,'guard','none',2,'공격력 기반 보호막 60%.',[SH(60,{basis:'atk'})]),{
 A:br('침묵의 자세 · 안정','공격력 기반 보호막 80%.',{ops:[SH(80,{basis:'atk'})]}),
 B:br('침묵의 자세 · 자원','공격력 기반 보호막 60%.',{cost:0,keywords:['exhaust']}),
 C:br('침묵의 자세 · 변형','공격력 기반 보호막 60%. 의식의 판정 +1.',{ops:[SH(60,{basis:'atk'}),op('verdict',{n:1})]}),
 D:br('침묵의 자세 · 빌드','공격력 기반 보호막 60%. 보존: 보호막 +30%.',{keywords:['retain'],ops:[SH(60,{basis:'atk',retainPct:30})]}),
});
add(card('cyno','c_low','낮은 자세',0,'skill','none',5,'「심판」 카드가 아닌 손패 1장을 버리고 1장 드로우.',[op('discard',{n:1,filter:'nonShard',then:[op('draw',{n:1})]})],{keywords:['exhaust']}),{
 A:br('낮은 자세 · 안정','「심판」 카드가 아닌 손패 1장을 버리고 2장 드로우.',{ops:[op('discard',{n:1,filter:'nonShard',then:[op('draw',{n:2})]})]}),
 B:br('낮은 자세 · 자원','「심판」 카드가 아닌 손패 1장을 버리고 1장 드로우. 동료 카드를 버리면 행동력 +1.',{ops:[op('discard',{n:1,filter:'nonShard',allyAp:1,then:[op('draw',{n:1})]})]}),
 C:br('낮은 자세 · 변형','「심판」 카드가 아닌 손패 1장을 덱 맨 아래로 보내고 1장 드로우.',{ops:[op('discard',{n:1,filter:'nonShard',toBottom:true,then:[op('draw',{n:1})]})]}),
 D:br('낮은 자세 · 빌드','「심판」 카드가 아닌 손패를 전부 버리고 1장 드로우.',{ops:[op('discardHand',{filter:'nonShard',thenDraw:1})]}),
});
add(card('cyno','c_authority','대풍기관의 권한',0,'skill','none',1,'2장 드로우. 이번 전투에서 의식이 판정 2로 시작한다.',[op('draw',{n:2}),op('verdictStart',{n:1})],{keywords:['unique','opening']}),{
 A:br('대풍기관의 권한 · 안정','2장 드로우. 이번 전투에서 의식이 판정 3으로 시작한다.',{ops:[op('draw',{n:2}),op('verdictStart',{n:2})]}),
 B:br('대풍기관의 권한 · 자원','3장 드로우. 이번 전투에서 의식이 판정 2로 시작한다.',{ops:[op('draw',{n:3}),op('verdictStart',{n:1})]}),
 C:br('대풍기관의 권한 · 변형','2장 드로우. 이번 전투에서 의식이 판정 2로 시작한다.',{keywords:['unique','retain']}),
 D:br('대풍기관의 권한 · 빌드','지속: 결합할 때마다 다음 의식의 판정 +2 (누적).',{ops:[op('persist',{watch:'combineGrow'})]}),
});
add(card('cyno','c_summon','일곱 성인의 소환',0,'skill','none',8,'2장 뽑고 2장 버린다.',[op('draw',{n:2}),op('discard',{n:2})],{keywords:['exhaust']}),{
 A:br('일곱 성인의 소환 · 안정','3장 뽑고 2장 버린다.',{ops:[op('draw',{n:3}),op('discard',{n:2})]}),
 B:br('일곱 성인의 소환 · 자원','2장 뽑고 1장 버린다.',{ops:[op('draw',{n:2}),op('discard',{n:1})]}),
 C:br('일곱 성인의 소환 · 변형','2장 뽑고 2장 버린다. 의식의 판정 +2.',{ops:[op('draw',{n:2}),op('discard',{n:2}),op('verdict',{n:2})]}),
 D:br('일곱 성인의 소환 · 빌드','3장 뽑고 3장 버린다.',{ops:[op('draw',{n:3}),op('discard',{n:3})]}),
});

/* ---------------- v0.45 전술 각성 다섯 번째 갈래 「특화」 ----------------
   카제나의 번뜩임처럼 다섯 갈래 가운데 세 갈래가 무작위로 제시된다. 특화는 그 전투원의 모티브 카드가 가는 방향이다. */
const SP=(key,text,o={})=>{const set=V2_BRANCHES[key];set.E=br(set.A.title.replace(/ · 안정$/,'')+' · 특화',text,o);};
// 로엔 (레노아: 탄환을 만들고, 버리고, 다시 모은다)
SP('l_pierce','피해 140%. 서리 파편 1장 생성. 버려질 때: 서리 파편 1장 생성.',{onDiscard:[FROST(1)]});
SP('l_aim','손패의 카드를 2장까지 버리고, 버린 수만큼 서리 파편 생성. 보존.',{keywords:['retain']});
SP('l_chase','피해 220%. 손패에 서리 파편이 있으면 1장 버리고 피해 100%, 뽑을 카드 더미에 서리 파편 1장을 섞어 넣는다.',{ops:[D(220),op('frostSpend',{n:1,ops:[D(100),FROST(1,{to:'draw'})]})]});
SP('l_shatter','피해 45% × 5회. 손패의 서리 파편 1장당 기본 피해 +15%.',{ops:[D(45,{hits:5,perFrost:15})]});
SP('l_breach','피해 300%. 손패의 서리 파편을 모두 버리고, 버린 수만큼 피해 +50%. 그 뒤 서리 파편 1장 생성.',{ops:[D(300,{perFrost:50}),op('shatter',{pct:0}),FROST(1)]});
SP('l_javelin','서리 파편 2장 생성.',{ops:[FROST(2)]});
// 두린 (힐데: 덱에 화살을 심고, 뽑힐 때 터진다)
SP('d_wave','전체 피해 60%. 「타다 남은 불티」 1장 생성.',{ops:[ALL(60),op('create',{card:'d_resonance',n:1})]});
SP('d_charge','다음 두린 공격 피해 +50%. 보존.',{keywords:['retain','exhaust']});
SP('d_cinder','전체 피해 60%. 뽑을 카드 더미에 「타다 남은 불티」 1장을 섞어 넣는다. 보존: 피해 +40%.',{ops:[ALL(60,{retainPct:40}),op('create',{card:'d_resonance',n:1,to:'draw'})]});
SP('d_furnace','전체 피해 45%. 다음 카드 비용 -1. 1장 드로우.',{ops:[ALL(45),op('costNext',{n:1,count:1}),op('draw',{n:1})]});
SP('d_comet','전체 피해 180%. 행동력 1 환급. 뽑을 카드 더미에 「타다 남은 불티」 3장을 섞어 넣는다.',{ops:[ALL(180),op('ap',{n:1}),op('create',{card:'d_resonance',n:3,to:'draw'})]});
SP('d_hand','전체 피해 45%. 연계: 전체 피해 45%, 균열 1 (턴당 1회).',{chain:{on:'attack',ops:[ALL(45,{crack:1})],perTurn:1}});
// 야호다 (니아 · 블레이즈벨: 행동력과 덱 순서)
SP('j_wind','행동력 +1. 손패에 「여분의 태엽」 생성 (전투당 1회).',{ops:[op('ap',{n:1}),op('create',{card:'j_spring',n:1,battleCap:1})]});
SP('j_energy','행동력 +2. 보존.',{keywords:['retain','exhaust']});
SP('j_reserve','1장 드로우. 다음 턴 행동력 +1. 보존: +2.',{ops:[op('draw',{n:1}),op('apNext',{n:1,retainN:1})]});
SP('j_draw','2장 뽑고 1장을 뽑을 카드 더미 맨 위로 올린다.',{ops:[op('draw',{n:2}),op('discard',{n:1,toTop:true})]});
SP('j_dart','피해 110%. 균열 2. 처치 시 행동력 +1.',{ops:[D(110,{crack:2}),op('ifKill',{ops:[op('ap',{n:1})]})]});
// 일루가 (마그나 · 나인: 방어력으로 때리고, 반격을 쥔다)
SP('i_counter','방어력 기반 보호막 200%. 되비춤 100%. 보존.',{keywords:['retain']});
SP('i_cover','선택한 동료가 다음에 받을 정신부담 10 감소, 방어력 기반 보호막 50%. 보존.',{keywords:['retain','exhaust']});
SP('i_lantern','방어력 기반 회복 100%. 상흔도 같은 양 감소. 방어력 기반 보호막 60%.',{ops:[op('heal',{pct:100,scar:'self'}),SH(60)]});
SP('i_riposte','방어력 기반 피해 220%. 보호막을 소모하지 않는다.',{ops:[D(220,{basis:'def'})]});
SP('i_watch','방어력 기반 보호막 200%. 보존: 보호막 250%. 되비춤 80%.',{ops:[SH(200,{retainPct:50}),op('reflect',{pct:80})]});
// 키니치 (테네브리아: 생성되는 특수 카드를 늘린다)
SP('k_loop','피해 40% × 2회. 지금 모드의 특수 카드 2장 생성.',{cost:2,ops:[M(40,2),HUNT(2)]});
SP('k_fist','피해 110%. 지금 모드의 특수 카드 1장 생성. 추적흔 5 이상이면 비용 0.',{ops:[D(110),HUNT(1)]});
SP('k_instinct','다음 연타 카드 타수 +2. 추적흔 +2. 보존: 타수 +3.',{ops:[op('bonusHits',{n:2,retainN:1}),op('track',{n:2})]});
SP('k_blessing','이번 턴 두 모드의 파트너 지원을 동시에 받는다. 「추적 사격」과 「비늘 포격」을 1장씩 생성. 보존.',{keywords:['unique','retain']});
SP('k_hook','뽑을 카드 더미에 「추적 사격」 2장과 「비늘 포격」 1장을 섞어 넣는다. 지금 모드의 특수 카드 1장 생성.',{ops:[op('create',{card:'k_shot',n:2,to:'draw'}),op('create',{card:'k_cannon',n:1,to:'draw'}),HUNT(1)]});
// 리니 (티페라: 덱에 씨앗을 심고 뽑아 쓴다)
SP('y_trick','2장 드로우. 「마술 모자」 1장 생성.',{ops:[op('draw',{n:2}),op('create',{card:'y_tophat',n:1})]});
SP('y_cane','피해 120%. 뽑을 카드 더미에 「마술 모자」 2장을 섞어 넣는다.',{ops:[D(120),op('create',{card:'y_tophat',n:2,to:'draw'})]});
SP('y_entrance','3장 뽑고 1장 버린다. 「마술 모자」 1장 생성.',{ops:[op('draw',{n:3}),op('create',{card:'y_tophat',n:1}),op('discard',{n:1})]});
SP('y_show','1장 드로우. 전체 피해 70%, 손패 1장당 +8%.',{ops:[op('draw',{n:1}),ALL(70,{perHand:8})]});
SP('y_curtain','손패를 전부 버리고 버린 장수당 전체 피해 35%. 「마술 모자」 2장 생성.',{ops:[op('discardHand',{perPct:35}),op('create',{card:'y_tophat',n:2})]});
SP('y_gift','행동력 +1. 「마술 모자」 1장 생성.',{ops:[op('ap',{n:1}),op('create',{card:'y_tophat',n:1})]});
SP('y_shuffle','손패 최대 3장을 버리고 그만큼 드로우. 보존.',{keywords:['retain','exhaust']});
// 사이노 (로스바이세: 죄 · 명계를 더 자주, 판정을 더 높이)
SP('c_judgment','피해 400%. 결합한 턴에는 의식의 판정 1당 +80%. 죄·명계가 턴당 3회까지 발동한다.',{verdictRule:'swift'});
SP('c_claw','피해 120%. 조준점 대상이면 +50%. 의식의 판정 +1.',{ops:[D(120,{ifAim:50}),op('verdict',{n:1})]});
SP('c_gaze','의식의 판정 +3. 다음 사이노 공격 피해 +30%.',{ops:[op('verdict',{n:3}),op('buffNext',{pct:30})]});
SP('c_low','「심판」 카드가 아닌 손패 1장을 버리고 1장 드로우. 의식의 판정 +1.',{ops:[op('discard',{n:1,filter:'nonShard',then:[op('draw',{n:1}),op('verdict',{n:1})]})]});
SP('c_authority','2장 드로우. 행동력 +1. 이번 전투에서 의식이 판정 2로 시작한다.',{ops:[op('draw',{n:2}),op('ap',{n:1}),op('verdictStart',{n:1})]});
SP('c_summon','2장 뽑고 2장 버린다. 소멸하지 않는다 (턴당 1회).',{keywords:[],perTurnUse:1});
/* ---------------- v0.55 시틀라리 — 퓨어 서포터 · 별가루 (작업지시서 §3 · §11) ----------------
   회복은 모두 방어력 기반(§2-1): 회복량 = 쓴 전투원의 방어력 × N%. 상흔 대상이 필요하면 「상흔이 가장 많은 동료」. */
const HEAL=(pct,o={})=>op('heal',{pct,...o});
const STAR=(n=1)=>op('star',{n});
const E5=(title,text,o={})=>br(title+' · 특화',text,o);
add(card('citlali','ct_shard','흑요석 파편',1,'attack','enemy',1,'피해 100%.',[D(100)]));
add(card('citlali','ct_ward','밤하늘 결계',1,'guard','none',2,'방어력 기반 보호막 125%.',[SH(125)]));
add(card('citlali','ct_bless','별빛 축원',1,'skill','none',3,'방어력 기반 회복 140%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 별가루 1.',[HEAL(140,{scar:'most'}),STAR(1)]),{
 A:br('별빛 축원 · 안정','방어력 기반 회복 180%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 별가루 1.',{ops:[HEAL(180,{scar:'most'}),STAR(1)]}),
 B:br('별빛 축원 · 자원','방어력 기반 회복 140%. 별가루 1.',{cost:0,keywords:['exhaust'],ops:[HEAL(140),STAR(1)]}),
 C:br('별빛 축원 · 변형','방어력 기반 회복 90%. 방어력 기반 보호막 60%. 별가루 1.',{ops:[HEAL(90),SH(60),STAR(1)]}),
 D:br('별빛 축원 · 빌드','방어력 기반 회복 140%. 별가루 2.',{ops:[HEAL(140),STAR(2)]}),
 E:E5('별빛 축원','방어력 기반 회복 140%. 별가루 1. 이번 턴 별가루가 이미 발동했으면 1장 드로우.',{ops:[HEAL(140),STAR(1),op('if',{cond:'starFired',ops:[op('draw',{n:1})]})]}),
});
add(card('citlali','ct_lullaby','밤하늘의 자장가',0,'skill','ally',4,'선택한 동료의 정신부담 12 감소. 별가루 1.',[op('calm',{n:12}),STAR(1)],{keywords:['exhaust']}),{
 A:br('밤하늘의 자장가 · 안정','선택한 동료의 정신부담 16 감소. 별가루 1.',{ops:[op('calm',{n:16}),STAR(1)]}),
 B:br('밤하늘의 자장가 · 자원','선택한 동료의 정신부담 12 감소. 별가루 1. 1장 드로우.',{ops:[op('calm',{n:12}),STAR(1),op('draw',{n:1})]}),
 C:br('밤하늘의 자장가 · 변형','정신부담이 가장 높은 동료 둘을 각각 8 감소. 별가루 1.',{target:'none',ops:[op('calm',{n:8,top:2}),STAR(1)]}),
 D:br('밤하늘의 자장가 · 빌드','선택한 동료의 정신부담 12 감소. 별가루 2.',{ops:[op('calm',{n:12}),STAR(2)]}),
 E:E5('밤하늘의 자장가','선택한 동료의 정신부담 12 감소. 별가루 1. 보존: 감소 20.',{keywords:['retain','exhaust'],ops:[op('calm',{n:12,retainN:8}),STAR(1)]}),
});
add(card('citlali','ct_song','이츠파파의 노래',2,'skill','none',5,'방어력 기반 회복 180%. 이번 턴에 앞서 쓴 행동력 1당 +45%p.',[HEAL(180,{perAp:45})]),{
 A:br('이츠파파의 노래 · 안정','방어력 기반 회복 220%. 이번 턴에 앞서 쓴 행동력 1당 +45%p.',{ops:[HEAL(220,{perAp:45})]}),
 B:br('이츠파파의 노래 · 자원','방어력 기반 회복 140%. 이번 턴에 앞서 쓴 행동력 1당 +45%p.',{cost:1,ops:[HEAL(140,{perAp:45})]}),
 C:br('이츠파파의 노래 · 변형','방어력 기반 회복 180%, 앞서 쓴 행동력 1당 +45%p. 파티 전원의 상흔도 같은 양 감소.',{ops:[HEAL(180,{perAp:45,scar:'all'})]}),
 D:br('이츠파파의 노래 · 빌드','방어력 기반 회복 180%, 앞서 쓴 행동력 1당 +45%p. 별가루 1.',{ops:[HEAL(180,{perAp:45}),STAR(1)]}),
 E:E5('이츠파파의 노래','방어력 기반 회복 180%, 앞서 쓴 행동력 1당 +45%p. 넘친 회복량을 모두 보호막으로.',{ops:[HEAL(180,{perAp:45,over:1})]}),
});
add(card('citlali','ct_rain','흑요석 비',1,'attack','all',6,'모든 적에게 피해 60%. 맞힌 적 1명당 방어력 기반 회복 25%.',[ALL(60),HEAL(0,{perHit:25})]),{
 A:br('흑요석 비 · 안정','모든 적에게 피해 80%. 맞힌 적 1명당 방어력 기반 회복 25%.',{ops:[ALL(80),HEAL(0,{perHit:25})]}),
 B:br('흑요석 비 · 자원','모든 적에게 피해 60%. 맞힌 적 1명당 방어력 기반 회복 25%.',{cost:0,keywords:['exhaust']}),
 C:br('흑요석 비 · 변형','적 하나에게 피해 150%. 방어력 기반 회복 70%.',{target:'enemy',ops:[D(150),HEAL(70)]}),
 D:br('흑요석 비 · 빌드','모든 적에게 피해 60%. 맞힌 적 1명당 방어력 기반 회복 25%. 별가루 1.',{ops:[ALL(60),HEAL(0,{perHit:25}),STAR(1)]}),
 E:E5('흑요석 비','모든 적에게 피해 60%. 맞힌 적 1명당 방어력 기반 회복 25%. 이번 턴 다음 회복 카드를 쓰면 무작위 적에게 피해 60%.',{ops:[ALL(60),HEAL(0,{perHit:25}),op('rainEcho',{pct:60})]}),
});
add(card('citlali','ct_divine','별 점치기',0,'skill','none',7,'1장 드로우. 뽑은 카드가 회복 카드면 별가루 1.',[op('draw',{n:1,starPerHeal:1})],{keywords:['exhaust']}),{
 A:br('별 점치기 · 안정','2장 드로우. 뽑은 회복 카드 1장당 별가루 1.',{ops:[op('draw',{n:2,starPerHeal:1})]}),
 B:br('별 점치기 · 자원','1장 드로우. 뽑은 카드가 회복 카드면 별가루 1. 소멸하지 않는다 (턴당 1회).',{keywords:[],perTurnUse:1}),
 C:br('별 점치기 · 변형','뽑을 카드 더미에서 회복 카드 1장을 골라 손으로 가져온다.',{ops:[op('pickDraw',{n:1,filter:'heal'})]}),
 D:br('별 점치기 · 빌드','1장 드로우. 뽑은 카드가 회복 카드면 별가루 2.',{ops:[op('draw',{n:1,starPerHeal:2})]}),
 E:E5('별 점치기','뽑을 카드 더미 위 3장을 보고 1장을 손으로 가져온다. 남은 카드는 원하는 순서로 되돌린다.',{ops:[op('pickDraw',{n:1,top:3,order:true})]}),
});
add(card('citlali','ct_lamp','꿈길의 등불',1,'skill','none',8,'턴 종료 시 방어력 기반 회복 90%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 보존: 160%.',[op('endHeal',{pct:90,retainPct:70,scar:'most'})],{keywords:['retain']}),{
 A:br('꿈길의 등불 · 안정','턴 종료 시 방어력 기반 회복 110%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 보존: 200%.',{ops:[op('endHeal',{pct:110,retainPct:90,scar:'most'})]}),
 B:br('꿈길의 등불 · 자원','턴 종료 시 방어력 기반 회복 90%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 보존: 160%. 1장 드로우.',{ops:[op('endHeal',{pct:90,retainPct:70,scar:'most'}),op('draw',{n:1})]}),
 C:br('꿈길의 등불 · 변형','턴 종료 시 방어력 기반 회복 60%. 파티 전원의 상흔도 같은 양 감소. 보존: 110%.',{ops:[op('endHeal',{pct:60,retainPct:50,scar:'all'})]}),
 D:br('꿈길의 등불 · 빌드','턴 종료 시 방어력 기반 회복 90%. 상흔이 가장 많은 동료의 상흔도 같은 양 감소. 보존: 160%. 보존되면 별가루 1.',{onRetain:[STAR(1)]}),
 E:E5('꿈길의 등불','지속: 턴 종료 시 방어력 기반 회복 70%.',{keywords:[],ops:[op('persist',{when:'end',ops:[HEAL(70)]})]}),
});
add(card('citlali','ct_fest','별무리 축제',2,'skill','none',9,'별가루 3. 이번 턴 회복량 +50%.',[op('healBoost',{pct:50}),STAR(3)],{keywords:['unique']}),{
 A:br('별무리 축제 · 안정','별가루 3. 이번 턴 회복량 +70%.',{ops:[op('healBoost',{pct:70}),STAR(3)]}),
 B:br('별무리 축제 · 자원','별가루 3. 이번 턴 회복량 +50%.',{cost:1}),
 C:br('별무리 축제 · 변형','별가루 3. 이번 턴 회복량 +50%, 보호막 +50%.',{ops:[op('healBoost',{pct:50,shield:50}),STAR(3)]}),
 D:br('별무리 축제 · 빌드','별가루 3. 이번 턴 별가루가 발동할 때 행동력 +1 → +2.',{ops:[op('starAp',{n:2}),STAR(3)]}),
 E:E5('별무리 축제','별가루 3. 1장 드로우. 이번 턴 회복량 +50%.',{ops:[op('healBoost',{pct:50}),STAR(3),op('draw',{n:1})]}),
});

/* ---------------- v0.55 감우 — 쉴더 · 대신 맞기 · 반격 · 서리꽃 (§4 · §11) ----------------
   대신 맞기는 다음 적 행동이 끝날 때까지. 반격 · 서리꽃은 감우가 공격을 받을 때마다(패시브). */
const BLOOM=(n=1)=>op('bloom',{n});
const GD=(pct,o={})=>D(pct,{basis:'def',...o});
add(card('ganyu','g_arrow','서리 화살',1,'attack','enemy',1,'방어력 기반 피해 100%.',[GD(100)]));
add(card('ganyu','g_veil','한기 장막',1,'guard','none',2,'방어력 기반 보호막 80%.',[SH(80)]));
add(card('ganyu','g_qilin','기린의 수호',1,'guard','ally',3,'선택한 동료를 대신 맞는다. 방어력 기반 보호막 60%.',[op('guardAlly'),SH(60)]),{
 A:br('기린의 수호 · 안정','선택한 동료를 대신 맞는다. 방어력 기반 보호막 80%.',{ops:[op('guardAlly'),SH(80)]}),
 B:br('기린의 수호 · 자원','선택한 동료를 대신 맞는다. 방어력 기반 보호막 60%.',{cost:0,keywords:['exhaust']}),
 C:br('기린의 수호 · 변형','다른 동료 둘을 대신 맞는다. 방어력 기반 보호막 40%.',{target:'none',ops:[op('guardAlly',{others:true}),SH(40)]}),
 D:br('기린의 수호 · 빌드','선택한 동료를 대신 맞는다. 방어력 기반 보호막 60%. 서리꽃 1.',{ops:[op('guardAlly'),SH(60),BLOOM(1)]}),
 E:E5('기린의 수호','선택한 동료를 대신 맞는다. 방어력 기반 보호막 60%. 이번 턴 반격 피해 +30%.',{ops:[op('guardAlly'),SH(60),op('counterUp',{pct:30})]}),
});
add(card('ganyu','g_omen','상서로운 한기',0,'skill','none',4,'서리꽃 1. 이번 턴 반격 피해 +50%.',[BLOOM(1),op('counterUp',{pct:50})],{keywords:['exhaust']}),{
 A:br('상서로운 한기 · 안정','서리꽃 1. 이번 턴 반격 피해 +80%.',{ops:[BLOOM(1),op('counterUp',{pct:80})]}),
 B:br('상서로운 한기 · 자원','서리꽃 1. 이번 턴 반격 피해 +50%. 1장 드로우.',{ops:[BLOOM(1),op('counterUp',{pct:50}),op('draw',{n:1})]}),
 C:br('상서로운 한기 · 변형','서리꽃 2.',{ops:[BLOOM(2)]}),
 D:br('상서로운 한기 · 빌드','서리꽃 1. 이번 턴 반격 피해 +50%. 이번 턴 대신 맞는 중이면 서리꽃 1 더.',{ops:[BLOOM(1),op('counterUp',{pct:50}),op('if',{cond:'guarding',ops:[BLOOM(1)]})]}),
 E:E5('상서로운 한기','서리꽃 1. 이번 턴 서리꽃이 터지면 피해 +50%.',{ops:[BLOOM(1),op('burstUp',{pct:50})]}),
});
add(card('ganyu','g_snow','눈꽃 장막',2,'guard','none',5,'방어력 기반 보호막 160%. 이번 턴 대신 맞은 공격을 보호막으로 모두 막으면 서리꽃 1.',[SH(160),op('snowVeil',{n:1})]),{
 A:br('눈꽃 장막 · 안정','방어력 기반 보호막 200%. 대신 맞은 공격을 보호막으로 모두 막으면 서리꽃 1.',{ops:[SH(200),op('snowVeil',{n:1})]}),
 B:br('눈꽃 장막 · 자원','방어력 기반 보호막 110%. 대신 맞은 공격을 보호막으로 모두 막으면 서리꽃 1.',{cost:1,ops:[SH(110),op('snowVeil',{n:1})]}),
 C:br('눈꽃 장막 · 변형','방어력 기반 보호막 100%. 다음 턴 시작 시 보호막 100% 한 번 더.',{ops:[SH(100),op('nextShield',{pct:100})]}),
 D:br('눈꽃 장막 · 빌드','방어력 기반 보호막 160%. 대신 맞은 공격을 보호막으로 모두 막으면 서리꽃 2.',{ops:[SH(160),op('snowVeil',{n:2})]}),
 E:E5('눈꽃 장막','방어력 기반 보호막 160%. 대신 맞은 공격을 보호막으로 모두 막으면 서리꽃 1, 다음 반격 피해 2배.',{ops:[SH(160),op('snowVeil',{n:1,double:true})]}),
});
add(card('ganyu','g_bloom','서리꽃 개화',2,'attack','all',6,'모든 적에게 방어력 기반 피해 150%. 서리꽃을 모두 소모하고 1당 +50%.',[ALL(150,{basis:'def',perBloom:50,useBloom:true})]),{
 A:br('서리꽃 개화 · 안정','모든 적에게 방어력 기반 피해 180%. 서리꽃을 모두 소모하고 1당 +50%.',{ops:[ALL(180,{basis:'def',perBloom:50,useBloom:true})]}),
 B:br('서리꽃 개화 · 자원','모든 적에게 방어력 기반 피해 100%. 서리꽃을 모두 소모하고 1당 +50%.',{cost:1,ops:[ALL(100,{basis:'def',perBloom:50,useBloom:true})]}),
 C:br('서리꽃 개화 · 변형','적 하나에게 방어력 기반 피해 260%. 서리꽃을 모두 소모하고 1당 +80%.',{target:'enemy',ops:[GD(260,{perBloom:80,useBloom:true})]}),
 D:br('서리꽃 개화 · 빌드','모든 적에게 방어력 기반 피해 150%, 서리꽃 1당 +30%. 서리꽃을 소모하지 않는다.',{ops:[ALL(150,{basis:'def',perBloom:30})]}),
 E:E5('서리꽃 개화','모든 적에게 방어력 기반 피해 150%. 서리꽃을 모두 소모하고 1당 +50%. 소모한 서리꽃이 2 이상이면 서리꽃 폭발(300%)도 함께 일으킨다.',{ops:[ALL(150,{basis:'def',perBloom:50,useBloom:true,bloomBurst:2})]}),
});
add(card('ganyu','g_lotus','빙련',1,'guard','none',7,'다음 적 턴 동안 반격 피해 +100%. 보존: 방어력 기반 보호막 60%도 얻는다.',[op('counterUp',{pct:100}),SH(0,{retainPct:60})],{keywords:['retain']}),{
 A:br('빙련 · 안정','다음 적 턴 동안 반격 피해 +130%. 보존: 방어력 기반 보호막 80%도 얻는다.',{ops:[op('counterUp',{pct:130}),SH(0,{retainPct:80})]}),
 B:br('빙련 · 자원','다음 적 턴 동안 반격 피해 +100%. 보존: 방어력 기반 보호막 60%도 얻는다.',{cost:0}),
 C:br('빙련 · 변형','다음 적 턴 동안 감우가 받는 피해 -30%. 보존: 방어력 기반 보호막 60%도 얻는다.',{ops:[op('ganyuCut',{pct:30}),SH(0,{retainPct:60})]}),
 D:br('빙련 · 빌드','다음 적 턴 동안 반격 피해 +100%. 보존: 방어력 기반 보호막 60%도 얻는다. 보존되면 서리꽃 1.',{onRetain:[BLOOM(1)]}),
 E:E5('빙련','지속: 반격 피해 +30%.',{keywords:[],ops:[op('persist',{watch:'ganyuCounter'})]}),
});
add(card('ganyu','g_repay','되갚는 화살',1,'attack','enemy',8,'방어력 기반 피해 80%. 지난 적 턴에 감우가 공격을 받았다면 +80%.',[GD(80,{ifHit:80})]),{
 A:br('되갚는 화살 · 안정','방어력 기반 피해 100%. 지난 적 턴에 감우가 공격을 받았다면 +100%.',{ops:[GD(100,{ifHit:100})]}),
 B:br('되갚는 화살 · 자원','방어력 기반 피해 80%. 지난 적 턴에 감우가 공격을 받았다면 +80%.',{cost:0,keywords:['exhaust']}),
 C:br('되갚는 화살 · 변형','모든 적에게 방어력 기반 피해 50%. 지난 적 턴에 감우가 공격을 받았다면 +50%.',{target:'all',ops:[ALL(50,{basis:'def',ifHit:50})]}),
 D:br('되갚는 화살 · 빌드','방어력 기반 피해 80%. 지난 적 턴에 감우가 받은 공격 1회당 +30% (최대 +150%).',{ops:[GD(80,{perHitTaken:30,perHitMax:150})]}),
 E:E5('되갚는 화살','방어력 기반 피해 80%. 지난 적 턴에 감우가 공격을 받았다면 +80%. 서리꽃 1당 +20%.',{ops:[GD(80,{ifHit:80,perBloom:20})]}),
});
add(card('ganyu','g_guardian','천지의 수호자',2,'guard','none',9,'이번 턴 모든 동료를 대신 맞는다. 방어력 기반 보호막 120%. 서리꽃 1.',[op('guardAlly',{all:true}),SH(120),BLOOM(1)],{keywords:['unique']}),{
 A:br('천지의 수호자 · 안정','이번 턴 모든 동료를 대신 맞는다. 방어력 기반 보호막 150%. 서리꽃 1.',{ops:[op('guardAlly',{all:true}),SH(150),BLOOM(1)]}),
 B:br('천지의 수호자 · 자원','이번 턴 모든 동료를 대신 맞는다. 방어력 기반 보호막 80%. 서리꽃 1.',{cost:1,ops:[op('guardAlly',{all:true}),SH(80),BLOOM(1)]}),
 C:br('천지의 수호자 · 변형','2턴 동안 모든 동료를 대신 맞는다. 방어력 기반 보호막 80%.',{ops:[op('guardAlly',{all:true,turns:2}),SH(80)]}),
 D:br('천지의 수호자 · 빌드','이번 턴 모든 동료를 대신 맞는다. 방어력 기반 보호막 120%. 서리꽃 2.',{ops:[op('guardAlly',{all:true}),SH(120),BLOOM(2)]}),
 E:E5('천지의 수호자','이번 턴 모든 동료를 대신 맞는다. 방어력 기반 보호막 120%. 이번 적 턴에 서리꽃이 터지면 한 번 더 터진다 (피해 50%).',{ops:[op('guardAlly',{all:true}),SH(120),op('burstEcho',{pct:50})]}),
});

/* ---------------- v0.55 콜레이 — 유틸 서포터 · 균열 · 위축 (§5 · §11) ----------------
   겹쳐 걸기(패시브): 위축 상태인 적에게 콜레이가 균열을 걸면 균열 1 추가. */
const CRACK=(n,o={})=>op('crack',{n,...o});
const WITHER=(o={})=>op('wither',{n:1,...o});
const THORN=(n=1,o={})=>op('create',{card:'co_thorn',n,...o});
add(card('collei','co_thorn','가시 화살',0,'attack','enemy',10,'피해 40%. 균열 1.',[D(40,{crack:1,thorn:true})],{keywords:['exhaust'],generated:true}));
add(card('collei','co_shot','덤불 사격',1,'attack','enemy',1,'피해 100%.',[D(100)]));
add(card('collei','co_hide','덤불 은신',1,'guard','none',2,'방어력 기반 보호막 125%.',[SH(125)]));
add(card('collei','co_boomerang','쿠일레인 안바르',1,'attack','enemy',3,'피해 80%. 균열 1.',[D(80,{crack:1})],{keywords:['recall']}),{
 A:br('쿠일레인 안바르 · 안정','피해 110%. 균열 1.',{ops:[D(110,{crack:1})]}),
 B:br('쿠일레인 안바르 · 자원','피해 80%. 균열 1. 1장 드로우.',{ops:[D(80,{crack:1}),op('draw',{n:1})]}),
 C:br('쿠일레인 안바르 · 변형','모든 적에게 피해 50%. 균열 1.',{target:'all',ops:[ALL(50,{crack:1})]}),
 D:br('쿠일레인 안바르 · 빌드','피해 80%. 균열 1. 대상의 균열 1당 +10%.',{ops:[D(80,{crack:1,perCrack:10})]}),
 E:E5('쿠일레인 안바르','피해 80%. 균열 1. 회수될 때 「가시 화살」 1장 생성.',{recallThorn:1}),
});
add(card('collei','co_vine','덩굴 올가미',1,'skill','enemy',4,'위축. 균열 2.',[WITHER(),CRACK(2)]),{
 A:br('덩굴 올가미 · 안정','위축. 균열 3.',{ops:[WITHER(),CRACK(3)]}),
 B:br('덩굴 올가미 · 자원','위축. 균열 2.',{cost:0,keywords:['exhaust']}),
 C:br('덩굴 올가미 · 변형','위축 2턴. 균열 1.',{ops:[WITHER({n:2}),CRACK(1)]}),
 D:br('덩굴 올가미 · 빌드','위축. 균열 2. 대상이 이미 위축 상태면 1장 드로우.',{ops:[op('if',{cond:'targetWither',ops:[op('draw',{n:1})]}),WITHER(),CRACK(2)]}),
 E:E5('덩굴 올가미','위축. 균열 2. 대상이 이번 턴 주는 피해 -15% 추가.',{ops:[WITHER({cut:15}),CRACK(2)]}),
});
add(card('collei','co_quiver','가시 화살 다발',0,'skill','none',5,'손패에 「가시 화살」 2장 생성.',[THORN(2)],{keywords:['exhaust']}),{
 A:br('가시 화살 다발 · 안정','손패에 「가시 화살」 3장 생성.',{ops:[THORN(3)]}),
 B:br('가시 화살 다발 · 자원','손패에 「가시 화살」 2장 생성. 소멸하지 않는다 (턴당 1회).',{keywords:[],perTurnUse:1}),
 C:br('가시 화살 다발 · 변형','뽑을 카드 더미에 「가시 화살」 2장을 섞어 넣고 1장 드로우.',{ops:[THORN(2,{to:'draw'}),op('draw',{n:1})]}),
 D:br('가시 화살 다발 · 빌드','손패에 「가시 화살」 2장 생성. 이번 턴 「가시 화살」 피해 +30%.',{ops:[THORN(2),op('thornUp',{pct:30})]}),
 E:E5('가시 화살 다발','손패에 「가시 화살」 2장 생성. 이번 턴 「가시 화살」이 균열 2를 건다.',{ops:[THORN(2),op('thornUp',{crack:2})]}),
});
add(card('collei','co_mark','숲의 표식',1,'skill','none',6,'지속: 턴 시작 시 체력이 가장 높은 적에게 균열 2.',[op('persist',{ops:[CRACK(2,{pick:'highest',mark:true})]})]),{
 A:br('숲의 표식 · 안정','지속: 턴 시작 시 체력이 가장 높은 적에게 균열 3.',{ops:[op('persist',{ops:[CRACK(3,{pick:'highest',mark:true})]})]}),
 B:br('숲의 표식 · 자원','지속: 턴 시작 시 체력이 가장 높은 적에게 균열 2.',{cost:0}),
 C:br('숲의 표식 · 변형','지속: 턴 시작 시 무작위 적 둘에게 균열 1.',{ops:[op('persist',{ops:[CRACK(1,{pick:'random2'})]})]}),
 D:br('숲의 표식 · 빌드','지속: 턴 시작 시 균열 2. 위축 상태인 적이 있으면 그 적에게, 없으면 체력이 가장 높은 적에게.',{ops:[op('persist',{ops:[CRACK(2,{pick:'wither',mark:true})]})]}),
 E:E5('숲의 표식','지속: 턴 시작 시 체력이 가장 높은 적에게 균열 2. 「가시 화살」 1장 생성.',{ops:[op('persist',{ops:[CRACK(2,{pick:'highest',mark:true}),THORN(1)]})]}),
});
add(card('collei','co_weak','약점 간파',1,'attack','enemy',7,'피해 120%. 대상의 균열 1당 +15%.',[D(120,{perCrack:15})]),{
 A:br('약점 간파 · 안정','피해 150%. 대상의 균열 1당 +15%.',{ops:[D(150,{perCrack:15})]}),
 B:br('약점 간파 · 자원','피해 120%. 대상의 균열 1당 +15%.',{cost:0,keywords:['exhaust']}),
 C:br('약점 간파 · 변형','피해 120%. 대상의 균열을 모두 소모하고 1당 +40%.',{ops:[D(120,{perCrack:40,useCrack:true})]}),
 D:br('약점 간파 · 빌드','피해 120%. 대상의 균열 1당 +20%. 처치하면 남은 균열을 다른 적에게 옮긴다 (최대 5).',{ops:[D(120,{perCrack:20,moveCrack:true})]}),
 E:E5('약점 간파','피해 120%. 대상의 균열 1당 +15%. 위축 상태면 반드시 치명.',{ops:[D(120,{perCrack:15,witherCrit:true})]}),
});
add(card('collei','co_volley','숲의 일제사격',2,'attack','all',8,'모든 적에게 피해 100%. 위축 상태인 적에게 +50%.',[ALL(100,{ifWither:50})]),{
 A:br('숲의 일제사격 · 안정','모든 적에게 피해 130%. 위축 상태인 적에게 +50%.',{ops:[ALL(130,{ifWither:50})]}),
 B:br('숲의 일제사격 · 자원','모든 적에게 피해 70%. 위축 상태인 적에게 +50%.',{cost:1,ops:[ALL(70,{ifWither:50})]}),
 C:br('숲의 일제사격 · 변형','적 하나에게 피해 50% × 4회.',{target:'enemy',ops:[D(50,{hits:4})]}),
 D:br('숲의 일제사격 · 빌드','모든 적에게 피해 100%. 맞힌 적의 균열 1당 +10%.',{ops:[ALL(100,{perCrack:10})]}),
 E:E5('숲의 일제사격','모든 적에게 피해 100%. 위축 상태인 적에게 +50%. 맞힌 적의 위축 1턴 연장.',{ops:[ALL(100,{ifWither:50,extendWither:1})]}),
});
add(card('collei','co_snare','올무 덫',1,'skill','all',9,'모든 적에게 균열 1 · 위축.',[CRACK(1,{all:true}),WITHER({all:true})],{keywords:['unique']}),{
 A:br('올무 덫 · 안정','모든 적에게 균열 2 · 위축.',{ops:[CRACK(2,{all:true}),WITHER({all:true})]}),
 B:br('올무 덫 · 자원','모든 적에게 균열 1 · 위축.',{cost:0}),
 C:br('올무 덫 · 변형','모든 적에게 위축 2턴.',{ops:[WITHER({all:true,n:2})]}),
 D:br('올무 덫 · 빌드','모든 적에게 균열 1 · 위축. 「가시 화살」 1장 생성.',{ops:[CRACK(1,{all:true}),WITHER({all:true}),THORN(1)]}),
 E:E5('올무 덫','모든 적에게 균열 1 · 위축. 보존: 모든 적에게 균열 1 더.',{keywords:['unique','retain'],ops:[CRACK(1,{all:true,retainN:1}),WITHER({all:true})]}),
});

// 기본 공격과 방어 카드는 전술 각성 대상이 아니다. 예전에 붙은 각성은 그대로 남는다(갈래 A~D 유지).
export const V2_NO_AWAKEN=Object.freeze(['l_strike','l_guard','d_strike','d_guard','j_strike','j_cache','i_strike','i_guard','k_dash','k_dodge','y_arrow','y_hat','c_thrust','c_stance','ct_shard','ct_ward','g_arrow','g_veil','co_shot','co_hide']);
export const awakenable=key=>!!V2_BRANCHES[key]?.E&&!V2_NO_AWAKEN.includes(key);

/* ---------------- 덱 구성 ---------------- */
export const V2_STARTERS={
 lohen:['l_strike','l_strike','l_guard','l_pierce'],
 durin:['d_strike','d_strike','d_guard','d_wave'],
 jahoda:['j_strike','j_strike','j_wind','j_cache'],
 illuga:['i_strike','i_guard','i_guard','i_counter'], kinich:['k_dash','k_dash','k_dodge','k_loop'],
 lyney:['y_arrow','y_arrow','y_trick','y_hat'],
 cyno:['c_judgment','c_thrust','c_thrust','c_stance'],
 // v0.55 §1: 기본 공격 2 · 기본 방어 1 · 대표 각성 카드(★) 1
 citlali:['ct_shard','ct_shard','ct_ward','ct_bless'],
 ganyu:['g_arrow','g_arrow','g_veil','g_qilin'],
 collei:['co_shot','co_shot','co_hide','co_boomerang'],
};
export const SPECIAL_CARDS=['l_frost','d_resonance','j_spring','k_ajaw','k_shot','k_cannon','y_tophat','c_sin','c_dark','c_rite','co_thorn'];
export function v2Pool(owner){const start=new Set(V2_STARTERS[owner]||[]);return Object.values(V2_CARDS).filter(c=>c.owner===owner&&!c.generated&&!c.combined&&!start.has(c.key)).map(c=>c.key);}
// Battle discoveries: the first four non-starter cards per owner, in table order.
export const V2_DISCOVERIES=Object.fromEntries(Object.keys(V2_STARTERS).map(id=>[id,v2Pool(id).slice(0,4)]));

/* Partner passives (planning doc). The engine reads the ids; the text is for the dossier. */
export const V2_PARTNERS={
 // v0.44: 파트너 리밸런싱 (바르카←유니·티나, 알베도←루이샹, 플린스←노엘·아이슐렌, 네페르←비비안, 리넷←티아나·닉스, 타이나리←시그, 말라니←마린, 카치나←아리아)
 varka:'뽑을 카드 더미에 생성된 서리 파편은 첫 추가공격 피해 +40%. 한 번에 서리 파편이 3장 이상 버려지면 추가공격이 적 전체로 퍼진다.',
 albedo:'협공이 발동하거나 뽑을 카드 더미에 「타다 남은 불티」가 생성될 때마다 태양화 1(최대 5, 전투 동안 유지). 태양화 1당 두린 피해 +5%. 5가 되면 두린 치명 피해 +20%, 협공 상한 +1.',
 nefer:'야호다 카드로 행동력이 회복될 때마다 체력이 가장 높은 적에게 균열 1, 이번 턴 아군 치명 확률 +6%(최대 3회). 한 턴에 행동력을 2 이상 회복하면 그 턴 아군 공격 카드 피해 +20%.',
 flins:'일루가의 보호막 획득량 +12%. 적의 공격이 끝난 뒤에도 보호막이 남아 있으면 적 전체에게 일루가 방어력 기반 피해 30%(턴당 1회). 일루가가 되비춤을 준비한 턴에는 일루가 피해 +15%.',
 mualani:'「추적」 모드: 연타 카드 타수 +1 (턴당 2회). 생성된 특수 카드의 피해 +15%.',
 kachina:'「분쇄」 모드: 키니치가 공격하는 대상의 방어력 -30%, 적 장막에 주는 피해 2배. 기본 공격 카드 피해 +24%, 기본 공격 카드를 쓸 때마다 키니치 치명 피해 +5%(최대 4회).',
 lynette:'리니가 능력으로 카드를 뽑을 때마다 이번 턴 아군 피해 +5%(최대 3회). 「마술 모자」를 3장 만들 때마다 다음 아군 공격 카드 피해 +15%(최대 2중첩). 리니의 카드로 카드를 버리면 턴당 1회 전체 피해 20%.',
 // v0.55: 신규 파트너(작업지시서 §3 · §4 · §5).
 ororon:'시틀라리가 회복할 때 넘친 회복량의 50%를 보호막으로 얻는다. 별가루가 소모될 때 무작위 적에게 피해 80%.',
 keqing:'감우의 반격 피해 +20%. 서리꽃이 터질 때 체력이 가장 높은 적에게 방어력 기반 추가공격 80%.',
 amber:'콜레이 카드로 균열을 부여하면 이번 턴 아군 치명 확률 +8% (턴당 1회). 아군이 주는 균열 효과 +2%p.',
 tighnari:'사이노가 전투에서 처음 쓰는 공격 카드의 대상에게 조준점(사이노 치명 확률 +30%). 죄·명계의 무작위 피해는 조준점이 붙은 적을 먼저 노린다. 「심판」이 나뉜 턴에는 사이노 치명 확률 +10%, 의식의 판정이 오른 턴에는 사이노 치명 피해 +15%(「심판」은 +30%).',
};
export const V2_PASSIVES={
 lohen:'서리 파편: 1코스트 [소멸] 피해 160%. 손패에서 버린 카드 더미로 갈 때마다(턴 종료 포함) 마지막 대상에게 추가공격 피해 120%. 더미에 남아 다시 뽑힌다.',
 durin:'협공: 아군이 공격 카드를 쓰면 50% 확률로 전체 피해 25% (턴당 최대 3회).',
 jahoda:'행동력 보충: 0코스트 행동력 카드로 다른 전투원의 카드를 이어 준다.',
 illuga:'턴 종료 시 남은 보호막의 30%를 다음 턴 공격력에 더한다.', kinich:'필살기 카드로 전환한다. 전환할 때 「아쥬의 참견」 생성. 모드에 따라 생성되는 특수 카드가 달라진다. 연타 1타마다 추적흔 1(최대 10).',
 lyney:'손패 10장 규칙 때문에 뽑기만 하면 막힌다. 버리는 카드가 출구다.',
 citlali:'별가루: 시틀라리 카드로 쌓인다(최대 3). 3이 되면 모두 소모하고 행동력 +1, 방어력 기반 회복 90% (턴당 1회).',
 ganyu:'반격 · 서리꽃: 감우가 공격을 받을 때마다 그 적에게 방어력 기반 피해 30%(서리꽃 1당 +10%), 서리꽃 1. 서리꽃 3이 되면 모든 적에게 방어력 기반 피해 300% 후 소모.',
 collei:'겹쳐 걸기: 위축 상태인 적에게 콜레이가 균열을 걸면 균열 1 추가.',
 cyno:'명암: 「심판」은 턴이 시작되면 「죄」·「명계」·「의식」으로 나뉜다. 손에 죄·명계와 사용 불가 카드만 남으면 다시 「심판」으로 결합한다.',
};
