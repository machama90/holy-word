// Executado depois de "npx cap add android": instala o widget, o ícone de notificação e as permissões.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const main = path.join(root, "android", "app", "src", "main");
const res = path.join(main, "res");
const nat = path.join(root, "native", "android");

function copy(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log("copiado:", path.relative(root, dst));
}
function findFile(dir, name) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = findFile(p, name); if (r) return r; }
    else if (e.name === name) return p;
  }
  return null;
}

// Ícone pequeno das notificações
copy(path.join(root, "assets", "ic_stat_life.png"), path.join(res, "drawable", "ic_stat_life.png"));

// Widget: o código Java vai para a mesma pasta e pacote que a MainActivity
const mainActivity = findFile(path.join(main, "java"), "MainActivity.java");
if (!mainActivity) throw new Error("MainActivity.java não encontrada");
const pkg = /package\s+([\w.]+);/.exec(fs.readFileSync(mainActivity, "utf8"))[1];
const java = fs.readFileSync(path.join(nat, "VerseWidget.java"), "utf8").replace(/package\s+[\w.]+;/, `package ${pkg};`);
fs.writeFileSync(path.join(path.dirname(mainActivity), "VerseWidget.java"), java);
console.log("widget no pacote:", pkg);
copy(path.join(nat, "res", "layout", "widget_verse.xml"), path.join(res, "layout", "widget_verse.xml"));
copy(path.join(nat, "res", "xml", "verse_widget_info.xml"), path.join(res, "xml", "verse_widget_info.xml"));
copy(path.join(nat, "res", "drawable", "widget_bg.xml"), path.join(res, "drawable", "widget_bg.xml"));

// Manifest: permissões, acesso ao motor de voz (Android 11+) e registo do widget
const mf = path.join(main, "AndroidManifest.xml");
let xml = fs.readFileSync(mf, "utf8");
const perms = ["POST_NOTIFICATIONS", "SCHEDULE_EXACT_ALARM", "RECEIVE_BOOT_COMPLETED"]
  .filter((p) => !xml.includes(`android.permission.${p}"`))
  .map((p) => `    <uses-permission android:name="android.permission.${p}" />`);
const queries = xml.includes("TTS_SERVICE") ? "" :
  `    <queries>\n        <intent>\n            <action android:name="android.intent.action.TTS_SERVICE" />\n        </intent>\n    </queries>\n`;
xml = xml.replace(/(\s*)<application/, `\n${perms.join("\n")}\n${queries}$1<application`);
if (!xml.includes(".VerseWidget")) {
  xml = xml.replace("</application>", `    <receiver android:name=".VerseWidget" android:exported="true" android:label="Verse of the day">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/verse_widget_info" />
        </receiver>
    </application>`);
}
fs.writeFileSync(mf, xml);
console.log(xml);
