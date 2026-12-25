import {spawn} from 'node:child_process';import {mkdirSync,writeFileSync,rmSync} from 'node:fs';import {homedir} from 'node:os';
const BIN=homedir()+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function browser({port,dir,extra=[],scale=3}){
 rmSync(dir,{recursive:true,force:true});mkdirSync(dir,{recursive:true});
 const p=spawn(BIN,['--remote-debugging-port='+port,'--user-data-dir='+dir,'--force-device-scale-factor='+scale,'--window-size=390,844','--hide-scrollbars','--no-first-run',...extra,'about:blank'],{stdio:'ignore'});
 let t;for(let i=0;i<50&&!t;i++){await sleep(150);t=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(a=>a.find(x=>x.type==='page')).catch(()=>0);}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w=new Map,on={};
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=w.get(m.id);w.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result);}else on[m.method]?.(m.params);};
 const send=(method,params={})=>new Promise((a,b)=>{w.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params}));});
 await send('Page.enable');await send('Runtime.enable');
 return {send,on,close:()=>{ws.close();p.kill();}};}
