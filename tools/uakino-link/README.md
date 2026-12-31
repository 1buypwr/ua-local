# UAKino Link 1.1

Допоміжний застосунок для Lampaf 1.8.7 Lite (343) та UAKino 1.16 (29). Потрібен Android 7.0 або новіший. Торрент-клієнт не потрібен.

1. Видаліть лише попередній **UAKino Link 1.0**, оскільки підпис тестової збірки змінився. Залиште UAKino та Lampa на телевізорі.
2. Встановіть UAKino Link 1.1 і відкрийте його з меню застосунків телевізора. Має відкритися картка «Аватар» (2009) у UAKino. Ця перевірка не залежить від Lampa та сайту пошуку.
3. У Lampa замініть попередню версію плагіна на [UAKino 2.2.1](https://1buypwr.github.io/ua-local/UAKino_v2.js?v=2.2.1) та перезапустіть Lampa. Утримуйте OK на кнопці UAKino й виберіть **Перевірити UAKino Link 1.1**. Має відкритися та сама картка.
4. Якщо спрацювали обидві перевірки, відкрийте інший фільм у Lampa й коротко натисніть UAKino для пошуку та запуску.

Якщо перевірка з меню ТВ не працює, спочатку перевірте, чи запускається сам UAKino. Якщо працює тільки перевірка з меню ТВ, проблема на етапі передачі з Lampa до UAKino Link. Перевірте, що у заголовку меню плагіна вказано 2.2.1.

## Як передається номер фільму

У Lampaf Lite 1.8.7 метод `AndroidJS.openTorrentLink` створює `ACTION_VIEW` та додає тип `application/x-bittorrent` для адрес, які не починаються з `magnet`. Фільтр UAKino для `uakino://` не приймає такий тип. Lampaf показує загальне повідомлення про торрент-посилання при невдалому запуску.

Плагін 2.2.1 передає `magnet-ualink://movie/ID` окремою схемою, для якої ця збірка Lampaf залишає тип порожнім. UAKino Link приймає лише числовий ID від 1 до 2147483647, формує `uakino://movie/ID` та надсилає новий `ACTION_VIEW` без типу в пакет `ua.kino`. Залишено сумісність із типізованим викликом плагіна 2.2.0. Застосунок не обробляє звичайні посилання `magnet:`, не запитує дозволів і не має доступу до мережі.

Файли тут містять маніфест і Java-реалізацію для самостійного складання. Окремо наданий тестовий APK зібрано з еквівалентного байткоду DEX і підписано власним ключем. Його SHA-256 — `fe530fb5351e9a05fa2aa3a08e086941904a18b1f69abc053cc2a9263ed42962`. Самостійно підписана збірка матиме іншу контрольну суму.

## Складання з Android SDK

Потрібні JDK 17, Android SDK Platform 35, Build Tools 35.0.0 та власний ключ підпису. Виконуйте команди в цьому каталозі, задавши ANDROID_HOME та KEYSTORE.

```bash
set -eu
bt="$ANDROID_HOME/build-tools/35.0.0"
android="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p out/classes out/dex
javac -encoding UTF-8 -source 8 -target 8 -classpath "$android" -d out/classes LinkActivity.java
"$bt/d8" --lib "$android" --min-api 24 --output out/dex out/classes/app/ualocal/uakinolink/LinkActivity.class
"$bt/aapt2" link -I "$android" --manifest AndroidManifest.xml -o out/base.apk
zip -j out/base.apk out/dex/classes.dex
"$bt/zipalign" -f 4 out/base.apk out/aligned.apk
"$bt/apksigner" sign --ks "$KEYSTORE" --out out/UAKino-Link.apk out/aligned.apk
"$bt/apksigner" verify --verbose out/UAKino-Link.apk
```

## Перевірка через ADB

На підключеному тестовому пристрої перша команда перевіряє приймання ID 25 самим UAKino. Друга відтворює формат виклику з Lampaf через UAKino Link. В обох випадках очікується картка «Аватар» 2009 року.

```bash
adb shell am start -a android.intent.action.VIEW -d uakino://movie/25 -p ua.kino
adb shell am start -a android.intent.action.VIEW -d magnet-ualink://movie/25
```

Модульні тести з кореня репозиторію запускаються командами `node tests/uakino-v2.test.mjs` та `node tests/uakino-button.test.mjs`. Вони імітують запити Lampa та виклики AndroidJS. Відкриття картки на реальному телевізорі потребує окремої перевірки.
