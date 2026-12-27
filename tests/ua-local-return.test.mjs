import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../ua-local_v2.js',import.meta.url),'utf8');
const browser=src.slice(src.indexOf('  function openUaSite('),src.indexOf('  function uaSearchUrl('));
const lifecycle=src.slice(src.indexOf('    var away=false,'),src.indexOf('    function showReport('));
const window=new EventTarget(),document=new EventTarget(),activity=new EventTarget();
const scans=[],opened=[];
window.AndroidJS={openBrowser:url=>opened.push(url)};
const ctx={window,document,setTimeout,clearTimeout,e:{object:{}},report:{text(){}},
  start:[{getClientRects:()=>[{}]}],live:()=>true,loading:false,
  begin:(quick,only)=>scans.push([quick,only]),
  Lampa:{Listener:{follow:(n,f)=>activity.addEventListener(n,f),remove:(n,f)=>activity.removeEventListener(n,f)}}};
vm.runInNewContext(browser+lifecycle,ctx);
const visit=()=>ctx.visitUa('https://uakino.best/');
const focus=()=>window.dispatchEvent(new Event('focus'));
const visible=v=>{document.hidden=!v;document.dispatchEvent(new Event('visibilitychange'));};
visit();
assert.deepEqual(opened,['https://uakino.best/']);
focus();
assert.equal(scans.length,0);
visible(false);focus();
assert.equal(scans.length,0);
visible(true);focus();
assert.deepEqual(scans,[[false,true]]);
visit();window.dispatchEvent(new Event('blur'));focus();focus();
assert.equal(scans.length,2);
visit();visible(false);
ctx.onLeaveCard({type:'destroy',object:ctx.e.object});
visible(true);
assert.equal(scans.length,2);
visit();visible(false);ctx.loading=true;visible(true);
assert.equal(ctx.retryQueued,true);
assert.equal(scans.length,2);
ctx.stopReturn();
console.log('OK UAKino browser return, one retry, active scan and cancellation');
