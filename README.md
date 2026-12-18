# Basketball Stat Tracker

An iPhone-first, installable Progressive Web App for tracking your team's basketball statistics.

## Project principles
- Independent from FamilyHub and the HP home server.
- Mobile-first interface, with iPad and desktop support.
- Offline-capable game stat entry.
- Permanent roster and reusable game history.
- Individual stat events with timestamps for undo and correction.

## Current status
Initial project scaffold. The first milestone is the offline-first app shell and local game tracking. Cloud synchronization and independent public hosting will be added as a separate deployment milestone.

## Planned stack
- Vanilla HTML, CSS, and JavaScript
- IndexedDB for reliable on-device data storage
- PWA service worker for offline app loading
- Hosted sync/API service in a later milestone

## Run locally
Serve this directory with any static web server. For example:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.
