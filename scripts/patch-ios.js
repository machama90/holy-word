// Executado depois de "npx cap add ios": nome da app, permissões e definições do Info.plist.
const fs = require("fs");
const path = require("path");

const plist = path.join(__dirname, "..", "ios", "App", "App", "Info.plist");
let xml = fs.readFileSync(plist, "utf8");

function set(key, valueXml) {
  const re = new RegExp(`<key>${key}</key>\\s*(?:<(?:true|false)/>|<(\\w+)>[^<]*</\\1>)`);
  const entry = `<key>${key}</key>\n\t${valueXml}`;
  if (re.test(xml)) xml = xml.replace(re, entry);
  else xml = xml.replace(/<dict>/, `<dict>\n\t${entry}`);
  console.log("Info.plist:", key);
}

set("CFBundleDisplayName", "<string>Holy Word</string>");
// Guardar a imagem do versículo na galeria
set("NSPhotoLibraryAddUsageDescription", "<string>Holy Word saves the verse image you create to your photos.</string>");
// A app não usa encriptação própria (evita a pergunta na App Store)
set("ITSAppUsesNonExemptEncryption", "<false/>");
// Português e inglês
set("CFBundleDevelopmentRegion", "<string>en</string>");
if (!xml.includes("<key>CFBundleLocalizations</key>")) {
  xml = xml.replace(/<dict>/, "<dict>\n\t<key>CFBundleLocalizations</key>\n\t<array>\n\t\t<string>en</string>\n\t\t<string>pt</string>\n\t</array>");
}

fs.writeFileSync(plist, xml);
