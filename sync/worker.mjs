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
  let text='Sync • /pair — код на 5 хвилин\n/devices — пристрої\n/revoke 1 — відключити пристрій №1\n/backup — створити копію\n/backups — перелік копій\n/restore ID — повернути збережені записи';
  if(cmd==='/pair'){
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
export default {async fetch(req,env){
  try{
    if(req.method==='OPTIONS')return new Response(null,{headers});
    const path=new URL(req.url).pathname;
    if(path==='/health')return reply({service:'Sync',version:'1.1'});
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
