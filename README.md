# TitipBu — No App for Ibu 🇮🇩
**My mother runs a village shop by voice note. No app. No spreadsheet.**
Ibu PKK cukup kirim voice note: *"Titip cabai dua kilo, telur sepuluh."*
OpenClaw mentranskrip, meminta konfirmasi satu kata, stok Guyub berubah,
pembeli dapat kode ambil, rekap uang harian terkirim. Pemilik titipan terima 100%.
- Live shop: https://guyub.lelampah.my.id (Guyub warung sayur Nyukupi Farms, 12 outlet dusun)
- Track: All I Want for Clawmas — OpenClaw Challenge Round 2
## Demo 30 detik
```bash
node src/cli.js demo
npm test
```
## Install OpenClaw skill (3 langkah)
1. Salin `skills/titipbu` ke `~/.openclaw/workspace/skills/`
2. `openclaw skills list` — pastikan `titipbu` muncul
3. Kirim voice note ke agen: "Titip cabai dua kilo harga empat puluh ribu"
## Arsitektur
Voice note -> Whisper lokal (gratis) -> parser Bahasa Indonesia (`src/titipbu.js`)
-> konfirmasi manusia -> stok titipan (database + API Guyub `/api/outlet/titipan`)
-> order + kode ambil A-01 -> persetujuan uang manusia -> cron rekap 20.00 WIB.
Audit log anti order fiktif. Pasar: ibu PKK & warung dusun Indonesia yang gaptek aplikasi.
