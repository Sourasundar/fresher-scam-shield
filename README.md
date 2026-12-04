# Fresher Scam Shield 🛡️

**Fresher Scam Shield** is a mobile-first, zero-budget web application built for college students and freshers in India. It provides instant Trust Scoring, red-flag analysis, and community-verified alerts to protect students from fake internships (demanding ₹500–₹2,000 for certificates), work-from-home Telegram task scams, and fraudulent job offers.

---

## 🌟 Core Features

### 1. Message, Offer Letter, URL & Screenshot (OCR) Scanner (`/`)
* **Multi-Mode Input:**
  * **Paste Message / Offer Letter:** Analyze WhatsApp messages, emails, or offer letter text directly.
  * **Check URL / Email:** Inspect suspicious links, URL shorteners, free subdomains, and HR email domains.
  * **Screenshot Upload (OCR):** Built-in browser OCR (`tesseract.js`) extracts text from WhatsApp/offer-letter screenshots and scans it automatically.
* **3 One-Click Demo Samples:** *Test Fake Internship*, *Test Telegram Task Scam*, and *Test Legit Offer*.
* **Bilingual Toggle (`EN` / `বাংলা`):** Switch the entire interface and analysis results between English and Bengali.
* **Hybrid Detection Engine (`src/utils/scamEngine.js`):**
  * **Layer 1 (100% Free Built-in JS Rule Engine):** Starts at `100` and deducts points for upfront fees/UPI demands (`-40`), free personal HR emails (`-25`), WhatsApp/Telegram-only channels (`-20`), unrealistic promises & urgency (`-15`), and suspicious/shortened/non-HTTPS links (`-15`).
  * **Layer 2 (Optional Google Gemini AI):** When `VITE_GEMINI_API_KEY` is configured in `.env`, enriches the verdict with contextual explanation and next steps. Gracefully falls back to the Rule Engine if omitted.
* **Highlighted Risky Words & Quick Actions:** Highlights matched scam phrases, provides **WhatsApp** & **LinkedIn** warning share buttons, and 1-click auto-fills the community report form.

### 2. Live Scam Radar & Company Quick-Check (`/`)
* **Immediate Live Stats:** Real-time metrics from the database (*Total Scans*, *High Risk Flagged*, *Verified Scams*, *Student Upvotes*) and a dynamic *Recent Scores* chart.
* **Company & Domain Quick-Check:** Searches `scam_reports` by `normalizedName`, email, or URL, and inspects HTTPS/shortener/free-builder status.
* **Official MCA Verification Guide:** Direct link and 3-step guide to verify company CIN/LLPIN on India's Ministry of Corporate Affairs (MCA) portal.

### 3. Community Scam Board, My Reports & Admin Moderation (`/directory`, `/report`, `/my-reports`, `/admin`)
* **Verified Community Scam Board (`/directory`):** Displays only `status === "verified"` reports with search, category filters, single-upvote-per-user confirmation, and a **Trusted Portals Whitelist** (*AICTE Internship*, *NAPS India*, *Internshala*).
* **Submit Scam Report (`/report`):** Google Sign-In protected form that saves submissions as `status: "pending"`.
* **My Reports Tracker (`/my-reports`):** Signed-in users can track whether their submitted reports are `Pending Review`, `Verified`, or `Rejected`.
* **Protected Admin Dashboard (`/admin`):** Visible only to `VITE_ADMIN_EMAIL`; includes live stats, 1-click **Approve / Reject**, and a **1-click Sample Demo Report Seeder**.

---

## 🏗️ Architecture (MongoDB Migration Ready)

1. **Repository / Service Layer Pattern:** React components never call Firestore (`getDocs`, `addDoc`, `updateDoc`) directly. All data logic lives in `src/services/` (`authService.js`, `reportService.js`, `scanService.js`, `aiService.js`).
2. **Flat Collections:** Uses 3 flat collections (`scam_reports`, `scan_logs`, `users`) with zero nested sub-collections for 1:1 migration to **Node.js + Express + MongoDB**.
3. **Zero-Config Demo Mode:** Runs seamlessly on `localStorage` seed data (`src/utils/seedData.js`) when `.env` Firebase keys are absent.

---

## 💻 Tech Stack

* **Frontend:** React 18+, Vite, React Router DOM, Tailwind CSS (Light & Dark Mode)
* **Icons & Notifications:** Lucide React, React Hot Toast
* **OCR:** Tesseract.js (Client-side)
* **Backend / Auth (Current):** Firebase Firestore & Firebase Authentication (Spark Free Plan)
* **Optional AI:** Google Gemini API (`gemini-2.0-flash`, Free Tier)
* **Hosting:** Vercel (`vercel.json`) & Firebase Hosting (`firebase.json`)

---

## 🚀 Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
copy .env.example .env

# 3. Start local dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🔒 Firebase Setup & Firestore Rules Deployment

1. Create a free Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication → Sign-in method → Google**.
3. Create a **Cloud Firestore** database in production mode.
4. Copy your Web App config into `.env` (see `.env.example`) and set `VITE_ADMIN_EMAIL`.
5. Update `isAdmin()` in `firestore.rules` (or in Firebase Console → Firestore → Rules) with your admin email and publish:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

---

## 🌐 Vercel Deployment

1. Push the repository to GitHub.
2. Import the project in [vercel.com](https://vercel.com) (Framework Preset: **Vite**).
3. Add your `VITE_*` environment variables under **Settings → Environment Variables**.
4. Deploy and add your live `*.vercel.app` domain to **Firebase Console → Authentication → Settings → Authorized domains**.

---

## 🗺️ Upcoming Roadmap

- [ ] **UPI ID & Phone Number Checker:** Dedicated search and reporting filter for scammer UPI IDs and WhatsApp numbers.
- [ ] **Scam Awareness Quiz:** Interactive 5-question quiz to help students spot fake offers.

---

## ⚖️ Legal Disclaimer

> **Disclaimer:** Fresher Scam Shield provides preliminary warnings based on community reports and automated pattern analysis. This is not a legal verdict or government verification. Always verify a company independently before making any payment.
>
> To report cyber fraud in India, call **1930** or visit [cybercrime.gov.in](https://cybercrime.gov.in).
