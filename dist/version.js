// 판 번호는 여기 한 곳에서만 고친다(타이틀 · 화면 아래 문구 · QA 피드백이 읽는다). 판을 올릴 때마다 같이 올린다.
export const VERSION='0.47';
export const VERSION_LABEL='개발판 '+VERSION;
// 날짜는 기기의 현지 날짜로 적는다(UTC로 적으면 한국 오전 9시 전 기록이 전날이 된다).
export function localDate(d=new Date()){const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
