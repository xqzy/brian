# Brian — Home Rhythm

**Brian** is a calm, self-hosted household task planner designed for couples, styled with an **anthroposophic / Waldorf seasonal aesthetic** (*lazure* color washes, organic forms, and bespoke Steiner-inspired seasonal watercolor illustrations for Spring, Summer, Autumn, and Winter).

## Features

- **Periodic & One-off Tasks:**
  - **Calendar schedules:** Daily, weekly (choose exact weekdays), monthly (choose day of month), quarterly (choose month of quarter + day), and yearly (choose month + day).
  - **After-completion schedules:** Repeat *X days / weeks / months* after the task was actually finished.
  - **One-off tasks:** With an optional planned date.
  - Missed tasks stay gently visible until completed, snoozed, or skipped.
- **Spaces / Groups:** Organize tasks into single-level spaces (e.g., Kitchen, Living Room, Bathroom, Garden) with calm visual rhythm bars.
- **Subtasks & Notes:** Interactive step-by-step checklists that automatically reset for each new periodic cycle.
- **Who Did What:** Frictionless profile picker (no passwords needed on your LAN), 1-tap completion, log on behalf of your partner, filterable completion log, 30/90-day overview, and undo.
- **Vacation Mode:** Pause reminders while away and gently shift due dates forward when you return home.
- **Bilingual (EN / NL):** Instant toggle between English and Dutch.
- **Automatic Seasonal Theme:** Colors and bespoke Steiner-inspired watercolor artwork automatically shift with the seasons.
- **Weekly Anthroposophic Reflections:** 53 authentic quotes from Rudolf Steiner and anthroposophic authorities (1 fresh quote each week, never repeating within a calendar year), in both English and Dutch.
- **Steiner / Waldorf Festivals (*Jaarfeesten*):** All 23 fixed and movable annual festivals (Easter, Ascension, Whitsun, St. John's, Michaelmas, Martinmas, Advent Sundays, Christmas & Twelve Holy Nights, Epiphany, Candlemas, etc.) highlighted directly in the Calendar view.
- **Mobile-first & PWA-ready:** Installable onto your iPhone or Android home screen over Wi-Fi.

---

## 1. Test Locally on Your Mac (Docker)

Make sure Docker Desktop (or OrbStack/Colima) is running on your Mac, then run:

```bash
docker compose -f docker-compose.local.yml up --build
```

Open **http://localhost:3000** in your browser (or open it on your phone if you want to test mobile layout, or use Chrome/Safari responsive mode). Your local test database is stored in `./data-local/brian.db`.

To stop the local test container:

```bash
docker compose -f docker-compose.local.yml down
```

---

## 2. Publish the Container on GitHub (GHCR)

This repository includes a GitHub Actions workflow (`.github/workflows/docker-publish.yml`) that automatically runs tests and builds a multi-architecture Docker image for both:
- **`linux/amd64`** (Synology DS920+)
- **`linux/arm64`** (Apple Silicon Mac)

### Steps:
1. Create a new GitHub repository named **`brian`** (public or private).
2. Push this folder to GitHub:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit: Brian household rhythm planner"
   git remote add origin https://github.com/xqzy/brian.git
   git push -u origin main
   ```
3. Wait ~2 minutes for the **Build and Publish Brian Docker Image** action in the **Actions** tab to finish.
4. Go to your repository's **Packages** section on GitHub (`ghcr.io/xqzy/brian`):
   - If you want Synology to pull without logging into GHCR, set package visibility to **Public** (the package only contains the app code & artwork — never your household data).
   - Or keep it Private and sign into `ghcr.io` with a GitHub Personal Access Token (`read:packages`) in Synology Container Manager.

---

## 3. Deploy on Synology DS920+ (Home Network Only)

1. In DSM **File Station**, create the folder `/volume1/docker/brian/data`.
2. Open **Container Manager** → **Project** → **Create**.
3. Paste the contents of [`docker-compose.yml`](./docker-compose.yml) (replacing `<your-github-username>` with your lowercase GitHub username) and start the project.
4. Access Brian from any phone or computer on your home Wi-Fi at:
   ```
   http://<your-synology-lan-ip>:3000
   ```
   *(Because port `3000` is not forwarded on your router, Brian stays strictly inside your home network.)*
5. **Add to Phone Home Screen:**
   - **iPhone (Safari):** Open `http://<synology-ip>:3000` → tap **Share** → **Add to Home Screen**.
   - **Android (Chrome):** Open `http://<synology-ip>:3000` → tap **Menu (⋮)** → **Add to Home screen / Install app**.
6. **Backups:** All household data lives in a single SQLite file at `/volume1/docker/brian/data/brian.db`, which is automatically covered by Synology Hyper Backup or Synology Drive.
