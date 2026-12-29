# Logistics & Delivery Route Dispatch Console — সহজ বাংলা গাইড

## ১. প্রোজেক্টটি আসলে কী?
আপনাকে React এবং Material UI (MUI) দিয়ে একটি **ডেলিভারি ডিসপ্যাচ ওয়েব অ্যাপ** বানাতে হবে। এখানে কোনো আলাদা ব্যাকএন্ড (Node/Express/Database) বানাতে হবে না। 
- **লগইন সিস্টেম:** Firebase Authentication দিয়ে।
- **ডাটাবেস (Mock DB):** Redux Toolkit + `localStorage` (যাতে পেজ রিলোড দিলেও ডাটা না হারায়)।
- **প্রাথমিক ডাটা (Seed Data):** DummyJSON API থেকে ইউজার এবং কার্টের ডাটা এনে শিপমেন্ট লিস্ট বানাতে হবে।

এখানে **২ ধরনের ইউজার** থাকবে:
1. **Admin (Dispatch Manager):** যে আনঅ্যাসাইন্ড পার্সেলগুলো ড্র্যাগ করে ড্রাইভারকে অ্যাসাইন করবে এবং মাস্টার টেবিলে সব শিপমেন্ট ম্যানেজ করবে।
2. **Normal User (Delivery Driver):** যে তার অ্যাসাইন্ড পার্সেলগুলো দেখবে, ড্র্যাগ করে ডেলিভারি রুট সাজাবে এবং ডেলিভারি কমপ্লিট বা ফেইল্ড মার্ক করবে।

---

## ২. মূল রিকোয়ারমেন্ট ও টেক স্ট্যাক
- **Framework:** React (TypeScript প্রেফার্ড)
- **UI Library:** Material UI (`@mui/material`, `@mui/icons-material`)
- **State Management:** Redux Toolkit (RTK) + `localStorage` sync
- **Auth:** Firebase Auth (Email/Password)
- **API:** DummyJSON (`users?limit=25` এবং `carts?limit=20`)
- **Routes (মাত্র ৩টি পেজ):** `/login`, `/workspace`, `/admin`

---

## ৩. কাজগুলো যেভাবে ভাগ করবেন (Step-by-Step Tasks)

### ধাপ ১: প্রোজেক্ট সেটআপ ও Firebase কনফিগারেশন
- Vite + React + TypeScript প্রোজেক্ট তৈরি করা।
- MUI, Redux Toolkit, React Router, Firebase এবং Drag-and-Drop লাইব্রেরি (`@dnd-kit/core` বা `@hello-pangea/dnd`) ইনস্টল করা।
- Firebase-এ ২টি টেস্ট অ্যাকাউন্ট তৈরি করা:
  - Admin: `admin@dispatch.demo`
  - Driver: `driver@dispatch.demo`

### ধাপ ২: Redux Store ও DummyJSON ডাটা সিডিং
- অ্যাপ প্রথমবার লোড হলে (যদি Redux/localStorage খালি থাকে), DummyJSON থেকে `users` এবং `carts` ফেচ করে ১-টু-১ মার্জ করে ২০টি শিপমেন্ট অবজেক্ট তৈরি করা।
- প্রতিটি শিপমেন্টে `trackingId` (`TRK-1001`), `assignedDriverId`, `routeOrder`, `status`, `priority`, এবং `driverNote` যোগ করা।

### ধাপ ৩: পেজ ১ — লগইন ও রাউট গার্ড (`/login`)
- সুন্দর MUI লগইন কার্ড (ইমেইল, পাসওয়ার্ড ভ্যালিডেশন, লোডিং ও এরর অ্যালার্ট)।
- **১-ক্লিক ডেমো বাটন:** "Fill Admin Credentials" এবং "Fill Driver Credentials"।
- **Route Guards:** লগইন না থাকলে `/login`-এ পাঠাবে। ড্রাইভার যদি `/admin`-এ যেতে চায়, তবে তাকে `/workspace`-এ রিডাইরেক্ট করবে।
- সব পেজের উপরে একটি শেয়ার্ড AppBar ও **Logout** বাটন থাকবে।

### ধাপ ৪: পেজ ২ — ড্রাইভার ওয়ার্কস্পেস (`/workspace`)
- **উপরে ৩টি KPI কার্ড:** মোট অ্যাসাইন্ড স্টপ, কমপ্লিট ডেলিভারি, এবং বাকি COD ক্যাশ (Redux selector থেকে অটো ক্যালকুলেট হবে)।
- **Drag-and-Drop রুট লিস্ট:** ড্রাইভার পার্সেলগুলো উপর-নিচ করে সিরিয়াল (`routeOrder`) ঠিক করতে পারবে।
- **Expandable Manifest:** প্রতিটি কার্ডে ক্লিক করলে পার্সেলের ভেতরের প্রোডাক্ট লিস্ট (নাম, সংখ্যা, দাম) দেখা যাবে।
- **অ্যাকশন বাটন:** `Deliver` (স্ট্যাটাস Delivered হবে) এবং `Fail` (ক্লিক করলে একটি পপআপ/Dialog খুলবে যেখানে ফেইল হওয়ার কারণ লিখে সেভ করতে হবে)।

### ধাপ ৫: পেজ ৩ — অ্যাডমিন ডিসপ্যাচ কনসোল (`/admin`)
- **Split-Screen Drag-and-Drop বোর্ড:** বাম পাশে `Unassigned Shipments Pool` এবং ডান পাশে `Active Driver Queue`। বাম থেকে ডানে ড্র্যাগ করলেই পার্সেলটি ড্রাইভারকে অ্যাসাইন হয়ে যাবে (`Out for Delivery`) এবং `/workspace`-এ সাথে সাথে দেখাবে।
- **Master Shipment Table (সবচেয়ে গুরুত্বপূর্ণ - ২৫% মার্কস):**
  - কমপক্ষে ৯টি কলাম থাকবে।
  - লম্বা অ্যাড্রেস বা প্রোডাক্ট লিস্ট যেন টেবিলের ডিজাইন নষ্ট না করে—এর জন্য `noWrap` + **MUI Tooltip**, Horizontal Scroll, এবং বাম ও ডান পাশের কলাম **Sticky/Pinned** করতে হবে।
  - **Search & Multi-Filter:** Tracking ID/নাম দিয়ে সার্চ এবং Status, Priority, City দিয়ে ফিল্টার।
  - **Inline Edit:** টেবিলের ভেতর থেকেই Priority ও Status চেঞ্জ করা যাবে।

### ধাপ ৬: ডিপ্লয়মেন্ট ও সাবমিশন
- `.env.example` এবং বিস্তারিত `README.md` (লগইন ক্রেডেনশিয়ালসহ) লেখা।
- GitHub-এ পাবলিক রিপো পুশ করা এবং Vercel/Netlify-এ লাইভ ডিপ্লয় করা।
- **ডেডলাইন:** ৩০ ডিসেম্বর ২০২৬, দুপুর ২:০০ টা (BST)।
- **ইমেইল:** `info@abss.tech` (Subject: `Take-home Assessment for React Js Developer Position`)।