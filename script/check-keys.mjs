// Kontrollerar App Store Connect-nyckeln innan bygget. Skriver aldrig ut några värden.
import fs from 'node:fs';
import crypto from 'node:crypto';

const bundle = JSON.parse(fs.readFileSync(new URL('../capacitor.config.json', import.meta.url))).appId;
const clean = s => (s || '').replace(/\s+/g, '');
const id = clean(process.env.ASC_KEY_ID), issuer = clean(process.env.ASC_ISSUER_ID), team = clean(process.env.APPLE_TEAM_ID);
const problems = [];
if (!/^[A-Z0-9]{10}$/.test(id)) problems.push(`ASC_KEY_ID ska vara 10 stora bokstäver och siffror (nu ${id.length} tecken).`);
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(issuer)) problems.push(`ASC_ISSUER_ID ska vara 36 tecken med bindestreck (nu ${issuer.length} tecken).`);
if (!/^[A-Z0-9]{10}$/.test(team)) problems.push(`APPLE_TEAM_ID ska vara 10 stora bokstäver och siffror (nu ${team.length} tecken).`);

// Lagar borttappade radbrytningar och rubrikrader i .p8-filen
const body = (process.env.ASC_KEY_P8 || '').replace(/-+\s*(BEGIN|END)[^-]*-+/g, '').replace(/[^A-Za-z0-9+/=]/g, '');
const pem = `-----BEGIN PRIVATE KEY-----\n${(body.match(/.{1,64}/g) || []).join('\n')}\n-----END PRIVATE KEY-----\n`;
let key = null;
try { key = crypto.createPrivateKey(pem); if (key.asymmetricKeyType !== 'ec') throw 0; }
catch { key = null; problems.push(`ASC_KEY_P8 går inte att läsa som en nyckel (${body.length} tecken, brukar vara runt 200). Klistra in hela filen igen.`); }

const stop = list => { for (const p of list) console.log(`::error::${p}`); process.exit(1); };
if (problems.length) stop(problems);

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = `${b64({ alg: 'ES256', kid: id, typ: 'JWT' })}.${b64({ iss: issuer, iat: now - 30, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const token = `${head}.${crypto.sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
const res = await fetch(`https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=${bundle}`, { headers: { Authorization: `Bearer ${token}` } });
if (res.status === 401) stop(['Alla värden har rätt form, men Apple känner inte igen dem ihop. ASC_KEY_ID, ASC_ISSUER_ID och ASC_KEY_P8 måste höra till samma nyckel, och nyckeln får inte vara återkallad.']);
const data = await res.json().catch(() => ({}));
if (!res.ok) stop([`Apple svarade ${res.status}: ${data.errors?.map(e => e.detail || e.title).join(' ') || 'okänt fel'}`]);
if (!data.data?.some(a => a.attributes.bundleId === bundle)) stop([`Nyckeln fungerar, men hittar ingen app med paket-id ${bundle}.`]);

const file = `${process.env.RUNNER_TEMP}/AuthKey.p8`;
fs.writeFileSync(file, pem, { mode: 0o600 });
for (const v of [id, issuer, team]) console.log(`::add-mask::${v}`);
fs.appendFileSync(process.env.GITHUB_ENV, `KEY_PATH=${file}\nKEY_ID=${id}\nISSUER_ID=${issuer}\nTEAM_ID=${team}\n`);
console.log('✔ Nyckeln fungerar och appen finns i App Store Connect');
