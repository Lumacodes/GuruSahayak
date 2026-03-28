# गुरु सहायक — GuruSahayak
### *Because one teacher shouldn't have to be five.*

<p align="center">
  <img src="https://img.shields.io/badge/Built%20with-Gemini%202.0%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/Language-Hindi%20%2B%20English-FF9933?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Target-Indian%20Classrooms-138808?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Team-First%20Year%20Students-blueviolet?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Live-success?style=for-the-badge" />
</p>

---

---

## The Team

We're four first-year students who stayed up too many nights on this — not because we had to, but because the problem felt too important to do halfway.

| Name | Role |
|---|---|
| **Subhajit Kumar Das** | Project Lead ·  Frontend |
| **Saptarshe Roy** | Gemini API integration · UI design |
| **Pranay Saha** | Worksheet generator logic, bilingual system |
| **Aditya Paswan** | Research & QA · testing across devices and Hindi |

None of us had built something like this before. That turned out to be an advantage — we didn't know what corners to cut, so we didn't cut them.

---

## The Problem Nobody Talks About

Somewhere in India right now, a single teacher is standing in front of five different grades — Class 2 through Class 6 — all in the same room.

She has one blackboard. One piece of chalk. And maybe 45 minutes.

She didn't choose this. **India has over 1.1 million single-teacher schools.** These aren't edge cases or statistics. They are the everyday reality of rural education in this country. Every morning, these teachers walk into classrooms that would overwhelm an entire staff — and they do it alone, without tools, without support, without time.

They don't need more training seminars.  
They don't need another EdTech app built for students in Mumbai with iPads.

**They need something that actually works for them.**

We're four first-year students. We can't fix the Indian education system. But when we read Problem Statement 3 — when we actually sat with what it was describing — we felt like we had to try to build something real. Not a demo. Not a prototype that looks good in screenshots. Something a teacher could genuinely pick up and use tomorrow morning.

GuruSahayak is that attempt.

---

## What It Does

GuruSahayak is an AI-powered teaching assistant built from the ground up for multi-grade Indian classrooms. It handles the preparation work — the stuff that eats a teacher's evenings — so they can walk in ready to teach instead of ready to collapse.

---

### 📋 Differentiated Worksheet Creator

A teacher managing Class 3 and Class 6 simultaneously can't hand both groups the same worksheet on the Water Cycle. Class 3 needs simple fill-in-the-blanks with relatable examples. Class 6 needs application questions and diagrams.

Writing both from scratch, after a full day of teaching, is exhausting. It shouldn't be.

Type a topic. Pick a grade. Choose a difficulty. Hit generate.

In under 10 seconds: a complete, print-ready worksheet with questions *and* an answer key, calibrated to that exact class level, aligned to the Indian NCERT curriculum. Works in English. Works in Hindi. Every question has a hidden expandable answer so the teacher can review at a glance — or let students check their own work.

---

### 🖍️ Blackboard Illustration Guide

Most AI tools assume you have a projector. A smartboard. A reliable power supply.

Most Indian rural classrooms have chalk.

This feature gives step-by-step drawing instructions for complex diagrams on a physical blackboard — the Water Cycle, Leaf Structure, the Solar System — with specific chalk colour suggestions and clearly sequenced steps any teacher can follow in real time, mid-lesson, without any preparation. No tech required on the teacher's end. Just chalk and confidence.

---

### 📅 Daily Class Planner

Managing five grades means managing five simultaneous attention spans, five different syllabuses, and a school day that never slows down.

The planner lets teachers map out their entire day — which grade does what activity, at what time, in which subject — saved locally so it's ready every morning without having to rebuild it from memory.

---

### 💬 Localized Doubt Solver

A student raises their hand mid-lesson. You know the concept, but you're not sure how to explain it simply — especially in Hindi, in a way a 9-year-old will actually understand.

The Doubt Solver takes any student question and returns a clear, warm, grade-appropriate explanation. Not a textbook definition copy-pasted from Wikipedia. An explanation the way a *good teacher* gives one — encouraging, simple, human.

---

## Why This One Is Different

The EdTech graveyard in India is full of products built for the *idea* of an Indian teacher, not real ones.

They require sign-ups. They assume 4G. They're in English only. They're optimised for students with devices, not teachers with chalk. They look beautiful and work nowhere that matters.

We tried to build the opposite of that.

**Bilingual by default.** The entire UI — every label, every button, every piece of generated content — switches between Hindi and English with one tap. Because a teacher shouldn't have to navigate an interface in a language they're not comfortable in.

**Offline-aware.** When the network drops (and it will), the app automatically falls back to high-quality pre-built templates instead of crashing. Teachers don't get a broken screen. They get a worksheet.

**Print-first.** Every worksheet, every planner entry, every visual aid guide is designed to be printed and put directly in students' hands. No student-side screens required.

**Zero onboarding.** A teacher who has never used an AI tool in their life can generate their first worksheet in under 60 seconds. No account. No tutorial. No confusion.

---

## Tech Stack

```
Frontend        Vanilla HTML, CSS, JavaScript — no framework, no build step
AI Engine       Google Gemini 2.0 Flash (via OpenRouter API)
Design System   Custom glassmorphism UI · Syne + DM Sans typefaces
Localisation    Inline bilingual data attributes (EN ↔ HI)
Persistence     localStorage for lesson plans across sessions
Deployment      Fully static — runs from a single folder, no server needed
```

We chose Gemini 2.0 Flash because it's fast enough that a teacher mid-lesson won't wait, accurate enough for curriculum-aligned content, and the prompts are engineered to return clean structured JSON every time — no broken layouts, no post-processing guesswork.

---

## Getting Started

No installation. No `npm install`. No Docker. No nothing.

```bash
git clone https://github.com/yourusername/gurusahayak
cd gurusahayak
```

Open `index.html` in any browser. That's it.

To enable AI generation, add your OpenRouter API key in `script.js`:

```js
const OR_API_KEY = "your-key-here";
```

No key? It still works. Offline fallback templates handle everything gracefully.

---

---

## What's Next

This isn't a project we're closing after the hackathon.

- [ ] Voice input — for teachers who find typing slow or uncomfortable
- [ ] More regional languages — Tamil, Telugu, Bengali, Marathi
- [ ] WhatsApp integration — generate and share worksheets without ever opening a browser
- [ ] Offline-first PWA with full service worker caching
- [ ] Quiz and activity generator
- [ ] Weekly lesson plan generator with NCERT curriculum tagging

---
