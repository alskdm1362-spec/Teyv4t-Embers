import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('./dist/',import.meta.url));
const port=Number(process.argv[2]||8080);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.mp4':'video/mp4'};
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/qa')pathname='/qa.html';
  if(pathname==='/lab')pathname='/vfx-lab.html';
  if(pathname.endsWith('/'))pathname+='index.html';
  const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root)){res.writeHead(403);return res.end();}
  const info=await stat(file);if(!info.isFile())throw Error('Not a file');
  const type=mime[path.extname(file)]||'application/octet-stream',base={'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','ETag':`W/"${info.size}-${Math.floor(info.mtimeMs)}"`};
  // v0.52 #8: 다시 열 때 바뀌지 않은 그림은 304로 바로 돌려준다(no-cache는 매번 확인만 한다).
  if(req.headers['if-none-match']===base.ETag&&!req.headers.range){res.writeHead(304,base);return res.end();}
  // 영상(필살기 컷신)은 Safari가 범위 요청(Range)으로만 튼다
  const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(range&&(range[1]||range[2])){let start=range[1]?Number(range[1]):Math.max(0,info.size-Number(range[2])),end=range[1]&&range[2]?Math.min(Number(range[2]),info.size-1):info.size-1;
   if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}
   res.writeHead(206,{...base,'Content-Range':`bytes ${start}-${end}/${info.size}`,'Content-Length':end-start+1});if(req.method==='HEAD')return res.end();
   const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());return stream.pipe(res);}
  res.writeHead(200,{...base,'Content-Length':info.size});
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)res.writeHead(404);res.end('Not found');}
});
server.on('error',e=>{console.error(e.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`Game: http://127.0.0.1:${port}/\nQA: http://127.0.0.1:${port}/qa.html\nVFX: http://127.0.0.1:${port}/lab\nStop: Ctrl+C`));
