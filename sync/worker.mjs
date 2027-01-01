const workerRelease='1.7.5';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type',
  'Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));
async function prefs(sql,owner){
  await sql('INSERT OR IGNORE INTO sync_options(owner) VALUES(?)',owner).run();
  return sql('SELECT * FROM sync_options WHERE owner=?',owner).first();
}
function quiet(range,now){
  if(range==='off')return false;
  const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',hour:'2-digit',hourCycle:'h23'}).format(now));
  const [a,b]=range.split('-').map(Number);
  return a<b?hour>=a&&hour<b:hour>=a||hour<b;
}
async function backup(sql,env,owner,id,auto){
  const ops=[
    sql("INSERT OR IGNORE INTO snapshots SELECT owner,?,k,body FROM records WHERE owner=? AND COALESCE(json_extract(body,'$.deleted'),0)=0",id,owner),
    sql('DELETE FROM snapshots WHERE owner=? AND created NOT IN (SELECT DISTINCT created FROM snapshots WHERE owner=? ORDER BY created DESC LIMIT 5)',owner,owner)
  ];
  if(auto)ops.push(sql('UPDATE sync_options SET last_backup=? WHERE owner=? AND EXISTS(SELECT 1 FROM snapshots WHERE owner=? AND created=?)',id,owner,owner,id));
  return (await env.DB.batch(ops))[0].meta.changes;
}
// The existing webhook accepts message updates only. A reply keyboard sends a
// normal private message and needs no new webhook permissions or device API.
const snapshotStats='SELECT created,COUNT(*) AS n,SUM(length(CAST(body AS BLOB))) AS bytes FROM snapshots WHERE owner=?';
const cancelDelete='Скасувати видалення';
const keyboard=labels=>({keyboard:labels.map(text=>[{text}]),resize_keyboard:true,one_time_keyboard:true});
function snapshotTime(id){
  return new Date(id).toLocaleString('uk-UA',{timeZone:'Europe/Kyiv',day:'2-digit',month:'2-digit',year:'numeric',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
}
function snapshotInfo(r){
  const size=r.bytes<1024?r.bytes+' Б':(r.bytes/1024).toFixed(1)+' КіБ';
  return snapshotTime(r.created)+' · '+size+' · записів '+r.n;
}
function deleteLabel(id){return '🗑 '+snapshotTime(id)+' · '+id;}
async function snapshotMenu(cmd,owner,env,sql){
  // Existing D1 installations can upgrade by replacing only the Worker.
  await sql('CREATE TABLE IF NOT EXISTS snapshot_delete_requests (owner TEXT PRIMARY KEY, created INTEGER NOT NULL, code TEXT NOT NULL, expires INTEGER NOT NULL)').run();
  const close=text=>({text,reply_markup:{remove_keyboard:true}});
  if(cmd==='/backups'||cmd==='/cancel'||cmd===cancelDelete){
    await sql('DELETE FROM snapshot_delete_requests WHERE owner=?',owner).run();
    if(cmd!=='/backups')return close('Видалення скасовано. Перелік копій — /backups');
    const {results}=await sql(snapshotStats+' GROUP BY created ORDER BY created DESC',owner).all();
    if(!results.length)return close('Копій немає');
    const list=results.map(r=>snapshotInfo(r)+'\n/restore '+r.created).join('\n\n');
    return {text:'Резервні копії · час Києва\n\n'+list+'\n\nДля видалення натисніть 🗑 біля дати або надішліть /delete_backup ID. Потрібне підтвердження.',
      reply_markup:keyboard(results.map(r=>deleteLabel(r.created)).concat(cancelDelete))};
  }
  const confirm=cmd.match(/^(?:✅ Видалити|\/confirm_delete) (\d{13}) ([a-f0-9]{12})$/);
  if(confirm){
    const id=Number(confirm[1]),code=confirm[2];
    // Validate and consume the exact pending request in the same D1 batch.
    const [deleted]=await env.DB.batch([
      sql('DELETE FROM snapshots WHERE owner=? AND created=? AND EXISTS (SELECT 1 FROM snapshot_delete_requests WHERE owner=? AND created=? AND code=? AND expires>?)',
        owner,id,owner,id,code,Date.now()),
      sql('DELETE FROM snapshot_delete_requests WHERE owner=? AND created=? AND code=?',owner,id,code)
    ]);
    return close(deleted.meta.changes?'Копію '+id+' видалено. Поточні дані та інші копії збережено. /backups':
      'Підтвердження недійсне, прострочене або копія вже відсутня. Виберіть копію знову через /backups');
  }
  const match=cmd.match(/(\d{13})$/),id=match&&Number(match[1]);
  if(!id||cmd!=='/delete_backup '+id&&cmd!==deleteLabel(id))return close('Виберіть копію через /backups або надішліть /delete_backup ID');
  const row=await sql(snapshotStats+' AND created=? GROUP BY created',owner,id).first();
  if(!row)return close('Копію не знайдено. Оновіть список через /backups');
  const code=random().slice(0,12),args=id+' '+code;
  await sql('INSERT OR REPLACE INTO snapshot_delete_requests(owner,created,code,expires) VALUES(?,?,?,?)',
    owner,id,code,Date.now()+120000).run();
  return {text:'Видалити цю копію назавжди?\n'+snapshotInfo(row)+' · Київ\nID '+id+
    '\nПоточні дані не зміняться. Підтвердіть протягом 2 хвилин кнопкою або командою\n/confirm_delete '+args+'\nСкасувати — /cancel',
    reply_markup:keyboard(['✅ Видалити '+args,cancelDelete])};
}
const audioTags=['look','scheduled','continued','wath','book','like'];
async function audioRules(sql,owner){
  const {results}=await sql("SELECT k,body FROM records WHERE owner=? AND (k LIKE 'f:%' OR k LIKE 'a:%') AND COALESCE(json_extract(body,'$.deleted'),0)=0 ORDER BY stamp DESC",owner).all();
  let tags=audioTags;
  const rows=new Map(),list=new Map(),excluded=new Set();
  for(const r of results){
    const x=JSON.parse(r.body),c=x.card;
    if(r.k==='a:tags'){tags=x.tags;continue;}
    const manual=r.k.startsWith('a:'),[,tag,,type]=r.k.split(':');
    if(!manual&&(tag==='history'||!['movie','tv'].includes(type)))continue;
    const k=manual?r.k.slice(2):type+':'+(c.themoviedb_id||c.id);
    if(!rows.has(k))rows.set(k,{c,marks:[]});
    const row=rows.get(k);
    if(manual)row.manual=x;
    else if(['like','book'].includes(tag))row.marks.push(tag);
    else if(!row.status)row.status=tag;
  }
  for(const [k,row] of rows){
    const m=row.manual;
    if(['viewed','thrown'].includes(row.status)||m?.off||(!m&&!(row.status?tags.includes(row.status):row.marks.some(t=>tags.includes(t)))))excluded.add(k);
    else list.set(k,m?.card||row.c);
  }
  function accepts(key){
    const [type,id,s,n]=String(key).split(':'),k=type+':'+id,m=rows.get(k)?.manual;
    return !excluded.has(k)&&(!m?.s||(+s===m.s&&(!m.n||+n===m.n)));
  }
  return {list,rows,accepts};
}
async function hdQueue(sql,owner,min,entries){
  if(!min||!Array.isArray(entries))return;
  const ops=[];
  for(const x of entries.slice(0,12)){
    if(!x||x.language!=='uk'||![720,1080,2160].includes(x.height)||x.height<min||
       !/^(movie|tv):[a-zA-Z0-9_-]{1,80}(:\d{1,4}:\d{1,5})?$/.test(x.key)||typeof x.title!=='string')continue;
    const msg='🇺🇦 Українська доріжка · '+x.height+'p\n'+x.title.slice(0,180);
    const key='hd:'+x.key;
    if(x.height===2160){
      const old=await sql('SELECT sent,message FROM notify_queue WHERE owner=? AND k=?',owner,key).first();
      if(old&&!old.message.startsWith('🇺🇦 Українська доріжка · 2160p')){
        if(old.sent)ops.push(sql('INSERT OR IGNORE INTO notify_queue(owner,k,message) VALUES(?,?,?)',owner,key+':4k',msg));
        else ops.push(sql('UPDATE notify_queue SET message=? WHERE owner=? AND k=? AND sent=0',msg,owner,key));
        continue;
      }
    }
    ops.push(sql('INSERT OR IGNORE INTO notify_queue(owner,k,message) VALUES(?,?,?)',owner,key,msg));
  }
  if(ops.length)await sqlBatch(ops);
  async function sqlBatch(list){for(const op of list)await op.run();}
}
// Public catalog metadata only. Never fetch a player or a URL supplied by a device.
async function catalog(path,host='kinotron.tv'){
  const res=await fetch('https://'+host+path,{redirect:'error',signal:AbortSignal.timeout(7000)});
  if(!res.ok)throw Error('catalog HTTP '+res.status);
  const html=await res.text();
  if(!html||html.length>1500000||/Just a moment\.\.\.|cf-chl-/i.test(html))throw Error('catalog unavailable');
  return html;
}
function normalized(s){
  return String(s||'').toLowerCase().replace(/&amp;/g,'&').replace(/['’ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
async function catalogHeight(c,type){
  const name=type==='tv'?c.original_name||c.original_title:c.original_title||c.original_name;
  const year=String((type==='tv'?c.first_air_date:c.release_date)||c.year||'').slice(0,4);
  if(!normalized(name)||!/^\d{4}$/.test(year))return 'metadata';
  const title=c.title||c.name||name;
  const page=await catalog('/index.php?do=search&subaction=search&story='+encodeURIComponent(String(title).slice(0,120)));
  const cards=page.matchAll(/<a class="th-in" href="https:\/\/kinotron\.tv(\/\d+-[\w-]+\.html)">([\s\S]*?)<\/a>/gi);
  let attempts=0,seen=false;
  for(const [,path,card] of cards){
    seen=true;
    if(!card.includes('>'+year+' •')||card.includes('th-episode')!==(type==='tv'))continue;
    const html=await catalog(path);
    const original=html.match(/class="foriginal">([^<]+)</i)?.[1];
    const subtitle=html.match(/class="fsubtitle fx-1">([^<]+)</i)?.[1]||'';
    const voice=html.match(/Озвучення:<\/span>\s*([^<]+)</i)?.[1]||'';
    const quality=html.match(/class="fquality">([^<]+)</i)?.[1]||'';
    if(normalized(original)===normalized(name)&&html.includes('Рік:</span> '+year+'<')&&
       /українською/i.test(subtitle)&&/серіал/i.test(subtitle)===(type==='tv')&&
       /дубл|голос|закадр|українськ/i.test(voice)&&!/субтит|росій|відсут|немає/i.test(voice)&&
       !/cam|\b(?:hd)?ts\b|екран/i.test(quality+' '+voice)){
      const height=quality.match(/\b(720|1080|2160)p\b/i);
      if(height)return Number(height[1]);
      if(/\b4k\b/i.test(quality))return 2160;
    }
    if(++attempts>=2)break;
  }
  return seen?'unconfirmed':'no-results';
}
async function extraHeight(c,type,host){
  const anime=host==='animeua.club';
  const title=c.title||c.name, original=c.original_title||c.original_name;
  const year=String((type==='tv'?c.first_air_date:c.release_date)||c.year||'').slice(0,4);
  const target=normalized(anime?title:original);
  if(!target||!/^\d{4}$/.test(year)||anime&&!/[а-яіїєґ]/i.test(title))return 'metadata';
  const html=await catalog('/index.php?do=search&subaction=search&story='+encodeURIComponent((title||original).slice(0,120)),host);
  const pattern=anime
    ? /class="image" href="https:\/\/animeua\.club(\/\d+-[\w-]+\.html)"/g
    : /class="short_title"[^>]*href="https:\/\/eneyida\.tv(\/\d+-[\w-]+\.html)"/g;
  for(const m of html.matchAll(pattern)){
    const snippet=html.slice(m.index+m[0].length,m.index+5000).split(anime?'class="image"':'class="short_title"',1)[0]||'';
    const candidate=anime?snippet.match(/info-title">([^<]+)/)?.[1]:snippet.match(/&bull;\s*([^<]+)/)?.[1];
    if(normalized(candidate)!==target||!snippet.includes(year))continue;
    const detail=await catalog(m[1],host);
    if(!/<title>[^<]*українською/i.test(detail)||!detail.includes('/xfsearch/year/'+year+'/'))return 'unconfirmed';
    let voice,quality,name,genre;
    if(anime){
      name=detail.match(/<h1[^>]*>([^<]+)/)?.[1];
      genre=detail.match(/col-12 col-md-7 col-lg-9 mb-1"><a [^>]+>([^<]+)/)?.[1];
      voice=detail.match(/\/xfsearch\/translator\/[^"]+">([^<]+)/)?.[1];
      quality=detail.match(/\/xfsearch\/quality\/[^"]+">([^<]+)/)?.[1];
    }else{
      const main=detail.split('class="full_header-subtitle">')[1]?.split('</ul>')[0]||'';
      name=main.split('<')[0];
      genre=main.match(/Жанр:<\/span>\s*<a [^>]+>([^<]+)/)?.[1];
      voice=main.match(/Звук:<\/span>\s*([^<]+)/)?.[1];
      quality=main.match(/class="meta label_quel-[^"]+">([^<]+)/)?.[1];
    }
    if(normalized(name)!==target||!(type==='tv'?/серіал/i:/фільм/i).test(genre)||
      !/голос|закадр|дубл|українськ/i.test(voice)||/субтит|росій|відсут|немає|cam|\b(?:hd)?ts\b|екран/i.test(voice+' '+quality))return 'unconfirmed';
    if(/\b(4k|2160p)\b/i.test(quality))return 2160;
    if(/\b(full\s*hd|fhd|1080p)\b/i.test(quality))return 1080;
    return /\b720p\b/i.test(quality)?720:'unconfirmed';
  }
  return 'no-results';
}
async function bestAudio(c,type){
  const sources=['KinoTron','Eneyida','AnimeUA'];
  const values=await Promise.allSettled([catalogHeight(c,type),extraHeight(c,type,'eneyida.tv'),extraHeight(c,type,'animeua.club')]);
  const heights=values.map(x=>Number(x.value)||0);
  const best=Math.max(...heights);
  const fallback=values.some(x=>x.status==='rejected')?'error':values.find(x=>x.value==='unconfirmed')?.value||values[0].value;
  return {result:best||fallback,source:sources[heights.indexOf(best)]};
}
async function monitorAudio(sql,owner,min,now,rules,force=false){
  const report={count:0,hits:0,errors:0};
  const previous=await sql('SELECT k,checked FROM audio_monitor WHERE owner=?',owner).all();
  const checked=new Map(previous.results.map(r=>[r.k,r.checked]));
  const batch=[...rules.list].filter(([k])=>rules.accepts(k)&&(force||now-(checked.get(k)||0)>=3600000))
    .sort(([a],[b])=>(checked.get(a)||0)-(checked.get(b)||0)).slice(0,3);
  for(const [key,c] of batch){
    const {result,source}=await bestAudio(c,key.split(':')[0]);
    report.count++;
    if(result==='error')report.errors++;
    if(typeof result==='number'&&result>=min){
      report.hits++;
      const title=String(c.title||c.name||c.original_title||c.original_name).slice(0,120);
      await hdQueue(sql,owner,min,[{key,title:title+'\nЗа даними '+source+' · картка '+(key.startsWith('tv:')?'серіалу':'фільму'),language:'uk',height:result}]);
    }
    await sql('INSERT OR REPLACE INTO audio_monitor(owner,k,checked,result) VALUES(?,?,?,?)',owner,key,now,String(result)).run();
  }
  return report;
}
async function tick(env,now){
  const owner=env.OWNER_ID;
  if(!owner)return;
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
  const opt=await prefs(sql,owner);
  await sql('UPDATE sync_options SET last_run=? WHERE owner=?',now,owner).run();
  if(opt.weekly&&now-opt.last_backup>=604800000)await backup(sql,env,owner,now,true);
  const rules=opt.hd?await audioRules(sql,owner):null;
  if(opt.hd){
    try{await monitorAudio(sql,owner,opt.hd,now,rules);}
    catch{console.warn('UA monitor failed, check D1 schema');}
  }
  await releases(env);
  if(opt.hd&&env.AUDIO_FEED_URL&&env.AUDIO_FEED_URL.startsWith('https://')){
    try{
      const res=await fetch(env.AUDIO_FEED_URL,{redirect:'error',signal:AbortSignal.timeout(8000)});
      if(res.ok){
        const feed=await res.json();
        await hdQueue(sql,owner,opt.hd,feed.filter(x=>x&&rules.accepts(x.key)&&rules.list.has(String(x.key).split(':').slice(0,2).join(':'))));
      }
    }catch{console.warn('Audio feed unavailable');}
  }
  if(rules){
    const pending=await sql("SELECT k FROM notify_queue WHERE owner=? AND sent=0 AND k LIKE 'hd:%'",owner).all();
    const stale=pending.results.filter(r=>!rules.accepts(r.k.slice(3)));
    if(stale.length)await sql("DELETE FROM notify_queue WHERE owner=? AND sent=0 AND k IN (SELECT value FROM json_each(?))",owner,JSON.stringify(stale.map(r=>r.k))).run();
  }
  if(quiet(opt.quiet,now))return;
  const {results}=await sql('SELECT k,message FROM notify_queue WHERE owner=? AND sent=0 ORDER BY rowid LIMIT 4',owner).all();
  for(const row of results){
    const res=await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendMessage',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:owner,text:row.message})});
    if(!res.ok)break;
    await sql('UPDATE notify_queue SET sent=1 WHERE owner=? AND k=?',owner,row.k).run();
  }
}
async function webhook(msg,env,sql){
  if(!msg || msg.chat?.type!=='private'||msg.from?.is_bot)return;
  const owner=String(msg.chat.id);
  if(owner!==env.OWNER_ID)return;
  const cmd=(msg.text||'').trim();
  let reply_markup;
  let text='Sync • /watchlist · /scan\n/status · /quiet 23 08 · /quiet off\n/ua 1080 · /ua off · /weekly on · /weekly off\n/source both · /source kb · /source tmdb — джерело\n/alerts_on · /alerts_off — нові серії\n/pair — код на 5 хвилин\n/devices — пристрої\n/revoke 1 — відключити пристрій №1\n/backup — створити копію\n/backups — перелік копій\n/restore ID — повернути збережені записи';
  text+='\n/delete_backup ID — вибрати копію для видалення\n/cancel — скасувати видалення';
  if(/^\/watchlist( \d{1,5})?$/.test(cmd)||cmd==='/scan'){
    const rules=await audioRules(sql,owner),o=await prefs(sql,owner);
    if(cmd==='/scan'){
      if(!o.hd)text='Увімкніть моніторинг командою /ua 1080';
      else{
        const report=await monitorAudio(sql,owner,o.hd,Date.now(),rules,true);
        text='Каталоги · перевірено '+report.count+' · збігів '+report.hits+' · помилок '+report.errors+
          '\nСповіщення надсилає Cron з урахуванням тихих годин. Для сезонів і серій потрібні дані програвача або JSON.';
      }
    }else{
      const page=Math.max(1,Number(cmd.split(' ')[1])||1),start=(page-1)*15;
      text='Моніторинг UA · '+(o.hd||'вимкнено')+' · карток '+rules.list.size;
      for(const [k,c] of [...rules.list].slice(start,start+15)){
        const m=rules.rows.get(k).manual;
        text+='\n'+(m?'🔔 ':'')+String(c.name||c.title||k).slice(0,100)+(m?.s?' · S'+m.s+(m.n?'E'+m.n:''):'');
      }
      if(start+15<rules.list.size)text+='\n/watchlist '+(page+1);
    }
  }else
  if(cmd==='/status'){
    const o=await prefs(sql,owner);
    text='Sync '+workerRelease+' · Київ · тиша '+o.quiet+' · UA '+(o.hd||'off')+' · тижнева копія '+(o.weekly?'on':'off')+
      '\nCron UTC: '+(o.last_run?new Date(o.last_run).toISOString():'ще не запускався')+
      '\nАвтокопія UTC: '+(o.last_backup?new Date(o.last_backup).toISOString():'немає');
    if(o.hd){
      try{
        const scan=await sql("SELECT MAX(checked) AS last FROM audio_monitor WHERE owner=?",owner).first();
        if(scan.last){
          const counts=await sql("SELECT COUNT(*) AS n,SUM(result='error') AS errors,SUM(CAST(result AS INTEGER)>=?) AS hits FROM audio_monitor WHERE owner=? AND checked=?",o.hd,owner,scan.last).first();
          text+='\nКаталоги UTC '+new Date(scan.last).toISOString()+' · перевірено '+counts.n+' · збігів '+counts.hits+' · помилок '+counts.errors;
        }else text+='\nКаталоги · перевірок ще немає';
      }catch{text+='\nКаталоги · перевірте схему D1';}
    }
  }else if(/^\/quiet (off|([01]?\d|2[0-3]) ([01]?\d|2[0-3]))$/.test(cmd)){
    const [,a,b]=cmd.split(' ');
    if(+a===+b)text='Вкажіть різні години або /quiet off';
    else{
      const range=a==='off'?a:a+'-'+b;
      await prefs(sql,owner);
      await sql('UPDATE sync_options SET quiet=? WHERE owner=?',range,owner).run();
      text='Тихі години · Київ · '+range;
    }
  }else if(/^\/ua (720|1080|2160|off)$/.test(cmd)){
    const h=Number(cmd.split(' ')[1])||0;
    await prefs(sql,owner);
    await sql('UPDATE sync_options SET hd=? WHERE owner=?',h,owner).run();
    await sql("DELETE FROM notify_queue WHERE owner=? AND sent=0 AND k LIKE 'hd:%'",owner).run();
    text=h?'Українська доріжка від '+h+'p · фоновий моніторинг KinoTron, Eneyida, AnimeUA':'Сповіщення UA вимкнено';
  }else if(/^\/weekly (on|off)$/.test(cmd)){
    await prefs(sql,owner);
    await sql('UPDATE sync_options SET weekly=? WHERE owner=?',cmd.endsWith(' on')?1:0,owner).run();
    text='Щотижнева копія · '+cmd.split(' ')[1];
  }else if(/^\/source(?: (kb|tmdb|both))?$/.test(cmd)){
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
    if(!on)await sql("DELETE FROM notify_queue WHERE owner=? AND sent=0 AND k LIKE 'ep:%'",owner).run();
    text=on?'Сповіщення увімкнено. Перший обхід запам’ятає поточні серії.':'Сповіщення вимкнено';
  }else if(cmd==='/pair'){
    const code=String(crypto.getRandomValues(new BigUint64Array(1))[0]%1000000000000n).padStart(12,'0');
    await sql('INSERT OR REPLACE INTO codes VALUES(?,?,?)',owner,await hash(code),Date.now()+300000).run();
    text='Код Sync на 5 хвилин: '+code+'\nВведіть лише у своєму плагіні Sync. Нікому не передавайте код.';
  }else if(cmd==='/backup'){
    const id=Date.now();
    const n=await backup(sql,env,owner,id,false);
    text=n?'Копія '+id+' · записів '+n:'Немає активних записів';
  }else if(cmd==='/backups'||cmd==='/cancel'||cmd===cancelDelete||/^(?:\/(?:delete_backup|confirm_delete)\b|🗑 |✅ Видалити )/.test(cmd)){
    if(String(msg.from?.id)!==owner||msg.forward_origin||msg.forward_date||msg.via_bot||msg.sender_chat)return;
    ({text,reply_markup}=await snapshotMenu(cmd,owner,env,sql));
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
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:owner,text,reply_markup})});
  if(!r.ok)throw Error();
}
function valid(r){
  if(!r || typeof r.key!=='string'||r.key.length>240||!Number.isSafeInteger(r.updated)||r.updated<1||r.updated>Date.now()+300000)return false;
  if(/^s:[a-f0-9]{16}:[0-9]{8}$/.test(r.key))return Number.isSafeInteger(r.seconds)&&r.seconds>=0&&r.seconds<=100000;
  if(/^t:-?\d{1,20}$/.test(r.key))return [r.time,r.duration,r.percent].every(x=>Number.isFinite(x)&&x>=0)
    &&r.time<=r.duration&&r.percent<=100&&r.duration<1e8;
  if(/^m:[78][0-9]{15}$/.test(r.key)){
    if(r.deleted===true)return true;
    const bounded=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
    return !r.deleted&&bounded(r.to,999)&&bounded(r.offset,9999)&&bounded(r.tmdb,2147483647)&&
      Array.isArray(r.lengths)&&r.lengths.length<=100&&r.lengths.every(x=>bounded(x,5000)&&x>0);
  }
  if(r.deleted!==undefined&&typeof r.deleted!=='boolean')return false;
  if(r.key==='a:tags')return Array.isArray(r.tags)&&r.tags.length<=6&&r.tags.every(t=>audioTags.includes(t));
  if(/^a:(movie|tv):[\w-]{1,80}$/.test(r.key))return !!r.card&&String(r.card.themoviedb_id||r.card.id)===r.key.split(':')[2]&&
    [r.s,r.n].every(v=>Number.isInteger(v)&&v>=0&&v<=9999)&&(!r.n||!!r.s);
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
    const id=Number(c.themoviedb_id||c.tmdb_id||((!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source))&&c.id)||-c.kinobaza_id);
    if(!Number.isSafeInteger(id)||!id||shows.has(id)||!['look','continued','viewed','thrown','wath','scheduled'].includes(tag))continue;
    shows.set(id,['look','continued','viewed'].includes(tag)?c:null);
  }
  const ids=[...shows.keys()].filter(id=>shows.get(id)).sort((a,b)=>a-b);
  if(!ids.length)return;
  const start=prefs.offset_n%ids.length,limit=Math.min(mode==='tmdb'?10:4,ids.length);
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
        await sql('INSERT OR IGNORE INTO notify_queue(owner,k,message) VALUES(?,?,?)',owner,'ep:'+id+':'+code,text).run();
      }
      await sql('INSERT OR REPLACE INTO alerts VALUES(?,?,?)',owner,id,code).run();
    }catch{console.warn('Release check failed',id);}
  }
  await sql('UPDATE alert_settings SET offset_n=? WHERE owner=?',(start+limit)%ids.length,owner).run();
}
// Hikka UA: paired devices only, fixed upstream. Never return the credential.
async function hikka(req,env){
  const {action,slug,page,filter,status,episodes,relations}=await req.json();
  const token=env.HIKKA_TOKEN;
  const paths={catalog:'anime',schedule:'schedule/anime',me:'user/me'};
  const title=typeof slug==='string'&&/^[a-z0-9_-]{1,140}$/i.test(slug);
  const personal=['me','watch','save','library'].includes(action);
  if(personal&&!token)return reply({error:'token'},403);
  async function call(path,method='GET',body){
    const h={'Content-Type':'application/json'};
    if(personal)h.auth=token;
    const res=await fetch('https://api.hikka.io/'+path,{method,headers:h,redirect:'error',
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(9000)});
    if(!res.ok)return {error:res.status};
    return res.status===204?{}:res.json();
  }
  const paging='?page='+Math.min(5000,Math.max(1,parseInt(page,10)||1))+'&size=20';
  let data;
  if(action==='catalog'||action==='schedule'){
    if(JSON.stringify(filter||{}).length>2000)return reply({},400);
    data=await call(paths[action]+paging,'POST',filter||{});
  }else if(action==='me'||action==='library'){
    const user=await call('user/me');
    if(!user.username)return reply({error:'auth'},403);
    data=action==='me'?{username:user.username}:await call('watch/'+encodeURIComponent(user.username)+'/list'+paging,'POST',{});
  }else if(title&&action==='franchise'&&relations===true){
    data=await call('related/anime/'+slug+'/franchise');
    if(!data.error)data={list:data.anime,relations:data.relations};
  }else if(title&&['details','franchise','episodes','recommendations'].includes(action)){
    data=await call('anime/'+slug+(action==='details'?'':'/'+action)+(action==='episodes'?paging:''));
  }else if(title&&(action==='watch'||action==='save')){
    data=await call('watch/'+slug);
    if(action==='save'){
      if(!['watching','completed','planned','on_hold','dropped'].includes(status)||!Number.isInteger(episodes)||episodes<0||episodes>10000)return reply({},400);
      if(data.error&&data.error!==404)return reply({error:data.error},502);
      const body={status,episodes:Math.max(episodes,data.episodes||0)};
      for(const k of ['score','note','rewatches'])if(data[k]!=null)body[k]=data[k];
      for(const k of ['start_date','end_date'])if(data[k])body[k]=new Date(data[k]*1000).toISOString();
      data=await call('watch/'+slug,'PUT',body);
    }
  }else return reply({},400);
  return reply(data,data.error?502:200);
}
export default {
  async scheduled(event,env){await tick(env,event.scheduledTime||Date.now());},
  async fetch(req,env){
  try{
    if(req.method==='OPTIONS')return new Response(null,{headers});
    const path=new URL(req.url).pathname;
    if(path==='/health')return reply({service:'Sync',version:'1.1',release:'1.4',workerRelease,episodeMaps:true,audioRules:true,hikka:true});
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
    if(path==='/hikka')return await hikka(req,env);
    if(path==='/logout'){
      await sql('DELETE FROM devices WHERE id=?',dev.id).run();
      return reply({ok:true});
    }
    if(path!=='/sync')return reply({},404);
    const {items,cursor,version,audio}=await req.json();
    if(version!=='1.1')return reply({},426);
    if(!Number.isSafeInteger(cursor)||cursor<0||!Array.isArray(items)||items.length>30||
      items.some(r=>!valid(r)||JSON.stringify(r).length>6000))return reply({},400);
    const audioEnabled=audio?.length?(await prefs(sql,dev.owner)).hd:0;
    // Only newer snapshots replace a row. REPLACE allocates a new feed sequence.
    if(items.length)await env.DB.batch(items.map(r=>sql(
      'INSERT OR REPLACE INTO records(owner,k,stamp,body) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM records WHERE owner=? AND k=? AND stamp>=?)',
      dev.owner,r.key,r.updated,JSON.stringify(r),dev.owner,r.key,r.updated)));
    if(audioEnabled&&Array.isArray(audio)){
      const rules=await audioRules(sql,dev.owner);
      await hdQueue(sql,dev.owner,audioEnabled,audio.filter(x=>x&&rules.accepts(x.key)));
    }
    // Return the winner even when its sequence predates this device's cursor.
    let winners=[];
    if(items.length){
      const keys=items.map(r=>r.key);
      const current=await sql('SELECT body FROM records WHERE owner=? AND k IN ('+keys.map(()=>'?').join(',')+')',dev.owner,...keys).all();
      winners=current.results.map(r=>JSON.parse(r.body));
    }
    const {results}=await sql('SELECT seq,body FROM records WHERE owner=? AND seq>? ORDER BY seq LIMIT 31',dev.owner,cursor).all();
    const page=results.slice(0,30);
    return reply({version:"1.1",release:"1.4",audioEnabled,winners,items:page.map(r=>JSON.parse(r.body)),cursor:page.length?page[page.length-1].seq:cursor,more:results.length>30});
  }catch{return reply({},500);}
}};
