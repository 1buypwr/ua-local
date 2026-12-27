import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync('../sync.js','utf8');
const part=(a,b)=>src.slice(src.indexOf('  function '+a+'('),src.indexOf('  function '+b+'('));
const flags={look:true,book:true},store=new Map();
const ctx={states:{look:1,viewed:1,scheduled:1},tags:['look','viewed','scheduled'],profile:()=>1,setting:()=>true,
  point:()=>({done:true}),allowed:()=>true,repaint(){},
  S:{get:(k,v)=>store.get(k)??v,set:(k,v)=>store.set(k,v)},
  F:{check:()=>({...flags}),add:t=>flags[t]=true,remove:t=>{
    delete flags[t];
    if(t==='look')delete flags.viewed;
  }}};
vm.runInNewContext(part('series','repaint')+part('change','afterStatus')+part('seasons','ended')+
  part('onlySeason','mark')+part('favorite','collect')+part('remember','later'),ctx);
const c={name:'Test',id:100,seasons:[{season_number:1,episode_count:10}]};
const info=ctx.summary(c);
assert.equal(info.count,10);
ctx.reconcileFinished(c,info);
assert.deepEqual(flags,{viewed:true,book:true});
delete flags.viewed;
ctx.reconcileFinished(c,info);
assert.equal(ctx.status(c),'viewed');
ctx.change(c,'');
ctx.reconcileFinished(c,info);
assert.equal(ctx.status(c),'');
flags.look=true;
const d={pending:{},meta:{}};
ctx.remember(d,ctx.favorite('viewed',c,20));
ctx.apply(ctx.favorite('look',c,10),d);
assert.equal(ctx.status(c),'viewed');
ctx.apply({...ctx.favorite('look',c,21),deleted:true},d);
assert.equal(ctx.status(c),'viewed');
console.log('OK 10/10, sync winner, manual reset');
