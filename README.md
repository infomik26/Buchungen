# Gripsholm Buchungen

Buchungs-App für das Ferienhaus Gripsholm, für iPhone und iPad.

## Hochladen

1. ZIP-Datei entpacken (auf dem iPhone in „Dateien“ antippen).
2. Auf GitHub ein neues Repository anlegen, „Add file“ und „Upload files“ wählen und **alle entpackten Dateien** hochladen, nicht die ZIP-Datei selbst. Mit „Commit changes“ speichern.
3. Unter „Settings“ und „Pages“ bei „Branch“ `main` und `/ (root)` wählen und speichern. Nach ein bis zwei Minuten steht dort die Internetadresse.
4. Die Adresse in Safari öffnen, auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen. Die App danach immer über dieses Symbol öffnen.

## Konto und Daten

- Die App öffnet sich erst nach der Anmeldung. Konten werden in der Firebase-Konsole unter „Authentication“ und „Users“ angelegt.
- Alle Buchungen liegen in Firebase (Cloud Firestore), nicht auf GitHub. Zugriff haben nur die Konten, die in den Firestore-Regeln stehen.
- Der `apiKey` in `firebase.js` ist nicht geheim. Er bezeichnet nur das Projekt. Geschützt sind die Daten durch Anmeldung und Regeln.
- Direktes Senden über Gmail: Die Google-Client-ID trägst du in der App unter „Optionen“ ein. Im Google-Projekt muss die Gmail API eingeschaltet sein. Die App darf nur senden, nicht lesen.
- **Sicherungsdateien nie hier hochladen.** Sie enthalten Gästedaten.

## Aktualisieren

Neue Dateien über die alten hochladen. Die gespeicherten Daten bleiben erhalten.

Ortsverzeichnis: GeoNames, CC BY 4.0. PDF: jsPDF, jsPDF-AutoTable (MIT), PDF.js (Apache 2.0), qrcode-generator (MIT). Anmeldung und Speicher: Firebase JavaScript SDK (Apache 2.0). Schrift: Liberation Sans (SIL OFL 1.1).
