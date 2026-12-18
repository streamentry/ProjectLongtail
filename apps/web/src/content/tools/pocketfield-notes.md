---
title: "PocketField — Offline field notes and supply checklists"
description: "Keep notes and track supplies in English or Vietnamese without an account. Set up offline access and learn how to back up your fieldbook."
published: "2026-12-12"
updated: "2026-12-18"
authors:
  - name: Project Longtail
summary:
  - "PocketField keeps field notes and supply checklists on the device in English or Vietnamese."
  - "After its first successful online load, its service worker caches the app for offline use on supported browsers."
  - "JSON backups support transfer between devices; no account, model API, or cloud database is required."
status: working-prototype
tags: [offline, Vietnamese, fieldwork, local-first, "sổ tay thực địa", "ghi chú ngoại tuyến", "vật dụng"]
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

## Start a visit

1. Select **Open PocketField** while online. Wait for **Offline ready** and bookmark the fieldbook.
2. Choose **Note** or **Supply**. Try adding six bottles of water and select **Save**.
3. Disconnect, reopen the fieldbook and search for the item. Check it off and use **To collect** to see what's missing.

The app does not send your entries to Project Longtail. Its code and assets are downloaded from the site; the notes themselves stay in your browser. An exported file leaves that boundary, so choose where you store or share it.

## Backup and transfer

Under **Backups**, choose **Back up JSON**. In a second browser choose **Import JSON**, check the counts, then confirm the merge. Verify the restored entries before clearing the original browser. Use CSV for spreadsheets. Only JSON restores the fieldbook.

The fieldbook holds up to 1,000 entries or 2 MB. A cached app can open even if the browser has cleared its records. Test offline editing and backup recovery on your own device before relying on it.

## Methodology and limitations

PocketField is a working prototype. The release includes automated checks for its data helpers and a browser workflow covering persistence, import/export, and offline use. It has not yet been observed in a real field deployment. A useful next evaluation is one complete visit with five intended users: record failures, time lost, and whether the tool is used again without prompting.
