// ✏️ EDIT THIS LIST: the first name is behind number 1, the second behind number 2, and so on.
const names = [
  "Roselle", "John Vincent", "Francis", "Che", "Gelo",
  "Mama RJ", "Gedion", "RJ", "Bernard", "Pherry",
  "Justine", "Keino", "Ian"
];

// 🔒 ONE PICK PER PERSON: true = guests can pick only once. false = lock OFF (for testing), gifts flip freely.
// Set this back to true before the party!
const ONE_PICK = true;

// 🔑 ADMIN MODE: open the page with ?admin=YOURCODE at the end of the address.
// Change the code below, or set it to "" (empty) to turn admin mode OFF completely. Note: anyone who reads this file can see it, so it is a convenience, not real security.
const ADMIN_CODE = "santa2026";
const isAdmin = ADMIN_CODE !== "" && new URLSearchParams(location.search).get("admin") === ADMIN_CODE;

const grid = document.getElementById("grid");

names.forEach((name, i) => {
  const gift = document.createElement("button");
  gift.className = "gift";
  gift.setAttribute("aria-label", "Gift number " + (i + 1));

  const inner = document.createElement("div");
  inner.className = "inner";

  const front = document.createElement("div");
  front.className = "face front";
  const num = document.createElement("span");
  num.textContent = i + 1;
  front.appendChild(num);

  const back = document.createElement("div");
  back.className = "face back";
  const small = document.createElement("small");
  small.textContent = "#" + (i + 1);
  back.appendChild(small);
  back.appendChild(document.createTextNode(name));

  inner.append(front, back);
  gift.appendChild(inner);

  gift.addEventListener("click", () => {
    if (isAdmin || !ONE_PICK) {    // admin or lock off: flip freely, nothing is saved
      gift.classList.toggle("open");
      if (gift.classList.contains("open")) showPopup(i);
      return;
    }
    if (picked !== null) return;   // already picked one
    choose(i);
  });

  grid.appendChild(gift);
});

// ---- one pick per person ----
const KEY = "xmas-pick";
const gifts = document.querySelectorAll(".gift");
const msg = document.getElementById("msg");
let picked = null;

function choose(i, save = true) {
  picked = i;
  gifts.forEach((g, n) => {
    if (n === i) {
      g.classList.add("open");
      g.setAttribute("aria-label", "Number " + (n + 1) + ": " + names[n]);
    } else {
      g.classList.add("locked");
      g.disabled = true;
    }
  });
  msg.textContent = "You picked number " + (i + 1) + ". Merry Christmas!";
  if (save) {
    try { localStorage.setItem(KEY, i); } catch (e) {}
    setTimeout(() => showPopup(i), 700);   // let the gift flip first
  }
}

// ---- popup + confetti ----
const pop = document.getElementById("pop");
const popClose = document.getElementById("popClose");

function showPopup(i) {
  document.getElementById("popNum").textContent = "Number " + (i + 1) + " is";
  document.getElementById("popName").textContent = names[i];
  pop.hidden = false;
  popClose.focus();
  confetti();
}
function closePopup() { pop.hidden = true; }
popClose.addEventListener("click", closePopup);
pop.addEventListener("click", e => { if (e.target === pop) closePopup(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closePopup(); });

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.getElementById("confetti");
  const ctx = c.getContext("2d");
  c.width = innerWidth;
  c.height = innerHeight;
  const colors = ["#b3203a", "#f1c75b", "#fbf7ef", "#2f8f5b"];
  const bits = Array.from({ length: 160 }, () => ({
    x: Math.random() * c.width,
    y: -20 - Math.random() * c.height * 0.5,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    vx: -1.5 + Math.random() * 3,
    vy: 2 + Math.random() * 4,
    r: Math.random() * 6.28,
    vr: -0.2 + Math.random() * 0.4,
    col: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  (function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    bits.forEach(b => {
      b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.col;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });
    if (++frames < 260) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

// remember the pick if the page is refreshed
if (!isAdmin && ONE_PICK) try {
  const saved = localStorage.getItem(KEY);
  if (saved !== null && names[+saved] !== undefined) choose(+saved, false);
} catch (e) {}

// ---- admin tools ----
if (isAdmin) {
  const START = msg.textContent;
  document.getElementById("admin").hidden = false;
  msg.textContent = "Admin mode: tap any gift to preview it. Nothing is saved.";
  document.getElementById("revealAll").onclick = () => gifts.forEach(g => g.classList.add("open"));
  document.getElementById("hideAll").onclick = () => gifts.forEach(g => g.classList.remove("open"));
  document.getElementById("resetPick").onclick = () => {
    try { localStorage.removeItem(KEY); } catch (e) {}
    picked = null;
    gifts.forEach(g => { g.classList.remove("open", "locked"); g.disabled = false; });
    msg.textContent = START;
  };
}
