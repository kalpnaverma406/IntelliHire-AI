# IntelliHire AI - fixes and how to run

## Run locally
Open two terminals.

    # Terminal 1 - backend (http://localhost:8000)
    cd server
    npm install
    npm run dev

    # Terminal 2 - frontend (http://localhost:5173)
    cd client
    npm install
    npm run dev

Then open http://localhost:5173 (use `localhost`, not 127.0.0.1, unless you also add it in Firebase).

## One-time Firebase check
Firebase Console -> Authentication -> Sign-in method: Google must be Enabled.
Authentication -> Settings -> Authorized domains: `localhost` and your deployed client domain must be listed.

## MongoDB error "querySrv ENOTFOUND _mongodb._tcp.cluster0..."
This means your PC could not resolve the Atlas address (DNS), not a code bug. The server now retries
automatically with public DNS (8.8.8.8 / 1.1.1.1). If it still fails:
1. Atlas -> Database: make sure the cluster is not "Paused" (free clusters pause; click Resume).
2. Atlas -> Network Access: add your current IP (or 0.0.0.0/0 for testing).
3. Turn off VPN / change PC DNS to 8.8.8.8, or paste Atlas's *standard* (non-srv) connection string into MONGODB_URL.

## Deploying (Render)
- Server env: NODE_ENV=production, CLIENT_URLS=https://<your-client>.onrender.com, JWT_SECRET, MONGODB_URL, OPENROUTER_API_KEY, FIREBASE_PROJECT_ID
- Client env: VITE_SERVER_URL=https://<your-server>.onrender.com, VITE_FIREBASE_APIKEY

## What changed
Frontend (client/)
- components/AuthModel.jsx   - fixed `insert-0` typo -> `inset-0`; now a portal-based, truly centered dialog (Esc / backdrop / X to close, scroll lock, mobile safe)
- components/Navbar.jsx      - used to render the login card *inline beside the navbar* (cause of the side popup and the stretched navbar/logo); now opens AuthModel. Closes user menu on outside click, signs out of Firebase on logout
- components/Logo.jsx (new)  - one fixed-size brand mark used by Navbar, login card and footer
- components/footer.jsx      - uses Logo, tighter spacing
- pages/Auth.jsx             - rewritten flow: popup -> Firebase ID token -> backend verifies token -> user stored -> modal closes / /auth redirects to Home. Loading state and clear error messages (popup closed, popup blocked, unauthorized domain, network, server down). No longer wipes user state on error. Fixed stray `:` in className
- config.js (new)            - single ServerUrl (VITE_SERVER_URL, default http://localhost:8000). App.jsx, Step1SetUp, Step2Interview, History, Report all use it (Step1 was hard-coded to localhost while the rest used the Render URL)
- App.jsx                    - uses config, 401 on first load is no longer logged as an error
- pages/Home.jsx             - responsive spacing/type, fixed `intial`, `font-semobold`, `border-gray-2` typos, no sideways overflow from rotated cards, equal-height step cards
- pages/InterviewHistory.jsx - fixed `max-w[90%]`, responsive title, "2 years · Technical" label, empty state
- pages/InterviewReport.jsx  - `min-f-screen` typo, effect dependency
- components/Step1SetUp.jsx  - mobile padding, unused import removed
- components/Step2Interview.jsx - restored missing `maleVideo` import (crash when a male voice was chosen), `w-ful`, `bg-emarald-50` typos, stat labels stacked under numbers
- components/Step3Report.jsx - useNavigate was called after an early return (hooks-order bug), `bg-gray-250`, `font-semobold`, progress colour `10b981` -> `#10b981`
- components/Timer.jsx       - progress colour `#10b981`
- vite.config.js             - COOP header value corrected to `same-origin-allow-popups`
- public/favicon.svg (new) + index.html - browser-tab icon is now the black robot logo (was the stock resume illustration)
- .env / .env.example        - added VITE_SERVER_URL

Backend (server/)
- controllers/auth.controller.js - now verifies the Firebase ID token (firebase-admin) instead of trusting an email sent by the browser (anyone could previously log in as any email)
- config/firebaseAdmin.js (new), config/cookie.js (new) - cookie is `secure/sameSite=none` only in production, `lax` locally (previous settings made the cookie unreliable on http://localhost)
- middlewares/isAuth.js     - returns 401 (was 400/500), no cookie logging
- index.js                  - CORS allows localhost:5173 + CLIENT_URLS (previously only the Render client, so local login was blocked); fallback port 6000 -> 8000 (6000 is blocked by browsers)
- config/connectDb.js       - DNS retry + readable troubleshooting message
- package.json              - added firebase-admin (run `npm install`)
- .env / .env.example       - added CLIENT_URLS, FIREBASE_PROJECT_ID, NODE_ENV
