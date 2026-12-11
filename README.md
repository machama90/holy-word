# ✝ Holy Word

## 📲 Links

| | |
|---|---|
| **Android app (APK)** | **[HolyWord.apk](https://github.com/machama90/holy-word/releases/latest/download/HolyWord.apk)**: always the latest version |
| **iPhone app (IPA, unsigned)** | **[HolyWord-iOS.ipa](https://github.com/machama90/holy-word/releases/download/ios/HolyWord-iOS.ipa)**: install with Sideloadly or AltStore (see below) |
| **Web version** (iPhone, computer) | **[machama90.github.io/holy-word](https://machama90.github.io/holy-word/)** |
| **All versions** | [github.com/machama90/holy-word/releases](https://github.com/machama90/holy-word/releases) |

A personal Bible app for the whole world: **good morning, good afternoon and good night** messages with verses, a **daily devotional** (passage, clear explanation and prayer), **35 complete Bible stories**, **canticles**, the **whole Bible offline in your language** and a **calendar with your country's holidays**.

The **whole app** speaks one language, from corner to corner, with no mixing: menus, Bible, devotionals, prayers, greetings, stories, canticles, calendar and notifications. Available now: **English, Português, Français, Español, Kiswahili, العربية (right to left), Русский, 中文, Xitsonga, isiZulu, Deutsch, Bahasa Indonesia, Türkçe, हिन्दी, 日本語, 한국어, chiShona, Chichewa, Yorùbá, Hausa, አማርኛ and Emakhuwa**.

## Regions and languages

When you open the app you choose:
1. English or Português to start;
2. your **region** (Africa, Americas, Asia, Europe, Oceania) and your **country** (248 countries and territories);
3. the **language**: the country's main language, its local languages, or another language. From then on the whole app is in that language.

Only languages whose translation is complete are listed. Local languages (for example Tsonga, Makhuwa or Shona) will be added as soon as the whole app is translated into them. The chosen Bible is downloaded once and stays on the device, so it works offline.

Translations live in `www/js/i18n/` (one pack per language: interface, content and stories).

**Sources**
- Countries and languages per country: [Unicode CLDR](https://cldr.unicode.org) and ISO 639-3, generated into `www/js/world.js`.
- Bibles: [bible.helloao.org](https://bible.helloao.org) (free to use, over 1000 languages), [Beblia/Holy-Bible-XML-Format](https://github.com/Beblia/Holy-Bible-XML-Format) (read on the device; rights belong to the Bible societies) and the texts in `bibles/` from [eBible.org](https://ebible.org).
- Built-in Bibles: World English Bible (public domain) and Almeida Corrigida Fiel.
- Holidays: [date.nager.at](https://date.nager.at) for over 100 countries (saved on the device); a detailed built-in list for Mozambique; Christian dates (Easter, Pentecost, Christmas...) computed for every country.

## Features

| Tab | What it has |
|---|---|
| **Today** | Greeting by time of day with your name; verse of the moment; daily devotional with explanation and prayer; previous/next days; share and save; reading plan; Proverb of the day; next holiday; day streak 🔥 |
| **Bible** | 66 books offline; continue where you stopped; text size; tap a verse to save, highlight, copy or share; search; favourites; right to left scripts (Arabic, Hebrew, Persian...) |
| **Stories** | **Stories** and **Canticles**: 35 stories from Creation to Paul with a lesson for today and the full Bible text; 19 canticles of the Bible and 16 Psalms to sing, with audio |
| **Plan** | Bible in a year (about 3 chapters a day) with progress |
| **Calendar** | Your country's public holidays, Christian dates and the devotional of each day |
| **Settings** | Region and language, 3 notification times, verse window, test notification, theme, text size |

**Also:** 🔊 listen to chapters, devotionals and stories (pause, 3 speeds) · 🙏 prayer journal · 🖼 verse image for WhatsApp status · 📱 "Verse of the day" home screen widget (Android).

**Text rule:** no dashes. References appear as "1 Peter 5:6 to 7" ("1 Pedro 5:6 a 7"). Hyphens only inside words.

## Android (APK)

1. Download **HolyWord.apk** (link above) on the phone and open it; allow "install unknown apps".
2. Open Holy Word and tap **Turn on daily notifications**.

> On Tecno, Infinix, Xiaomi and Samsung: *Settings → Apps → Holy Word → Battery → Unrestricted*, otherwise notifications may be late.

The **Compilar APK Android** workflow builds a new APK on every push. To update without uninstalling, create a fixed key once (needs Java):
```
keytool -genkey -v -keystore holyword.keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -validity 10000 -dname "CN=Holy Word"
```
Convert it to base64 (`[Convert]::ToBase64String([IO.File]::ReadAllBytes("holyword.keystore"))` in PowerShell) and save it in **Settings → Secrets and variables → Actions** as `LIFE_KEYSTORE_B64`.

## iPhone and iPad

The project is ready for iOS (Capacitor). The **Compilar app iPhone (iOS)** workflow builds the iOS project on a Mac runner and publishes **HolyWord-iOS.ipa** (unsigned) on every push.

There are three ways to use it on an iPhone:
1. **Web app (easiest, free):** open the web version in **Safari** → Share → **Add to Home Screen**. Web notifications on iPhone are limited (iOS 16.4 or later, mostly when the app is opened).
2. **Sideloadly / AltStore (free, from Windows or Mac):** install [Sideloadly](https://sideloadly.io), connect the iPhone by cable, drag **HolyWord-iOS.ipa** in and sign it with your Apple ID. With a free Apple ID the app must be re-signed every 7 days.
3. **App Store / TestFlight:** needs an Apple Developer account (99 USD a year). Open the project with `npx cap open ios` on a Mac, choose your team in *Signing & Capabilities* and upload with Xcode.

On iPhone the app schedules 3 weeks of messages at a time (iOS allows 64 pending notifications), so open it at least once every 3 weeks. The home screen widget is Android only for now.

## Web version

**Settings → Pages → Source: GitHub Actions**; the **Publicar versão web** workflow publishes `www/`. On the web, notifications depend on the browser; the Android and iPhone apps are more reliable.

## Try it on a computer

```
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Then open <http://localhost:8080>.

## Structure

```
www/                   the app (HTML/CSS/JS, no build step)
  data/bible.json      Portuguese Bible (Almeida Corrigida Fiel)
  data/bible-en.json   English Bible (World English Bible)
  js/world.js          regions, countries, languages and the source of each Bible
  js/content*.js       devotionals and greetings (Portuguese and English)
  js/stories*.js       Bible stories (Portuguese and English)
  js/i18n/             French, Spanish, Swahili, Arabic, Russian, Chinese, Tsonga, Zulu, German, Indonesian, Turkish, Hindi, Japanese, Korean, Shona, Chichewa, Yoruba, Hausa, Amharic and Makhuwa packs (interface, devotionals, stories)
  js/canticles.js      canticles and Psalms to sing
  js/holidays.js       holidays per country and Christian dates
  js/app.js            interface, reader, stories, plan, calendar, notifications
bibles/                free licence Bibles read by the app when chosen
assets/                icon and splash screen (Android and iOS)
native/android/        home screen widget (Android code)
scripts/               patches for the Android and iOS projects
.github/workflows/     APK, IPA and web builds
```

Free licence texts in `bibles/` (eBible.org): World English Bible (public domain); Biblica Open Chichewa, Shona and Swahili (CC BY-SA 4.0); Makhuwa-Meetto and Yao (The Word for the World, CC BY / CC BY-SA 4.0); Makonde and Mwani (Pioneer Bible Translators and Wycliffe, CC BY-NC-ND, unchanged text). Portuguese ACF text (Sociedade Bíblica Trinitariana do Brasil) from github.com/thiagobodruk/biblia, for personal use.

---

**Português:** ao entrar escolhes Inglês ou Português, depois a região, o país e a língua. A partir daí a app inteira fica nessa língua, sem mistura: menus, Bíblia, devocionais, histórias, cânticos, calendário e notificações. Línguas disponíveis: English, Português, Français, Español, Kiswahili, العربية, Русский, 中文, Xitsonga, isiZulu, Deutsch, Bahasa Indonesia, Türkçe, हिन्दी, 日本語, 한국어, chiShona, Chichewa, Yorùbá, Hausa, አማርኛ e Emakhuwa. As línguas locais aparecem assim que a tradução completa estiver pronta.
