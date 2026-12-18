# Basketball Stat Tracker

An iPhone-first, installable Progressive Web App for tracking your team's basketball statistics.

## Project principles
- Independent from FamilyHub and the HP home server.
- Mobile-first interface, with iPad and desktop support.
- Offline-capable game stat entry.
- Permanent roster and reusable game history.
- Individual stat events with timestamps for undo and correction.

## Current status
The app shell is deployed as a static PWA. It stores game data locally in IndexedDB and can back up/restore the complete tracker state to a separate Supabase project in US East (Ohio) after the user signs in.

## Planned stack
- Vanilla HTML, CSS, and JavaScript
- IndexedDB for reliable on-device data storage
- PWA service worker for offline app loading
- Supabase Auth + private per-user JSON backup with Row Level Security (US East, Ohio)\n- GitHub Pages for independent static hosting

## Run locally
Serve this directory with any static web server. For example:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.
