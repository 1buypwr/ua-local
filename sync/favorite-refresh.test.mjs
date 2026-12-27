import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('../sync.js','utf8');
const code=src.slice(src.indexOf('  var refreshingFavorite='),src.indexOf("  window.addEventListener('pagehide'"));
function setup(withRefresh){
  const events={},writes=[],queue=[],effects=[],card={id:7},flags={like:true,look:true};
  const F={check:()=>flags,remove(){},full:()=>({card:[card]})};
  const emit=(where,type='add',c=card)=>events[type]({card:c,where});
  if(withRefresh)F.refresh=function(c,mode){
    assert.equal(this,F);
    emit('look','add',{id:String(c.id)});
    emit('like');
    if(mode==='throw')throw Error('test');
    if(mode==='nested'){
      this.refresh(card);
      emit('like');
      emit('look','add',{id:9});
      flags.book=true;
      emit('book');
    }
    return 42;
  };
  const mark=()=>effects.push(1);
  vm.runInNewContext(code,{F,applying:false,undoing:false,states:{look:true},
    follow:(obj,type,fn)=>events[type]=fn,S:{set:(k,v)=>writes.push(k)},cardKey:()=> 'film',
    refreshPosters:mark,calendarSoon:mark,repaint:mark,afterStatus:mark,status:()=> '',
    favorite:(tag,c)=>({tag,id:c.id}),enqueue:r=>queue.push(r)});
  if(withRefresh){
    assert.equal(F.refresh(card),42);
    assert.throws(()=>F.refresh(card,'throw'),/test/);
    assert.deepEqual([queue,writes,effects],[[],[],[]]);
    F.refresh(card,'nested');
    assert.deepEqual(queue.splice(0),[{tag:'look',id:9},{tag:'book',id:7}]);
    writes.length=0;
  }
  emit('look');
  assert.ok(writes.includes('film_date'));
  emit('like','remove');
  emit('like');
  emit('history','added');
  assert.deepEqual(queue,[{tag:'look',id:7},{tag:'like',id:7,deleted:true},{tag:'like',id:7},{tag:'history',id:7}]);
}
setup(true);
setup(false);
console.log('OK metadata refresh, nested events, real changes and legacy Lampa');
