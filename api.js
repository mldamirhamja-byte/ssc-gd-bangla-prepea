import { useState, useEffect, useMemo, useRef } from "react";
import {
  Menu, X, Search, Moon, Sun, Home, Brain, Calculator, Languages, Globe,
  BookOpen, Bookmark, BookmarkCheck, LayoutDashboard, Shield, ChevronRight,
  FileText, Upload, Trash2, Pencil, Plus, Check, Play, Award, Clock, Target,
  Lightbulb, ListChecks, GraduationCap, User, Lock, Save, ArrowLeft,
  CheckCircle2, XCircle, TrendingUp, Star, Eye, Settings, FileQuestion,
  Timer, Trophy, NotebookPen, Video, Sigma, BadgeCheck
} from "lucide-react";

/* ============================================================
   SSC GD বাংলা প্রস্তুতি — Full Frontend
   Persistence: browser localStorage (admin edits + user data survive reloads)
   একটি multi-user backend (server/) এর সাথে যুক্ত করতে src/lib/api.js দেখুন।
   ============================================================ */

/* ---------- storage helper (localStorage, async interface) ----------
   async রাখা হয়েছে যাতে ভবিষ্যতে এই helper-টিকে সরাসরি backend API
   কল দিয়ে বদলানো যায় — কোনো call-site পরিবর্তন ছাড়াই। */
const store = {
  async get(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
  },
  async set(key, val) {
    try { localStorage.setItem(key, typeof val === "string" ? val : JSON.stringify(val)); }
    catch (e) {
      // localStorage ~5MB সীমা — বড় PDF এখানে সংরক্ষণ নাও হতে পারে (backend ব্যবহার করুন)
      console.error("storage set failed (quota?)", e);
    }
  },
  async del(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } },
};
const loadJSON = async (key, fallback) => {
  const raw = await store.get(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
};
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- syllabus ---------- */
const SUBJECTS = [
  {
    key: "reasoning", name: "রিজনিং", icon: Brain, tone: "amber",
    chapters: ["শ্রেণীবিভাগ", "সাদৃশ্য", "Coding-Decoding", "শব্দ বিন্যাস", "সিরিজ",
      "অনুপস্থিত পদ পূরণ", "রক্ত সম্পর্ক", "দিক নির্ণয়", "ঘড়ি ও ক্যালেন্ডার", "ডাইস",
      "বসার বিন্যাস", "র‌্যাঙ্কিং", "ভেন ডায়াগ্রাম", "গাণিতিক অপারেশন",
      "Statement & Conclusion", "Syllogism", "আয়না ও জলের প্রতিবিম্ব",
      "কাগজ ভাঁজ ও কাটা", "চিত্র সিরিজ", "চিত্র সম্পূর্ণকরণ", "অন্তর্গঠিত চিত্র",
      "জ্যামিতিক চিত্র গঠন"],
  },
  {
    key: "math", name: "গণিত", icon: Calculator, tone: "emerald",
    chapters: ["সংখ্যা পদ্ধতি", "শতকরা", "লাভ ও ক্ষতি", "সরল সুদ", "চক্রবৃদ্ধি সুদ",
      "অনুপাত ও সমানুপাত", "গড়", "সময় ও কাজ", "সময়, দূরত্ব ও গতি", "বীজগণিত",
      "ত্রিকোণমিতি", "জ্যামিতি", "মেন্সুরেশন", "পরিসংখ্যান"],
  },
  {
    key: "english", name: "ইংরেজি", icon: Languages, tone: "sky",
    chapters: ["Noun", "Pronoun", "Verb", "Tense", "Voice", "Narration",
      "Synonyms", "Antonyms", "Idioms and Phrases", "Error Detection", "Comprehension"],
  },
  {
    key: "gk", name: "GK / GS", icon: Globe, tone: "rose",
    chapters: ["ইতিহাস", "ভূগোল", "সংবিধান", "রাজনীতি", "অর্থনীতি", "পদার্থবিজ্ঞান",
      "রসায়ন", "জীববিজ্ঞান", "পরিবেশ", "কম্পিউটার", "কারেন্ট অ্যাফেয়ার্স"],
  },
];

const subjectMeta = (k) => SUBJECTS.find((s) => s.key === k);
const baseChapterId = (k, i) => k + "_" + i;

/* ---------- seed content ---------- */
const emptyContent = () => ({
  theory: "", points: [], tricks: [], pyq: [], mcq: [], video: "",
});

const SEED = {
  reasoning_0: {
    theory:
      "### শ্রেণীবিভাগ কী?\nশ্রেণীবিভাগ (Classification) প্রশ্নে কয়েকটি বস্তু, শব্দ বা সংখ্যা দেওয়া থাকে যাদের মধ্যে একটি সাধারণ বৈশিষ্ট্য থাকে। একটি বিকল্প বাকিদের থেকে আলাদা — সেই 'বেমানান' (Odd one out) বিকল্পটিই উত্তর।\n\n### কীভাবে ভাববে\n• প্রথমে দেখো বাকি বিকল্পের মধ্যে কোন সাধারণ মিল আছে — শ্রেণি, কাজ, গঠন, অক্ষর সংখ্যা।\n• যে বিকল্প সেই মিল মানছে না, সেটিই উত্তর।\n• সংখ্যা হলে — বিভাজ্যতা, বর্গ, ঘন, মৌলিক সংখ্যা যাচাই করো।\n• অক্ষর হলে — অবস্থান সংখ্যা ও ব্যবধানের প্যাটার্ন দেখো।",
    points: [
      "সংখ্যা শ্রেণি: মৌলিক সংখ্যা, পূর্ণবর্গ (১,৪,৯,১৬…), ঘন সংখ্যা (১,৮,২৭…) চিনে রাখো।",
      "অক্ষর শ্রেণি: A=১, B=২ … Z=২৬ — এই অবস্থান মনে রাখলে দ্রুত সমাধান হয়।",
      "শব্দ শ্রেণি: একই জাতের জিনিস (ফল, পাখি, যন্ত্র) আলাদা করো।",
    ],
    tricks: [
      "প্রতিটি বিকল্পকে একটি বৈশিষ্ট্য দিয়ে যাচাই করো; ৩টি মিললে ৪র্থটিই বেমানান।",
      "সংখ্যায় দ্বিধা হলে যোগফল/বিভাজ্যতা (২, ৩, ৫ দিয়ে ভাগ) পরীক্ষা করো।",
      "সময় বাঁচাতে স্পষ্ট বেমানানটি আগে বাদ দাও।",
    ],
    pyq: [
      { q: "নিচের কোনটি বেমানান? আম, জাম, গোলাপ, কাঁঠাল", a: "গোলাপ — আম, জাম, কাঁঠাল ফল; গোলাপ একটি ফুল।" },
      { q: "বেমানান সংখ্যা: ৩, ৫, ১১, ১৫, ১৭", a: "১৫ — বাকিগুলো মৌলিক সংখ্যা; ১৫ = ৩×৫।" },
    ],
    mcq: [
      { q: "নিচের কোনটি বেমানান?", options: ["কুকুর", "বাঘ", "সিংহ", "গাড়ি"], correct: 3, exp: "কুকুর, বাঘ, সিংহ প্রাণী; গাড়ি জড় বস্তু।" },
      { q: "বেমানান সংখ্যা বেছে নাও:", options: ["৪", "৯", "১৬", "২০"], correct: 3, exp: "৪=২², ৯=৩², ১৬=৪² পূর্ণবর্গ; ২০ পূর্ণবর্গ নয়।" },
      { q: "কোন অক্ষরজোড়টি বেমানান?", options: ["AC", "CE", "EG", "HK"], correct: 3, exp: "AC, CE, EG-তে ব্যবধান ২; HK-তে ব্যবধান ৩।" },
      { q: "নিচের কোনটি বেমানান?", options: ["ভারত", "নেপাল", "কলকাতা", "ভুটান"], correct: 2, exp: "ভারত, নেপাল, ভুটান দেশ; কলকাতা একটি শহর।" },
      { q: "বেমানান সংখ্যা:", options: ["১২", "২৪", "৩৬", "৫০"], correct: 3, exp: "১২, ২৪, ৩৬ — ১২ দিয়ে বিভাজ্য; ৫০ নয়।" },
    ],
    video: "",
  },
  reasoning_6: {
    theory:
      "### রক্ত সম্পর্ক কী?\nএই প্রশ্নে দুই বা ততোধিক ব্যক্তির মধ্যে পারিবারিক সম্পর্ক নির্ণয় করতে হয়। একটি পারিবারিক গাছ (Family Tree) এঁকে নিলে সমাধান সহজ হয়।\n\n### দরকারি প্রতীক\n• পুরুষ = +, নারী = − , একই প্রজন্ম একই সারিতে রাখো।\n• 'বাবার একমাত্র ছেলে' = বক্তা নিজেই (যদি বক্তা পুরুষ হয়)।",
    points: [
      "প্রথমে বাক্যকে ছোট ছোট অংশে ভাগ করো, শেষ থেকে পেছনে হিসাব করো।",
      "প্রজন্ম অনুযায়ী সাজাও — দাদা/দিদা, বাবা/মা, নিজে, সন্তান।",
    ],
    tricks: [
      "'X-এর বাবা Y-এর ছেলে' টাইপ ধাঁধায় প্রতীক দিয়ে গাছ আঁকো — মুখে হিসাব কোরো না।",
    ],
    pyq: [
      { q: "A হল B-এর ভাই, B হল C-এর মেয়ে — তাহলে A, C-এর কী?", a: "A হল C-এর ছেলে (পুত্র)।" },
    ],
    mcq: [
      { q: "রাম বলল, 'ও আমার বাবার একমাত্র ছেলের ছেলে।' রাম ছেলেটির কী?", options: ["বাবা", "কাকা", "ভাই", "দাদা"], correct: 0, exp: "বাবার একমাত্র ছেলে = রাম নিজে; তাই ছেলেটি রামের পুত্র, রাম তার বাবা।" },
      { q: "P হল Q-এর স্ত্রী, Q হল R-এর ভাই, R হল S-এর বাবা — P, S-এর কী?", options: ["মা", "কাকিমা/জেঠিমা", "দিদা", "বোন"], correct: 1, exp: "Q হল R-এর ভাই, R হল S-এর বাবা ⇒ Q হল S-এর কাকা; Q-এর স্ত্রী P হল S-এর কাকিমা।" },
      { q: "একটি ছবি দেখিয়ে এক ব্যক্তি বলল 'এর মা আমার মায়ের একমাত্র মেয়ে।' ব্যক্তিটি ছবির কী?", options: ["বাবা", "মামা", "ভাই", "দাদু"], correct: 0, exp: "মায়ের একমাত্র মেয়ে = বক্তার স্ত্রী (বক্তা পুরুষ); তাই বক্তা ছবির বাবা।" },
    ],
    video: "",
  },
  math_1: {
    theory:
      "### শতকরা কী?\nশতকরা মানে 'প্রতি শতে'। x% বলতে বোঝায় ১০০-র মধ্যে x ভাগ, অর্থাৎ x/১০০। ভগ্নাংশ, দশমিক ও শতকরা একে অপরে রূপান্তর করা শেখাই এই অধ্যায়ের ভিত্তি।\n\n### রূপান্তর\n• ১/২ = ৫০%, ১/৪ = ২৫%, ১/৫ = ২০%, ১/১০ = ১০%, ৩/৪ = ৭৫%।",
    points: [
      "কোনো সংখ্যার x% = (x ÷ ১০০) × সংখ্যা।",
      "A, B-এর কত শতাংশ = (A ÷ B) × ১০০%।",
      "শতকরা বৃদ্ধি/হ্রাস = (পরিবর্তন ÷ মূল মান) × ১০০%।",
      "মূল্য x% বাড়লে নতুন = মূল × (১০০ + x)/১০০; কমলে × (১০০ − x)/১০০।",
    ],
    tricks: [
      "১০% = সংখ্যার ১/১০; ৫% = তার অর্ধেক; ২০% = ১/৫ — মুখে দ্রুত হিসাব।",
      "ক্রমিক পরিবর্তন a% ও b% হলে নিট = a + b + (ab ÷ ১০০)।",
      "x% বাড়িয়ে আবার x% কমালে নিট হ্রাস = (x² ÷ ১০০)%।",
    ],
    pyq: [
      { q: "৪৫০-এর ২০% কত?", a: "(২০ ÷ ১০০) × ৪৫০ = ৯০।" },
      { q: "কোনো সংখ্যা ৬০ বেড়ে ৩০০ হলে শতকরা বৃদ্ধি কত?", a: "মূল = ৩০০ − ৬০ = ২৪০; বৃদ্ধি = ৬০ ÷ ২৪০ × ১০০ = ২৫%।" },
    ],
    mcq: [
      { q: "৮০০-এর ১৫% কত?", options: ["১০০", "১২০", "১৩০", "১৫০"], correct: 1, exp: "(১৫ ÷ ১০০) × ৮০০ = ১২০।" },
      { q: "জনসংখ্যা ১০% বেড়ে ৫,৫০০ হলে আগের জনসংখ্যা কত?", options: ["৫,০০০", "৪,৯৫০", "৫,১০০", "৪,৫০০"], correct: 0, exp: "১১০% = ৫৫০০ ⇒ ১০০% = ৫০০০।" },
      { q: "৪০-এর কত শতাংশ ১০?", options: ["২০%", "২৫%", "৩০%", "৪০%"], correct: 1, exp: "(১০ ÷ ৪০) × ১০০ = ২৫%।" },
      { q: "দাম ২০% বাড়িয়ে আবার ২০% কমালে নিট পরিবর্তন?", options: ["০%", "৪% বৃদ্ধি", "৪% হ্রাস", "২% হ্রাস"], correct: 2, exp: "নিট হ্রাস = (২০² ÷ ১০০)% = ৪% হ্রাস।" },
      { q: "আয়ের ৬০% খরচের পর ৪,০০০ টাকা থাকে। আয় কত?", options: ["৮,০০০", "১০,০০০", "১২,০০০", "৬,৬৬৭"], correct: 1, exp: "৪০% = ৪০০০ ⇒ ১০০% = ১০,০০০।" },
    ],
    video: "",
  },
  math_2: {
    theory:
      "### লাভ ও ক্ষতি\nক্রয়মূল্য (CP) ও বিক্রয়মূল্য (SP)-এর তুলনায় লাভ বা ক্ষতি নির্ণয় করা হয়। লাভ/ক্ষতি সবসময় ক্রয়মূল্যের উপর হিসাব হয়।",
    points: [
      "লাভ = SP − CP;  ক্ষতি = CP − SP।",
      "লাভ% = (লাভ ÷ CP) × ১০০;  ক্ষতি% = (ক্ষতি ÷ CP) × ১০০।",
      "SP = CP × (১০০ + লাভ%)/১০০;  CP = SP × ১০০/(১০০ + লাভ%)।",
    ],
    tricks: [
      "দুটি জিনিস একই দামে বিক্রি, একটিতে x% লাভ অন্যটিতে x% ক্ষতি হলে — সবসময় (x² ÷ ১০০)% নিট ক্ষতি।",
    ],
    pyq: [
      { q: "CP = ৫০০, SP = ৬০০ হলে লাভ% কত?", a: "লাভ = ১০০; লাভ% = ১০০ ÷ ৫০০ × ১০০ = ২০%।" },
    ],
    mcq: [
      { q: "১৫০ টাকায় কিনে ১৮০ টাকায় বিক্রি — লাভ% কত?", options: ["১৫%", "২০%", "২৫%", "৩০%"], correct: 1, exp: "লাভ = ৩০; ৩০ ÷ ১৫০ × ১০০ = ২০%।" },
      { q: "২৫% লাভে SP = ৫০০ হলে CP কত?", options: ["৩৭৫", "৪০০", "৪২৫", "৪৫০"], correct: 1, exp: "CP = ৫০০ × ১০০/১২৫ = ৪০০।" },
      { q: "১০% ক্ষতিতে ৯০০ টাকায় বিক্রি — CP কত?", options: ["৯৯০", "১,০০০", "১,১০০", "৮১০"], correct: 1, exp: "CP = ৯০০ × ১০০/৯০ = ১,০০০।" },
    ],
    video: "",
  },
  english_3: {
    theory:
      "### Tense (কাল)\nক্রিয়ার সময় বোঝাতে Tense ব্যবহার হয়। প্রধান তিন কাল — Present, Past, Future; প্রত্যেকটির আবার চার রূপ — Indefinite, Continuous, Perfect, Perfect Continuous।\n\n### কেন গুরুত্বপূর্ণ\n• বাক্যের সঠিক ক্রিয়া রূপ বাছাই করতে Tense চিনতে হয়।\n• 'Signal word' (time marker) দেখে দ্রুত Tense নির্ণয় করা যায়।",
    points: [
      "Present Indefinite: Sub + V1 (+s/es) — অভ্যাসগত/চিরসত্য কাজ।",
      "Present Continuous: Sub + am/is/are + V-ing — এখন চলছে।",
      "Present Perfect: Sub + have/has + V3 — সদ্য সম্পন্ন, ফল বর্তমান।",
      "Past Indefinite: Sub + V2 — অতীতে সম্পন্ন কাজ।",
      "Future Indefinite: Sub + shall/will + V1 — ভবিষ্যতের কাজ।",
    ],
    tricks: [
      "'ago', 'yesterday', 'last …' থাকলে → Past Indefinite।",
      "'already', 'just', 'yet', 'recently' থাকলে → Present Perfect।",
      "'now', 'at this moment', 'Look!', 'Listen!' থাকলে → Present Continuous।",
    ],
    pyq: [
      { q: "He ___ to school every day. (go / goes / going)", a: "goes — Present Indefinite, third person singular-এ V1 + es।" },
      { q: "They ___ already finished the work. (have / has)", a: "have — 'they' plural; 'already' Present Perfect নির্দেশ করে।" },
    ],
    mcq: [
      { q: "She ___ a letter now.", options: ["write", "writes", "is writing", "wrote"], correct: 2, exp: "'now' → Present Continuous: is writing।" },
      { q: "I ___ him yesterday.", options: ["meet", "met", "have met", "will meet"], correct: 1, exp: "'yesterday' → Past Indefinite: V2 (met)।" },
      { q: "They ___ just arrived.", options: ["has", "have", "had", "having"], correct: 1, exp: "'just' → Present Perfect; 'they' + have।" },
      { q: "Water ___ at 100°C.", options: ["boil", "boils", "is boiling", "boiled"], correct: 1, exp: "চিরসত্য → Present Indefinite; 'water' singular ⇒ boils।" },
      { q: "We ___ to Delhi next week.", options: ["go", "went", "will go", "have gone"], correct: 2, exp: "'next week' → Future Indefinite: will go।" },
    ],
    video: "",
  },
  gk_2: {
    theory:
      "### ভারতের সংবিধান\nভারতের সংবিধান বিশ্বের দীর্ঘতম লিখিত সংবিধান। এটি দেশের সর্বোচ্চ আইন এবং সরকার পরিচালনার মূল কাঠামো নির্ধারণ করে।\n\n### স্মরণীয় তারিখ\n• গৃহীত: ২৬ নভেম্বর ১৯৪৯।\n• কার্যকর: ২৬ জানুয়ারি ১৯৫০ (প্রজাতন্ত্র দিবস)।",
    points: [
      "খসড়া কমিটির সভাপতি ছিলেন ড. বি. আর. আম্বেদকর — 'সংবিধানের জনক'।",
      "মৌলিক অধিকার — Part III; নির্দেশমূলক নীতি — Part IV; মৌলিক কর্তব্য — Part IV-A (৪২তম সংশোধনী, ১৯৭৬)।",
      "প্রস্তাবনায় ভারত — সার্বভৌম, সমাজতান্ত্রিক, ধর্মনিরপেক্ষ, গণতান্ত্রিক প্রজাতন্ত্র।",
    ],
    tricks: [
      "মৌলিক অধিকার বর্তমানে ৬টি — সম্পত্তির অধিকার ৪৪তম সংশোধনীতে বাদ।",
      "৩৭০ ধারা (জম্মু-কাশ্মীর) বিলোপ — ২০১৯।",
    ],
    pyq: [
      { q: "ভারতীয় সংবিধান কবে কার্যকর হয়?", a: "২৬ জানুয়ারি ১৯৫০।" },
      { q: "খসড়া কমিটির সভাপতি কে ছিলেন?", a: "ড. বি. আর. আম্বেদকর।" },
    ],
    mcq: [
      { q: "ভারতীয় সংবিধান গৃহীত হয় কবে?", options: ["১৫ আগস্ট ১৯৪৭", "২৬ নভেম্বর ১৯৪৯", "২৬ জানুয়ারি ১৯৫০", "২ অক্টোবর ১৯৫০"], correct: 1, exp: "গৃহীত ২৬ নভেম্বর ১৯৪৯; কার্যকর ২৬ জানুয়ারি ১৯৫০।" },
      { q: "মৌলিক কর্তব্য কোন সংশোধনীতে যুক্ত হয়?", options: ["৪২তম", "৪৪তম", "৭৩তম", "৮৬তম"], correct: 0, exp: "৪২তম সংশোধনী (১৯৭৬), স্বরণ সিং কমিটির সুপারিশে।" },
      { q: "বর্তমানে মৌলিক অধিকার কয়টি?", options: ["৫", "৬", "৭", "৮"], correct: 1, exp: "৬টি — সম্পত্তির অধিকার ৪৪তম সংশোধনীতে বাদ।" },
      { q: "'সংবিধানের জনক' কাকে বলা হয়?", options: ["নেহরু", "গান্ধী", "বি. আর. আম্বেদকর", "রাজেন্দ্র প্রসাদ"], correct: 2, exp: "খসড়া কমিটির সভাপতি ড. বি. আর. আম্বেদকর।" },
      { q: "প্রস্তাবনা অনুযায়ী ভারত একটি—", options: ["রাজতন্ত্র", "সার্বভৌম সমাজতান্ত্রিক ধর্মনিরপেক্ষ গণতান্ত্রিক প্রজাতন্ত্র", "ধর্মীয় রাষ্ট্র", "কনফেডারেশন"], correct: 1, exp: "৪২তম সংশোধনীতে 'সমাজতান্ত্রিক' ও 'ধর্মনিরপেক্ষ' যুক্ত হয়।" },
    ],
    video: "",
  },
  gk_9: {
    theory:
      "### কম্পিউটার মৌলিক\nকম্পিউটার একটি ইলেকট্রনিক যন্ত্র যা তথ্য গ্রহণ (Input), প্রক্রিয়াকরণ (Process), সংরক্ষণ (Storage) ও ফলাফল প্রদান (Output) করে। SSC GD-তে মৌলিক সংজ্ঞা ও সংক্ষিপ্ত রূপ (full form) বেশি আসে।",
    points: [
      "CPU = Central Processing Unit — কম্পিউটারের মস্তিষ্ক।",
      "RAM = Random Access Memory (অস্থায়ী); ROM = Read Only Memory (স্থায়ী)।",
      "1 Byte = 8 Bit; 1 KB = 1024 Byte; 1 MB = 1024 KB।",
    ],
    tricks: [
      "Full form-গুলো গ্রুপ করে মুখস্থ করো — হার্ডওয়্যার, সফটওয়্যার, নেটওয়ার্ক আলাদা তালিকায়।",
    ],
    pyq: [
      { q: "CPU-এর পূর্ণরূপ কী?", a: "Central Processing Unit।" },
    ],
    mcq: [
      { q: "কম্পিউটারের মস্তিষ্ক বলা হয় কাকে?", options: ["RAM", "CPU", "Monitor", "Keyboard"], correct: 1, exp: "CPU সমস্ত গণনা ও নিয়ন্ত্রণ করে।" },
      { q: "1 Byte = কত Bit?", options: ["৪", "৮", "১৬", "৩২"], correct: 1, exp: "1 Byte = 8 Bit।" },
      { q: "নিচের কোনটি Input device?", options: ["Printer", "Monitor", "Keyboard", "Speaker"], correct: 2, exp: "Keyboard দিয়ে তথ্য ইনপুট দেওয়া হয়।" },
    ],
    video: "",
  },
};

/* ============================================================
   Logo (SVG shield badge — reused everywhere)
   ============================================================ */
function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="SSC GD লোগো" role="img">
      <defs>
        <linearGradient id="lg-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <path d="M50 4 L88 18 V46 C88 70 72 88 50 96 C28 88 12 70 12 46 V18 Z"
        fill="url(#lg-shield)" stroke="#f59e0b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M50 4 L88 18 V46 C88 70 72 88 50 96 C28 88 12 70 12 46 V18 Z"
        fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinejoin="round" opacity="0.5"
        transform="scale(0.9) translate(5.5,5)" />
      <polygon points="50,22 54,33 66,33 56,40 60,52 50,45 40,52 44,40 34,33 46,33"
        fill="#f59e0b" />
      <text x="50" y="74" textAnchor="middle" fontSize="22" fontWeight="800"
        fill="#fbbf24" fontFamily="Arial, sans-serif" letterSpacing="1">GD</text>
      <text x="50" y="88" textAnchor="middle" fontSize="9" fontWeight="700"
        fill="#e2e8f0" fontFamily="Arial, sans-serif" letterSpacing="3">SSC</text>
    </svg>
  );
}

/* simple rich-text renderer for theory */
function Theory({ text, dark }) {
  if (!text) return <p className={dark ? "text-slate-400" : "text-slate-500"}>এই অংশের কনটেন্ট অ্যাডমিন প্যানেল থেকে যোগ করা যাবে।</p>;
  const lines = text.split("\n");
  const out = [];
  let bullets = [];
  const flush = (i) => {
    if (bullets.length) {
      out.push(
        <ul key={"ul" + i} className="my-2 space-y-1.5 pl-1">
          {bullets.map((b, j) => (
            <li key={j} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
              <span className={dark ? "text-slate-300" : "text-slate-700"}>{b}</span>
            </li>
          ))}
        </ul>
      );
      bullets = [];
    }
  };
  lines.forEach((ln, i) => {
    if (ln.startsWith("### ")) {
      flush(i);
      out.push(<h4 key={i} className={"mt-4 mb-1.5 text-base font-bold " + (dark ? "text-amber-400" : "text-slate-900")}>{ln.slice(4)}</h4>);
    } else if (ln.startsWith("• ")) {
      bullets.push(ln.slice(2));
    } else if (ln.trim() === "") {
      flush(i);
    } else {
      flush(i);
      out.push(<p key={i} className={"leading-relaxed " + (dark ? "text-slate-300" : "text-slate-700")}>{ln}</p>);
    }
  });
  flush("end");
  return <div className="space-y-1">{out}</div>;
}

/* ============================================================
   Quiz engine (practice + mock)
   ============================================================ */
function Quiz({ questions, mode, dark, onFinish, chapterName }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [secs, setSecs] = useState(mode === "mock" ? questions.length * 60 : 0);

  useEffect(() => {
    if (mode !== "mock" || done) return;
    if (secs <= 0) { finish(answers); return; }
    const t = setInterval(() => setSecs((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secs, done, mode]);

  if (!questions.length)
    return <p className={dark ? "text-slate-400" : "text-slate-500"}>এই অধ্যায়ে এখনো কোনো প্রশ্ন যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে প্রশ্ন যোগ করুন।</p>;

  const q = questions[idx];
  const card = dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200";

  function choose(i) {
    if (mode === "practice" && picked !== null) return;
    setPicked(i);
    setAnswers((a) => ({ ...a, [idx]: i }));
  }
  function next() {
    if (idx + 1 < questions.length) { setIdx(idx + 1); setPicked(answers[idx + 1] ?? null); }
    else finish({ ...answers });
  }
  function prev() { if (idx > 0) { setIdx(idx - 1); setPicked(answers[idx - 1] ?? null); } }
  function finish(a) {
    let sc = 0;
    questions.forEach((qq, i) => { if (a[i] === qq.correct) sc++; });
    setDone(true);
    onFinish && onFinish(sc, questions.length);
  }

  if (done) {
    let sc = 0;
    questions.forEach((qq, i) => { if (answers[i] === qq.correct) sc++; });
    const pct = Math.round((sc / questions.length) * 100);
    return (
      <div className="space-y-4">
        <div className={"rounded-2xl border p-6 text-center " + card}>
          <Trophy className="mx-auto mb-2 h-10 w-10 text-amber-500" />
          <p className={"text-3xl font-extrabold " + (dark ? "text-slate-100" : "text-slate-900")}>{sc} / {questions.length}</p>
          <p className={"mt-1 text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>স্কোর {pct}% — {pct >= 60 ? "দারুণ! এভাবেই এগিয়ে যাও।" : "আরও অনুশীলন দরকার।"}</p>
        </div>
        <p className={"text-sm font-semibold " + (dark ? "text-slate-300" : "text-slate-700")}>উত্তর পর্যালোচনা</p>
        {questions.map((qq, i) => {
          const ua = answers[i];
          const ok = ua === qq.correct;
          return (
            <div key={i} className={"rounded-xl border p-4 " + card}>
              <p className={"mb-2 font-medium " + (dark ? "text-slate-200" : "text-slate-800")}>{i + 1}. {qq.q}</p>
              <div className="space-y-1.5">
                {qq.options.map((op, j) => {
                  const isCorrect = j === qq.correct;
                  const isUser = j === ua;
                  let cls = dark ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600";
                  if (isCorrect) cls = "border-emerald-500 bg-emerald-500/10 text-emerald-600 font-medium";
                  else if (isUser && !ok) cls = "border-rose-500 bg-rose-500/10 text-rose-600";
                  return (
                    <div key={j} className={"flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm " + cls}>
                      {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : isUser ? <XCircle className="h-4 w-4" /> : <span className="h-4 w-4" />}
                      {op}
                    </div>
                  );
                })}
              </div>
              {qq.exp && <p className={"mt-2 rounded-lg px-3 py-2 text-sm " + (dark ? "bg-slate-900/60 text-slate-400" : "bg-slate-50 text-slate-600")}><span className="font-semibold text-amber-500">ব্যাখ্যা: </span>{qq.exp}</p>}
            </div>
          );
        })}
        <button onClick={() => { setIdx(0); setPicked(null); setAnswers({}); setDone(false); setSecs(mode === "mock" ? questions.length * 60 : 0); }}
          className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600">
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const showFeedback = mode === "practice" && picked !== null;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className={"text-sm font-medium " + (dark ? "text-slate-400" : "text-slate-500")}>প্রশ্ন {idx + 1} / {questions.length}</span>
        {mode === "mock" && (
          <span className={"flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold " + (secs < 30 ? "bg-rose-500/15 text-rose-500" : dark ? "bg-slate-800 text-amber-400" : "bg-amber-50 text-amber-600")}>
            <Timer className="h-4 w-4" /> {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className={"h-1.5 w-full overflow-hidden rounded-full " + (dark ? "bg-slate-800" : "bg-slate-200")}>
        <div className="h-full bg-amber-500 transition-all" style={{ width: ((idx + 1) / questions.length) * 100 + "%" }} />
      </div>
      <div className={"rounded-2xl border p-5 " + card}>
        <p className={"mb-4 text-lg font-semibold " + (dark ? "text-slate-100" : "text-slate-900")}>{q.q}</p>
        <div className="space-y-2.5">
          {q.options.map((op, i) => {
            let cls = dark ? "border-slate-700 hover:border-amber-500 text-slate-200" : "border-slate-200 hover:border-amber-500 text-slate-700";
            if (mode === "mock" && picked === i) cls = "border-amber-500 bg-amber-500/10 text-amber-600";
            if (showFeedback) {
              if (i === q.correct) cls = "border-emerald-500 bg-emerald-500/10 text-emerald-600 font-medium";
              else if (i === picked) cls = "border-rose-500 bg-rose-500/10 text-rose-600";
              else cls = dark ? "border-slate-700 text-slate-400" : "border-slate-200 text-slate-500";
            }
            return (
              <button key={i} onClick={() => choose(i)}
                className={"flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors " + cls}>
                <span className={"flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-xs font-bold " + (dark ? "border-slate-600" : "border-slate-300")}>{["ক", "খ", "গ", "ঘ"][i]}</span>
                {op}
              </button>
            );
          })}
        </div>
        {showFeedback && q.exp && (
          <p className={"mt-3 rounded-lg px-3 py-2 text-sm " + (dark ? "bg-slate-900/60 text-slate-400" : "bg-slate-50 text-slate-600")}>
            <span className="font-semibold text-amber-500">ব্যাখ্যা: </span>{q.exp}
          </p>
        )}
      </div>
      <div className="flex justify-between">
        <button onClick={prev} disabled={idx === 0}
          className={"rounded-xl px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40 " + (dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700")}>আগের</button>
        <button onClick={next}
          className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800">
          {idx + 1 === questions.length ? "জমা দিন" : "পরবর্তী"}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   PDF viewer (renders stored data-url)
   ============================================================ */
function PdfFrame({ pdfId, dark }) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    (async () => { const d = await store.get("sscgd_pdf_" + pdfId); if (alive) { setUrl(d); setLoading(false); } })();
    return () => { alive = false; };
  }, [pdfId]);
  if (loading) return <p className={dark ? "text-slate-400" : "text-slate-500"}>লোড হচ্ছে…</p>;
  if (!url) return <p className="text-rose-500">ফাইল পাওয়া যায়নি।</p>;
  return <iframe title="pdf" src={url} className="h-[70vh] w-full rounded-xl border border-slate-300" />;
}

/* ============================================================
   MAIN APP
   ============================================================ */
const DEFAULT_PROFILE = {
  name: "AMIR HAMJA",
  edu: "B.Tech in Computer Science & Engineering (CSE), Aliah University",
  message: "স্বপ্ন যখন উর্দি, প্রস্তুতি হোক নিখুঁত। SSC GD পরীক্ষার রিজনিং, গণিত, ইংরেজি ও GK/GS — সব এক জায়গায়, সম্পূর্ণ বাংলায়। প্রতিদিন একটু একটু এগোলেই লক্ষ্যে পৌঁছানো সম্ভব।",
  photo: "",
  adminPass: "admin123",
};

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState({ name: "home" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [query, setQuery] = useState("");

  // persisted db (admin/site)
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [overrides, setOverrides] = useState({});   // chapterId -> partial content
  const [custom, setCustom] = useState([]);          // [{id, subject, name}]
  const [quizzes, setQuizzes] = useState({});        // chapterId -> [mcq]
  const [pdfs, setPdfs] = useState([]);              // [{id, name, size, chapterId}]
  // persisted user
  const [bookmarks, setBookmarks] = useState([]);
  const [progress, setProgress] = useState({});      // chapterId -> {done, lastScore}
  const [notes, setNotes] = useState({});            // chapterId -> text
  const [scores, setScores] = useState([]);          // [{chapterId,name,score,total,date}]
  const [adminAuthed, setAdminAuthed] = useState(false);

  /* load */
  useEffect(() => {
    (async () => {
      const db = await loadJSON("sscgd_db", null);
      const usr = await loadJSON("sscgd_user", null);
      if (db) {
        setProfile({ ...DEFAULT_PROFILE, ...(db.profile || {}) });
        setOverrides(db.overrides || {});
        setCustom(db.custom || []);
        setQuizzes(db.quizzes || {});
        setPdfs(db.pdfs || []);
      }
      if (usr) {
        setBookmarks(usr.bookmarks || []);
        setProgress(usr.progress || {});
        setNotes(usr.notes || {});
        setScores(usr.scores || []);
        setDark(!!usr.dark);
      }
      setLoaded(true);
    })();
  }, []);

  /* save helpers */
  const saveDb = (patch) => {
    const next = { profile, overrides, custom, quizzes, pdfs, ...patch };
    store.set("sscgd_db", next);
  };
  const saveUser = (patch) => {
    const next = { bookmarks, progress, notes, scores, dark, ...patch };
    store.set("sscgd_user", next);
  };

  /* derived: all chapters */
  const allChapters = useMemo(() => {
    const list = [];
    SUBJECTS.forEach((s) => s.chapters.forEach((c, i) => list.push({ id: baseChapterId(s.key, i), subject: s.key, name: c })));
    custom.forEach((c) => list.push(c));
    return list;
  }, [custom]);

  const getContent = (id) => {
    const seed = SEED[id] || emptyContent();
    const ov = overrides[id] || {};
    const merged = { ...emptyContent(), ...seed, ...ov };
    const extraMcq = quizzes[id] || [];
    merged.mcq = [...(merged.mcq || []), ...extraMcq];
    return merged;
  };
  const chapterPdfs = (id) => pdfs.filter((p) => p.chapterId === id);

  /* actions */
  const toggleDark = () => { const d = !dark; setDark(d); saveUser({ dark: d }); };
  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id) ? bookmarks.filter((b) => b !== id) : [...bookmarks, id];
    setBookmarks(next); saveUser({ bookmarks: next });
  };
  const markDone = (id) => {
    const cur = progress[id] || {};
    const next = { ...progress, [id]: { ...cur, done: !cur.done } };
    setProgress(next); saveUser({ progress: next });
  };
  const recordScore = (id, name, score, total) => {
    const entry = { chapterId: id, name, score, total, date: new Date().toISOString() };
    const ns = [entry, ...scores].slice(0, 50);
    const np = { ...progress, [id]: { ...(progress[id] || {}), lastScore: Math.round((score / total) * 100) } };
    setScores(ns); setProgress(np); saveUser({ scores: ns, progress: np });
  };
  const saveNote = (id, text) => {
    const next = { ...notes, [id]: text };
    setNotes(next); saveUser({ notes: next });
  };

  const go = (v) => { setView(v); setMenuOpen(false); window.scrollTo(0, 0); };

  if (!loaded)
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="mx-auto mb-3 animate-pulse"><Logo size={64} /></div>
          <p className="text-amber-400">লোড হচ্ছে…</p>
        </div>
      </div>
    );

  const bg = dark ? "bg-slate-950" : "bg-slate-50";
  const fontStack = '"Hind Siliguri","Noto Sans Bengali","Baloo Da 2","Segoe UI",system-ui,sans-serif';

  /* search results */
  const results = query.trim()
    ? allChapters.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()) || subjectMeta(c.subject)?.name.includes(query.trim()))
    : [];

  return (
    <div className={"min-h-screen " + bg} style={{ fontFamily: fontStack }}>
      {/* ===== Header ===== */}
      <header className={"sticky top-0 z-40 border-b backdrop-blur " + (dark ? "border-slate-800 bg-slate-950/80" : "border-slate-200 bg-white/85")}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button onClick={() => go({ name: "home" })} className="flex items-center gap-2.5">
            <Logo size={42} />
            <div className="text-left leading-tight">
              <p className={"text-base font-extrabold " + (dark ? "text-slate-100" : "text-slate-900")}>SSC GD বাংলা প্রস্তুতি</p>
              <p className="text-[11px] font-medium text-amber-500">নিখুঁত প্রস্তুতি, নিশ্চিত সাফল্য</p>
            </div>
          </button>

          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            <NavBtn active={view.name === "home"} dark={dark} onClick={() => go({ name: "home" })} icon={Home} label="হোম" />
            {SUBJECTS.map((s) => (
              <NavBtn key={s.key} active={view.name === "subject" && view.subjectKey === s.key} dark={dark}
                onClick={() => go({ name: "subject", subjectKey: s.key })} icon={s.icon} label={s.name} />
            ))}
            <NavBtn active={view.name === "dashboard"} dark={dark} onClick={() => go({ name: "dashboard" })} icon={LayoutDashboard} label="ড্যাশবোর্ড" />
            <NavBtn active={view.name === "admin"} dark={dark} onClick={() => go({ name: "admin" })} icon={Shield} label="অ্যাডমিন" />
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-2">
            <IconBtn dark={dark} onClick={() => setSearchBarOpen((o) => !o)} title="খুঁজুন"><Search className="h-5 w-5" /></IconBtn>
            <IconBtn dark={dark} onClick={toggleDark} title="থিম">{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</IconBtn>
            <button onClick={() => setMenuOpen((o) => !o)} className={"rounded-lg p-2 lg:hidden " + (dark ? "text-slate-200 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100")}>
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* search bar */}
        {searchBarOpen && (
          <div className={"border-t px-4 py-3 " + (dark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white")}>
            <div className="mx-auto flex max-w-6xl items-center gap-2">
              <Search className={"h-5 w-5 " + (dark ? "text-slate-500" : "text-slate-400")} />
              <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); if (view.name !== "search") setView({ name: "search" }); }}
                onKeyDown={(e) => { if (e.key === "Enter") setView({ name: "search" }); }}
                placeholder="অধ্যায়, বিষয় বা টপিক খুঁজুন…"
                className={"w-full bg-transparent py-1 outline-none " + (dark ? "text-slate-100 placeholder-slate-500" : "text-slate-900 placeholder-slate-400")} />
              {query && <button onClick={() => setQuery("")}><X className={"h-4 w-4 " + (dark ? "text-slate-500" : "text-slate-400")} /></button>}
            </div>
          </div>
        )}

        {/* mobile menu */}
        {menuOpen && (
          <div className={"border-t px-4 py-3 lg:hidden " + (dark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white")}>
            <div className="grid grid-cols-2 gap-2">
              <MNav dark={dark} onClick={() => go({ name: "home" })} icon={Home} label="হোম" />
              {SUBJECTS.map((s) => <MNav key={s.key} dark={dark} onClick={() => go({ name: "subject", subjectKey: s.key })} icon={s.icon} label={s.name} />)}
              <MNav dark={dark} onClick={() => go({ name: "dashboard" })} icon={LayoutDashboard} label="ড্যাশবোর্ড" />
              <MNav dark={dark} onClick={() => go({ name: "admin" })} icon={Shield} label="অ্যাডমিন" />
            </div>
          </div>
        )}
      </header>

      {/* ===== Body ===== */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        {view.name === "home" && <HomeView dark={dark} profile={profile} go={go} allChapters={allChapters} scores={scores} progress={progress} />}
        {view.name === "subject" && <SubjectView dark={dark} subjectKey={view.subjectKey} allChapters={allChapters} go={go} bookmarks={bookmarks} progress={progress} />}
        {view.name === "chapter" && (
          <ChapterView dark={dark} chapter={allChapters.find((c) => c.id === view.chapterId)} content={getContent(view.chapterId)}
            pdfs={chapterPdfs(view.chapterId)} bookmarked={bookmarks.includes(view.chapterId)} done={!!(progress[view.chapterId] || {}).done}
            note={notes[view.chapterId] || ""} onToggleBookmark={() => toggleBookmark(view.chapterId)} onMarkDone={() => markDone(view.chapterId)}
            onSaveNote={(t) => saveNote(view.chapterId, t)} onScore={(s, t) => recordScore(view.chapterId, allChapters.find((c) => c.id === view.chapterId)?.name, s, t)}
            tab={view.tab} setTab={(t) => setView({ ...view, tab: t })} go={go} />
        )}
        {view.name === "search" && <SearchView dark={dark} query={query} results={results} go={go} setSearchBarOpen={setSearchBarOpen} />}
        {view.name === "dashboard" && <DashboardView dark={dark} allChapters={allChapters} bookmarks={bookmarks} progress={progress} scores={scores} notes={notes} go={go} />}
        {view.name === "admin" && (
          <AdminView dark={dark} authed={adminAuthed} setAuthed={setAdminAuthed} profile={profile} setProfile={setProfile}
            allChapters={allChapters} custom={custom} setCustom={setCustom} overrides={overrides} setOverrides={setOverrides}
            quizzes={quizzes} setQuizzes={setQuizzes} pdfs={pdfs} setPdfs={setPdfs} saveDb={saveDb} getContent={getContent} />
        )}
      </main>

      {/* ===== Footer ===== */}
      <footer className={"mt-8 border-t " + (dark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white")}>
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-7 text-center">
          <Logo size={46} />
          <p className={"text-sm font-bold " + (dark ? "text-slate-200" : "text-slate-800")}>SSC GD বাংলা প্রস্তুতি</p>
          <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-500")}>তৈরি করেছেন {profile.name} • {profile.edu}</p>
          <p className={"text-xs " + (dark ? "text-slate-600" : "text-slate-400")}>© {new Date().getFullYear()} — সর্বস্বত্ব সংরক্ষিত</p>
        </div>
      </footer>
    </div>
  );
}

/* ---------- nav atoms ---------- */
function NavBtn({ active, dark, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick}
      className={"flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors " +
        (active ? "bg-amber-500 text-white" : dark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-100")}>
      <Icon className="h-4 w-4" /> {label}
    </button>
  );
}
function IconBtn({ dark, onClick, title, children }) {
  return <button title={title} onClick={onClick} className={"rounded-lg p-2 transition-colors " + (dark ? "text-slate-200 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100")}>{children}</button>;
}
function MNav({ dark, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className={"flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium " + (dark ? "border-slate-800 text-slate-200" : "border-slate-200 text-slate-700")}>
      <Icon className="h-4 w-4 text-amber-500" /> {label}
    </button>
  );
}

/* ============================================================
   HOME
   ============================================================ */
function HomeView({ dark, profile, go, allChapters, scores, progress }) {
  const totalCh = allChapters.length;
  const doneCh = Object.values(progress).filter((p) => p.done).length;
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  return (
    <div className="space-y-8">
      {/* hero */}
      <section className={"overflow-hidden rounded-3xl border " + (dark ? "border-slate-800" : "border-slate-200")}>
        <div className="relative bg-slate-900 px-6 py-8 sm:px-10 sm:py-12">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #f59e0b 0, transparent 40%), radial-gradient(circle at 80% 60%, #f59e0b 0, transparent 35%)" }} />
          <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            {/* avatar / photo */}
            <div className="flex-shrink-0">
              {profile.photo ? (
                <img src={profile.photo} alt={profile.name} className="h-28 w-28 rounded-2xl border-4 border-amber-500 object-cover sm:h-32 sm:w-32" />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-amber-500 bg-slate-800 sm:h-32 sm:w-32">
                  <span className="text-4xl font-black text-amber-400">AH</span>
                </div>
              )}
            </div>
            <div className="text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                <BadgeCheck className="h-3.5 w-3.5" /> SSC GD পরীক্ষা প্রস্তুতি কেন্দ্র
              </span>
              <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">{profile.name}</h1>
              <p className="mt-1 text-sm font-medium text-slate-300">{profile.edu}</p>
            </div>
          </div>
          <p className="relative mt-6 max-w-3xl text-center text-slate-300 sm:text-left">{profile.message}</p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
            <button onClick={() => go({ name: "subject", subjectKey: "reasoning" })} className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600">প্রস্তুতি শুরু করুন</button>
            <button onClick={() => go({ name: "dashboard" })} className="rounded-xl border border-slate-600 px-5 py-2.5 font-semibold text-slate-200 transition-colors hover:bg-slate-800">আমার অগ্রগতি</button>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat dark={dark} icon={BookOpen} value={totalCh} label="মোট অধ্যায়" />
        <Stat dark={dark} icon={CheckCircle2} value={doneCh} label="সম্পন্ন" />
        <Stat dark={dark} icon={ListChecks} value={scores.length} label="কুইজ দিয়েছেন" />
        <Stat dark={dark} icon={Target} value={SUBJECTS.length} label="বিষয়" />
      </section>

      {/* subjects */}
      <section>
        <h2 className={"mb-4 text-xl font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>বিষয় নির্বাচন করুন</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SUBJECTS.map((s) => {
            const count = allChapters.filter((c) => c.subject === s.key).length;
            const Icon = s.icon;
            return (
              <button key={s.key} onClick={() => go({ name: "subject", subjectKey: s.key })}
                className={"group flex items-center gap-4 rounded-2xl border p-5 text-left transition-all hover:border-amber-500 hover:shadow-lg " + card}>
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                  <Icon className="h-7 w-7" />
                </div>
                <div className="flex-1">
                  <p className={"text-lg font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>{s.name}</p>
                  <p className={"text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>{count}টি অধ্যায়</p>
                </div>
                <ChevronRight className={"h-5 w-5 transition-transform group-hover:translate-x-1 " + (dark ? "text-slate-600" : "text-slate-300")} />
              </button>
            );
          })}
        </div>
      </section>

      {/* feature strip */}
      <section className={"rounded-2xl border p-5 " + card}>
        <p className={"mb-3 text-sm font-bold " + (dark ? "text-slate-200" : "text-slate-800")}>প্রতিটি অধ্যায়ে যা পাবেন</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[[BookOpen, "তত্ত্ব"], [Sigma, "গুরুত্বপূর্ণ সূত্র"], [Lightbulb, "শর্ট ট্রিকস"], [FileQuestion, "Previous Year"], [ListChecks, "MCQ Practice"], [Timer, "Mock Test"], [FileText, "PDF Notes"], [Video, "ভিডিও ক্লাস"]].map(([Ic, t], i) => (
            <div key={i} className={"flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm " + (dark ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-600")}>
              <Ic className="h-4 w-4 text-amber-500" /> {t}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
function Stat({ dark, icon: Icon, value, label }) {
  return (
    <div className={"rounded-2xl border p-4 " + (dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
      <Icon className="mb-2 h-5 w-5 text-amber-500" />
      <p className={"text-2xl font-extrabold " + (dark ? "text-slate-100" : "text-slate-900")}>{value}</p>
      <p className={"text-xs " + (dark ? "text-slate-400" : "text-slate-500")}>{label}</p>
    </div>
  );
}

/* ============================================================
   SUBJECT
   ============================================================ */
function SubjectView({ dark, subjectKey, allChapters, go, bookmarks, progress }) {
  const s = subjectMeta(subjectKey);
  const Icon = s.icon;
  const chs = allChapters.filter((c) => c.subject === subjectKey);
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  return (
    <div className="space-y-5">
      <button onClick={() => go({ name: "home" })} className={"flex items-center gap-1.5 text-sm font-medium " + (dark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800")}>
        <ArrowLeft className="h-4 w-4" /> হোম
      </button>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white"><Icon className="h-6 w-6" /></div>
        <div>
          <h1 className={"text-2xl font-black " + (dark ? "text-slate-100" : "text-slate-900")}>{s.name}</h1>
          <p className={"text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>{chs.length}টি অধ্যায়</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {chs.map((c, i) => {
          const p = progress[c.id] || {};
          return (
            <button key={c.id} onClick={() => go({ name: "chapter", chapterId: c.id, tab: "theory" })}
              className={"group flex items-center gap-3 rounded-xl border p-4 text-left transition-all hover:border-amber-500 " + card}>
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-sm font-bold text-amber-500">{i + 1}</span>
              <div className="flex-1">
                <p className={"font-semibold " + (dark ? "text-slate-100" : "text-slate-900")}>{c.name}</p>
                {p.lastScore != null && <p className="text-xs text-emerald-500">শেষ স্কোর {p.lastScore}%</p>}
              </div>
              <div className="flex items-center gap-1.5">
                {bookmarks.includes(c.id) && <Bookmark className="h-4 w-4 fill-amber-500 text-amber-500" />}
                {p.done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                <ChevronRight className={"h-4 w-4 " + (dark ? "text-slate-600" : "text-slate-300")} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   CHAPTER (tabbed)
   ============================================================ */
const TABS = [
  { key: "theory", label: "তত্ত্ব", icon: BookOpen },
  { key: "points", label: "সূত্র", icon: Sigma },
  { key: "tricks", label: "শর্ট ট্রিকস", icon: Lightbulb },
  { key: "pyq", label: "Previous Year", icon: FileQuestion },
  { key: "practice", label: "MCQ Practice", icon: ListChecks },
  { key: "mock", label: "Mock Test", icon: Timer },
  { key: "pdf", label: "PDF Notes", icon: FileText },
  { key: "video", label: "ভিডিও ক্লাস", icon: Video },
];

function ChapterView({ dark, chapter, content, pdfs, bookmarked, done, note, onToggleBookmark, onMarkDone, onSaveNote, onScore, tab, setTab, go }) {
  const [noteDraft, setNoteDraft] = useState(note);
  useEffect(() => { setNoteDraft(note); }, [chapter?.id]);
  if (!chapter) return <p>অধ্যায় পাওয়া যায়নি।</p>;
  const cur = tab || "theory";
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  const s = subjectMeta(chapter.subject);

  return (
    <div className="space-y-5">
      <button onClick={() => go({ name: "subject", subjectKey: chapter.subject })} className={"flex items-center gap-1.5 text-sm font-medium " + (dark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800")}>
        <ArrowLeft className="h-4 w-4" /> {s.name}
      </button>

      <div className={"flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-5 " + card}>
        <div>
          <p className="text-xs font-semibold text-amber-500">{s.name}</p>
          <h1 className={"mt-1 text-2xl font-black " + (dark ? "text-slate-100" : "text-slate-900")}>{chapter.name}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={onToggleBookmark}
            className={"flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors " + (bookmarked ? "bg-amber-500 text-white" : dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700")}>
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />} {bookmarked ? "সংরক্ষিত" : "বুকমার্ক"}
          </button>
          <button onClick={onMarkDone}
            className={"flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors " + (done ? "bg-emerald-500 text-white" : dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700")}>
            <Check className="h-4 w-4" /> {done ? "সম্পন্ন" : "সম্পন্ন করুন"}
          </button>
        </div>
      </div>

      {/* tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = cur === t.key;
          return (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={"flex flex-shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors " +
                (active ? "bg-slate-900 text-white" : dark ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:border-amber-500")}>
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* panel */}
      <div className={"rounded-2xl border p-5 sm:p-6 " + card}>
        {cur === "theory" && <Theory text={content.theory} dark={dark} />}

        {cur === "points" && (
          content.points?.length ? (
            <ul className="space-y-2.5">
              {content.points.map((p, i) => (
                <li key={i} className={"flex gap-3 rounded-xl border p-3 " + (dark ? "border-slate-800 bg-slate-800/40" : "border-slate-100 bg-slate-50")}>
                  <Sigma className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
                  <span className={dark ? "text-slate-200" : "text-slate-700"}>{p}</span>
                </li>
              ))}
            </ul>
          ) : <Empty dark={dark} text="সূত্র এখনো যোগ করা হয়নি।" />
        )}

        {cur === "tricks" && (
          content.tricks?.length ? (
            <ul className="space-y-2.5">
              {content.tricks.map((t, i) => (
                <li key={i} className={"flex gap-3 rounded-xl border p-3 " + (dark ? "border-amber-900/40 bg-amber-500/5" : "border-amber-100 bg-amber-50")}>
                  <Lightbulb className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
                  <span className={dark ? "text-slate-200" : "text-slate-700"}>{t}</span>
                </li>
              ))}
            </ul>
          ) : <Empty dark={dark} text="শর্ট ট্রিকস এখনো যোগ করা হয়নি।" />
        )}

        {cur === "pyq" && (
          content.pyq?.length ? (
            <div className="space-y-3">
              {content.pyq.map((p, i) => (
                <div key={i} className={"rounded-xl border p-4 " + (dark ? "border-slate-800" : "border-slate-200")}>
                  <p className={"font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>প্রশ্ন: {p.q}</p>
                  <p className={"mt-1.5 text-sm " + (dark ? "text-emerald-400" : "text-emerald-600")}><span className="font-semibold">উত্তর: </span>{p.a}</p>
                </div>
              ))}
            </div>
          ) : <Empty dark={dark} text="Previous Year প্রশ্ন এখনো যোগ করা হয়নি।" />
        )}

        {cur === "practice" && <Quiz key={chapter.id + "p"} questions={content.mcq || []} mode="practice" dark={dark} chapterName={chapter.name} onFinish={onScore} />}

        {cur === "mock" && (
          <div>
            <div className={"mb-4 flex items-center gap-2 rounded-xl p-3 text-sm " + (dark ? "bg-slate-800 text-slate-300" : "bg-amber-50 text-amber-700")}>
              <Clock className="h-4 w-4" /> প্রতিটি প্রশ্নে ১ মিনিট। সময় শেষ হলে স্বয়ংক্রিয়ভাবে জমা হবে।
            </div>
            <Quiz key={chapter.id + "m"} questions={content.mcq || []} mode="mock" dark={dark} chapterName={chapter.name} onFinish={onScore} />
          </div>
        )}

        {cur === "pdf" && (
          pdfs.length ? (
            <div className="space-y-4">
              {pdfs.map((p) => <PdfItem key={p.id} pdf={p} dark={dark} />)}
            </div>
          ) : <Empty dark={dark} text="এই অধ্যায়ে কোনো PDF নোট নেই। অ্যাডমিন প্যানেল থেকে PDF আপলোড করুন।" />
        )}

        {cur === "video" && (
          content.video ? (
            <div className="aspect-video overflow-hidden rounded-xl">
              <iframe title="video" src={toEmbed(content.video)} className="h-full w-full" allowFullScreen />
            </div>
          ) : <Empty dark={dark} text="ভিডিও ক্লাস এখনো যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে ভিডিও লিংক যোগ করুন।" />
        )}
      </div>

      {/* personal note */}
      <div className={"rounded-2xl border p-5 " + card}>
        <p className={"mb-2 flex items-center gap-1.5 text-sm font-bold " + (dark ? "text-slate-200" : "text-slate-800")}><NotebookPen className="h-4 w-4 text-amber-500" /> আমার নোট</p>
        <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={3}
          placeholder="এই অধ্যায় সম্পর্কে নিজের নোট লিখুন…"
          className={"w-full rounded-xl border p-3 text-sm outline-none focus:border-amber-500 " + (dark ? "border-slate-700 bg-slate-800 text-slate-100 placeholder-slate-500" : "border-slate-200 bg-white text-slate-900 placeholder-slate-400")} />
        <button onClick={() => onSaveNote(noteDraft)} className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-600">
          <Save className="h-4 w-4" /> নোট সংরক্ষণ
        </button>
      </div>
    </div>
  );
}
function PdfItem({ pdf, dark }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={"rounded-xl border " + (dark ? "border-slate-800" : "border-slate-200")}>
      <div className="flex items-center gap-3 p-4">
        <FileText className="h-6 w-6 text-rose-500" />
        <div className="flex-1">
          <p className={"font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{pdf.name}</p>
          <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-400")}>{(pdf.size / 1024).toFixed(0)} KB</p>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white">
          <Eye className="h-4 w-4" /> {open ? "বন্ধ" : "খুলুন"}
        </button>
      </div>
      {open && <div className="px-4 pb-4"><PdfFrame pdfId={pdf.id} dark={dark} /></div>}
    </div>
  );
}
function Empty({ dark, text }) {
  return (
    <div className={"flex flex-col items-center gap-2 py-10 text-center " + (dark ? "text-slate-500" : "text-slate-400")}>
      <FileQuestion className="h-8 w-8" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
function toEmbed(url) {
  try {
    if (url.includes("watch?v=")) return url.replace("watch?v=", "embed/");
    if (url.includes("youtu.be/")) return url.replace("youtu.be/", "www.youtube.com/embed/");
    return url;
  } catch { return url; }
}

/* ============================================================
   SEARCH
   ============================================================ */
function SearchView({ dark, query, results, go, setSearchBarOpen }) {
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  return (
    <div className="space-y-4">
      <h1 className={"text-xl font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>অনুসন্ধান</h1>
      {!query.trim() ? (
        <div className="text-center">
          <button onClick={() => setSearchBarOpen(true)} className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white">উপরের সার্চ বারে টাইপ করুন</button>
        </div>
      ) : results.length ? (
        <>
          <p className={"text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>"{query}" — {results.length}টি ফলাফল</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {results.map((c) => (
              <button key={c.id} onClick={() => go({ name: "chapter", chapterId: c.id, tab: "theory" })}
                className={"flex items-center gap-3 rounded-xl border p-4 text-left transition-colors hover:border-amber-500 " + card}>
                <BookOpen className="h-5 w-5 text-amber-500" />
                <div>
                  <p className={"font-semibold " + (dark ? "text-slate-100" : "text-slate-900")}>{c.name}</p>
                  <p className="text-xs text-amber-500">{subjectMeta(c.subject)?.name}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      ) : <Empty dark={dark} text={'"' + query + '" সম্পর্কিত কোনো অধ্যায় পাওয়া যায়নি।'} />}
    </div>
  );
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function DashboardView({ dark, allChapters, bookmarks, progress, scores, notes, go }) {
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  const total = allChapters.length;
  const done = Object.values(progress).filter((p) => p.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const bmChapters = allChapters.filter((c) => bookmarks.includes(c.id));
  const noteChapters = allChapters.filter((c) => notes[c.id] && notes[c.id].trim());

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white"><LayoutDashboard className="h-6 w-6" /></div>
        <h1 className={"text-2xl font-black " + (dark ? "text-slate-100" : "text-slate-900")}>আমার ড্যাশবোর্ড</h1>
      </div>

      {/* progress */}
      <div className={"rounded-2xl border p-5 " + card}>
        <div className="mb-2 flex items-center justify-between">
          <p className={"font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>সামগ্রিক অগ্রগতি</p>
          <p className="text-sm font-bold text-amber-500">{pct}%</p>
        </div>
        <div className={"h-3 w-full overflow-hidden rounded-full " + (dark ? "bg-slate-800" : "bg-slate-200")}>
          <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all" style={{ width: pct + "%" }} />
        </div>
        <p className={"mt-2 text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>{done} / {total} অধ্যায় সম্পন্ন</p>

        {/* per subject */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {SUBJECTS.map((s) => {
            const chs = allChapters.filter((c) => c.subject === s.key);
            const d = chs.filter((c) => (progress[c.id] || {}).done).length;
            const p = chs.length ? Math.round((d / chs.length) * 100) : 0;
            return (
              <div key={s.key} className={"rounded-xl border p-3 " + (dark ? "border-slate-800" : "border-slate-100")}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className={dark ? "text-slate-300" : "text-slate-700"}>{s.name}</span>
                  <span className="text-amber-500">{d}/{chs.length}</span>
                </div>
                <div className={"h-2 overflow-hidden rounded-full " + (dark ? "bg-slate-800" : "bg-slate-200")}>
                  <div className="h-full rounded-full bg-amber-500" style={{ width: p + "%" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* bookmarks */}
      <div>
        <p className={"mb-3 flex items-center gap-1.5 font-bold " + (dark ? "text-slate-100" : "text-slate-900")}><Bookmark className="h-5 w-5 text-amber-500" /> সংরক্ষিত অধ্যায় ({bmChapters.length})</p>
        {bmChapters.length ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {bmChapters.map((c) => (
              <button key={c.id} onClick={() => go({ name: "chapter", chapterId: c.id, tab: "theory" })}
                className={"flex items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:border-amber-500 " + card}>
                <BookmarkCheck className="h-4 w-4 text-amber-500" />
                <div><p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{c.name}</p><p className="text-xs text-amber-500">{subjectMeta(c.subject)?.name}</p></div>
              </button>
            ))}
          </div>
        ) : <p className={"text-sm " + (dark ? "text-slate-500" : "text-slate-400")}>এখনো কোনো অধ্যায় বুকমার্ক করেননি।</p>}
      </div>

      {/* recent scores */}
      <div>
        <p className={"mb-3 flex items-center gap-1.5 font-bold " + (dark ? "text-slate-100" : "text-slate-900")}><TrendingUp className="h-5 w-5 text-amber-500" /> সাম্প্রতিক কুইজ স্কোর</p>
        {scores.length ? (
          <div className={"divide-y overflow-hidden rounded-2xl border " + (dark ? "divide-slate-800 border-slate-800" : "divide-slate-100 border-slate-200")}>
            {scores.slice(0, 8).map((sc, i) => {
              const p = Math.round((sc.score / sc.total) * 100);
              return (
                <div key={i} className={"flex items-center justify-between p-3.5 " + card}>
                  <div className="flex items-center gap-3">
                    <Award className={"h-5 w-5 " + (p >= 60 ? "text-emerald-500" : "text-amber-500")} />
                    <div>
                      <p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{sc.name || "কুইজ"}</p>
                      <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-400")}>{new Date(sc.date).toLocaleDateString("bn-BD")}</p>
                    </div>
                  </div>
                  <span className={"rounded-full px-3 py-1 text-sm font-bold " + (p >= 60 ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-500")}>{sc.score}/{sc.total}</span>
                </div>
              );
            })}
          </div>
        ) : <p className={"text-sm " + (dark ? "text-slate-500" : "text-slate-400")}>এখনো কোনো কুইজ দেননি।</p>}
      </div>

      {/* notes */}
      {noteChapters.length > 0 && (
        <div>
          <p className={"mb-3 flex items-center gap-1.5 font-bold " + (dark ? "text-slate-100" : "text-slate-900")}><NotebookPen className="h-5 w-5 text-amber-500" /> আমার নোট</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {noteChapters.map((c) => (
              <button key={c.id} onClick={() => go({ name: "chapter", chapterId: c.id, tab: "theory" })} className={"rounded-xl border p-3 text-left " + card}>
                <p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{c.name}</p>
                <p className={"mt-1 line-clamp-2 text-xs " + (dark ? "text-slate-400" : "text-slate-500")}>{notes[c.id]}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ADMIN PANEL
   ============================================================ */
function AdminView(props) {
  const { dark, authed, setAuthed, profile } = props;
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm py-10">
        <div className={"rounded-3xl border p-8 text-center " + card}>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900"><Lock className="h-8 w-8 text-amber-500" /></div>
          <h1 className={"text-xl font-black " + (dark ? "text-slate-100" : "text-slate-900")}>অ্যাডমিন প্যানেল</h1>
          <p className={"mt-1 text-sm " + (dark ? "text-slate-400" : "text-slate-500")}>চালিয়ে যেতে পাসওয়ার্ড দিন</p>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            placeholder="পাসওয়ার্ড" className={"mt-5 w-full rounded-xl border p-3 text-center outline-none focus:border-amber-500 " + (dark ? "border-slate-700 bg-slate-800 text-slate-100" : "border-slate-200 bg-white text-slate-900")} />
          {err && <p className="mt-2 text-sm text-rose-500">{err}</p>}
          <button onClick={submit} className="mt-4 w-full rounded-xl bg-amber-500 py-3 font-semibold text-white transition-colors hover:bg-amber-600">প্রবেশ করুন</button>
          <p className={"mt-3 text-xs " + (dark ? "text-slate-600" : "text-slate-400")}>ডিফল্ট পাসওয়ার্ড: admin123</p>
        </div>
      </div>
    );
    function submit() { if (pass === profile.adminPass) { setAuthed(true); setErr(""); } else setErr("ভুল পাসওয়ার্ড।"); }
  }

  return <AdminPanel {...props} />;
}

function AdminPanel({ dark, profile, setProfile, allChapters, custom, setCustom, overrides, setOverrides, quizzes, setQuizzes, pdfs, setPdfs, saveDb, getContent }) {
  const [tab, setTab] = useState("content");
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  const aTabs = [
    { k: "content", label: "কনটেন্ট", icon: BookOpen },
    { k: "quiz", label: "কুইজ", icon: ListChecks },
    { k: "chapter", label: "অধ্যায়", icon: Plus },
    { k: "pdf", label: "PDF", icon: FileText },
    { k: "profile", label: "প্রোফাইল ও ছবি", icon: User },
  ];
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900"><Shield className="h-6 w-6 text-amber-500" /></div>
        <h1 className={"text-2xl font-black " + (dark ? "text-slate-100" : "text-slate-900")}>অ্যাডমিন প্যানেল</h1>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {aTabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.k} onClick={() => setTab(t.k)}
              className={"flex flex-shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors " +
                (tab === t.k ? "bg-amber-500 text-white" : dark ? "bg-slate-800 text-slate-300" : "bg-white text-slate-600 border border-slate-200")}>
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "content" && <AdminContent {...{ dark, allChapters, overrides, setOverrides, saveDb, getContent }} />}
      {tab === "quiz" && <AdminQuiz {...{ dark, allChapters, quizzes, setQuizzes, saveDb }} />}
      {tab === "chapter" && <AdminChapter {...{ dark, custom, setCustom, saveDb }} />}
      {tab === "pdf" && <AdminPdf {...{ dark, allChapters, pdfs, setPdfs, saveDb }} />}
      {tab === "profile" && <AdminProfile {...{ dark, profile, setProfile, saveDb }} />}
    </div>
  );
}

function FieldLabel({ dark, children }) { return <label className={"mb-1 block text-sm font-semibold " + (dark ? "text-slate-300" : "text-slate-700")}>{children}</label>; }
function inputCls(dark) { return "w-full rounded-xl border p-2.5 text-sm outline-none focus:border-amber-500 " + (dark ? "border-slate-700 bg-slate-800 text-slate-100 placeholder-slate-500" : "border-slate-200 bg-white text-slate-900 placeholder-slate-400"); }

/* --- content editor --- */
function AdminContent({ dark, allChapters, overrides, setOverrides, saveDb, getContent }) {
  const [chId, setChId] = useState(allChapters[0]?.id || "");
  const c = getContent(chId);
  const base = SEED[chId] || {};
  const [theory, setTheory] = useState("");
  const [points, setPoints] = useState("");
  const [tricks, setTricks] = useState("");
  const [pyq, setPyq] = useState("");
  const [video, setVideo] = useState("");
  const [saved, setSaved] = useState(false);
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

  useEffect(() => {
    const ov = overrides[chId] || {};
    setTheory(ov.theory ?? base.theory ?? "");
    setPoints((ov.points ?? base.points ?? []).join("\n"));
    setTricks((ov.tricks ?? base.tricks ?? []).join("\n"));
    setPyq((ov.pyq ?? base.pyq ?? []).map((p) => p.q + " :: " + p.a).join("\n"));
    setVideo(ov.video ?? base.video ?? "");
  }, [chId]);

  function save() {
    const patch = {
      theory,
      points: points.split("\n").map((x) => x.trim()).filter(Boolean),
      tricks: tricks.split("\n").map((x) => x.trim()).filter(Boolean),
      pyq: pyq.split("\n").map((l) => { const [q, a] = l.split("::"); return q && a ? { q: q.trim(), a: a.trim() } : null; }).filter(Boolean),
      video,
    };
    const next = { ...overrides, [chId]: patch };
    setOverrides(next); saveDb({ overrides: next });
    setSaved(true); setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className={"space-y-4 rounded-2xl border p-5 " + card}>
      <div>
        <FieldLabel dark={dark}>অধ্যায় নির্বাচন করুন</FieldLabel>
        <select value={chId} onChange={(e) => setChId(e.target.value)} className={inputCls(dark)}>
          {SUBJECTS.map((s) => (
            <optgroup key={s.key} label={s.name}>
              {allChapters.filter((c) => c.subject === s.key).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div><FieldLabel dark={dark}>তত্ত্ব (### দিয়ে শিরোনাম, • দিয়ে বুলেট)</FieldLabel>
        <textarea rows={6} value={theory} onChange={(e) => setTheory(e.target.value)} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>গুরুত্বপূর্ণ সূত্র (প্রতি লাইনে একটি)</FieldLabel>
        <textarea rows={4} value={points} onChange={(e) => setPoints(e.target.value)} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>শর্ট ট্রিকস (প্রতি লাইনে একটি)</FieldLabel>
        <textarea rows={3} value={tricks} onChange={(e) => setTricks(e.target.value)} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>Previous Year প্রশ্ন (ফরম্যাট: প্রশ্ন :: উত্তর)</FieldLabel>
        <textarea rows={3} value={pyq} onChange={(e) => setPyq(e.target.value)} className={inputCls(dark)} placeholder="৪৫০-এর ২০% কত? :: ৯০" /></div>
      <div><FieldLabel dark={dark}>ভিডিও লিংক (YouTube)</FieldLabel>
        <input value={video} onChange={(e) => setVideo(e.target.value)} className={inputCls(dark)} placeholder="https://www.youtube.com/watch?v=..." /></div>
      <button onClick={save} className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600">
        {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />} {saved ? "সংরক্ষিত হয়েছে" : "কনটেন্ট সংরক্ষণ"}
      </button>
    </div>
  );
}

/* --- quiz editor --- */
function AdminQuiz({ dark, allChapters, quizzes, setQuizzes, saveDb }) {
  const [chId, setChId] = useState(allChapters[0]?.id || "");
  const list = quizzes[chId] || [];
  const seedList = (SEED[chId]?.mcq) || [];
  const blank = { q: "", options: ["", "", "", ""], correct: 0, exp: "" };
  const [form, setForm] = useState(blank);
  const [editIdx, setEditIdx] = useState(-1);
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

  function persist(next) { const nq = { ...quizzes, [chId]: next }; setQuizzes(nq); saveDb({ quizzes: nq }); }
  function add() {
    if (!form.q.trim() || form.options.some((o) => !o.trim())) { alert("প্রশ্ন ও চারটি অপশন পূরণ করুন।"); return; }
    if (editIdx >= 0) { const next = [...list]; next[editIdx] = form; persist(next); setEditIdx(-1); }
    else persist([...list, form]);
    setForm(blank);
  }
  function edit(i) { setForm(list[i]); setEditIdx(i); }
  function del(i) { if (confirm("এই প্রশ্নটি মুছবেন?")) persist(list.filter((_, j) => j !== i)); }

  return (
    <div className="space-y-4">
      <div className={"rounded-2xl border p-5 " + card}>
        <FieldLabel dark={dark}>অধ্যায় নির্বাচন</FieldLabel>
        <select value={chId} onChange={(e) => { setChId(e.target.value); setForm(blank); setEditIdx(-1); }} className={inputCls(dark)}>
          {SUBJECTS.map((s) => (
            <optgroup key={s.key} label={s.name}>
              {allChapters.filter((c) => c.subject === s.key).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
      </div>

      <div className={"space-y-3 rounded-2xl border p-5 " + card}>
        <p className={"font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>{editIdx >= 0 ? "প্রশ্ন সম্পাদনা" : "নতুন প্রশ্ন যোগ"}</p>
        <div><FieldLabel dark={dark}>প্রশ্ন</FieldLabel><input value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} className={inputCls(dark)} /></div>
        <div className="grid gap-2 sm:grid-cols-2">
          {form.options.map((o, i) => (
            <div key={i}>
              <FieldLabel dark={dark}>অপশন {["ক", "খ", "গ", "ঘ"][i]}</FieldLabel>
              <div className="flex items-center gap-2">
                <input type="radio" checked={form.correct === i} onChange={() => setForm({ ...form, correct: i })} className="h-4 w-4 accent-amber-500" />
                <input value={o} onChange={(e) => { const n = [...form.options]; n[i] = e.target.value; setForm({ ...form, options: n }); }} className={inputCls(dark)} />
              </div>
            </div>
          ))}
        </div>
        <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-400")}>সঠিক উত্তরের পাশে রেডিও বাটন বাছুন।</p>
        <div><FieldLabel dark={dark}>ব্যাখ্যা</FieldLabel><input value={form.exp} onChange={(e) => setForm({ ...form, exp: e.target.value })} className={inputCls(dark)} /></div>
        <div className="flex gap-2">
          <button onClick={add} className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600"><Plus className="h-4 w-4" /> {editIdx >= 0 ? "আপডেট" : "যোগ করুন"}</button>
          {editIdx >= 0 && <button onClick={() => { setForm(blank); setEditIdx(-1); }} className={"rounded-xl px-4 py-2.5 text-sm font-medium " + (dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700")}>বাতিল</button>}
        </div>
      </div>

      {seedList.length > 0 && (
        <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-400")}>এই অধ্যায়ে {seedList.length}টি বিল্ট-ইন প্রশ্ন আছে (পরিবর্তনযোগ্য নয়)। নিচে আপনার যোগ করা প্রশ্নগুলো দেখানো হচ্ছে।</p>
      )}
      <div className="space-y-2">
        {list.map((m, i) => (
          <div key={i} className={"flex items-start gap-3 rounded-xl border p-3 " + card}>
            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-sm font-bold text-amber-500">{i + 1}</span>
            <div className="flex-1">
              <p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{m.q}</p>
              <p className="text-xs text-emerald-500">সঠিক: {m.options[m.correct]}</p>
            </div>
            <button onClick={() => edit(i)} className="rounded-lg p-1.5 text-amber-500 hover:bg-amber-500/10"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => del(i)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {!list.length && <p className={"text-sm " + (dark ? "text-slate-500" : "text-slate-400")}>আপনি এখনো এই অধ্যায়ে কোনো প্রশ্ন যোগ করেননি।</p>}
      </div>
    </div>
  );
}

/* --- chapter manager --- */
function AdminChapter({ dark, custom, setCustom, saveDb }) {
  const [subject, setSubject] = useState("reasoning");
  const [name, setName] = useState("");
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";
  function add() {
    if (!name.trim()) return;
    const next = [...custom, { id: "custom_" + uid(), subject, name: name.trim() }];
    setCustom(next); saveDb({ custom: next }); setName("");
  }
  function del(id) { if (confirm("অধ্যায়টি মুছবেন?")) { const next = custom.filter((c) => c.id !== id); setCustom(next); saveDb({ custom: next }); } }
  return (
    <div className="space-y-4">
      <div className={"space-y-3 rounded-2xl border p-5 " + card}>
        <p className={"font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>নতুন অধ্যায় যোগ করুন</p>
        <div><FieldLabel dark={dark}>বিষয়</FieldLabel>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls(dark)}>
            {SUBJECTS.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
          </select>
        </div>
        <div><FieldLabel dark={dark}>অধ্যায়ের নাম</FieldLabel><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls(dark)} placeholder="যেমন: সংখ্যা সিরিজ" /></div>
        <button onClick={add} className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600"><Plus className="h-4 w-4" /> অধ্যায় যোগ করুন</button>
      </div>
      <div>
        <p className={"mb-2 text-sm font-semibold " + (dark ? "text-slate-300" : "text-slate-700")}>আপনার যোগ করা অধ্যায় ({custom.length})</p>
        <div className="space-y-2">
          {custom.map((c) => (
            <div key={c.id} className={"flex items-center gap-3 rounded-xl border p-3 " + card}>
              <BookOpen className="h-4 w-4 text-amber-500" />
              <div className="flex-1"><p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{c.name}</p><p className="text-xs text-amber-500">{subjectMeta(c.subject)?.name}</p></div>
              <button onClick={() => del(c.id)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {!custom.length && <p className={"text-sm " + (dark ? "text-slate-500" : "text-slate-400")}>বিল্ট-ইন অধ্যায়ের পাশাপাশি এখানে নিজের অধ্যায় যোগ করতে পারবেন।</p>}
        </div>
      </div>
    </div>
  );
}

/* --- pdf manager --- */
function AdminPdf({ dark, allChapters, pdfs, setPdfs, saveDb }) {
  const [chId, setChId] = useState(allChapters[0]?.id || "");
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

  async function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") { alert("শুধু PDF ফাইল আপলোড করুন।"); return; }
    if (f.size > 4.5 * 1024 * 1024) { alert("এই প্রিভিউতে PDF সর্বোচ্চ ৪.৫ MB। প্রোডাকশন সার্ভারে কোনো সীমা নেই।"); return; }
    setBusy(true);
    const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
    const id = uid();
    await store.set("sscgd_pdf_" + id, dataUrl);
    const next = [...pdfs, { id, name: f.name, size: f.size, chapterId: chId }];
    setPdfs(next); saveDb({ pdfs: next });
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  }
  async function del(p) {
    if (!confirm("PDF মুছবেন?")) return;
    await store.del("sscgd_pdf_" + p.id);
    const next = pdfs.filter((x) => x.id !== p.id);
    setPdfs(next); saveDb({ pdfs: next });
  }

  return (
    <div className="space-y-4">
      <div className={"space-y-3 rounded-2xl border p-5 " + card}>
        <p className={"font-bold " + (dark ? "text-slate-100" : "text-slate-900")}>PDF নোট আপলোড</p>
        <div><FieldLabel dark={dark}>কোন অধ্যায়ে যুক্ত হবে</FieldLabel>
          <select value={chId} onChange={(e) => setChId(e.target.value)} className={inputCls(dark)}>
            {SUBJECTS.map((s) => (
              <optgroup key={s.key} label={s.name}>
                {allChapters.filter((c) => c.subject === s.key).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        {/* native label wrapping for reliable mobile file picker */}
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-400 py-6 text-amber-500 transition-colors hover:bg-amber-500/5">
          <Upload className="h-5 w-5" /> {busy ? "আপলোড হচ্ছে…" : "PDF নির্বাচন করুন"}
          <input ref={fileRef} type="file" accept="application/pdf" onChange={onFile} className="hidden" />
        </label>
        <p className={"text-xs " + (dark ? "text-slate-500" : "text-slate-400")}>PDF সরাসরি ব্রাউজারে নিরাপদে সংরক্ষিত হয় — কোনো বাহ্যিক লিংক নয়।</p>
      </div>
      <div>
        <p className={"mb-2 text-sm font-semibold " + (dark ? "text-slate-300" : "text-slate-700")}>আপলোড করা PDF ({pdfs.length})</p>
        <div className="space-y-2">
          {pdfs.map((p) => (
            <div key={p.id} className={"flex items-center gap-3 rounded-xl border p-3 " + card}>
              <FileText className="h-5 w-5 text-rose-500" />
              <div className="flex-1"><p className={"text-sm font-medium " + (dark ? "text-slate-100" : "text-slate-900")}>{p.name}</p>
                <p className="text-xs text-amber-500">{allChapters.find((c) => c.id === p.chapterId)?.name} • {(p.size / 1024).toFixed(0)} KB</p></div>
              <button onClick={() => del(p)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {!pdfs.length && <p className={"text-sm " + (dark ? "text-slate-500" : "text-slate-400")}>এখনো কোনো PDF আপলোড করা হয়নি।</p>}
        </div>
      </div>
    </div>
  );
}

/* --- profile & image --- */
function AdminProfile({ dark, profile, setProfile, saveDb }) {
  const [f, setF] = useState(profile);
  const [saved, setSaved] = useState(false);
  const card = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    // downscale via canvas so it fits storage comfortably
    const dataUrl = await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 420; let { width, height } = img;
          if (width > height && width > max) { height = height * max / width; width = max; }
          else if (height > max) { width = width * max / height; height = max; }
          const cv = document.createElement("canvas"); cv.width = width; cv.height = height;
          cv.getContext("2d").drawImage(img, 0, 0, width, height);
          res(cv.toDataURL("image/jpeg", 0.85));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
    setF({ ...f, photo: dataUrl });
  }
  function save() { setProfile(f); saveDb({ profile: f }); setSaved(true); setTimeout(() => setSaved(false), 1500); }

  return (
    <div className={"space-y-4 rounded-2xl border p-5 " + card}>
      <div className="flex items-center gap-4">
        {f.photo ? <img src={f.photo} className="h-20 w-20 rounded-2xl border-2 border-amber-500 object-cover" alt="" />
          : <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-amber-500 bg-slate-800 text-2xl font-black text-amber-400">AH</div>}
        <label className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">
          <Upload className="mr-1.5 inline h-4 w-4" /> ছবি আপলোড
          <input type="file" accept="image/*" onChange={onPhoto} className="hidden" />
        </label>
        {f.photo && <button onClick={() => setF({ ...f, photo: "" })} className="text-sm text-rose-500">সরান</button>}
      </div>
      <div><FieldLabel dark={dark}>নাম</FieldLabel><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>শিক্ষাগত পরিচয়</FieldLabel><input value={f.edu} onChange={(e) => setF({ ...f, edu: e.target.value })} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>হোমপেজ বার্তা</FieldLabel><textarea rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className={inputCls(dark)} /></div>
      <div><FieldLabel dark={dark}>অ্যাডমিন পাসওয়ার্ড</FieldLabel><input value={f.adminPass} onChange={(e) => setF({ ...f, adminPass: e.target.value })} className={inputCls(dark)} /></div>
      <button onClick={save} className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-amber-600">
        {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />} {saved ? "সংরক্ষিত হয়েছে" : "প্রোফাইল সংরক্ষণ"}
      </button>
    </div>
  );
}
