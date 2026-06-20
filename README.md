<div align="center">

# 🎯 SSC GD বাংলা প্রস্তুতি

**SSC GD (General Duty) পরীক্ষার সম্পূর্ণ প্রস্তুতি প্ল্যাটফর্ম — সম্পূর্ণ বাংলায়**

রিজনিং · গণিত · ইংরেজি · GK/GS — তত্ত্ব, শর্ট ট্রিকস, MCQ ও মক টেস্ট

[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb)]()
[![Backend](https://img.shields.io/badge/Backend-Node%20%2B%20Express-339933)]()
[![Database](https://img.shields.io/badge/Database-MongoDB-47A248)]()

</div>

---

## ✨ ফিচার

- **৪টি বিষয়, ৫৮টি অধ্যায়** — হুবহু SSC GD সিলেবাস অনুযায়ী
- **প্রতি অধ্যায়ে ৮টি সেকশন** — তত্ত্ব, গুরুত্বপূর্ণ সূত্র, শর্ট ট্রিকস, Previous Year Questions, MCQ Practice Set, Mock Test (টাইমার সহ), PDF Notes, ভিডিও ক্লাস
- **পূর্ণ অ্যাডমিন প্যানেল** — কনটেন্ট/অধ্যায়/কুইজ/PDF/প্রোফাইল Add·Edit·Delete
- **সরাসরি সার্ভারে PDF আপলোড** — Google Drive বা বাহ্যিক লিংক নয়
- **সার্চ · বুকমার্ক · ডার্ক মোড · ইউজার ড্যাশবোর্ড** (অগ্রগতি, নোট, স্কোর)
- **সম্পূর্ণ মোবাইল রেসপনসিভ**, বাংলা-ফার্স্ট UI

---

## 🗂️ স্ট্রাকচার

```
ssc-gd-bangla-prep/
├── client/          # Frontend — Vite + React (→ Netlify)
│   ├── src/
│   │   ├── App.jsx      # পুরো অ্যাপ
│   │   └── lib/api.js   # backend API client
│   └── ...
├── server/          # Backend — Express + MongoDB (→ Render)
│   ├── models/  routes/  middleware/  config/
│   ├── server.js  seed.js
│   └── README.md       # backend বিস্তারিত
└── DEPLOYMENT.md    # 🚀 সম্পূর্ণ deploy গাইড
```

---

## 🏃 লোকালি চালানো

### Frontend (একাই চলে — localStorage মোড)
```bash
cd client
npm install
npm run dev          # http://localhost:5173
```

### Backend (ঐচ্ছিক — full multi-user মোড)
```bash
cd server
npm install
cp .env.example .env   # MONGO_URI, JWT_SECRET দিন
npm run seed           # অ্যাডমিন + অধ্যায় তৈরি
npm run dev            # http://localhost:5000
```

---

## 🚀 Deploy

সম্পূর্ণ ধাপে ধাপে গাইড → **[DEPLOYMENT.md](./DEPLOYMENT.md)**

সংক্ষেপে: **Netlify** (frontend) + **Render** (backend) + **MongoDB Atlas** (database) — সবই ফ্রি tier-এ।

---

## 🔑 ডিফল্ট অ্যাডমিন

```
পাসওয়ার্ড: admin123
```
> প্রোফাইল ট্যাব (frontend) বা `.env` (backend) থেকে অবশ্যই পরিবর্তন করুন।

---

## 🛠️ টেক স্ট্যাক

**Frontend:** React 18, Vite, Tailwind CSS, lucide-react
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT, Multer
**Deploy:** Netlify, Render, MongoDB Atlas

---

<div align="center">

তৈরি করেছেন **AMIR HAMJA** — B.Tech in Computer Science & Engineering, Aliah University

</div>
