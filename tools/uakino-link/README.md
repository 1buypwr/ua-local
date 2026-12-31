# UAKino Link 1.2

Допоміжний застосунок для UAKino 2.2.1 у Lampaf 1.8.7 Lite (343) та UAKino 1.16 (29) на Android TV 7.0 або новішому. Працює без браузера й торрент-клієнта.

[Завантажити uakino-link.apk](https://1buypwr.github.io/ua-local/uakino-link.apk) · [Файл у репозиторії](../../uakino-link.apk)

## Оновлення з 1.1

1. Якщо значок Lampa повертає до UAKino, натискайте **Назад** у UAKino, доки не повернетеся до Lampa або на домашній екран телевізора. Якщо екрани залишаються пов’язаними, перезапустіть телевізор. Очищати дані застосунків не потрібно.
2. Встановіть тестову збірку 1.2 поверх 1.1. Вони мають однаковий підпис. Якщо на пристрої ще версія 1.0 з іншим підписом, спочатку видаліть тільки UAKino Link 1.0.
3. Для перевірки відкрийте **UAKino Link** з меню телевізора. Версія 1.2 показує коротке повідомлення «UAKino Link 1.2 · ID 25» і передає UAKino запит на картку «Аватар» (2009).
4. Натисніть **Додому** та відкрийте **Lampa**. Вона має повернутися до власного екрана. Виберіть інший фільм і коротко натисніть **UAKino**. Після запуску повторіть перевірку повернення до Lampa.

Плагін 2.2.1 змінювати не потрібно. У його меню за довгим натисканням OK залишився пункт **Перевірити UAKino Link 1.1**. Цей текст зашитий у плагіні. Він надсилає ID 25 до встановленої версії Link, включно з 1.2.

## Як передається номер фільму

У Lampaf 1.8.7 Lite метод `AndroidJS.openTorrentLink` додає тип `application/x-bittorrent` для адрес, які не починаються з `magnet`. Плагін 2.2.1 передає `magnet-ualink://movie/ID` окремою схемою без цього типу. Link не обробляє звичайні посилання `magnet:`, не запитує дозволів і не потребує мережі. Залишено сумісність із типізованим викликом плагіна 2.2.0.

Версія 1.1 запускала UAKino через `ACTION_VIEW` без окремого завдання. Через це екран UAKino міг залишитися поверх Lampa. Версія 1.2 запускає `ua.kino.MainActivity` так, як UAKino 1.16 відкриває фільм зі сповіщення. Link формує новий `ACTION_MAIN` із категорією `LAUNCHER` та прапорцями `NEW_TASK | CLEAR_TOP | SINGLE_TOP` і передає ціле число від 1 до 2147483647 у полі `extra_notification_movie_id`. Повідомлення на панелі сповіщень не створюється.

У UAKino обидва способи переходять до завантаження фільму за номером. Успішна передача ID не підтверджує завантаження даних чи відображення картки. Якщо відкривається лише головна, перевірте, чи доступна ця картка через власний пошук застосунку й чи відрізняється результат після повторного запуску.

Маніфест і Java-реалізацію для самостійного складання наведено у цьому каталозі. Тестова збірка зібрана з еквівалентного байткоду DEX і підписана тим самим ключем, що й 1.1. SHA-256 файлу `uakino-link.apk` — `eb98bc9188388c61f927ba21f6cbd5b62d0be33c147da8171a237686003c6bfb`.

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

Перша команда відтворює прямий виклик UAKino з Link 1.2. Друга передає той самий номер фільму через Link. Обидві перевірки очікують картку «Аватар» (2009).

```bash
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ua.kino/.MainActivity -f 0x34000000 --ei extra_notification_movie_id 25
adb shell am start -W -a android.intent.action.VIEW -d magnet-ualink://movie/25 -p app.ualocal.uakinolink
```

Перевірте також, що після натискання **Додому → Lampa** відкривається Lampa. Для перевірки роботи плагіна виконайте з кореня репозиторію `node tests/uakino-v2.test.mjs` та `node tests/uakino-button.test.mjs`. Вони імітують запити Lampa та виклики AndroidJS. Відкриття картки і повернення до Lampa на реальному телевізорі потребують окремої перевірки.
