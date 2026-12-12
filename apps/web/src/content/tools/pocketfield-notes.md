---
title: "PocketField: a notebook beyond the network"
description: "An English and Vietnamese field notebook with local storage, checklists, search, portable backups, and offline use after the first load."
published: "2026-12-12"
updated: "2026-12-12"
authors:
  - name: Project Longtail
summary:
  - "PocketField keeps field notes and supply checklists on the device in English or Vietnamese."
  - "After its first successful online load, its service worker caches the app for offline use on supported browsers."
  - "JSON backups support transfer between devices; no account, model API, or cloud database is required."
status: working-prototype
tags: [offline, Vietnamese, fieldwork, local-first]
version: "0.1.0"
languages: [en, vi]
offline: true
appUrl: /field/
citations:
  - id: source
    title: PocketField source and operating instructions
    url: https://github.com/streamentry/ProjectLongtail/tree/main/tracks/02-pocketfield
    accessed: "2026-12-12"
limitations:
  - "Browser storage can be cleared or evicted. Keep exported backups of notes that matter."
  - "The first visit needs a connection. Offline caching requires HTTPS or localhost and a supported browser."
  - "Data is not encrypted by this application. Do not use it for sensitive patient records."
  - "Automated browser checks are not a substitute for field testing with intended users."
---

## Designed for a small, real task

A field visit should not depend on a login screen or a stable signal. PocketField is a simple place to capture observations and track supplies. Open it while connected, confirm that offline preparation has completed, and then carry on without a network.

## Start a visit

1. Open the app using the **Launch tool** link.
2. Choose English or Tiếng Việt.
3. Add a note or a checklist item.
4. Search and filter your entries as the visit progresses.
5. Export a JSON backup before changing devices or clearing browser data.

The app does not send your entries to Project Longtail. Its code and assets are downloaded from the site; the notes themselves stay in your browser. An exported file leaves that boundary, so choose where you store or share it.

## Backup and transfer

JSON is the round-trip format: export it from one browser and import it into another. Import validates records before changing stored data. CSV is a readable table for spreadsheets, not the full restoration format. Spreadsheet formula prefixes are escaped in the export.

Offline operation and durable storage are separate properties. A cached app can open while the browser's saved records have been cleared. Keep backups and verify that a restored file contains the expected entries.

## Verify before relying on it

Create a small test note, export a backup, reload with the network disabled, and check that the note remains editable. Then restore the backup in a second browser profile. This provides direct evidence for your device and browser, including private-browsing or storage restrictions.

## Methodology and limitations

PocketField is a working prototype. The release includes automated checks for its data helpers and a browser workflow covering persistence, import/export, and offline use. It has not yet been observed in a real field deployment. A useful next evaluation is one complete visit with five intended users: record failures, time lost, and whether the tool is used again without prompting.
