/* Allah Nawaz portfolio interactions.
   IMPORTANT: A key placed in browser JavaScript is public to every visitor.
   For a production chatbot, proxy Gemini requests through a serverless/backend function. */
const GEMINI_API_KEY = "PASTE_YOUR_GEMINI_API_KEY_HERE";
const GEMINI_MODEL = "gemini-2.0-flash";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Intro shutter and loading counter
const intro = $("#intro");
const introCount = $("#introCount");
if (intro && !reducedMotion) {
  let value = 0;
  const countTimer = setInterval(() => {
    value = Math.min(100, value + Math.ceil(Math.random() * 13));
    introCount.textContent = `${String(value).padStart(2, "0")}%`;
    if (value >= 100) {
      clearInterval(countTimer);
      setTimeout(() => intro.classList.add("done"), 180);
      setTimeout(() => intro.remove(), 1600);
    }
  }, 65);
} else if (intro) intro.remove();

// Current year, theme preference and mobile menu
$("#year").textContent = new Date().getFullYear();
const themeToggle = $("#themeToggle");
const savedTheme = localStorage.getItem("an-theme");
if (savedTheme === "light") document.body.classList.add("light");
function updateThemeLabel() {
  const light = document.body.classList.contains("light");
  themeToggle.textContent = light ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
}
updateThemeLabel();
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("an-theme", document.body.classList.contains("light") ? "light" : "dark");
  updateThemeLabel();
});
const mobileNav = $("#mobileNav"), menuToggle = $("#menuToggle");
menuToggle.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
$$(".mobile-nav a").forEach(link => link.addEventListener("click", () => {
  mobileNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false");
}));

// Scroll progress, reveal animations, stat counters, dots, mascot and timeline
const progressBar = $("#progressBar");
const toTop = $("#toTop");
const topProgress = $(".top-progress");
const circumference = 2 * Math.PI * 19;
topProgress.style.strokeDasharray = circumference;
const sectionEls = $$("main section[id]");
const dotLinks = $$("#sectionDots a");
const mascotMessages = {home:"Welcome!",about:"About me",skills:"My skills",services:"How I can help",projects:"Selected work",process:"My process",faq:"Questions?",contact:"Let's connect"};
let activeSection = "home";
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const percent = max > 0 ? scrollY / max : 0;
  progressBar.style.width = `${percent * 100}%`;
  topProgress.style.strokeDashoffset = circumference * (1 - percent);
  toTop.classList.toggle("visible", scrollY > 500);
  const center = scrollY + innerHeight * .42;
  let current = sectionEls[0]?.id || "home";
  sectionEls.forEach(section => { if (section.offsetTop <= center) current = section.id; });
  if (current !== activeSection) {
    activeSection = current;
    dotLinks.forEach(dot => dot.classList.toggle("active", dot.getAttribute("href") === `#${current}`));
    $("#mascotText").textContent = mascotMessages[current] || "Keep exploring";
    $("#mascot").classList.toggle("right", ["skills","projects","faq"].includes(current));
  }
  const timeline = $("#timeline"), fill = $("#timelineFill");
  if (timeline && fill) {
    const rect = timeline.getBoundingClientRect();
    const visible = Math.max(0, Math.min(rect.height, innerHeight * .55 - rect.top));
    fill.style.height = `${Math.min(100, visible / rect.height * 100)}%`;
  }
}
addEventListener("scroll", onScroll, {passive:true}); onScroll();
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
}), {threshold:.12});
$$(".reveal").forEach(el => revealObserver.observe(el));
const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  const el = entry.target, target = Number(el.dataset.count), suffix = el.dataset.suffix || "";
  const start = performance.now(), duration = 1100;
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const n = target * (1 - Math.pow(1 - p, 3));
    el.textContent = `${Number.isInteger(target) ? Math.round(n) : n.toFixed(1)}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick); countObserver.unobserve(el);
}), {threshold:.7});
$$("[data-count]").forEach(el => countObserver.observe(el));
toTop.addEventListener("click", () => scrollTo({top:0,behavior:reducedMotion?"auto":"smooth"}));

// Copy email
$("#copyEmail").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText("alanawaz106@gmail.com"); $("#copyEmail").textContent = "✓"; }
  catch { $("#copyEmail").textContent = "✉"; }
  setTimeout(() => $("#copyEmail").textContent = "▢", 1600);
});

// Hire drawer with accessible focus handling and native validation
const hireDrawer = $("#hireDrawer"), hireOverlay = $("#hireOverlay"), hireOpen = $("#hireOpen");
let lastFocus = null;
function openHire() {
  lastFocus = document.activeElement;
  hireDrawer.classList.add("open"); hireOverlay.classList.add("open");
  hireDrawer.setAttribute("aria-hidden","false"); document.body.style.overflow = "hidden";
  setTimeout(() => $("#hireName").focus(), 250);
}
function closeHire() {
  hireDrawer.classList.remove("open"); hireOverlay.classList.remove("open");
  hireDrawer.setAttribute("aria-hidden","true"); document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
hireOpen.addEventListener("click", openHire);
$("#hireClose").addEventListener("click", closeHire);
hireOverlay.addEventListener("click", closeHire);
$("#hireForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget, error = $("#formError");
  error.textContent = "";
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get("name")).trim(), email = String(data.get("email")).trim();
  const subject = String(data.get("subject")).trim(), message = String(data.get("message")).trim();
  if (name.length < 2 || message.length < 10) { error.textContent = "Please enter a valid name and a message of at least 10 characters."; return; }
  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  location.href = `mailto:alanawaz106@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  closeHire();
});

// Ctrl/Cmd + K command palette
const commandOverlay = $("#commandOverlay"), commandInput = $("#commandInput"), commandResults = $("#commandResults");
const commands = [
  ["Home","Go to the introduction","home"],["About","Learn about Allah","about"],["Skills","Explore skills","skills"],
  ["Services","See available services","services"],["Projects","View project cards","projects"],["Process","See project workflow","process"],
  ["FAQ","Read common questions","faq"],["Contact","Get in touch","contact"],["Hire Me","Open the project enquiry form","hire"],
  ["Email","Write an email","email"],["Toggle theme","Switch dark / light theme","theme"]
];
let selectedCommand = 0, filteredCommands = commands;
function renderCommands() {
  const q = commandInput.value.toLowerCase().trim();
  filteredCommands = commands.filter(item => item.join(" ").toLowerCase().includes(q));
  selectedCommand = Math.min(selectedCommand, Math.max(0, filteredCommands.length - 1));
  commandResults.innerHTML = filteredCommands.map((item,i) =>
    `<button class="command-item ${i===selectedCommand?"selected":""}" data-index="${i}"><span>${item[0]}</span><small>${item[1]}</small></button>`
  ).join("") || '<p class="section-subtitle" style="padding:10px 12px">No matching command.</p>';
  $$(".command-item", commandResults).forEach(button => button.addEventListener("click", () => runCommand(filteredCommands[Number(button.dataset.index)])));
}
function openCommands() {
  commandOverlay.classList.add("open"); commandOverlay.setAttribute("aria-hidden","false");
  commandInput.value = ""; renderCommands(); setTimeout(() => commandInput.focus(), 30);
}
function closeCommands() { commandOverlay.classList.remove("open"); commandOverlay.setAttribute("aria-hidden","true"); }
function runCommand(item) {
  if (!item) return; closeCommands();
  if (item[2] === "hire") openHire();
  else if (item[2] === "email") location.href = "mailto:alanawaz106@gmail.com";
  else if (item[2] === "theme") themeToggle.click();
  else document.getElementById(item[2])?.scrollIntoView({behavior:reducedMotion?"auto":"smooth"});
}
commandInput.addEventListener("input", () => { selectedCommand = 0; renderCommands(); });
commandInput.addEventListener("keydown", event => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault(); selectedCommand = (selectedCommand + (event.key === "ArrowDown" ? 1 : -1) + filteredCommands.length) % Math.max(1,filteredCommands.length); renderCommands();
  }
  if (event.key === "Enter") runCommand(filteredCommands[selectedCommand]);
});
commandOverlay.addEventListener("click", event => { if (event.target === commandOverlay) closeCommands(); });
addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); commandOverlay.classList.contains("open") ? closeCommands() : openCommands(); }
  if (event.key === "Escape") { closeCommands(); closeHire(); closeChat(); }
});

// Chatbot — Gemini API with compact fallback. API key in front-end is not secret.
const chatPanel = $("#chatPanel"), chatLaunch = $("#chatLaunch"), chatInput = $("#chatInput"), chatMessages = $("#chatMessages");
function openChat() { chatPanel.classList.add("open"); chatPanel.setAttribute("aria-hidden","false"); chatInput.focus(); }
function closeChat() { chatPanel.classList.remove("open"); chatPanel.setAttribute("aria-hidden","true"); }
chatLaunch.addEventListener("click", () => chatPanel.classList.contains("open") ? closeChat() : openChat());
$("#chatClose").addEventListener("click", closeChat);
function addMessage(text, role) {
  const bubble = document.createElement("div"); bubble.className = `chat-bubble ${role}`; bubble.textContent = text;
  chatMessages.appendChild(bubble); chatMessages.scrollTop = chatMessages.scrollHeight; return bubble;
}
function fallbackReply(message) {
  const q = message.toLowerCase();
  if (/^(hi|hello|hey|salam|assalam|السلام)/i.test(q)) return "Hello! Welcome. I can tell you about Allah Nawaz's web development, WordPress, Agentic AI and content services. What would you like to know?";
  if (/service|offer|work|hire|freelance/.test(q)) return "Allah Nawaz offers website development, WordPress design and customization, Agentic AI exploration, content creation, blog writing and freelance project support. Contact: alanawaz106@gmail.com or WhatsApp +92 332 1658441.";
  if (/project|portfolio|github/.test(q)) return "The portfolio highlights a multi-category store concept, a dry fruit shop website concept, Agentic AI project work, and content/blog writing. Visit the Projects section or GitHub profile for more.";
  if (/contact|email|whatsapp/.test(q)) return "You can contact Allah Nawaz at alanawaz106@gmail.com or WhatsApp +92 332 1658441. LinkedIn: linkedin.com/in/nawaz-allah-66b8b5186.";
  return "Thanks for your question! I'm having trouble reaching the AI service right now. Please try again in a moment, or contact Allah Nawaz at alanawaz106@gmail.com. I can help with information about this portfolio and its services.";
}
async function askGemini(message) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.includes("PASTE_YOUR")) return fallbackReply(message);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const systemContext = `You are the helpful portfolio chatbot for Allah Nawaz, based in Muzaffargarh, Pakistan. He is an engineer and freelancer with B-Tech Electrical and Agentic AI education. His areas: web development, WordPress development and customization, Agentic AI, AI tools and automation, content creation, blog/article writing, project development and management. Contact: WhatsApp +923321658441, email alanawaz106@gmail.com, LinkedIn https://www.linkedin.com/in/nawaz-allah-66b8b5186, GitHub https://github.com/alanawaz106-cloud/academy/tree/main/.github/workflows. Answer general knowledge, coding, maths and light jokes too. Match the visitor's language and tone (English, Urdu, Roman Urdu, Hindi, or other language they use). Be concise, friendly and honest. Never invent credentials, project results or availability.`;
  const response = await fetch(endpoint, {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({systemInstruction:{parts:[{text:systemContext}]},contents:[{role:"user",parts:[{text:message}]}],generationConfig:{temperature:.7,maxOutputTokens:700}})
  });
  if (!response.ok) throw new Error(`Gemini API returned ${response.status}`);
  const data = await response.json();
  const answer = data.candidates?.[0]?.content?.parts?.map(part=>part.text||"").join("").trim();
  if (!answer) throw new Error("Empty Gemini response");
  return answer;
}
$("#chatForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = chatInput.value.trim(); if (!message) return;
  addMessage(message,"user"); chatInput.value = ""; chatInput.disabled = true;
  const pending = addMessage("Thinking…","bot");
  try { pending.textContent = await askGemini(message); }
  catch (error) { console.warn("Chat assistant fallback:",error); pending.textContent = fallbackReply(message); }
  finally { chatInput.disabled = false; chatInput.focus(); chatMessages.scrollTop = chatMessages.scrollHeight; }
});

// Custom desktop cursor: visible mint-and-white dot with a smooth ring.
 // Reduced-motion preference does not disable the cursor.
if (matchMedia("(min-width:768px) and (hover:hover) and (pointer:fine)").matches) {
  const dot = $("#cursorDot"), ring = $("#cursorRing"), label = $("#cursorLabel");
  if (dot && ring && label) {
    let x = -100, y = -100, rx = -100, ry = -100;
    document.body.classList.add("custom-cursor-enabled");
    addEventListener("mousemove", event => {
      x = event.clientX; y = event.clientY;
      dot.style.left = x + "px"; dot.style.top = y + "px";
      ring.style.left = x + "px"; ring.style.top = y + "px";
      document.body.classList.add("cursor-active");
    }, { passive: true });
    function animateCursor() {
      rx += (x - rx) * 0.24; ry += (y - ry) * 0.24;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
    $$("a,button,[data-project]").forEach(el => {
      el.addEventListener("mouseenter", () => {
        ring.classList.add("hover");
        if (el.matches("[data-project]")) {
          ring.classList.add("view"); label.textContent = "VIEW";
        } else label.textContent = "";
      });
      el.addEventListener("mouseleave", () => {
        ring.classList.remove("hover", "view", "input"); label.textContent = "";
      });
    });
    $$("input,textarea").forEach(el => {
      el.addEventListener("mouseenter", () => {
        ring.classList.add("input"); ring.classList.remove("hover", "view");
      });
      el.addEventListener("mouseleave", () => ring.classList.remove("input"));
    });
    addEventListener("mousedown", () => ring.classList.add("click"));
    addEventListener("mouseup", () => ring.classList.remove("click"));
  }
}

// Make each FAQ a simple accordion: one answer open at a time.
$$(".faq-item").forEach(item => item.addEventListener("toggle", () => {
  if (item.open) $$(".faq-item").filter(other=>other!==item).forEach(other=>other.open=false);
}));
