// ============================================================
// GuruSahayak — Script (OpenRouter AI) — Enhanced Version
// ============================================================
"use strict";

// ── CONFIGURATION ───────────────────────────────────────────
const OR_API_KEY  = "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";
const OR_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const OR_MODEL    = "google/gemini-2.0-flash-001";

// ── GLOBAL STATE ───────────────────────────────────────────
let currentLang = "en";
let isOnline    = navigator.onLine;
let lessonPlans = [];

// ── HELPER FUNCTIONS ───────────────────────────────────────
function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, type = "info", duration = 4000) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const icons = { success: "✅", error: "❌", info: "ℹ️", warn: "⚠️" };
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || "ℹ️"}</span>
    <span class="toast-msg">${escHtml(message)}</span>
    <button class="toast-close">✕</button>
  `;
  toast.querySelector(".toast-close").addEventListener("click", () => {
    toast.classList.add("toast-exit");
    setTimeout(() => toast.remove(), 300);
  });
  container.appendChild(toast);
  if (duration > 0) setTimeout(() => {
    if (toast.parentNode) toast.classList.add("toast-exit");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── ONLINE / OFFLINE DETECTION ─────────────────────────────
function updateConnectionBadge() {
  isOnline = navigator.onLine;
  const badge = document.getElementById("connectionBadge");
  if (!badge) return;
  badge.className = `connection-badge ${isOnline ? "online" : "offline"}`;
  const text = badge.querySelector(".badge-text");
  if (text) text.textContent = isOnline
    ? (currentLang === "en" ? "Online" : "ऑनलाइन")
    : (currentLang === "en" ? "Offline" : "ऑफलाइन");
}
window.addEventListener("online", () => {
  isOnline = true;
  updateConnectionBadge();
  showToast(currentLang === "en" ? "Back online! AI features available." : "वापस ऑनलाइन! AI सुविधाएं उपलब्ध।", "success");
});
window.addEventListener("offline", () => {
  isOnline = false;
  updateConnectionBadge();
  showToast(currentLang === "en" ? "You're offline. Using fallback content." : "आप ऑफलाइन हैं। फॉलबैक सामग्री उपयोग हो रही है।", "warn");
});

// ── NAVIGATION TABS ────────────────────────────────────────
function initNav() {
  const sectionIds = ["worksheet", "blackboard", "planner", "chat"];
  const navLinks = document.querySelectorAll(".nav-link[data-section]");

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      const sectionId = link.getAttribute("data-section");
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
      sectionIds.forEach(id => {
        const sec = document.getElementById(`section-${id}`);
        if (sec) sec.hidden = (id !== sectionId);
      });
    });
  });
}

// ── LANGUAGE TOGGLE ────────────────────────────────────────
function initLangToggle() {
  const langEN = document.getElementById("langEN");
  const langHI = document.getElementById("langHI");
  if (langEN) langEN.addEventListener("click", () => setLang("en"));
  if (langHI) langHI.addEventListener("click", () => setLang("hi"));
}

function setLang(lang) {
  currentLang = lang;
  document.getElementById("langEN")?.classList.toggle("active", lang === "en");
  document.getElementById("langHI")?.classList.toggle("active", lang === "hi");
  document.querySelectorAll("[data-en]").forEach(el => {
    if (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA") return;
    const text = el.getAttribute(`data-${lang}`);
    if (text !== null) el.textContent = text;
  });
  document.querySelectorAll("select option[data-en]").forEach(opt => {
    const text = opt.getAttribute(`data-${lang}`);
    if (text) opt.textContent = text;
  });
  updateConnectionBadge();
  renderPlannerTable();
}

// ── OPENROUTER API CALL ────────────────────────────────────
async function callOpenRouter(prompt) {
  if (!isOnline) throw new Error("offline");
  const response = await fetch(OR_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OR_API_KEY}`,
      "HTTP-Referer": window.location.href,
      "X-Title": "GuruSahayak"
    },
    body: JSON.stringify({
      model: OR_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1800
    })
  });
  if (!response.ok) {
    let errMsg = `API error ${response.status}`;
    try {
      const errData = await response.json();
      errMsg = errData.error?.message || errMsg;
    } catch(e) {}
    throw new Error(errMsg);
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty response from OpenRouter");
  return text;
}

function parseJsonResponse(raw) {
  const clean = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(clean);
}

// ── WORKSHEET GENERATION (with answers) ────────────────────
function buildWorksheetPrompt(subject, topic, grade, difficulty, lang) {
  const langName = lang === "hi" ? "Hindi (Devanagari script)" : "English";
  const diffMap = {
    easy: "simple and beginner-friendly, short sentences",
    medium: "moderate difficulty, age-appropriate vocabulary",
    hard: "challenging, detailed, higher-order thinking"
  };
  return `You are an experienced Indian school teacher creating a classroom worksheet.

Generate a complete, print-ready worksheet in ${langName} for:
- Subject: ${subject}
- Topic: ${topic}
- Class: ${grade} (Indian curriculum, NCERT-aligned)
- Difficulty: ${diffMap[difficulty] || diffMap.medium}

Return ONLY raw JSON — no markdown, no code fences, no preamble:

{
  "title": "Engaging worksheet title with a relevant emoji",
  "sections": [
    {
      "heading": "Part A — Section name",
      "items": [
        {"q": "Question 1 text", "a": "Answer 1 text"},
        {"q": "Question 2 text", "a": "Answer 2 text"}
      ]
    },
    {
      "heading": "Part B — Another section",
      "items": [
        {"q": "Question 3 text", "a": "Answer 3 text"},
        {"q": "Question 4 text", "a": "Answer 4 text"}
      ]
    }
  ],
  "tip": "One practical teaching tip for the teacher"
}

Rules:
- Total 8-12 questions spread across sections
- Mix types: MCQ, fill-in-the-blank, true/false, short answer, draw & label
- Age-appropriate for Class ${grade}
- Everything in ${langName}`;
}

// ── RENDER WORKSHEET (with expandable answers + Ask Teacher) ──
function renderWorksheet(data) {
  let html = `<div class="ws-header"><h3 class="ws-title">${escHtml(data.title)}</h3></div>`;
  if (data.instructions) {
    html += `<div class="ws-instructions">📘 ${escHtml(data.instructions)}</div>`;
  }
  data.sections.forEach(section => {
    html += `<div class="ws-section"><div class="ws-section-title">${escHtml(section.heading)}</div>`;
    section.items.forEach((item, i) => {
      const qText = typeof item === 'object' ? item.q : item;
      const aText = typeof item === 'object' ? (item.a || "No answer provided.") : "";
      // Use data attributes instead of inline JS — avoids quote-escaping bugs
      html += `
        <div class="ws-question" data-q="${escHtml(qText).replace(/"/g, '&quot;')}">
          <div class="ws-q-main">
            <div class="ws-q-num">${i+1}</div>
            <div class="ws-q-body">${escHtml(qText)}</div>
            <div class="ws-expand-icon">▼</div>
          </div>
          <div class="ws-answer-collapse">
            <strong>Answer:</strong> ${escHtml(aText)}
            <button class="btn-ask-ai" data-q="${escHtml(qText).replace(/"/g, '&quot;')}">
              <span>💬</span> Not clear? Ask Teacher
            </button>
          </div>
        </div>`;
    });
    html += `</div>`;
  });
  if (data.tip) html += `<div class="ws-tip">💡 ${escHtml(data.tip)}</div>`;
  return html;
}

// ── DOUBT SOLVER: Send question to chat ───────────────────
function askDoubt(questionText) {
  // Switch to Chat section
  const chatNavLink = document.querySelector('.nav-link[data-section="chat"]');
  if (chatNavLink) chatNavLink.click();

  // Wait one frame for section to become visible, then populate & send
  requestAnimationFrame(() => {
    const chatInput = document.getElementById("chatInput");
    if (chatInput) {
      chatInput.value = `Teacher, I don't understand this question from our worksheet: "${questionText}". Can you explain it simply?`;
      // Trigger auto-resize
      chatInput.style.height = "44px";
      chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
      sendChatMessage();
    }
  });
}

// ── EVENT DELEGATION: Worksheet question expand + ask-ai ──
function attachWorksheetEvents(container) {
  container.addEventListener("click", function(e) {
    // Handle "Ask Teacher" button
    const askBtn = e.target.closest(".btn-ask-ai");
    if (askBtn) {
      e.stopPropagation();
      const q = askBtn.getAttribute("data-q");
      if (q) askDoubt(q);
      return;
    }
    // Handle question expand/collapse
    const question = e.target.closest(".ws-question");
    if (question) {
      question.classList.toggle("expanded");
    }
  });
}

// ── FALLBACK WORKSHEETS (with answers) ────────────────────
const fallbackWorksheets = {
  math: {
    en: (topic, grade) => ({
      title: `📐 ${topic} — Class ${grade} Worksheet`,
      instructions: "Solve all questions carefully. Show your working where needed.",
      sections: [
        {
          heading: "Part A — Short Answer",
          items: [
            { q: `Define "${topic}" in your own words.`, a: `Student's own definition (should capture the core idea).` },
            { q: `Give two real-life examples of ${topic}.`, a: `Example 1: ... ; Example 2: ...` },
            { q: `Solve: If you have 3/4 of a pizza and eat 1/4, what fraction remains?`, a: `2/4 = 1/2` },
            { q: `True or False: All fractions can be simplified. Explain with an example.`, a: `False. Example: 2/3 cannot be simplified.` },
            { q: `Complete the pattern: 2, 4, 8, 16, ___, ___`, a: `32, 64` }
          ]
        },
        {
          heading: "Part B — Problem Solving",
          items: [
            { q: `Write three equivalent fractions for 1/2.`, a: `2/4, 3/6, 4/8` },
            { q: `Which is greater: 3/5 or 2/3? Show your working.`, a: `2/3 is greater. (Convert to common denominator 15: 9/15 vs 10/15)` },
            { q: `Fill in the blank: 1/4 + ___ = 3/4`, a: `1/2` }
          ]
        },
        {
          heading: "Draw & Explore",
          items: [
            { q: `Draw a number line from 0 to 1. Mark 1/4, 1/2, and 3/4 on it.`, a: `(Diagram with points at 0.25, 0.5, 0.75)` }
          ]
        }
      ],
      tip: `Use fraction strips or folded paper to help students visualize ${topic}.`
    }),
    hi: (topic, grade) => ({
      title: `📐 ${topic} — कक्षा ${grade} वर्कशीट`,
      instructions: "सभी प्रश्नों को ध्यान से हल करें। जहाँ आवश्यक हो कार्य-विधि दिखाएं।",
      sections: [
        {
          heading: "भाग अ — लघु उत्तर",
          items: [
            { q: `"${topic}" को अपने शब्दों में परिभाषित करें।`, a: `छात्र की अपनी परिभाषा (मूल विचार को दर्शानी चाहिए)।` },
            { q: `${topic} के दो वास्तविक जीवन के उदाहरण दें।`, a: `उदाहरण 1: ... ; उदाहरण 2: ...` },
            { q: `हल करें: यदि पिज्जा में 3/4 भाग है और 1/4 खाते हैं, तो कितना बचेगा?`, a: `2/4 = 1/2` },
            { q: `सही/गलत: सभी भिन्नों को सरल किया जा सकता है। उदाहरण से समझाएं।`, a: `गलत। उदाहरण: 2/3 को सरल नहीं किया जा सकता।` },
            { q: `श्रृंखला पूरी करें: 2, 4, 8, 16, ___, ___`, a: `32, 64` }
          ]
        },
        {
          heading: "भाग ब — समस्या समाधान",
          items: [
            { q: `1/2 के तीन समतुल्य भिन्न लिखें।`, a: `2/4, 3/6, 4/8` },
            { q: `कौन बड़ा है: 3/5 या 2/3? कार्य-विधि दिखाएं।`, a: `2/3 बड़ा है। (15 के साझा हर पर: 9/15 और 10/15)` },
            { q: `रिक्त स्थान भरें: 1/4 + ___ = 3/4`, a: `1/2` }
          ]
        },
        {
          heading: "बनाएं और खोजें",
          items: [
            { q: `0 से 1 तक एक संख्या रेखा बनाएं। उस पर 1/4, 1/2, और 3/4 अंकित करें।`, a: `(0.25, 0.5, 0.75 पर बिंदुओं वाला आरेख)` }
          ]
        }
      ],
      tip: `वर्कशीट से पहले ${topic} के लिए भिन्न पट्टियों या मुड़े कागज का उपयोग करें।`
    })
  },
  science: {
    en: (topic, grade) => ({
      title: `🔬 ${topic} — Class ${grade} Science Worksheet`,
      instructions: "Answer all questions in complete sentences. Draw diagrams where asked.",
      sections: [
        {
          heading: "Part A — Knowledge Check",
          items: [
            { q: `What is ${topic}? Define in 2-3 sentences.`, a: `Student's own definition.` },
            { q: `Name 3 important components related to ${topic}.`, a: `Component 1, Component 2, Component 3` },
            { q: `How does ${topic} affect our daily life? Give one example.`, a: `Example: ...` },
            { q: `Fill in the blank: ____________ is essential for the process of ${topic}.`, a: `[Correct term]` },
            { q: `MCQ: Which best describes ${topic}? (a) Chemical reaction  (b) Physical process  (c) Biological phenomenon  (d) All of the above`, a: `(d) All of the above` }
          ]
        },
        {
          heading: "Part B — Application",
          items: [
            { q: `Explain one advantage and one disadvantage of ${topic}.`, a: `Advantage: ... ; Disadvantage: ...` },
            { q: `Give a real-world example where ${topic} is used or observed.`, a: `Example: ...` },
            { q: `True or False: ${topic} can be reversed. Give a reason.`, a: `True/False with reason.` }
          ]
        },
        {
          heading: "Draw & Label",
          items: [
            { q: `Draw a neat labelled diagram of ${topic}. Mark at least 4 parts.`, a: `(Diagram with labels)` }
          ]
        }
      ],
      tip: `Show a short video or bring a real object to class before this worksheet.`
    }),
    hi: (topic, grade) => ({
      title: `🔬 ${topic} — कक्षा ${grade} विज्ञान वर्कशीट`,
      instructions: "सभी प्रश्नों के उत्तर पूर्ण वाक्यों में दें। जहाँ कहा जाए वहाँ आरेख बनाएं।",
      sections: [
        {
          heading: "भाग अ — ज्ञान जांच",
          items: [
            { q: `${topic} क्या है? 2-3 वाक्यों में परिभाषित करें।`, a: `छात्र की अपनी परिभाषा।` },
            { q: `${topic} से संबंधित 3 महत्वपूर्ण घटकों के नाम लिखें।`, a: `घटक 1, घटक 2, घटक 3` },
            { q: `${topic} हमारे दैनिक जीवन को कैसे प्रभावित करता है? उदाहरण दें।`, a: `उदाहरण: ...` },
            { q: `रिक्त स्थान: ____________ ${topic} की प्रक्रिया के लिए आवश्यक है।`, a: `[सही शब्द]` },
            { q: `बहुविकल्पीय: ${topic} का सबसे अच्छा वर्णन कौन करता है? (a) रासायनिक क्रिया  (b) भौतिक प्रक्रिया  (c) जैविक घटना  (d) उपरोक्त सभी`, a: `(d) उपरोक्त सभी` }
          ]
        },
        {
          heading: "भाग ब — अनुप्रयोग",
          items: [
            { q: `${topic} का एक लाभ और एक हानि बताएं।`, a: `लाभ: ... ; हानि: ...` },
            { q: `एक वास्तविक जीवन का उदाहरण दें जहाँ ${topic} देखा जाता है।`, a: `उदाहरण: ...` },
            { q: `सही/गलत: ${topic} को उलटा किया जा सकता है। कारण दें।`, a: `सही/गलत कारण सहित।` }
          ]
        },
        {
          heading: "बनाएं और लेबल करें",
          items: [
            { q: `${topic} का एक स्पष्ट नामांकित आरेख बनाएं। कम से कम 4 भागों को चिह्नित करें।`, a: `(लेबल सहित आरेख)` }
          ]
        }
      ],
      tip: `वर्कशीट से पहले एक छोटा वीडियो दिखाएं या वास्तविक वस्तु लाएं।`
    })
  }
};

function getFallbackWorksheet(subject, topic, grade, lang) {
  const sub = fallbackWorksheets[subject] || fallbackWorksheets.science;
  const byLang = sub[lang] || sub.en;
  return byLang(topic || "General Topic", grade);
}

async function generateWorksheet() {
  const subject = document.getElementById("subjectSelect")?.value || "science";
  const topic   = document.getElementById("topicInput")?.value?.trim();
  const grade   = document.getElementById("gradeSelect")?.value || "5";
  const difficulty = document.getElementById("worksheetDifficulty")?.value || "medium";

  if (!topic) {
    showToast(currentLang === "en" ? "Please enter a topic." : "कृपया विषय दर्ज करें।", "warn");
    document.getElementById("topicInput")?.focus();
    return;
  }

  const placeholder = document.getElementById("worksheetPlaceholder");
  const loading     = document.getElementById("worksheetLoading");
  const content     = document.getElementById("worksheetContent");
  const printBtn    = document.getElementById("printWorksheetBtn");
  const genBtn      = document.getElementById("generateWorksheetBtn");

  if (placeholder) placeholder.classList.add("hidden");
  if (loading) loading.classList.remove("hidden");
  if (content) { content.classList.add("hidden"); content.innerHTML = ""; }
  if (genBtn) { genBtn.disabled = true; genBtn.classList.add("loading"); }
  if (printBtn) printBtn.disabled = true;

  try {
    let wsData;
    if (isOnline) {
      const prompt = buildWorksheetPrompt(subject, topic, grade, difficulty, currentLang);
      const raw = await callOpenRouter(prompt);
      wsData = parseJsonResponse(raw);
      showToast(currentLang === "en" ? "Worksheet generated by AI ✨" : "AI ने वर्कशीट बनाई ✨", "success");
    } else {
      wsData = getFallbackWorksheet(subject, topic, grade, currentLang);
      showToast(currentLang === "en" ? "Offline: using template." : "ऑफलाइन: टेम्पलेट उपयोग हो रही है।", "warn");
    }
    content.innerHTML = renderWorksheet(wsData);
    attachWorksheetEvents(content);
    if (loading) loading.classList.add("hidden");
    if (content) content.classList.remove("hidden");
    if (printBtn) printBtn.disabled = false;
    content.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error("Worksheet error:", err);
    if (loading) loading.classList.add("hidden");
    const wsData = getFallbackWorksheet(subject, topic, grade, currentLang);
    content.innerHTML = renderWorksheet(wsData);
    attachWorksheetEvents(content);
    if (content) content.classList.remove("hidden");
    if (printBtn) printBtn.disabled = false;
    const isConn = err.message === "offline" || err.message.includes("fetch");
    showToast(
      isConn
        ? (currentLang === "en" ? "Offline: showing template." : "ऑफलाइन: टेम्पलेट दिखाया जा रहा है।")
        : (currentLang === "en" ? `AI error — showing template. (${err.message})` : "AI त्रुटि — टेम्पलेट दिखाया जा रहा है।"),
      "warn"
    );
  } finally {
    if (genBtn) { genBtn.disabled = false; genBtn.classList.remove("loading"); }
  }
}

function printWorksheet() {
  const content = document.getElementById("worksheetContent");
  if (!content || !content.innerHTML) return;
  const printWindow = window.open('', '_blank');
  if (!printWindow) { showToast("Please allow pop-ups to print.", "warn"); return; }
  printWindow.document.write(`
    <!DOCTYPE html><html><head><title>Worksheet — GuruSahayak</title>
    <style>
      body { font-family: sans-serif; padding: 24px; max-width: 800px; margin: 0 auto; }
      .ws-header { border-bottom: 2px solid #eee; padding-bottom: 12px; margin-bottom: 16px; }
      .ws-title { font-size: 1.3rem; font-weight: 800; margin: 6px 0; }
      .ws-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
      .ws-badge { padding: 2px 8px; border-radius: 999px; font-size: .72rem; font-weight: 700; background: #eee; }
      .ws-instructions { background: #fffbeb; border-left: 3px solid #f5a623; padding: 10px 14px; margin-bottom: 16px; font-size: .9rem; }
      .ws-section { margin-bottom: 18px; }
      .ws-section-title { font-size: .75rem; font-weight: 700; text-transform: uppercase; color: #666; margin-bottom: 8px; }
      .ws-question { display: flex; gap: 10px; padding: 8px 12px; border: 1px solid #eee; border-radius: 8px; margin-bottom: 6px; flex-direction: column; }
      .ws-q-main { display: flex; gap: 12px; align-items: flex-start; }
      .ws-q-num { min-width: 22px; height: 22px; background: #1a9b6c; color: #fff; border-radius: 50%; display: grid; place-items: center; font-size: .7rem; font-weight: 700; }
      .ws-answer-collapse { margin-top: 8px; padding-top: 6px; border-top: 1px dashed #ccc; }
      .ws-activity { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 14px; }
      .ws-tip { background: #fffbeb; border-left: 3px solid #f5a623; padding: 10px 14px; margin-top: 14px; font-size: .85rem; }
    </style></head>
    <body>${content.innerHTML}</body></html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 300);
}

// ── BLACKBOARD GENERATION ───────────────────────────────────
function buildBlackboardPrompt(concept, gradeRange, lang) {
  const langName = lang === "hi" ? "Hindi (Devanagari script)" : "English";
  return `You are an experienced Indian school teacher about to draw a diagram on the classroom blackboard.

Generate clear step-by-step drawing instructions for "${concept}" for Class ${gradeRange} students.

Return ONLY raw JSON — no markdown, no code fences, no preamble:
{
  "title": "Diagram title with a relevant emoji",
  "steps": [
    "Step 1: Start with... (verb-first, specific)",
    "Step 2: ...",
    "Step 3: ...",
    "Step 4: ...",
    "Step 5: ...",
    "Step 6: ..."
  ],
  "labels": ["Label 1","Label 2","Label 3","Label 4","Label 5"],
  "tip": "Chalk colour suggestions and one practical teaching tip"
}

Rules:
- 5-8 steps, each 1-2 sentences, verb-first
- Labels are the key parts students note in notebooks
- Include chalk colour hints in steps or tip
- Everything in ${langName}`;
}

function renderBlackboard(data) {
  let html = `<div class="bb-board">
    <div class="bb-title">🖍️ ${escHtml(data.title || "Visual Aid")}</div>`;
  (data.steps || []).forEach((step, i) => {
    html += `<div class="bb-step">
      <div class="bb-step-num">${i+1}</div>
      <div class="bb-step-text">${escHtml(step)}</div>
    </div>`;
  });
  if (Array.isArray(data.labels) && data.labels.length) {
    html += `<div class="bb-label-list">
      ${data.labels.map(l => `<span class="bb-label-chip">🏷️ ${escHtml(l)}</span>`).join("")}
    </div>`;
  }
  if (data.tip) html += `<div class="bb-tip">💡 ${escHtml(data.tip)}</div>`;
  html += `</div>`;
  return html;
}

const fallbackBlackboard = {
  en: concept => ({
    title: `📊 ${concept} — Blackboard Diagram`,
    steps: [
      `Write the title "${concept}" at the top centre in large letters (white chalk).`,
      `Draw the main structure using simple shapes — circle, rectangle, or oval — in the centre.`,
      `Add the first key component on the left with a clear label beside it.`,
      `Add the second key component on the right, connected to the first with an arrow.`,
      `Draw flow or process directions with arrows (yellow chalk for arrows).`,
      `Add remaining labels neatly; write a legend at the bottom-right corner if needed.`
    ],
    labels: ["Main Structure","Component A","Component B","Flow Direction","Key Process"],
    tip: "Use white chalk for outlines, yellow for labels and arrows, green for highlights. Ask students to copy step by step into notebooks."
  }),
  hi: concept => ({
    title: `📊 ${concept} — ब्लैकबोर्ड आरेख`,
    steps: [
      `बोर्ड के ऊपर मध्य में बड़े अक्षरों में "${concept}" लिखें (सफेद चाक)।`,
      `केंद्र में सरल आकृतियों से मुख्य संरचना बनाएं।`,
      `बायीं ओर पहला घटक स्पष्ट लेबल के साथ जोड़ें।`,
      `दायीं ओर दूसरा घटक जोड़ें, तीर से संबंध दिखाएं।`,
      `प्रवाह या प्रक्रिया की दिशा तीरों से दिखाएं (पीला चाक)।`,
      `सभी लेबल साफ लिखें। नीचे-दायें कोने में कुंजी बनाएं।`
    ],
    labels: ["मुख्य संरचना","घटक अ","घटक ब","प्रवाह दिशा","मुख्य प्रक्रिया"],
    tip: "रूपरेखा के लिए सफेद, तीरों के लिए पीला, महत्वपूर्ण भागों के लिए हरा चाक उपयोग करें।"
  })
};

function initBlackboardChips() {
  document.querySelectorAll(".chip[data-concept]").forEach(chip => {
    chip.addEventListener("click", () => {
      const input = document.getElementById("conceptInput");
      if (input) { input.value = chip.dataset.concept; input.focus(); }
      document.querySelectorAll(".chip[data-concept]").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
    });
  });
}

async function generateBlackboard() {
  const concept = document.getElementById("conceptInput")?.value?.trim();
  const gradeRange = document.getElementById("bbGrade")?.value || "4-5";

  if (!concept) {
    showToast(currentLang === "en" ? "Please enter a concept." : "कृपया अवधारणा दर्ज करें।", "warn");
    document.getElementById("conceptInput")?.focus();
    return;
  }

  const placeholder = document.getElementById("blackboardPlaceholder");
  const loading     = document.getElementById("blackboardLoading");
  const content     = document.getElementById("blackboardContent");
  const genBtn      = document.getElementById("generateBlackboardBtn");

  if (placeholder) placeholder.classList.add("hidden");
  if (loading) loading.classList.remove("hidden");
  if (content) { content.classList.add("hidden"); content.innerHTML = ""; }
  if (genBtn) { genBtn.disabled = true; genBtn.classList.add("loading"); }

  try {
    let bbData;
    if (isOnline) {
      const prompt = buildBlackboardPrompt(concept, gradeRange, currentLang);
      const raw = await callOpenRouter(prompt);
      bbData = parseJsonResponse(raw);
      showToast(currentLang === "en" ? "Blackboard guide generated!" : "ब्लैकबोर्ड मार्गदर्शिका बनाई गई!", "success");
    } else {
      bbData = (fallbackBlackboard[currentLang] || fallbackBlackboard.en)(concept);
      showToast(currentLang === "en" ? "Offline: using template." : "ऑफलाइन: टेम्पलेट उपयोग हो रही है।", "warn");
    }
    content.innerHTML = renderBlackboard(bbData);
    if (loading) loading.classList.add("hidden");
    if (content) content.classList.remove("hidden");
    content.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error("Blackboard error:", err);
    if (loading) loading.classList.add("hidden");
    const bbData = (fallbackBlackboard[currentLang] || fallbackBlackboard.en)(concept);
    content.innerHTML = renderBlackboard(bbData);
    if (content) content.classList.remove("hidden");
    showToast(
      currentLang === "en"
        ? `AI unavailable — showing template. (${err.message})`
        : "AI अनुपलब्ध — टेम्पलेट दिखाया जा रहा है।",
      "warn"
    );
  } finally {
    if (genBtn) { genBtn.disabled = false; genBtn.classList.remove("loading"); }
  }
}

// ── LESSON PLANNER ─────────────────────────────────────────
const PLANNER_KEY = "gurusahayak_plans";

function loadPlannerFromStorage() {
  try {
    const stored = localStorage.getItem(PLANNER_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      lessonPlans = Array.isArray(parsed) ? parsed : [];
    } else {
      lessonPlans = [
        { time: "9:00–9:45 AM", grade: "3", subject: "math", activity: "Introduction to Fractions" },
        { time: "10:00–10:45 AM", grade: "5", subject: "science", activity: "Water Cycle — Diagram Drawing" },
        { time: "11:15–12:00 PM", grade: "4", subject: "english", activity: "Reading: The Jungle Book" }
      ];
      savePlannerToStorage();
    }
  } catch(e) { lessonPlans = []; }
  renderPlannerTable();
}

function savePlannerToStorage() {
  try {
    localStorage.setItem(PLANNER_KEY, JSON.stringify(lessonPlans));
  } catch(e) {
    showToast(currentLang === "en" ? "Storage full — could not save." : "संग्रहण भरा — सहेजा नहीं जा सका।", "error");
  }
}

function addLesson() {
  const time     = document.getElementById("timeSlot")?.value?.trim();
  const grade    = document.getElementById("plannerGrade")?.value;
  const subject  = document.getElementById("plannerSubject")?.value;
  const activity = document.getElementById("activityTopic")?.value?.trim();
  if (!time) {
    showToast(currentLang === "en" ? "Please enter a time slot." : "कृपया समय स्लॉट दर्ज करें।", "warn");
    return;
  }
  if (!activity) {
    showToast(currentLang === "en" ? "Please enter an activity." : "कृपया गतिविधि दर्ज करें।", "warn");
    return;
  }
  lessonPlans.push({ time, grade: grade || "1", subject: subject || "other", activity });
  savePlannerToStorage();
  renderPlannerTable();
  const actEl = document.getElementById("activityTopic");
  if (actEl) actEl.value = "";
  showToast(currentLang === "en" ? "Lesson added ✅" : "पाठ जोड़ा गया ✅", "success", 2500);
}

function deleteLesson(idx) {
  if (idx < 0 || idx >= lessonPlans.length) return;
  lessonPlans.splice(idx, 1);
  savePlannerToStorage();
  renderPlannerTable();
  showToast(currentLang === "en" ? "Lesson deleted." : "पाठ हटा दिया गया।", "info");
}

function clearAllPlans() {
  if (!lessonPlans.length) {
    showToast(currentLang === "en" ? "Planner is already empty." : "योजनाकार पहले से खाली है।", "info", 2000);
    return;
  }
  if (!window.confirm(currentLang === "en" ? "Delete all lessons? This cannot be undone." : "सभी पाठ हटाएँ? यह वापस नहीं लिया जा सकता।")) return;
  lessonPlans = [];
  savePlannerToStorage();
  renderPlannerTable();
  showToast(currentLang === "en" ? "All plans cleared." : "सभी योजनाएं हटाई गईं।", "info");
}

const SUBJECT_NAMES = {
  en: { math:"Math", science:"Science", english:"English", hindi:"Hindi", evs:"EVS", social:"Social Studies", other:"Other" },
  hi: { math:"गणित", science:"विज्ञान", english:"अंग्रेजी", hindi:"हिंदी", evs:"EVS", social:"सामाजिक अध्ययन", other:"अन्य" }
};

function renderPlannerTable() {
  const tbody = document.getElementById("plannerTbody");
  const emptyMsg = document.getElementById("plannerEmpty");
  const tableWrap = document.getElementById("plannerTableWrap");
  if (!tbody) return;
  tbody.innerHTML = "";
  if (!lessonPlans.length) {
    if (emptyMsg) emptyMsg.classList.remove("hidden");
    if (tableWrap) tableWrap.classList.add("hidden");
    return;
  }
  if (emptyMsg) emptyMsg.classList.add("hidden");
  if (tableWrap) tableWrap.classList.remove("hidden");
  lessonPlans.forEach((plan, idx) => {
    const tr = document.createElement("tr");
    const subjKey = plan.subject || "other";
    const subjLabel = SUBJECT_NAMES[currentLang]?.[subjKey] || subjKey;
    const gradeText = currentLang === "en" ? `Class ${plan.grade}` : `कक्षा ${plan.grade}`;
    const delLabel = currentLang === "en" ? "Remove" : "हटाएं";
    tr.innerHTML = `
      <td>${escHtml(plan.time || "—")}</td>
      <td><strong>${escHtml(gradeText)}</strong></td>
      <td><span class="subject-pill ${escHtml(subjKey)}">${escHtml(subjLabel)}</span></td>
      <td>${escHtml(plan.activity || "—")}</td>
      <td class="no-print"><button class="del-btn" data-idx="${idx}">${escHtml(delLabel)}</button></td>
    `;
    tbody.appendChild(tr);
  });
  document.querySelectorAll(".del-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      if (!isNaN(idx)) deleteLesson(idx);
    });
  });
}

function printPlanner() { window.print(); }

// ── CHAT DOUBT SOLVER ─────────────────────────────────────
async function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendChatBtn");
  const typingEl = document.getElementById("chatTyping");
  const message = input.value.trim();

  if (!message || sendBtn.disabled) return;

  addMessageToChat(message, "user");
  input.value = "";
  input.style.height = "44px";

  typingEl.classList.remove("hidden");
  sendBtn.disabled = true;

  try {
    if (!isOnline) throw new Error("offline");
    const prompt = `You are a friendly, knowledgeable Indian school teacher. Answer this student's question in a clear, helpful, and encouraging way in ${currentLang === 'hi' ? 'Hindi (Devanagari script)' : 'English'}. Keep the answer concise and educational:\n\n${message}`;
    const response = await callOpenRouter(prompt);
    typingEl.classList.add("hidden");
    addMessageToChat(response, "assistant");
  } catch (err) {
    typingEl.classList.add("hidden");
    const errorMsg = err.message === "offline"
      ? (currentLang === "en" ? "I need an internet connection to answer. Please check your connection." : "उत्तर देने के लिए इंटरनेट कनेक्शन चाहिए। कृपया कनेक्शन जांचें।")
      : (currentLang === "en" ? "I'm having trouble connecting right now. Please try again." : "अभी कनेक्शन में समस्या है। कृपया फिर प्रयास करें।");
    addMessageToChat(errorMsg, "assistant");
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

function addMessageToChat(text, role) {
  const container = document.getElementById("chatMessages");
  if (!container) return;
  const msgDiv = document.createElement("div");
  msgDiv.className = `chat-message ${role}`;
  const avatar = role === "user" ? "👤" : "🤖";
  msgDiv.innerHTML = `
    <div class="message-avatar">${avatar}</div>
    <div class="message-bubble"><p>${escHtml(text)}</p></div>
  `;
  container.appendChild(msgDiv);
  container.scrollTop = container.scrollHeight;
}

// ── INITIALIZATION ─────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  updateConnectionBadge();
  initNav();
  initLangToggle();
  initBlackboardChips();
  loadPlannerFromStorage();

  // Worksheet
  document.getElementById("generateWorksheetBtn")?.addEventListener("click", generateWorksheet);
  document.getElementById("printWorksheetBtn")?.addEventListener("click", printWorksheet);
  document.getElementById("topicInput")?.addEventListener("keydown", e => { if (e.key === "Enter") generateWorksheet(); });

  // Blackboard
  document.getElementById("generateBlackboardBtn")?.addEventListener("click", generateBlackboard);
  document.getElementById("conceptInput")?.addEventListener("keydown", e => { if (e.key === "Enter") generateBlackboard(); });

  // Planner
  document.getElementById("addLessonBtn")?.addEventListener("click", addLesson);
  document.getElementById("clearPlannerBtn")?.addEventListener("click", clearAllPlans);
  document.getElementById("printPlannerBtn")?.addEventListener("click", printPlanner);
  document.getElementById("activityTopic")?.addEventListener("keydown", e => { if (e.key === "Enter") addLesson(); });

  // Chat
  document.getElementById("sendChatBtn")?.addEventListener("click", sendChatMessage);
  document.getElementById("chatInput")?.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
  });

  // Auto-resize textarea
  document.getElementById("chatInput")?.addEventListener("input", function() {
    this.style.height = "44px";
    this.style.height = Math.min(this.scrollHeight, 120) + "px";
  });
});