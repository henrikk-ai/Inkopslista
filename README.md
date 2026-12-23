# Inköpslista

Inköpslista för iPhone (Capacitor) som sorteras i butikens ordning. Fota en lapp eller välj en bild, så läses varorna direkt i telefonen med Apples textigenkänning. Ingen bild lämnar telefonen.

- Flera butiker, var och en med egen ordning på avdelningarna
- Varor hamnar i rätt avdelning av sig själva, och appen minns när du flyttar en vara
- Listan sparas bara på telefonen (ingen delning ännu)

## Första gången

1. **developer.apple.com → Identifiers → +**: registrera `se.kusing.inkopslista` (inga extra behörigheter).
2. **App Store Connect → Appar → +**: skapa appen med samma paket-id.
3. **GitHub → Settings → Secrets and variables → Actions**: samma fyra som i Nätkoll: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`. Nyckeln måste ha rollen **Admin**, annars får bygget inte signera appen. App Manager räcker inte.
4. **Actions → Inköpslista testbygge** körs vid varje push och kollar att allt kompilerar.
5. **Actions → Inköpslista till TestFlight** laddar upp appen.

## Testare i familjen

1. **App Store Connect → Användare och åtkomst → +**: bjud in personen med en begränsad roll, t.ex. Marknadsföring, och bara den här appen. Personen måste tacka ja i mejlet.
2. **Appen → TestFlight → Intern testning**: skapa en grupp med automatisk distribution och lägg till personen. Interna testare behöver ingen granskning från Apple.

Lägg aldrig e-postadresser i repot om det är publikt.

## Filer

- `www/app.js` gränssnittet, `www/lexikon.js` avdelningar, antal och rättning av handstil (tabellen `HAND` är inlärd från riktiga lappar, och rättningar i appen räknas in ovanpå), `www/rader.js` hittar papperet och de skrivna raderna och skriver rent dem före läsningen
- `native/CapacitorView.swift` tillägget `Bildlasare` (bild in, lagring), `native/Textlasning.swift` läser bilden flera gånger med olika bearbetning
- `script/setup-native.mjs` lägger in tillägg, behörighetstexter och ikon efter `npx cap add ios`
- `test/` körs med `node --test`

Kräver Node 24 (Capacitor 9).
