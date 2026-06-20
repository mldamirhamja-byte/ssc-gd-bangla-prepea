# 🚀 সম্পূর্ণ Deployment গাইড — Netlify + Render + MongoDB Atlas

এই গাইডে ধাপে ধাপে দেখানো হলো কীভাবে **SSC GD বাংলা প্রস্তুতি** সাইটটি
সম্পূর্ণ ফ্রিতে লাইভ করবেন:

| অংশ | পরিষেবা | কাজ |
|-----|---------|-----|
| ডেটাবেস | **MongoDB Atlas** | সব ডেটা সংরক্ষণ |
| Backend (API) | **Render** | Express সার্ভার + PDF স্টোরেজ |
| Frontend | **Netlify** | React সাইট |
| কোড | **GitHub** | দুই অংশের সোর্স কোড |

> 💡 **দুটি মোড আছে:**
> - **মোড A (সহজ):** শুধু Netlify-তে frontend deploy করুন → সাইট সাথে সাথে চলবে, ডেটা ব্রাউজারে (localStorage) থাকবে। Backend/Atlas লাগবে না। দ্রুত ডেমোর জন্য আদর্শ।
> - **মোড B (পূর্ণ):** তিনটিই deploy করুন → সব ইউজারের জন্য একই কনটেন্ট, সার্ভারে PDF, একাধিক ইউজার। নিচের পুরো গাইড মোড B-এর জন্য।

---

## ০. GitHub-এ Push করা

```bash
# প্রজেক্ট ফোল্ডারে গিয়ে
cd ssc-gd-bangla-prep

git init
git add .
git commit -m "Initial commit: SSC GD বাংলা প্রস্তুতি (client + server)"

# GitHub-এ একটি নতুন (খালি) repo বানান, তারপর:
git branch -M main
git remote add origin https://github.com/<your-username>/ssc-gd-bangla-prep.git
git push -u origin main
```

**repo স্ট্রাকচার:**
```
ssc-gd-bangla-prep/
├── client/      → Netlify-তে যাবে (Vite + React)
└── server/      → Render-এ যাবে (Express + MongoDB)
```

> `.gitignore` আগে থেকেই সেট করা — `node_modules`, `.env`, `dist`, আপলোড করা PDF Git-এ যাবে না।

---

## ১. MongoDB Atlas (ডেটাবেস)

1. [mongodb.com/atlas](https://www.mongodb.com/atlas) → **Sign up** (ফ্রি)।
2. **Build a Database** → **M0 (FREE)** প্ল্যান বেছে নিন → region (যেমন Mumbai `ap-south-1`) → **Create**।
3. **Database Access** → **Add New Database User**:
   - Username: `sscgd_admin`
   - Password: একটি শক্তিশালী পাসওয়ার্ড দিন (**কপি করে রাখুন**)
   - Role: **Read and write to any database** → **Add User**।
4. **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`) → **Confirm**।
   *(Render-এর IP পরিবর্তনশীল, তাই এটি দরকার।)*
5. **Database** → **Connect** → **Drivers** → connection string কপি করুন। দেখতে এমন:
   ```
   mongodb+srv://sscgd_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. এতে `<password>` জায়গায় আসল পাসওয়ার্ড বসান এবং `.net/` ও `?`-এর মাঝে ডেটাবেস নাম যোগ করুন:
   ```
   mongodb+srv://sscgd_admin:আসল_পাসওয়ার্ড@cluster0.xxxxx.mongodb.net/ssc_gd_bangla?retryWrites=true&w=majority
   ```
   এই পুরো স্ট্রিংটি পরে Render-এ `MONGO_URI` হিসেবে লাগবে।

---

## ২. Render (Backend API)

1. [render.com](https://render.com) → GitHub দিয়ে **Sign up** → repo অ্যাক্সেস দিন।
2. Dashboard → **New +** → **Web Service** → আপনার `ssc-gd-bangla-prep` repo বেছে নিন।
3. সেটিংস:
   | ফিল্ড | মান |
   |-------|-----|
   | **Name** | `ssc-gd-api` (যেকোনো) |
   | **Root Directory** | `server` |
   | **Runtime** | Node |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance Type** | Free |
4. **Environment Variables** (Advanced → Add Environment Variable):
   | Key | Value |
   |-----|-------|
   | `MONGO_URI` | Atlas থেকে পাওয়া পূর্ণ connection string |
   | `JWT_SECRET` | লম্বা র‍্যান্ডম স্ট্রিং (নিজে বানান) |
   | `ADMIN_EMAIL` | `admin@sscgd.com` |
   | `ADMIN_PASSWORD` | আপনার পছন্দের অ্যাডমিন পাসওয়ার্ড |
   | `CLIENT_URL` | আপাতত `*` (Netlify URL পেলে বদলাবেন) |
5. **(গুরুত্বপূর্ণ) PDF স্থায়ী রাখতে Disk যোগ করুন:**
   Advanced → **Add Disk** →
   - Name: `uploads`
   - Mount Path: `/opt/render/project/src/server/uploads`
   - Size: 1 GB
   *(Disk ছাড়া প্রতিবার redeploy-এ আপলোড করা PDF মুছে যাবে।)*
6. **Create Web Service** → বিল্ড শেষ হলে একটি URL পাবেন, যেমন:
   `https://ssc-gd-api.onrender.com`
7. চেক করুন: ব্রাউজারে `https://ssc-gd-api.onrender.com/api/health` → `{"status":"ok",...}` দেখাবে।

### অ্যাডমিন ও অধ্যায় seed করা (একবার)
Render Dashboard → আপনার সার্ভিস → **Shell** ট্যাব → চালান:
```bash
npm run seed
```
এতে অ্যাডমিন অ্যাকাউন্ট ও ৫৮টি অধ্যায় ডেটাবেসে তৈরি হবে।

> ⚠️ Render ফ্রি প্ল্যানে সার্ভার ১৫ মিনিট নিষ্ক্রিয় থাকলে "ঘুমিয়ে" যায়; পরের রিকোয়েস্টে জাগতে ৩০–৫০ সেকেন্ড লাগে। এটি স্বাভাবিক।

---

## ৩. Netlify (Frontend)

1. [netlify.com](https://www.netlify.com) → GitHub দিয়ে **Sign up**।
2. **Add new site** → **Import an existing project** → GitHub → `ssc-gd-bangla-prep` repo।
3. বিল্ড সেটিংস:
   | ফিল্ড | মান |
   |-------|-----|
   | **Base directory** | `client` |
   | **Build command** | `npm run build` |
   | **Publish directory** | `client/dist` |
4. **(মোড B হলে)** **Environment variables** → **Add a variable**:
   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://ssc-gd-api.onrender.com/api` |
5. **Deploy site** → কয়েক মিনিটে লাইভ URL পাবেন, যেমন:
   `https://ssc-gd-bangla.netlify.app`
   *(Site settings → Domain → নাম পরিবর্তন করতে পারেন।)*

---

## ৪. দুই অংশ যুক্ত করা (CORS)

Netlify URL পাওয়ার পর, Render-এ ফিরে যান:
1. Render → সার্ভিস → **Environment** → `CLIENT_URL` এডিট করে Netlify-এর আসল URL দিন:
   ```
   CLIENT_URL = https://ssc-gd-bangla.netlify.app
   ```
2. **Save** → সার্ভার নিজে থেকে redeploy হবে। এখন শুধু আপনার সাইট থেকেই API কল গ্রহণ করবে (নিরাপদ)।

> **মনে রাখবেন:** মোড B সম্পূর্ণরূপে চালু করতে App.jsx-এর `store` helper-কে `src/lib/api.js`-এর কলগুলো দিয়ে যুক্ত করতে হবে (ডেটার শেপ frontend ও backend-এ সামান্য আলাদা)। `api.js`-এ সব এন্ডপয়েন্ট রেডি আছে। শুধু Netlify-তে দ্রুত লাইভ চাইলে মোড A-তেই সাইট পুরোপুরি কাজ করে।

---

## ৫. Deploy-পরবর্তী চেকলিস্ট

- [ ] `https://your-api.onrender.com/api/health` → ok দেখাচ্ছে
- [ ] Render Shell-এ `npm run seed` চালানো হয়েছে
- [ ] Netlify সাইট লোড হচ্ছে, বাংলা ফন্ট ও লোগো ঠিক আছে
- [ ] ডার্ক মোড, সার্চ, অধ্যায়, MCQ, মক টেস্ট কাজ করছে
- [ ] অ্যাডমিন প্যানেল খুলছে (পাসওয়ার্ড: যা `.env`-এ দিয়েছেন)
- [ ] `JWT_SECRET` ও `ADMIN_PASSWORD` ডিফল্ট থেকে পরিবর্তন করা হয়েছে
- [ ] Atlas Network Access-এ `0.0.0.0/0` যোগ করা আছে
- [ ] Render-এ persistent **Disk** যোগ করা আছে (PDF-এর জন্য)

---

## ৬. ভবিষ্যতে আপডেট

যেকোনো পরিবর্তনের পর শুধু:
```bash
git add .
git commit -m "আপডেট: ..."
git push
```
Render ও Netlify দুটোই স্বয়ংক্রিয়ভাবে নতুন কোড deploy করবে (auto-deploy on push)।

---

## সাধারণ সমস্যা ও সমাধান

| সমস্যা | সমাধান |
|--------|--------|
| Netlify বিল্ড ব্যর্থ | Base directory `client` ও publish `client/dist` ঠিক আছে কিনা দেখুন |
| API কল-এ CORS এরর | Render-এ `CLIENT_URL` সঠিক Netlify URL কিনা যাচাই করুন |
| MongoDB কানেক্ট হচ্ছে না | `MONGO_URI`-তে পাসওয়ার্ড ও ডেটাবেস নাম ঠিক আছে কিনা, Network Access `0.0.0.0/0` আছে কিনা দেখুন |
| PDF redeploy-এ মুছে যাচ্ছে | Render-এ persistent Disk যোগ করুন |
| সার্ভার ধীরে সাড়া দিচ্ছে | Render ফ্রি প্ল্যানের "cold start" — স্বাভাবিক |

---

শুভকামনা! 🎯 — **AMIR HAMJA**, B.Tech in CSE, Aliah University
