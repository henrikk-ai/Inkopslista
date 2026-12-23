// Körs efter `npx cap add ios`. Lägger in bildläsaren, behörighetstexter och ikon i iOS-projektet.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const app = path.join(root, 'ios/App/App');
if (!fs.existsSync(app)) { console.error('Hittar inte ios/App/App – kör först: npx cap add ios'); process.exit(1); }

// 1. Swift: vy + tillägg (ersätter Capacitors CapacitorView.swift, som redan finns i projektet)
fs.writeFileSync(path.join(app, 'CapacitorView.swift'), ['CapacitorView', 'Textlasning'].map(f => fs.readFileSync(path.join(root, `native/${f}.swift`), 'utf8')).join('\n'));

// 2. Info.plist
const file = path.join(app, 'Info.plist');
let plist = fs.readFileSync(file, 'utf8');
if (!plist.includes('NSCameraUsageDescription')) {
  // Svenska som språk, så att kamerans och bildväljarens menyer blir på svenska
  plist = plist.replace(/(<key>CFBundleDevelopmentRegion<\/key>\s*<string>)en(<\/string>)/, '$1sv$2')
    .replace('<string>armv7</string>', '<string>arm64</string>')
    .replace(/<\/dict>\s*<\/plist>\s*$/, `	<key>CFBundleLocalizations</key>
	<array><string>sv</string></array>
	<key>NSCameraUsageDescription</key>
	<string>Kameran används för att fota en inköpslista. Bilden läses i telefonen och skickas inte vidare.</string>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
	<key>UIStatusBarStyle</key>
	<string>UIStatusBarStyleLightContent</string>
</dict>
</plist>
`);
  if (!plist.includes('<string>sv</string>\n') || !plist.includes('NSCameraUsageDescription')) { console.error('Kunde inte ändra Info.plist'); process.exit(1); }
  fs.writeFileSync(file, plist);
}

// 3. Startbild (ersätter Capacitors egen)
const splash = path.join(app, 'Assets.xcassets/Splash.imageset');
for (const f of fs.readdirSync(splash).filter(f => f.endsWith('.png'))) fs.copyFileSync(path.join(root, 'resources/splash.png'), path.join(splash, f));

// 4. Appikon
fs.copyFileSync(path.join(root, 'resources/icon-1024.png'), path.join(app, 'Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
console.log('✔ Inköpslista: bildläsare, Info.plist, startbild och ikon på plats');
