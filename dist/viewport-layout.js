/* A scene uses either viewport pixels or one uniformly scaled design canvas. */
export function sceneLayout(width,height,phase){
 width=Math.max(1,Number(width)||1);height=Math.max(1,Number(height)||1);
 if(['refine','cardReward','eventRemove'].includes(phase)){const k=uiScale(width,height);return {width:width/k,height:height/k,scale:k};}
 // Full-bleed scenes keep the viewport's shape but are enlarged like everything else on big screens.
 if(['title','recruit','arrival','joinDialogue','prologue'].includes(phase)){const k=uiScale(width,height);return {width:width/k,height:height/k,scale:k};}
 // 로비는 16:9 한 장. 큰 화면에서는 장면이 넓어져(최대 1600×900) 버튼이 덜 답답하다.
 if(phase==='lobby'){const raw=rawScale(width,height),k=raw<=1?raw:uiScale(width,height),grow=raw<=1?1:raw/k;return {width:1280*grow,height:720*grow,scale:k};}
 const compact=width>height&&height<=500,w=compact?1100:1280,minHeight=compact?510:720;
 const scale=Math.min(width/w,height/minHeight);
 return {width:w,height:height/scale,scale};
}

/* v0.44: 큰 화면에서는 UI가 화면만큼 다 커지지 않는다. 1280×720보다 커진 몫의 60%만 따라가서
   2560×1440에서 1.6배(설계 화면 1600×900), 1920×1080에서 1.3배가 된다. 전투 장면(전투원 · 적)은 화면에 맞춰 그대로 커지고
   그 위의 HUD만 hudScale만큼 줄인다. */
export const UI_GROWTH=.6;
export function rawScale(width,height){return Math.min((Number(width)||1)/1280,(Number(height)||1)/720);}
export function uiScale(width,height){const raw=rawScale(width,height);return raw<=1?1:1+(raw-1)*UI_GROWTH;}
export function hudScale(width,height){const raw=rawScale(width,height);return raw<=1?1:uiScale(width,height)/raw;}
