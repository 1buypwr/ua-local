import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('../sync.js','utf8');
let requests=0,active=0,peak=0;
const ctx={Map,setTimeout,clearTimeout,profile:()=>1,L:{Api:{sources:{tmdb:{get(path,opts,done){
  requests++;peak=Math.max(peak,++active);
  setTimeout(()=>{active--;done({id:+path.split('/')[1],seasons:[]});},5);
}}}}}};
vm.runInNewContext(src.slice(src.indexOf('  var tvCache='),src.indexOf('  var posterTimer,')),ctx);
const results=await Promise.all([ctx.tvInfo(1),ctx.tvInfo(2),ctx.tvInfo(1,true)]);
assert.equal(results[0],results[2]);
assert.equal(requests,2);
assert.equal(peak,1);
assert.equal(await ctx.tvInfo(1),results[0]);
console.log('OK shared series requests');
