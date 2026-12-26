#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
wr(){ npx --yes wrangler@4.177.0 "$@"; }
if [[ ! -f wrangler.toml ]]; then
  echo 'Створюю D1. Якщо база lampa-sync вже існує, введіть її UUID.'
  read -rp 'UUID існуючої бази (Enter для нової): ' db
  if [[ -z $db ]]; then
    out=$(wr d1 create lampa-sync)
    db=$(printf '%s' "$out" | grep -Eo '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}' | head -1)
  fi
  [[ $db =~ ^[a-fA-F0-9-]{36}$ ]] || exit 1
  sed "s/DB_UUID/$db/" wrangler.example.toml >wrangler.toml
fi
if ! grep -q '^\[triggers\]' wrangler.toml; then
  printf '\n[triggers]\ncrons = ["17 * * * *"]\n' >>wrangler.toml
fi
wr d1 execute lampa-sync --remote --file=schema.sql --yes
read -rp 'Ваш числовий Telegram ID: ' owner
[[ $owner =~ ^[0-9]+$ ]] || exit 1
read -rsp 'Токен окремого бота з BotFather: ' bot
echo
[[ $bot =~ ^[0-9]+:[a-zA-Z0-9_-]+$ ]] || exit 1
secret=$(node -p "require('node:crypto').randomBytes(32).toString('hex')")
out=$(wr deploy)
echo "$out"
url=$(printf '%s' "$out" | grep -Eo 'https://lampa-sync\.[a-zA-Z0-9-]+\.workers\.dev' | head -1)
[[ -n $url ]] || exit 1
printf '{"OWNER_ID":"%s","BOT_TOKEN":"%s","WEBHOOK_SECRET":"%s"}' "$owner" "$bot" "$secret" | wr secret bulk
BOT="$bot" HOOK="$secret" URL_SYNC="$url" node --input-type=module <<'JS'
const {BOT,HOOK,URL_SYNC}=process.env;
const sleep=()=>new Promise(r=>setTimeout(r,3000));
let ready=false;
for(let i=0;i<12&&!ready;i++){
  try{ready=(await (await fetch(URL_SYNC+'/health')).json()).service==='Sync';}catch{}
  if(!ready)await sleep();
}
if(!ready)throw Error('Worker ще не відповідає. Повторіть розгортання.');
const result=await fetch('https://api.telegram.org/bot'+BOT+'/setWebhook',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({url:URL_SYNC+'/telegram',secret_token:HOOK,allowed_updates:['message']})
}).then(r=>r.json()).catch(()=>null);
if(!result?.ok)throw Error('Не вдалося підключити Telegram. Перевірте бот і повторіть.');
console.log('Адреса для Sync у Lampa: '+URL_SYNC);
JS
