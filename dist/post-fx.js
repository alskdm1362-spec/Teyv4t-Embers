/* v0.44 화면 후처리 한 겹 (쉐이더 A안). v0.45: 전장의 조명 — 심연은 어둡게, 천공은 밝게.
   WebGL 캔버스 하나에 프래그먼트 쉐이더 한 번. 전투 중에만, 반해상도 · 초당 30장으로 돈다.
   DOM으로 그린 장면을 읽을 수는 없어서 "위에 덧그리는" 효과만 있다. 곱(어둡게)은 알파로, 더하기(빛)는 미리 곱한 색으로 낸다.
   전장과 HUD 사이(.postfx-slot)에 끼워 넣어 카드와 HUD는 어두워지지 않는다. */
export const POST_FX=Object.freeze({scale:.5,fps:30,maxPixels:1280*720,phases:['battle']});
// 심연은 어두운 조명(보랏빛 잔불), 천공은 밝은 조명(금빛 빛줄기).
export const TINTS=Object.freeze({abyss:[.6,.38,.98],celestial:[1,.88,.6]});
export const lighting=realm=>realm==='celestial'?'bright':'dark';
export const VERT='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
export const FRAG=`precision mediump float;uniform vec2 uRes;uniform float uTime;uniform vec3 uTint;uniform float uSky;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 c=uv-.5;float d=length(c);
 float flow=fbm(vec2(uv.x*3.0,uv.y*2.1-uTime*.055)+fbm(uv*1.9+uTime*.025)*.9);
 float low=smoothstep(.8,0.,uv.y);
 // 심연: 조명이 꺼진 듯 어둡다. 가장자리가 깊게 가라앉고, 검은 안개가 흐르고, 바닥에 보랏빛 잔불만 남는다.
 float fog=fbm(vec2(uv.x*2.3-uTime*.018,uv.y*1.9)+fbm(uv*1.6-uTime*.015));
 float darkA=clamp(.12+smoothstep(.2,.86,d)*.46+fog*.18,0.,.8);
 vec3 glowA=uTint*pow(flow,2.2)*low*.3;
 // 천공: 위에서 빛이 쏟아진다. 빛줄기와 위쪽의 밝은 번짐, 가장자리는 거의 어두워지지 않는다.
 vec2 dir=uv-vec2(.64,1.28);float ang=atan(dir.x,-dir.y);
 float shafts=pow(.5+.5*sin(ang*24.+fbm(vec2(ang*5.,uTime*.045))*4.2),3.)*smoothstep(1.45,.25,length(dir));
 float darkC=smoothstep(.5,.98,d)*.16;
 vec3 glowC=uTint*(shafts*.2+smoothstep(.15,1.,uv.y)*.13)+vec3(1.,.97,.9)*pow(flow,3.)*.07+vec3(.045,.042,.032);
 float g=hash(gl_FragCoord.xy+fract(uTime*.37)*97.3)-.5;
 float a=clamp(mix(darkA,darkC,uSky)+max(-g,0.)*.045,0.,1.);
 vec3 glow=mix(glowA,glowC,uSky)+max(g,0.)*.03;
 gl_FragColor=vec4(glow*(1.-a),a);}`;
// 돌릴 때: 켜져 있고, 탭이 보이고, 창이 떠 있지 않고, 전투 중일 때만.
export function shouldRun({phase,modal,hidden,enabled}){return enabled!==false&&!hidden&&!modal&&POST_FX.phases.includes(phase);}
export function backingSize(width,height){let w=Math.max(1,Math.round(width*POST_FX.scale)),h=Math.max(1,Math.round(height*POST_FX.scale));const over=w*h/POST_FX.maxPixels;if(over>1){const k=1/Math.sqrt(over);w=Math.round(w*k);h=Math.round(h*k);}return {width:w,height:h};}
export class PostFx{
 constructor({getContext}){this.getContext=getContext;this.canvas=null;this.gl=null;this.frame=0;this.last=0;this.dead=false;this.loop=this.loop.bind(this);
  document.addEventListener('visibilitychange',()=>this.sync());window.addEventListener('resize',()=>{this.sized=false;});}
 init(){if(this.gl||this.dead)return !!this.gl;const canvas=document.createElement('canvas');canvas.className='postfx-canvas';canvas.setAttribute('aria-hidden','true');
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});if(!gl){this.dead=true;return false;}
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;},v=sh(gl.VERTEX_SHADER,VERT),f=sh(gl.FRAGMENT_SHADER,FRAG);if(!v||!f){this.dead=true;return false;}
  const prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){this.dead=true;return false;}gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.u={res:gl.getUniformLocation(prog,'uRes'),time:gl.getUniformLocation(prog,'uTime'),tint:gl.getUniformLocation(prog,'uTint'),sky:gl.getUniformLocation(prog,'uSky')};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.stop();this.dead=true;});this.canvas=canvas;this.gl=gl;return true;}
 sync(){const c=this.getContext(),slot=document.querySelector('.postfx-slot');
  if(!shouldRun({...c,hidden:document.hidden})||!slot||!this.init()){this.stop();this.canvas?.remove();return;}
  if(this.canvas.parentNode!==slot){slot.append(this.canvas);this.sized=false;}this.tint=TINTS[c.realm]||TINTS.abyss;this.sky=c.realm==='celestial'?1:0;this.still=!!c.reduced;if(!this.frame)this.frame=requestAnimationFrame(this.loop);}
 stop(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
 loop(t){this.frame=0;if(!this.canvas?.isConnected)return;if(t-this.last>=1000/POST_FX.fps-1){this.last=t;this.draw(t/1000);}if(!this.still)this.frame=requestAnimationFrame(this.loop);}
 draw(time){const gl=this.gl,canvas=this.canvas;if(!this.sized){const r=canvas.getBoundingClientRect(),s=backingSize(r.width,r.height);if(canvas.width!==s.width||canvas.height!==s.height){canvas.width=s.width;canvas.height=s.height;}gl.viewport(0,0,canvas.width,canvas.height);this.sized=true;}
  gl.uniform2f(this.u.res,canvas.width,canvas.height);gl.uniform1f(this.u.time,this.still?0:time);gl.uniform3fv(this.u.tint,this.tint);gl.uniform1f(this.u.sky,this.sky||0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);}
}
