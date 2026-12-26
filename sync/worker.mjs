const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type',
  'Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));
async function webhook(msg,env,sql){
  if(!msg || msg.chat?.type!=='private'||msg.from?.is_bot)return;
  const owner=String(msg.chat.id);
  if(owner!==env.OWNER_ID)return;
  const cmd=(msg.text||'').trim();
  let text='Sync • /source both · /source kb · /source tmdb — джерело\n/alerts_on · /alerts_off — нові серії\n/pair — код на 5 хвилин\n/devices — пристрої\n/revoke 1 — відключити пристрій №1\n/backup — створити копію\n/backups — перелік копій\n/restore ID — повернути збережені записи';
  if(/^\/source(?: (kb|tmdb|both))?$/.test(cmd)){
    const mode=cmd.split(' ')[1];
    if(mode==='tmdb'&&!env.TMDB_TOKEN)text='Для TMDB додайте TMDB_TOKEN у секрети Worker.';
    else{
      if(mode)await sql('INSERT OR REPLACE INTO alert_sources VALUES(?,?)',owner,mode).run();
      const saved=await sql('SELECT mode FROM alert_sources WHERE owner=?',owner).first();
      text='Джерело сповіщень · '+({kb:'Кінобаза',tmdb:'TMDB',both:env.TMDB_TOKEN?'Кінобаза + TMDB':'Кінобаза (додайте TMDB_TOKEN для обох джерел)'})[saved?.mode||'both'];
    }
  }else if(cmd==='/alerts_on'||cmd==='/alerts_off'){
    const on=cmd==='/alerts_on';
    await sql('INSERT OR REPLACE INTO alert_settings VALUES(?,?,?,0)',owner,on?1:0,Date.now()).run();
    text=on?'Сповіщення увімкнено. Перший обхід запам’ятає поточні серії.':'Сповіщення вимкнено';
  }else if(cmd==='/pair'){
    const code=String(crypto.getRandomValues(new BigUint64Array(1))[0]%1000000000000n).padStart(12,'0');
    await sql('INSERT OR REPLACE INTO codes VALUES(?,?,?)',owner,await hash(code),Date.now()+300000).run();
    text='Код Sync на 5 хвилин: '+code+'\nВведіть лише у своєму плагіні Sync. Нікому не передавайте код.';
  }else if(cmd==='/backup'){
    const id=Date.now();
    const [saved]=await env.DB.batch([
      sql("INSERT INTO snapshots SELECT owner,?,k,body FROM records WHERE owner=? AND COALESCE(json_extract(body,'$.deleted'),0)=0",id,owner),
      sql('DELETE FROM snapshots WHERE owner=? AND created NOT IN (SELECT DISTINCT created FROM snapshots WHERE owner=? ORDER BY created DESC LIMIT 5)',owner,owner)
    ]);
    text=saved.meta.changes?'Копія '+id+' · записів '+saved.meta.changes:'Немає активних записів';
  }else if(cmd==='/backups'){
    const {results}=await sql('SELECT created,COUNT(*) AS n FROM snapshots WHERE owner=? GROUP BY created ORDER BY created DESC',owner).all();
    text=results.map(r=>new Date(r.created).toISOString()+' · '+r.n+' записів · /restore '+r.created).join('\n')||'Копій немає';
  }else if(/^\/restore \d{13}$/.test(cmd)){
    const stamp=Date.now();
    const restored=await sql("INSERT OR REPLACE INTO records(owner,k,stamp,body) SELECT owner,k,?,json_set(body,'$.updated',?) FROM snapshots WHERE owner=? AND created=?",stamp,stamp,owner,Number(cmd.split(' ')[1])).run();
    text=restored.meta.changes?'Відновлено: '+restored.meta.changes+'. Інші записи збережено. Запустіть обмін у Sync.':'Копію не знайдено';
  }else if(cmd==='/devices'){
    const {results}=await sql('SELECT id,created FROM devices WHERE owner=? ORDER BY id DESC LIMIT 50',owner).all();
    text=results.map(d=>'№'+d.id+' · '+new Date(d.created).toISOString()).join('\n')||'Пристроїв немає';
  }else if(/^\/revoke \d+$/.test(cmd)){
    const id=Number(cmd.split(' ')[1]);
    const result=await sql('DELETE FROM devices WHERE owner=? AND id=?',owner,id).run();
    text=result.meta.changes?'Пристрій відключено':'Номер не знайдено';
  }
  const r=await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendMessage',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:owner,text})});
  if(!r.ok)throw Error();
}
function valid(r){
  if(!r || typeof r.key!=='string'||r.key.length>240||!Number.isSafeInteger(r.updated)||r.updated<1||r.updated>Date.now()+300000)return false;
  if(/^t:-?\d{1,20}$/.test(r.key))return [r.time,r.duration,r.percent].every(x=>Number.isFinite(x)&&x>=0)
    &&r.time<=r.duration&&r.percent<=100&&r.duration<1e8;
  if(r.deleted!==undefined&&typeof r.deleted!=='boolean')return false;
  if(/^g:[a-f0-9]{16}$/.test(r.key))return typeof r.name==='string'&&r.name.length>0&&r.name.length<=60&&!/[<>]/.test(r.name);
  if(/^u:[a-f0-9]{16}:/.test(r.key))return !!r.card&&/^[\w.-]{1,100}$/.test(r.card.id);
  return /^f:(history|like|book|wath|viewed|look|scheduled|continued|thrown):/.test(r.key)&&r.card&&/^[\w.-]{1,100}$/.test(r.card.id);
}
// Shared by the standalone client and Worker. Never send account credentials here.
async function kbRelease(c,id){
  async function get(path){
    const res=await fetch('https://kinobaza.com.ua/api/v1/titles'+path,{credentials:'omit',redirect:'error'});
    if(!res.ok)throw Error('Кінобаза '+res.status);
    return res.json();
  }
  let row;
  const name=c.original_name||c.name||c.original_title;
  const candidates=c.slug?[c]:(id&&name?((await get('?q='+encodeURIComponent(name))).data||[])
    .filter(x=>x.number_of_episodes>0).slice(0,2):[]);
  for(const x of candidates){
    if(!x.slug)continue;
    const d=await get('/'+encodeURIComponent(x.slug));
    if(!(d.number_of_episodes>0)||c.kinobaza_id&&+d.id!==+c.kinobaza_id)continue;
    if(id&&+d.themoviedb_id!==+id)continue;
    if(!id&&!c.kinobaza_id)continue;
    row=d;break;
  }
  if(!row)return null;
  const today=new Date().toISOString().slice(0,10);
  const start=Number(row.number_of_seasons);
  for(let s=start;s>=1&&s>=start-1;s--){
    const page=await get('/'+encodeURIComponent(row.slug)+'/episodes?season='+s);
    const eps=(page.data||[]).filter(x=>x.release_date>0&&+x.season===s&&+x.episode>0)
      .map(x=>({season_number:s,episode_number:+x.episode,name:x.title,
        air_date:new Date((Number(x.release_date)+43200)*1000).toISOString().slice(0,10)}))
      .filter(x=>x.air_date<=today).sort((a,b)=>b.episode_number-a.episode_number);
    if(eps.length)return {name:row.name_uk,slug:row.slug,kinobaza_id:row.id,tmdb:row.themoviedb_id,last_episode_to_air:eps[0]};
  }
  return null;
}
function mergedRelease(tm,kb){
  const today=new Date().toISOString().slice(0,10);
  function valid(ep){return ep&&ep.season_number>0&&ep.episode_number>0&&ep.air_date&&ep.air_date<=today?ep:null;}
  const a=valid(tm&&tm.last_episode_to_air),b=valid(kb&&kb.last_episode_to_air);
  if(!a&&!b)return null;
  const same=a&&b&&a.season_number===b.season_number&&a.episode_number===b.episode_number;
  const ep=same?Object.assign({},a,{name:b.name||a.name}):!b||a&&a.air_date>=b.air_date?a:b;
  return {name:kb&&kb.name||tm&&tm.name,slug:kb&&kb.slug,kinobaza_id:kb&&kb.kinobaza_id,
    provider:same?'Кінобаза + TMDB':ep===a?'TMDB':'Кінобаза',last_episode_to_air:ep};
}
// A single owner's subscriptions are derived from synced favorite flags.
async function releases(env){
  if(!env.OWNER_ID)return;
  const owner=env.OWNER_ID,sql=(q,...values)=>env.DB.prepare(q).bind(...values);
  const prefs=await sql('SELECT * FROM alert_settings WHERE owner=?',owner).first();
  if(!prefs?.enabled)return;
  const mode=(await sql('SELECT mode FROM alert_sources WHERE owner=?',owner).first())?.mode||'both';
  const {results}=await sql("SELECT body FROM records WHERE owner=? AND k LIKE 'f:%:tv:%' AND COALESCE(json_extract(body,'$.deleted'),0)=0 ORDER BY stamp DESC",owner).all();
  const shows=new Map();
  for(const {body} of results){
    const {card:c,key}=JSON.parse(body),tag=key.split(':')[1];
    const id=Number(c.themoviedb_id||((!c.source||c.source==='tmdb'||c.source==='cub')&&c.id)||-c.kinobaza_id);
    if(!Number.isSafeInteger(id)||!id||shows.has(id)||!['look','continued','viewed','thrown','wath','scheduled'].includes(tag))continue;
    shows.set(id,['look','continued','viewed'].includes(tag)?c:null);
  }
  const ids=[...shows.keys()].filter(id=>shows.get(id)).sort((a,b)=>a-b);
  if(!ids.length)return;
  const start=prefs.offset_n%ids.length,limit=Math.min(mode==='tmdb'?12:5,ids.length);
  const today=new Date().toISOString().slice(0,10);
  for(let i=0;i<limit;i++){
    const id=ids[(start+i)%ids.length];
    try{
      const [tm,kb]=await Promise.all([
        mode!=='kb'&&id>0&&env.TMDB_TOKEN?fetch('https://api.themoviedb.org/3/tv/'+id+'?language=uk-UA',{
          headers:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(8000)})
          .then(r=>r.ok?r.json():null).catch(()=>null):null,
        mode==='tmdb'?null:kbRelease(shows.get(id),id>0?id:0).catch(()=>null)
      ]);
      const show=mergedRelease(tm,kb),ep=show?.last_episode_to_air;
      const s=Number(ep?.season_number),n=Number(ep?.episode_number);
      if(!(s>0&&n>0&&ep.air_date&&ep.air_date<=today))continue;
      const code='S'+String(s).padStart(2,'0')+'E'+String(n).padStart(2,'0');
      const prev=await sql('SELECT episode FROM alerts WHERE owner=? AND show_id=?',owner,id).first();
      if(prev){
        const old=/S([0-9]+)E([0-9]+)/.exec(prev.episode);
        if(old&&(+old[1]>s||+old[1]===s&&+old[2]>=n))continue;
      }
      if(prev&&Date.parse(ep.air_date)>=prefs.since_ms-86400000){
        const text='📺 '+(show.name||shows.get(id).name)+' · '+code+'\n'+(ep.name||'Нова серія')+' · '+ep.air_date+' · '+show.provider;
        const sent=await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendMessage',{
          method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:owner,text})});
        if(!sent.ok)continue;
      }
      await sql('INSERT OR REPLACE INTO alerts VALUES(?,?,?)',owner,id,code).run();
    }catch{console.warn('Release check failed',id);}
  }
  await sql('UPDATE alert_settings SET offset_n=? WHERE owner=?',(start+limit)%ids.length,owner).run();
}
export default {
  async scheduled(event,env){await releases(env);},
  async fetch(req,env){
  try{
    if(req.method==='OPTIONS')return new Response(null,{headers});
    const path=new URL(req.url).pathname;
    if(path==='/health')return reply({service:'Sync',version:'1.1',release:'1.3'});
    if(req.method!=='POST')return reply({},405);
    const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
    if(path==='/telegram'){
      if(!env.WEBHOOK_SECRET||req.headers.get('X-Telegram-Bot-Api-Secret-Token')!==env.WEBHOOK_SECRET)return reply({},403);
      await webhook((await req.json()).message,env,sql);
      return reply({ok:true});
    }
    if(path==='/pair'){
      const {code}=await req.json();
      if(!/^\d{12}$/.test(code))return reply({},400);
      const row=await sql('DELETE FROM codes WHERE digest=? AND expires>? AND owner=? RETURNING owner',await hash(code),Date.now(),env.OWNER_ID).first();
      if(!row)return reply({},403);
      const token=random();
      const device=await sql('INSERT INTO devices(owner,digest,created) VALUES(?,?,?) RETURNING id',row.owner,await hash(token),Date.now()).first();
      return reply({token,id:device.id});
    }
    const auth=req.headers.get('Authorization')||'';
    if(!/^Bearer [a-f0-9]{64}$/.test(auth))return reply({},401);
    const dev=await sql('SELECT owner,id FROM devices WHERE digest=? AND owner=?',await hash(auth.slice(7)),env.OWNER_ID).first();
    if(!dev)return reply({},401);
    if(path==='/logout'){
      await sql('DELETE FROM devices WHERE id=?',dev.id).run();
      return reply({ok:true});
    }
    if(path!=='/sync')return reply({},404);
    const {items,cursor,version}=await req.json();
    if(version!=='1.1')return reply({},426);
    if(!Number.isSafeInteger(cursor)||cursor<0||!Array.isArray(items)||items.length>30||
      items.some(r=>!valid(r)||JSON.stringify(r).length>6000))return reply({},400);
    // Only newer snapshots replace a row. REPLACE allocates a new feed sequence.
    if(items.length)await env.DB.batch(items.map(r=>sql(
      'INSERT OR REPLACE INTO records(owner,k,stamp,body) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM records WHERE owner=? AND k=? AND stamp>=?)',
      dev.owner,r.key,r.updated,JSON.stringify(r),dev.owner,r.key,r.updated)));
    // Return the winner even when its sequence predates this device's cursor.
    let winners=[];
    if(items.length){
      const keys=items.map(r=>r.key);
      const current=await sql('SELECT body FROM records WHERE owner=? AND k IN ('+keys.map(()=>'?').join(',')+')',dev.owner,...keys).all();
      winners=current.results.map(r=>JSON.parse(r.body));
    }
    const {results}=await sql('SELECT seq,body FROM records WHERE owner=? AND seq>? ORDER BY seq LIMIT 31',dev.owner,cursor).all();
    const page=results.slice(0,30);
    return reply({version:"1.1",winners,items:page.map(r=>JSON.parse(r.body)),cursor:page.length?page[page.length-1].seq:cursor,more:results.length>30});
  }catch{return reply({},500);}
}};
