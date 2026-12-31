# UAKino Link 1.0

Допоміжний застосунок для Lampaf 1.8.7 Lite (343) та UAKino 1.16 (29). Після встановлення на тому самому Android TV відкрийте Lampa й натисніть UAKino в картці фільму. Окремої іконки запуску немає. Для видалення відкрийте налаштування застосунків Android TV.

## Навіщо він потрібен

У цій збірці Lampaf WebView залишає обробку `intent://` всередині сторінки. Метод `AndroidJS.openTorrentLink` створює `ACTION_VIEW` та додає тип `application/x-bittorrent` для будь-якої адреси, яка не починається з `magnet`. Фільтр UAKino для `uakino://` не приймає такий тип. Сам домен `uakino.top` також відсутній серед HTTPS-фільтрів цієї версії UAKino.

Плагін передає лише `uakino://movie/ID`, де ID — число перед дефісом в адресі результату. UAKino Link приймає цю адресу з указаним типом і надсилає новий `ACTION_VIEW` без типу в пакет `ua.kino`. Посилання на сайт, торенти, заголовки, довільні параметри та назва фільму не передаються. Застосунок не запитує дозволів і не потребує доступу до мережі.

Файли тут містять маніфест і Java-реалізацію для самостійного складання. Наданий окремо тестовий APK зібрано з еквівалентного байткоду DEX і підписано окремим ключем. Його SHA-256 — `3b1219b3dbb2f49b93b97956f32bd5bd4a7363ff5065e6124a918787d5982748`. Самостійно підписана збірка матиме іншу контрольну суму. Якщо ключі відрізняються, перед встановленням своєї збірки видаліть лише старий UAKino Link.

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
adb shell am start -a android.intent.action.VIEW -d uakino://movie/25 -t application/x-bittorrent
```

Модульні тести з кореня репозиторію запускаються командами `node tests/uakino-v2.test.mjs` та `node tests/uakino-button.test.mjs`. Вони імітують запити Lampa та виклики AndroidJS. Відкриття картки на реальному телевізорі потребує окремої перевірки.
