// User-authored Korean lines. IDs and stage directions are separate from spoken text.
const line=(speaker,text,direction={})=>({speaker,text,...direction});
export const JOIN_LINES={
 illuga:[
 line('illuga','「악몽의 밤꾀꼬리」 분대장 일루가입니다. 페보니우스 기사단 제 5소대 부대장 로엔 씨 맞으신가요?'),
 line('lohen','응. 설마 분대장이 올 줄은 몰랐는데.'),line('illuga','하하…'),
 line('illuga','부대장의 지원 요청에 애매한 전력을 지원드릴 순 없으니까요.'),line('lohen','잘 부탁해.'),line('illuga','네, 잘 부탁드릴게요.')],
 durin:[line('lohen','호오, 자진해서 이런 곳에 올 줄이야.'),line('durin','알베도가 이런 경험도 중요하다고 했어. …거기다 바르카 대단장의 지원이 있으면 큰 문제는 없을거라고도.'),line('lohen','그건 그렇지.'),line('lohen','… 잠깐.',{motion:'bounce'}),line('lohen','바르카가 없다면 문제가 생겼을거란 얘기야?'),line('durin','그, 그건 아니야…. 로엔 부대장에게서 실전 경험을 쌓는 건 귀중한 기회라고 했어.'),line('lohen','장난이었는데 너무 쪼는거 아냐?'),line('lohen','아무튼, 잘 부탁한다고.')],
 jahoda:[line('jahoda','내가 왜 이런 곳까지… 보스의 협, 아니, 의뢰가 없었으면 거절했을텐데…!',{hideLohen:true}),line('lohen','안녕?'),line('jahoda','우,',{motion:'bounce'}),line('jahoda','우와아악!!!!!',{motion:'shake'}),line('lohen','비밀의 집의… 누구였더라?'),line('jahoda','놀라게 하지 마…, 야호다야.'),line('jahoda','참고로 보스는 지원하는 형태로만 참여하니까 그렇게 알아줘.'),line('lohen','비밀의 집의 사장이 만족할만한 보수는 당장은 준비 못하지.'),line('lohen','아무튼, 와줘서 고마워.')]
};
// v0.36: 임시 대사. 키니치·리니·사이노의 합류·정신 안정 대사는 나모 님 원문을 받으면 교체한다.
Object.assign(JOIN_LINES,{
 kinich:[line('kinich','나타의 용 사냥꾼, 키니치. 의뢰를 받고 왔어.'),line('lohen','멀리서 와 줬네. 잘 부탁해.'),line('kinich','대가만큼은 확실히 일해. 옆에서 시끄러운 녀석은 신경 쓰지 마.')],
 lyney:[line('lyney','처음 뵙겠습니다. 폰타인의 마술사, 리니라고 해요.'),line('lohen','마술사가 전장에?'),line('lyney','관객이 위험한 곳에 있다면 무대도 그곳이어야죠. 리넷도 뒤에서 돕고 있어요.'),line('lohen','…잘 부탁해.')],
 cyno:[line('cyno','대풍기관 사이노. 이 영역의 조사를 맡았다.'),line('lohen','페보니우스 기사단의 로엔이야. 같이 가자.'),line('cyno','좋다. 걸음이 느린 쪽에 맞추지.')],
});
export const CARE_SCRIPT={
 lohen:[line('lohen','…바르카.'),line('varka','그 상태로 듣고 있어도 된다.'),line('varka','티바트를 구하기 위해서, 라는 커다란 짐은 지금 당장은 내려둬.'),line('varka','넌 아직 어려. 거창한 목적만을 위해서 까치발을 세우고 다닐 필요는 없어.'),line('lohen','하지만, …'),line('varka','널 못 믿는 게 아냐. 못 믿었다면 이런 위험한 전장에 소중한 전력을 홀로 보냈겠냐.'),line('varka','큰 이야기의 주인공이 되지 못하더라도, 넌 네 이야기의 주인공이다.'),line('varka','인애의 기사가 믿은 널, 나도 믿고 있다.'),line('varka','그 사실만큼은 잊지 마.')],
 illuga:[line('flins','돌아가시겠습니까.'),line('illuga','…그러고 싶어요. ……하지만 그럴 순 없어요. 지금 제가 손을 놓으면 또 많은 사람들이…'),line('flins','하지만 지금 이 시각에도 많은 사람들이 전장에서 쓰러져가고 있죠.'),line('illuga','………'),line('flins','일루가 도련님. 사람은 실수를 거듭하며 성장을 합니다.'),line('flins','작은 어깨에 모든 것을 짊어지려 하지 마시길.'),line('illuga','죽어간 이들을 못 본 체 지나가라는 건가요?'),line('flins','스러진 등불들은 남은 등불이 계속 타오르길 바라고 있을겁니다. 그 작디작은, 그러나 꺼지지 않은 강한. 하나의 등불이 여명을 가져오길 바라고 있겠지요.'),line('illuga','…'),line('flins','다시 묻겠습니다. 돌아가시겠습니까.'),line('illuga','아뇨.'),line('illuga','계속 길을 비추겠어요.',{normal:true})],
 durin:[line('albedo','천천히 심호흡을 하도록 해.'),line('durin','……'),line('albedo','모자처럼 다정한 말은 해주지 못하지만…'),line('albedo','…음.'),line('albedo','내가 만든 그 몸은 내 최고의 걸작이야.'),line('albedo','어중간한 침식에 버티지 못할 정도로 약한 구조로 만들지 않았어. 내 모든 지식을 담아두었거든.'),line('durin','알베도….'),line('albedo','물론 정신의 영역으로 가면 내가 손 쓸 수단은 없지만.'),line('durin','…정말 모자보다 서투르네.',{normal:true}),line('albedo','자각은 하고 있어.'),line('durin','고마워.')],
 jahoda:[line('jahoda','미안, 보스. …난….'),line('nefer','성가시고 손도 많이 가고 사고만 치고 쓸모가 없다고?'),line('nefer','물론 알고 있지.'),line('jahoda','…'),line('nefer','나는 이렇게나 많이 알고 있는데. 넌 날 하나도 모르는 것 같은데?'),line('jahoda','그게 무슨…'),line('nefer','내가 보수가 적다고 지원 역할로만 빠지고 널 혼자 보낸 줄 알고 있는건 아니겠지?'),line('jahoda','…!'),line('nefer','비밀의 집의 직원은 한 명이라도 빠지면 곤란해. 야호다. 알고 있지?'),line('jahoda','응. …미안.',{normal:true})]
};
Object.assign(CARE_SCRIPT,{
 kinich:[line('mualani','키니치, 잠깐 앉자. 파도도 쉬었다 가야 다시 밀려오는 거야.'),line('kinich','…아직 움직일 수 있어.'),line('kachina','무리하지 마세요! 저희가 옆에 있잖아요.'),line('kinich','……그래. 조금만 쉴게.',{normal:true})],
 lyney:[line('lynette','오빠. 숨.'),line('lyney','…하하, 들켰네. 웃는 얼굴이 잘 안 만들어져서.'),line('lynette','지금은 무대가 아니야. 안 웃어도 돼.'),line('lyney','…고마워, 리넷.',{normal:true})],
 cyno:[line('tighnari','사이노, 내 말 들려? 숫자 세면서 숨 쉬어.'),line('cyno','…셋. 넷.'),line('tighnari','그래, 그 정도면 됐어. 이번엔 농담도 들어 줄게.'),line('cyno','…그 약속, 기억해 두지.',{normal:true})],
 // v0.55: 신규 3인의 거점 대화(임시 문안 — 나모 님 검수 전). 튜토리얼 합류 대화는 이번 차수에 없다(§14).
 citlali:[line('ororon','할머니. …아니, 시틀라리. 오늘은 내가 별 볼게.'),line('citlali','…누가 할머니래. 괜찮아, 조금 어지러울 뿐이야.'),line('ororon','밤바람이 그러는데, 지금은 쉬어도 된대.'),line('citlali','……그래. 별이 그렇다면야.',{normal:true})],
 ganyu:[line('keqing','감우, 서류는 내가 넘겨받았어. 오늘 몫은 끝이야.'),line('ganyu','하지만 제가 막지 않으면, 다들…'),line('keqing','다 같이 버티라고 진형을 짜는 거야. 혼자 다 맞으라고 짠 게 아니고.'),line('ganyu','…네. 잠시만, 기대어도 될까요.',{normal:true})],
 collei:[line('amber','콜레이! 숨 천천히. 내 목소리만 들어.'),line('collei','…또 그때처럼, 아무것도 못 하게 될까 봐.'),line('amber','아니야. 넌 오늘도 표식을 남겼잖아. 다들 그걸 보고 쐈어.'),line('collei','…응. 다음 화살, 같이 쏘자.',{normal:true})],
});

// v0.36 8단계: 프롤로그 대본(나모 님 원문). scene 은 화면, speaker 가 없으면 이름을 띄우지 않는다.
// noise: 통신이 불안정한 구간. "드디어 연결됐네!"부터 또렷해진다.
export const PROLOGUE=[
 {scene:'black',text:'……'},
 {scene:'black',text:'…… 아'},
 {scene:'radio',speaker:'???',noise:true,text:'…, … 셋'},
 {scene:'radio',speaker:'???',noise:true,text:'마이크 테스트~, 하나 둘 셋.'},
 {scene:'radio',speaker:'???',text:'아, 드디어 연결됐네!'},
 {scene:'radio',speaker:'앨리스',text:'모두가 보고 싶어할 앨리스 아줌마란다!'},
 {scene:'city',speaker:'앨리스',text:'길게 설명해주고 싶지만 성토화의 영향으로 보급형 도도통신기로는 한계가 있으니까 짧게 말할게.'},
 {scene:'city',speaker:'앨리스',text:'어느정도 소강 상태에 이르렀지만 아직도 각지에서 마물들이 나타나고 있어.'},
 {scene:'city',speaker:'앨리스',text:'그 중에서 정신에 간섭을 하는 위험한 마물들이 흘러나오는 공간의 소탕을 네가 맡아주면 해.'},
 {scene:'city',speaker:'앨리스',text:'……… 라고~, 바르카가 전해달라고 했었지?'},
 {scene:'city',speaker:'앨리스',text:'클레의 좋은 오빠가 되어주고 있는 네가 그런 위험한 곳에 가는 건 솔직히 말해 반대하고 싶지만~.'},
 {scene:'city',speaker:'앨리스',text:'이런 임무라도 주지 않는다면 분명 아무런 준비도 없이 혼자 쳐들어가버릴거라 했어.'},
 {scene:'city',speaker:'앨리스',text:'응, 그 표정을 보니 바르카가 한 말이 맞았네!'},
 {scene:'cutscene',speaker:'앨리스',text:'각 국가의 일곱 집정관의 약간의 협력과, 소소한 선물과 함께 하렴.'},
 {scene:'cutscene',speaker:'앨리스',text:'티바트의 잔불을 부탁할게.'},
];
