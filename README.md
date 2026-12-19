# Smart Lost & Found

A responsive, client-side **Lost & Found** mini web app built with **React 18 + Vite** (JavaScript), **React Router (`HashRouter`)**, and **plain CSS with CSS variables**. No backend, no external AI APIs — all data persists in the browser's `localStorage`, so it deploys cleanly as a static site on GitHub Pages, Netlify, or Vercel.

> **Live demo:** `<add-your-live-demo-url-here>`
>
> **Screenshots:** `<add-screenshots-or-gif-here>`

---

## Features

- **Report Lost or Found items** with type toggle, title, description, category, color, optional brand, photo upload (auto-compressed via Canvas to max 800px JPEG @ 0.7 quality), date, location (`city`, `area` stored under `venue` with smart `<datalist>` convergence, optional `exact spot`), reporter name, and phone number.
- **Search & Filter Browse page** — keyword search across title, description, city, area, spot, brand, and color; filters for type (All / Lost / Found), category, city, area (dynamically scoped to the selected city), status (Active / Recovered), date range, and sort (Newest / Best match potential). Collapsible filter drawer on mobile.
- **Automatic Client-Side Matching** — computes matches dynamically with `useMemo` (`useMatches` hook) without storing derived matches in `localStorage`.
- **Transparent Match Explanations** — circular SVG `MatchRing` progress indicators and an expandable **"Why this matched"** `ScoreBreakdown` on every match card.
- **Match Discovery Flows**:
  - After submitting a **Lost** report → `"Possible matches (N)"` with found items, %, and finder contact.
  - After submitting a **Found** report → `"Possible owners (N)"` with lost items, %, and owner contact.
  - **My Reports** page → match count badges and yellow **"New"** badges comparing against `seenMatches`.
  - **Item Detail** page → full metadata, ranked matches, contact button, and owner-only **Mark as recovered** / **Delete**.
- **Linked Recovery Flow** — marking an item with matches as recovered asks *"Which item was it matched with?"* and marks both reports recovered together.
- **Demo-Only Identity Switching** — full-screen white name entry page, navbar **"Viewing as: \<name\>"** dropdown with demo users (**Sumanth**, **Anjali**), plus **"Add new user"**. Contact details stay hidden on public Browse cards and appear only on Item Detail and match results.
- **Demo Guide** — click **Try demo** to walk through posting a lost item, switching to Anjali to post a matching found item, and switching back to see the **New** match badge. Includes **Clear all data** in the footer.
- **Light Theme Only** — clean white/off-white palette with amber/yellow accent (`#F5B301`) and zero emojis.
- **Mobile-First & Accessible** — responsive 1 / 2 / 3–4 column grids, bottom tab bar on mobile, >= 44px touch targets, semantic HTML, focus traps + `Esc` in modals, `aria-live` toasts, AA contrast, per-route document title/meta description, `robots.txt`, `sitemap.xml`, and `React.lazy` + `Suspense`.

---

## Matching Logic (`src/lib/matcher.js`)

The matcher consists of pure functions with zero React imports, reading all weights, thresholds, dictionaries, aliases, and stopwords from `src/config/config.js`.

### 1. Pre-Filters (`scorePair` returns `null` if any fails)
- **Opposite types required**: one item must be `lost` and the other `found`.
- **Both must be active**: items with `status: "recovered"` are excluded.
- **Same normalized city**: items in different cities never match.

### 2. Text Normalization & Synonyms
Free text is lowercased, stripped of punctuation, split into tokens, filtered against `STOPWORDS` (`the`, `a`, `near`, `at`, `lost`, `found`, `my`, `of`, `in`, `on`, `behind`, `opposite`, `outside`, etc.), lightly stemmed (`s`, `es`, `ing`), and mapped through `SYNONYMS` to canonical words:
- `earbuds / airpods / earphones / earpods / buds / headphones` → `earbuds`
- `phone / mobile / smartphone / iphone / cellphone` → `phone`
- `wallet / purse / billfold` → `wallet`
- `bag / backpack / rucksack / handbag / satchel` → `bag`
- `bottle / flask / tumbler` → `bottle`
- `keys / key / keychain / keyring` → `keys`
- `laptop / macbook` → `laptop`
- `glasses / spectacles / eyeglasses / specs` → `glasses`
- `id / idcard / card / aadhaar / licence / license` → `idcard`
- `umbrella / brolly` → `umbrella`
- `watch / smartwatch / wristwatch` → `watch`
- Colors: `grey → gray`, `navy → blue`, `maroon → red`, `tan → brown`, etc.

Additionally, `BRAND_HINTS` maps product keywords to canonical brands (e.g. `airpods / iphone / macbook / ipad → apple`, `galaxy → samsung`), so **"Apple earbuds"** matches **"AirPods"** even if one report leaves the brand input blank.

### 3. Scoring Weights (Total = 100)

| Factor | Weight | Scoring Rule |
| --- | ---: | --- |
| **Category** | 25 | Exact match = `25`, else `0` |
| **Item keywords** | 30 | Weighted Jaccard similarity of canonical tokens from `title` (weight 2) + `description` (weight 1) × `30` |
| **Color** | 15 | Same canonical color = `15`; different = `0`; missing on one report = neutral half credit (`7.5 / 15`); missing on both = excluded (`0 / 0`) |
| **Brand** | 10 | Same canonical brand (explicit or inferred via `BRAND_HINTS`) = `10`; different = `0`; missing on one report = neutral half credit (`5 / 10`); missing on both = excluded (`0 / 0`) |
| **Location** | 10 | Tiered: **City** `3` + **Area** `4` + **Exact spot** `3` |
| **Date** | 10 | Found date must be on/after lost date (else `0`); same day = `10`, linear decay to `0` over `14` days |

Final score is normalized over the applicable maximum points:
`total = Math.round((earnedPoints / applicableMaxPoints) * 100)`, where `applicableMaxPoints` is `100` minus the weights of any excluded (`Color` / `Brand`) fields. Missing data on both reports never awards free points.

### 4. Location Tiers & Date Rule
- **City (`3`)**: guaranteed `3` when pre-filter passes.
- **Area (`4`)**: exact normalized match or `VENUE_ALIASES` match (e.g. `pesu` / `pes` → `pes university`) = `4`; Levenshtein similarity ≥ `0.8` = `4`; `0.5` to `0.8` = `2`; else `0`.
- **Exact spot (`3`)**: Jaccard token overlap × `3`; either blank = `1.5`.
- **Date (`10`)**: `diffDays < 0` → `0`; `diffDays === 0` → `10`; `0 < diffDays < 14` → `10 × (1 − diffDays / 14)`; `diffDays ≥ 14` → `0`.

### 5. Match Thresholds
- **≥ 75%**: `Strong match` (green)
- **50% – 74%**: `Possible match` (amber)
- **40% – 49%**: `Weak` (gray)
- **< 40%**: hidden from match results

### 6. Worked Example (Earbuds / AirPods Test Case)
Comparing:
- **Lost**: *"Lost black Apple earbuds"* — `Electronics`, `Black`, `Apple`, `Bengaluru`, `PES University`, `Cafeteria`, `2026-12-10`
- **Found**: *"Found black AirPods near the cafeteria"* — `Electronics`, `Black`, brand blank, `Bengaluru`, `PESU`, `Cafeteria`, `2026-12-10`

Canonical tokens:
- Lost: `["black", "apple", "earbuds"]`
- Found: `["black", "earbuds", "cafeteria"]` (with `airpods → earbuds`, stopwords `lost/found/near/the` stripped)

Score breakdown:
- **Category**: `25 / 25` (both `Electronics`)
- **Keywords**: `15 / 30` (weighted Jaccard `2 / 4 = 50%`)
- **Color**: `15 / 15` (both `black`)
- **Brand**: `10 / 10` (`airpods` inferred as `apple` via `BRAND_HINTS`)
- **Location**: `10 / 10` (`city 3` + `area alias PESU → pes university 4` + `exact spot 3`)
- **Date**: `10 / 10` (same day)
- **Total**: **`85 / 100` (`Strong match`)**

*(With shared description text such as "Black charging case near the cafeteria tables", the seeded demo pair scores **90%** even 1 day apart.)*

---

## How to Tweak Weights & Dictionaries

Open [`src/config/config.js`](src/config/config.js):
- Edit `WEIGHTS` (keep the sum equal to **100**; verified by `src/lib/matcher.test.js`).
- Adjust `MATCH_THRESHOLDS` (`strong`, `possible`, `weak`, `minDisplay`).
- Extend `SYNONYMS`, `BRAND_HINTS`, `VENUE_ALIASES`, or `STOPWORDS` to fit your campus, metro network, or community.
- Update `IMAGE_CONFIG` to change upload limits (`maxUploadBytes`), compression width (`maxWidth`), or JPEG quality.

---

## Tech Stack & Running Locally

- **Frontend**: React 18, Vite 5, React Router 6 (`HashRouter`)
- **Styling**: Plain CSS with CSS custom properties (no UI libraries)
- **Testing**: Vitest 2

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Production build to dist/
npm run preview  # Preview production build locally
npm test         # Run Vitest unit tests (matcher.test.js)
```

> **Windows note:** `package.json` invokes `node node_modules/...` directly so `&` in directory names (like `lost & found`) doesn't break `cmd.exe`, and overrides `rollup` with `@rollup/wasm-node` so Vite and Vitest run cleanly even when Windows Application Control blocks native `.node` addons.

### Storage & Security Notes
- Data is stored per-browser in `localStorage` under keys: `items`, `currentUser`, `users`, `seenMatches`, `theme`.
- Most browsers limit `localStorage` to roughly **5 MB** per origin. Uploaded photos are resized/compressed to keep usage low, and quota errors are caught gracefully with a toast notification.
- **Demo-only identity:** There are no passwords, tokens, or real authentication. Anyone using the same browser can switch users via the dropdown.

---

## Future Improvements

1. **Cross-device sync** with Firebase Firestore or Supabase instead of browser-only `localStorage`.
2. **Real authentication** (OAuth / magic links / campus SSO) and verified ownership checks.
3. **Interactive map & geo matching** using Leaflet / OpenStreetMap with Haversine distance decay.
4. **Visual similarity search** using lightweight on-device embeddings or image fingerprinting.
5. **Notifications** (email, SMS, or web push) when a high-confidence match is posted.

---

## Deployment

### GitHub Pages
1. In `vite.config.js`, `base` reads `process.env.VITE_BASE || './'`.
2. For a project site (e.g. `https://<user>.github.io/<repo>/`), build with:
   ```bash
   VITE_BASE=/<repo>/ npm run build
   ```
   *(Or deploy `dist/` directly via GitHub Actions `actions/upload-pages-artifact` + `actions/deploy-pages`, or `gh-pages -d dist`.)*
3. Because the app uses `HashRouter`, refreshing or sharing deep links like `/#/item/seed_earbuds_lost` works out of the box without server rewrite rules.

### Netlify / Vercel
- **Build command**: `npm run build`
- **Publish / Output directory**: `dist`
- No special SPA rewrite rules needed thanks to `HashRouter` and relative `base: './'`.
