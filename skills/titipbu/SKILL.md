---
name: titipbu
description: Ibu PKK titip jualan lewat voice note, stok Guyub berubah, kode ambil dan rekap harian tanpa aplikasi baru.
---
# TitipBu — No App for Ibu
Use when an ibu PKK / village shop keeper sends a voice note or text to consign goods
("titip cabai dua kilo"), asks stock, pickup codes, or daily money recap.
## Workflow (tools + state, not chat only)
1. Transcribe voice note (local Whisper, free). Never guess items.
2. Run `node {baseDir}/../../src/cli.js propose "<owner>" "<transcript>"`.
3. Read the confirmation back in simple Indonesian. Wait for human YA before stock changes.
4. On YA, confirm; stock is written (Guyub outlet titipan API when outlet login available,
   local TitipBu database otherwise). Show stock changed.
5. Buyer orders produce pickup code A-01...; money is marked paid ONLY after explicit
   human approval. Owner receives 100% of consignment money.
6. Cron 20:00 WIB: run `recap`, send daily recap + low-stock reminder to ibu.
## Safety
- No stock or money change without human confirmation. Audit log every step.
- Never invent prices, buyers, or sales. Pilot data labelled as pilot.
