const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const img = (n) => `a/${n}.webp`;

const LOOKS = ["Royal Blue Banarasi", "Rani Pink Silk", "Peacock Teal Zari", "Jamuni Brocade", "Ivory Tissue Gold", "Kesar Orange Silk"];
const PHOTOS = ["p3", "p4", "p11", "p15", "p39", "p5", "p2", "p16", "p20", "p23"];
const SILKS = ["Marina Morning", "Temple Silk", "Kaali Banarasi", "Pachai Pattu", "Ponni Kanjivaram", "Royal Bridal", "Gulabi Zari", "Galli Sindoor", "Antique Gold", "Heritage Weave"];
const silkPrice = (i) => 16500 + i * 1400;

/* ---------- bag ---------- */
const bag = [];
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 1800);
}
function add(name, price) {
  bag.push({ name, price });
  $("#count").textContent = bag.length;
  toast("Added to bag ✓");
}
function sheet(html) {
  $("#sheet").innerHTML = html;
  $("#sheet").hidden = $("#shade").hidden = false;
}
const closeSheet = () => { $("#sheet").hidden = $("#shade").hidden = true; };
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
$("#shade").onclick = closeSheet;
function openBag() {
  if (!bag.length) return sheet("<h3>Your bag is empty</h3><p class='sub'>Tap ＋ on any silk to add it.</p>");
  const total = bag.reduce((s, x) => s + x.price, 0);
  const id = newOrderId();
  const me = currentUser();
  const text = `Hi HAVINS VASTRIKA, ${me ? `this is ${me.name}${me.phone ? " (" + me.phone + ")" : ""}. ` : ""}I'd like to order (Order ID ${id}):\n` + bag.map((x) => `${x.name} ${inr(x.price)}`).join("\n") + `\nTotal ${inr(total)}`;
  sheet("<h3>Your bag</h3>" + bag.map((x, i) => `<div class="line"><span>${x.name}</span><span>${inr(x.price)} <button data-del="${i}">✕</button></span></div>`).join("") +
    `<div class="line"><b>Total</b><b>${inr(total)}</b></div><p class="sub">Your order ID is <b>${id}</b>. Keep it to track your order.</p><a class="btn" id="placeorder" target="_blank" rel="noreferrer" href="https://wa.me/919317142434?text=${encodeURIComponent(text)}">Order on WhatsApp</a>`);
  $("#placeorder").onclick = () => {
    saveOrder({ id, items: bag.map((x) => ({ ...x })), total, ts: Date.now() });
    bag.length = 0; $("#count").textContent = 0;
    setTimeout(() => { closeSheet(); showOrders(); trackOrder(id); location.hash = "track"; }, 300);
  };
  $$("[data-del]").forEach((b) => (b.onclick = () => { bag.splice(+b.dataset.del, 1); $("#count").textContent = bag.length; openBag(); }));
}
$("[data-bag]").onclick = openBag;

/* index of the slide nearest the middle of a scroller */
function centred(el) {
  const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
  let best = 0, d = 1e9;
  [...el.children].forEach((c, i) => {
    const r = c.getBoundingClientRect();
    const x = Math.abs(r.left + r.width / 2 - mid);
    if (x < d) { d = x; best = i; }
  });
  return best;
}
const toSlide = (el, i, smooth = true) => {
  const c = el.children[i];
  if (c) el.scrollTo({ left: c.offsetLeft - el.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: smooth ? "smooth" : "instant" });
};
const onScroll = (el, fn) => {
  let raf;
  el.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fn); }, { passive: true });
};

/* ---------- hero captions, in step with the film ---------- */
const film = $(".film video");
const caption = $("#caption");
const LINES = [[0, "Woven by hand, thread by thread."], [2.6, "Gold that catches temple light."], [5, "Made to move with you."], [7.4, "An heirloom from the first fold."]];
let line = "";
film.ontimeupdate = () => {
  const next = [...LINES].reverse().find(([t]) => film.currentTime >= t)[1];
  if (next === line) return;
  line = next;
  caption.classList.add("out");
  setTimeout(() => { caption.textContent = next; caption.classList.remove("out"); }, 250);
};

/* ---------- six moods ---------- */
$("#arches").innerHTML = ["p3", "p4", "p11", "p15", "p39", "p5"].map((p, i) =>
  `<figure class="rv" style="transition-delay:${i * 70}ms"><div class="arch"><img loading="lazy" src="${img(p)}" alt=""></div><figcaption>${["Wedding Guest", "Temple Silk", "Bridal Gold", "Royal Red", "Festive Silk", "Heritage"][i]}</figcaption></figure>`).join("");

/* ---------- try the look ---------- */
const models = $("#models");
const TONES = ["#2f4fb8", "#c2185b", "#0f7c80", "#6a2c91", "#c9a86a", "#e0661b"];
models.innerHTML = LOOKS.map((n, i) => `<div class="model" data-i="${i}" style="--tone:${TONES[i]}"><img src="${img("model" + i)}" alt="${n}"><i class="hot" style="top:30%;left:52%"></i><i class="hot" style="top:56%;left:42%"></i><i class="hot" style="top:76%;left:56%"></i></div>`).join("");
$("#dots").innerHTML = LOOKS.map(() => "<i></i>").join("");
const PIECES = ["Saree", "Blouse", "Lehenga", "Border", "Drape"];
let look = -1;
const wide = matchMedia("(min-width:900px)");
function showLook(pick) {
  const i = typeof pick === "number" ? pick : centred(models);
  if (i === look) return;
  look = i;
  $$(".model").forEach((m, j) => m.classList.toggle("on", i === j));
  $$("#dots i").forEach((d, j) => d.classList.toggle("on", i === j));
  $("#lookname").textContent = LOOKS[i];
  const items = [0, 6, 7, 3, 9].map((n) => (n + i) % 12);
  const prices = items.map((n) => 2400 + (n % 7) * 900);
  $("#pieces").innerHTML = items.map((n, j) => `<div class="piece"><img src="${img("item" + n)}" alt=""><b>${PIECES[j]}</b><br>${inr(prices[j])}</div>`).join("");
  const total = prices.reduce((a, b) => a + b, 0);
  $("#addlook").textContent = `Add the look · ${inr(total)}`;
  $("#addlook").onclick = () => add(LOOKS[i] + " (full look)", total);
}
onScroll(models, () => showLook());
models.onclick = (e) => { const m = e.target.closest(".model"); if (!m) return; if (wide.matches) showLook(+m.dataset.i); else toSlide(models, +m.dataset.i); };

/* ---------- pick a silk ---------- */
const CARDS = [["MAGENTA", "SHOT SILK", "linear-gradient(165deg,#fbeef5,#f1d3e3)", 1, 29800], ["PALACE", "CHECK", "linear-gradient(165deg,#eef1fb,#d6dcf3)", 0, 19900], ["BENGAL", "GARDEN", "linear-gradient(165deg,#fbf6ea,#efe2c3)", 4, 24600], ["KANCHI", "RANI", "linear-gradient(165deg,#f4eef9,#e0d2ee)", 3, 32400], ["BENARES", "GOLD", "linear-gradient(165deg,#fdf1e6,#f5d9c0)", 5, 41800], ["KOORAI", "CHECK", "linear-gradient(165deg,#ebf6f5,#cfe8e6)", 2, 18600], ["MONSOON", "TEAL", "linear-gradient(165deg,#ecf5f6,#d1e6ea)", 2, 27500], ["SUNSET", "ZARI", "linear-gradient(165deg,#fbefe9,#f3d6c8)", 5, 30900]];
const cards = $("#cards");
cards.innerHTML = CARDS.map(([a, b, bg, m, price], i) => `<article class="card" style="background:${bg}"><h3>${a}<br>${b}</h3><img loading="lazy" src="${img("model" + m)}" alt="${a} ${b}"><span>${inr(price)}</span><button class="heart" aria-label="Like">♡</button><button data-card="${i}" aria-label="Add">＋</button></article>`).join("");
const tilt = () => {
  const mid = cards.getBoundingClientRect().left + cards.clientWidth / 2;
  [...cards.children].forEach((c) => {
    const r = c.getBoundingClientRect();
    const q = Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - mid) / cards.clientWidth));
    c.style.translate = `0 ${q * q * 18}px`;
  });
};
onScroll(cards, tilt);
cards.onclick = (e) => {
  const h = e.target.closest(".heart");
  if (h) return (h.textContent = h.textContent === "♡" ? "♥" : "♡");
  const b = e.target.closest("[data-card]");
  if (b) { const c = CARDS[+b.dataset.card]; add(`${c[0]} ${c[1]}`, c[4]); }
};

/* ---------- the rail ---------- */
const KIND = ["Silk Sarees", "Silk Sarees", "Silk Sarees", "Silk Sarees", "Silk Sarees", "Silk Sarees", "Blouses", "Lehengas", "Blouses", "Lehengas", "Blouses", "Lehengas"];
const ITEM_NAMES = ["Rani Check Silk", "Koorai Check Silk", "Indigo Madras Silk", "Sunset Madras Silk", "Peacock Madras Silk", "Gulal Check Silk", "Sindoor Zari Blouse", "Peacock Lehenga", "Haldi Zari Blouse", "Rani Lehenga", "Panna Zari Blouse", "Jamuni Lehenga"];
const ITEM_PRICE = [16900, 18600, 21400, 22140, 27500, 19800, 4200, 32500, 3900, 38400, 4600, 35200];
const rail = $("#rail");
function fillRail(kind) {
  rail.innerHTML = ITEM_NAMES.map((n, i) => ({ n, i })).filter((x) => kind === "All pieces" || KIND[x.i] === kind)
    .map((x, k) => `<div class="hang" data-item="${x.i}" style="animation-delay:${k * 60}ms"><img src="${img("item" + x.i)}" alt="${x.n}"></div>`).join("");
  rail.scrollLeft = 0;
  markRail();
}
const markRail = () => { const i = centred(rail); [...rail.children].forEach((c, j) => c.classList.toggle("on", i === j)); };
onScroll(rail, markRail);
$("#filters").innerHTML = ["All pieces", "Silk Sarees", "Lehengas", "Blouses"].map((c, i) => `<button class="${i ? "" : "on"}">${c}</button>`).join("");
$("#filters").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#filters button").forEach((x) => x.classList.toggle("on", x === b));
  fillRail(b.textContent);
};
rail.onclick = (e) => {
  const h = e.target.closest(".hang");
  if (!h) return;
  const i = +h.dataset.item;
  if (!wide.matches && !h.classList.contains("on")) return toSlide(rail, [...rail.children].indexOf(h));
  sheet(`<img class="hero-img" src="${img("item" + i)}" alt=""><h3>${ITEM_NAMES[i]}</h3><p class="sub">${KIND[i]} · ${inr(ITEM_PRICE[i])}</p><button class="btn" id="sheetadd">Add to bag</button>`);
  $("#sheetadd").onclick = () => { add(ITEM_NAMES[i], ITEM_PRICE[i]); closeSheet(); };
};

/* ---------- devotion, drape columns ---------- */
$("#tall").innerHTML = PHOTOS.map((p, i) => `<figure><img loading="lazy" src="${img(p)}" alt=""><figcaption>${SILKS[i]}<b>${inr(silkPrice(i))}</b></figcaption></figure>`).join("");
const strip = (list) => `<div class="run">${[...list, ...list].map((p) => `<img loading="lazy" src="${img(p)}" alt="">`).join("")}</div>`;
$("#columnA").innerHTML = strip(PHOTOS.slice(0, 5));
$("#columnB").innerHTML = strip(PHOTOS.slice(5));
$$(".run").forEach((r) => { if (!r.querySelector("img")) r.textContent = r.textContent.repeat(2); });

/* ---------- bridal fan ---------- */
const BRIDE = [["p31", "Manjal Kalyanam Pattu", 46800], ["p33", "Sindoor Patti Vine", 52400], ["p35", "Rani Bridal Drape", 39900], ["p37", "Bandhej Sangeet Silk", 34500], ["p38", "Courtyard Red Zari", 48200], ["p39", "Royal Red Kanjivaram", 61000], ["p25", "Mehendi Morning Silk", 29800]];
const fan = $("#fan");
fan.innerHTML = BRIDE.map(([p, n]) => `<div class="bride"><img loading="lazy" src="${img(p)}" alt="${n}"></div>`).join("");
let bride = 0;
const spread = () => {
  const mid = fan.getBoundingClientRect().left + fan.clientWidth / 2;
  [...fan.children].forEach((c) => {
    const d = (c.offsetLeft - fan.scrollLeft + c.offsetWidth / 2 + fan.getBoundingClientRect().left - fan.offsetLeft - mid) / c.offsetWidth;
    const q = Math.max(-2, Math.min(2, d));
    c.style.transform = `translateY(${Math.abs(q) * 10}px) rotate(${q * 5}deg) scale(${1 - Math.min(1, Math.abs(q)) * 0.12})`;
  });
  bride = centred(fan);
  $("#bridename").textContent = BRIDE[bride][1];
};
onScroll(fan, spread);
fan.onclick = (e) => { const c = e.target.closest(".bride"); if (c) toSlide(fan, [...fan.children].indexOf(c)); };
$("#bridadd").onclick = () => add(BRIDE[bride][1], BRIDE[bride][2]);

/* ---------- stories ---------- */
$("#phones").innerHTML = PHOTOS.map((p, i) => `<button data-story="${i}"><img loading="lazy" src="${img(p)}" alt=""><i>▶</i><span>${SILKS[i]}</span></button>`).join("");
const story = $("#story");
let storyTimer, at = 0;
function closeStory() { clearTimeout(storyTimer); story.hidden = true; document.body.style.overflow = ""; }
function showStory(i) {
  if (i < 0) i = 0;
  if (i >= PHOTOS.length) return closeStory();
  at = i;
  story.hidden = false;
  document.body.style.overflow = "hidden";
  story.innerHTML = `<img class="back" src="${img(PHOTOS[i])}" alt=""><img class="main" src="${img(PHOTOS[i])}" alt="${SILKS[i]}"><div class="veil"></div><div class="bars">${PHOTOS.map((_, j) => `<i class="${j < i ? "done" : j === i ? "now" : ""}"></i>`).join("")}</div><div class="who">❁ havins vastrika</div><button class="x">✕</button><button class="tap" style="left:0" aria-label="Previous"></button><button class="tap" style="right:0" aria-label="Next"></button><div class="info"><div><h3>${SILKS[i]}</h3><b>${inr(silkPrice(i))}</b></div><button class="btn">Add to bag</button></div>`;
  const [prev, next] = $$(".tap", story);
  prev.onclick = () => showStory(at - 1);
  next.onclick = () => showStory(at + 1);
  $(".x", story).onclick = closeStory;
  $(".info .btn", story).onclick = () => add(SILKS[i], silkPrice(i));
  clearTimeout(storyTimer);
  storyTimer = setTimeout(() => showStory(at + 1), 4000);
}
$("#phones").onclick = (e) => { const b = e.target.closest("[data-story]"); if (b) showStory(+b.dataset.story); };

/* ---------- three silks, one weave ---------- */
const picked = [];
$("#swatches").innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<button data-s="${i}" style="background-image:url(${img("item" + i)})" aria-label="${ITEM_NAMES[i]}"></button>`).join("");
/* a solid square of cloth cut from the middle of each piece (the photos have see-through edges) */
const fabric = ITEM_NAMES.map((_, i) => {
  const cloth = document.createElement("canvas");
  const m = new Image();
  m.onload = () => {
    cloth.width = cloth.height = 240;
    cloth.getContext("2d").drawImage(m, m.width * 0.3, m.height * 0.48, m.width * 0.4, m.width * 0.4, 0, 0, 240, 240);
    cloth.ready = true;
  };
  m.src = img("item" + i);
  return cloth;
});
function weaveText() {
  $("#threads").innerHTML = [0, 1, 2].map((j) => `<li class="${picked[j] === undefined ? "" : "set"}">${j + 1}. ${picked[j] === undefined ? "Thread waiting" : ITEM_NAMES[picked[j]] + " · " + inr(ITEM_PRICE[picked[j]])}</li>`).join("");
  const sum = picked.reduce((s, i) => s + ITEM_PRICE[i], 0);
  $("#sum").textContent = inr(sum);
  const b = $("#addweave");
  b.disabled = picked.length < 3;
  b.textContent = picked.length < 3 ? `Pick ${3 - picked.length} more silk${picked.length === 2 ? "" : "s"}` : "Add weave to bag";
  $("#weavename").textContent = picked.length === 3 ? "Woven as one" : picked.length ? ITEM_NAMES[picked[picked.length - 1]] : "Choose a silk to weave it in";
  $$("#swatches button").forEach((x) => x.classList.toggle("on", picked.includes(+x.dataset.s)));
}
$("#swatches").onclick = (e) => {
  const b = e.target.closest("[data-s]");
  if (!b) return;
  const i = +b.dataset.s, k = picked.indexOf(i);
  if (k >= 0) picked.splice(k, 1);
  else { if (picked.length === 3) picked.shift(); picked.push(i); }
  weaveText();
};
$("#addweave").onclick = () => add("Custom weave: " + picked.map((i) => ITEM_NAMES[i]).join(" + "), picked.reduce((s, i) => s + ITEM_PRICE[i], 0));

const canvas = $("#braid"), ctx = canvas.getContext("2d");
let amp = 0, weaving = false;
function braid(ms) {
  const t = ms / 1000, dpr = Math.min(2, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
  if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  amp += ((picked.length === 3 ? 1 : 0) - amp) * 0.035;
  const segs = [], N = 56, dx = W / N;
  [0, 1, 2].forEach((j) => {
    const has = picked[j] !== undefined;
    const at = (x) => {
      const th = x * 0.032 + (j * Math.PI * 2) / 3 - t * 2.4;
      return {
        y: (H / 2 + (j - 1) * 56 + Math.sin(x * 0.014 + j * 2 + t * 2) * 14) * (1 - amp) + (H / 2 + Math.sin(th) * 48) * amp,
        w: has ? 46 - amp * 18 : 2,
        z: Math.cos(th) * amp,
      };
    };
    let pat = ["#c9a14a", "#8d0f3c", "#3f6fa8"][j];
    const m = has && fabric[picked[j]];
    if (m && m.ready) {
      pat = ctx.createPattern(m, "repeat");
      pat.setTransform(new DOMMatrix().translate(t * 40, 0).rotate([20, -20, 35][j]).scale(0.45));
    }
    for (let i = 0; i < N; i++) segs.push({ x: i * dx, a: at(i * dx), b: at((i + 1) * dx), pat });
  });
  segs.sort((p, q) => p.a.z - q.a.z);
  for (const s of segs) {
    ctx.beginPath();
    ctx.moveTo(s.x - 0.6, s.a.y - s.a.w / 2);
    ctx.lineTo(s.x + dx + 0.6, s.b.y - s.b.w / 2);
    ctx.lineTo(s.x + dx + 0.6, s.b.y + s.b.w / 2);
    ctx.lineTo(s.x - 0.6, s.a.y + s.a.w / 2);
    ctx.closePath();
    ctx.fillStyle = s.pat;
    ctx.fill();
    if (s.a.z) { ctx.fillStyle = s.a.z < 0 ? `rgba(30,0,20,${-s.a.z * 0.45})` : `rgba(255,255,255,${s.a.z * 0.15})`; ctx.fill(); }
  }
  if (weaving) requestAnimationFrame(braid);
}
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !weaving) { weaving = true; requestAnimationFrame(braid); }
  else if (!e.isIntersecting) weaving = false;
}).observe(canvas);

/* ---------- reveal, nav highlight, start ---------- */
const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { rootMargin: "0px 0px -5% 0px" });
$$(".rv").forEach((el) => seen.observe(el));
const chips = $("#chips");
const spy = () => {
  let on = 0;
  $$("#chips a").forEach((a, i) => { if ($(a.getAttribute("href")).getBoundingClientRect().top < innerHeight * 0.45) on = i; });
  $$("#chips a").forEach((a, i) => {
    if (i === on && !a.classList.contains("on")) chips.scrollTo({ left: a.offsetLeft - chips.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
    a.classList.toggle("on", i === on);
  });
};
addEventListener("scroll", spy, { passive: true });

/* previous / next buttons for mouse users */
[$("#cards"), $("#rail"), $("#tall"), $("#fan"), $("#phones")].forEach((el) => {
  const box = document.createElement("div");
  box.className = "slider";
  el.before(box);
  box.append(el);
  [["l", "\u2039", -1], ["r", "\u203a", 1]].forEach(([side, sign, dir]) => {
    const b = document.createElement("button");
    b.className = "arrow " + side;
    b.textContent = sign;
    b.setAttribute("aria-label", dir < 0 ? "Previous" : "Next");
    b.onclick = () => el.scrollBy({ left: dir * (el === $("#fan") ? el.firstElementChild.offsetWidth : el.clientWidth * 0.6), behavior: "smooth" });
    box.append(b);
  });
});

fillRail("All pieces");
weaveText();
spy();
requestAnimationFrame(() => {
  if (wide.matches) showLook(2); else { toSlide(models, 2, false); showLook(); }
  if (!wide.matches) toSlide(cards, 1, false);
  tilt();
  if (!wide.matches) toSlide(rail, 2, false);
  markRail();
  toSlide(fan, 3, false); spread();
});

/* ---------- hero effects: gold sparks, cursor glow, parallax ---------- */
(() => {
  const hero = $(".hero"), cv = $("#sparks"), g = cv.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, live = true;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener("resize", size);
  const dots = Array.from({ length: wide.matches ? 70 : 34 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, v: 0.00025 + Math.random() * 0.0006, s: Math.random() * 6.28, w: 0.4 + Math.random() }));
  /* one soft gold dot, drawn once and stamped (much cheaper than shadowBlur) */
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const sg = sprite.getContext("2d"), grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,246,214,1)"); grad.addColorStop(0.25, "rgba(255,214,120,.85)"); grad.addColorStop(1, "rgba(255,180,60,0)");
  sg.fillStyle = grad; sg.fillRect(0, 0, 32, 32);
  function draw(t) {
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    for (const p of dots) {
      p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      const x = (p.x + Math.sin(t / 2400 + p.s) * 0.012) * W, y = p.y * H;
      const a = 0.35 + 0.45 * Math.sin(t / 600 * p.w + p.s);
      const d = p.r * 5;
      g.globalAlpha = Math.max(0, a);
      g.drawImage(sprite, x - d / 2, y - d / 2, d, d);
    }
    if (live) requestAnimationFrame(draw);
  }
  if (!calm) {
    new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) requestAnimationFrame(draw); }).observe(hero);
    requestAnimationFrame(draw);
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", e.clientX - r.left + "px"); hero.style.setProperty("--my", e.clientY - r.top + "px"); });
  }
  const head = $("header"), vid = $(".film video");
  addEventListener("scroll", () => {
    head.classList.toggle("scrolled", scrollY > 40);
    if (!calm && wide.matches && scrollY < innerHeight) vid.style.translate = `0 ${scrollY * 0.25}px`;
  }, { passive: true });
})();

/* ---------- order tracking ----------
   Orders are placed on WhatsApp, so there is no server: each order gets an ID that goes into
   the WhatsApp message and is remembered on this device. The timeline shows expected dates;
   the shop confirms the live status on WhatsApp. */
const ORDERS_KEY = "hv-orders";
const loadOrders = () => { try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; } };
function saveOrder(o) { const all = loadOrders().filter((x) => x.id !== o.id); all.unshift(o); localStorage.setItem(ORDERS_KEY, JSON.stringify(all.slice(0, 20))); }
function newOrderId() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return `HV-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${1000 + Math.floor(Math.random() * 9000)}`;
}
const day = 864e5;
const fmt = (t) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const waStatus = (id) => `https://wa.me/919317142434?text=${encodeURIComponent(`Hi HAVINS VASTRIKA, what is the status of my order ${id}?`)}`;
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function trackOrder(raw) {
  const id = raw.trim().toUpperCase(), out = $("#trackout");
  if (!id) return (out.innerHTML = "");
  const o = loadOrders().find((x) => x.id === id);
  if (!o) {
    out.innerHTML = `<div class="tcard"><h3>${esc(id)}</h3><p class="sub">This order was placed from another phone or browser, so its details aren't saved here. Ask us on WhatsApp and we'll send the live status and courier link.</p><a class="btn wa-btn" target="_blank" rel="noreferrer" href="${waStatus(id)}">Ask for status on WhatsApp</a></div>`;
    return;
  }
  const steps = [
    ["Order placed", "Sent to us on WhatsApp", o.ts, true],
    ["Confirmed", "Payment and details confirmed by our team", o.ts + day, false],
    ["Packed & dispatched", "Folded in tissue, handed to courier", o.ts + 3 * day, false],
    ["Delivered", "At your door, anywhere in India", o.ts + 7 * day, false],
  ];
  out.innerHTML = `<div class="tcard">
    <div class="thead"><div><span class="eyebrow">ORDER</span><h3>${o.id}</h3></div><b>${inr(o.total)}</b></div>
    <ol class="steps">${steps.map(([t, d, at, done], i) => `<li class="${done ? "done" : i === 1 ? "next" : ""}"><i></i><div><b>${t}</b><span>${d}</span></div><time>${done ? fmt(at) : "by " + fmt(at)}</time></li>`).join("")}</ol>
    <p class="note">Dates after "Order placed" are estimates. We send the live status and your courier tracking link on WhatsApp.</p>
    <div class="titems">${o.items.map((x) => `<div><span>${esc(x.name)}</span><span>${inr(x.price)}</span></div>`).join("")}</div>
    <a class="btn wa-btn" target="_blank" rel="noreferrer" href="${waStatus(o.id)}">Get live status on WhatsApp</a>
  </div>`;
}
function showOrders() {
  const all = loadOrders();
  $("#myorders").innerHTML = all.length ? `<span>Orders on this device:</span>` + all.map((o) => `<button data-oid="${o.id}">${o.id}</button>`).join("") : "";
}
$("#trackform").onsubmit = (e) => { e.preventDefault(); trackOrder($("#orderid").value); };
$("#myorders").onclick = (e) => { const b = e.target.closest("[data-oid]"); if (b) { $("#orderid").value = b.dataset.oid; trackOrder(b.dataset.oid); } };
showOrders();

/* cinematic reveal of chapter headings */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  $$(".pad>h2").forEach((h) => { if (h.getBoundingClientRect().top > innerHeight) { h.classList.add("pre"); io.observe(h); } });
})();

/* ---------- accounts: sign up, sign in, sign out ----------
   The site is static (orders go through WhatsApp), so accounts live in this browser only.
   Passwords are never stored: only a salted SHA-256 hash. Swap these functions for a real
   auth service (Firebase, Supabase, Auth0) when the shop gets a backend. */
const USERS_KEY = "hv-users", SESSION_KEY = "hv-session";
const users = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch { return {}; } };
function currentUser() { const e = localStorage.getItem(SESSION_KEY); return e ? users()[e] || null : null; }
async function hashPw(pw, salt) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const eye = `<button type="button" class="eye" aria-label="Show password">Show</button>`;
function field(name, label, type = "text", extra = "") {
  return `<label class="fld"><span>${label}</span><div class="inp"><input name="${name}" type="${type}" ${extra}>${type === "password" ? eye : ""}</div><em class="err" data-err="${name}"></em></label>`;
}
function wireForm(form) {
  $$(".eye", form).forEach((b) => (b.onclick = () => { const i = b.previousElementSibling; const show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; }));
  $$("[data-go]", form).forEach((a) => (a.onclick = (e) => { e.preventDefault(); a.dataset.go === "up" ? signUpForm() : signInForm(); }));
  setTimeout(() => $("input", form)?.focus(), 50);
}
const setErr = (form, errs) => { $$(".err", form).forEach((e) => (e.textContent = errs[e.dataset.err] || "")); $$(".fld", form).forEach((f) => f.classList.toggle("bad", !!errs[$("input", f).name])); };

function signInForm(note = "") {
  sheet(`<form class="authform" novalidate>
    <span class="eyebrow">WELCOME BACK</span><h3>Sign in</h3>
    <p class="sub">Sign in to see your orders and check out faster on WhatsApp.</p>${note}
    ${field("email", "Email", "email", 'autocomplete="email" required')}
    ${field("pw", "Password", "password", 'autocomplete="current-password" required')}
    <em class="err form" data-err="form"></em>
    <button class="btn" type="submit">Sign in</button>
    <p class="swap">New to HAVINS VASTRIKA? <a href="#" data-go="up">Create an account</a></p>
    <p class="fine">Your account is saved in this browser on this device.</p></form>`);
  const f = $(".authform");
  wireForm(f);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const email = f.email.value.trim().toLowerCase(), pw = f.pw.value, errs = {};
    if (!email) errs.email = "Enter your email"; if (!pw) errs.pw = "Enter your password";
    if (!errs.email && !errs.pw) {
      const u = users()[email];
      if (!u || u.hash !== (await hashPw(pw, u.salt))) errs.form = "Email or password is incorrect.";
      else { localStorage.setItem(SESSION_KEY, email); closeSheet(); renderAcct(); toast(`Welcome back, ${u.name.split(" ")[0]}`); return; }
    }
    setErr(f, errs);
  };
}
function signUpForm() {
  sheet(`<form class="authform" novalidate>
    <span class="eyebrow">JOIN HAVINS VASTRIKA</span><h3>Create account</h3>
    <p class="sub">Save your details, keep your orders in one place and hear about new weaves first.</p>
    ${field("name", "Full name", "text", 'autocomplete="name" required')}
    ${field("email", "Email", "email", 'autocomplete="email" required')}
    ${field("phone", "Mobile (WhatsApp)", "tel", 'autocomplete="tel" inputmode="numeric" placeholder="10-digit number"')}
    ${field("pw", "Password", "password", 'autocomplete="new-password" placeholder="At least 8 characters" required')}
    ${field("pw2", "Confirm password", "password", 'autocomplete="new-password" required')}
    <button class="btn" type="submit">Create account</button>
    <p class="swap">Already have an account? <a href="#" data-go="in">Sign in</a></p>
    <p class="fine">Your account is saved in this browser on this device. We never store your password, only a scrambled hash of it.</p></form>`);
  const f = $(".authform");
  wireForm(f);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const v = { name: f.elements["name"].value.trim(), email: f.email.value.trim().toLowerCase(), phone: f.phone.value.replace(/\D/g, ""), pw: f.pw.value, pw2: f.pw2.value }, errs = {};
    if (v.name.length < 2) errs.name = "Enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errs.email = "Enter a valid email";
    else if (users()[v.email]) errs.email = "An account with this email already exists";
    if (v.phone && !/^(91)?[6-9]\d{9}$/.test(v.phone)) errs.phone = "Enter a 10-digit Indian mobile number";
    if (v.pw.length < 8) errs.pw = "Use at least 8 characters";
    if (v.pw2 !== v.pw) errs.pw2 = "Passwords don't match";
    setErr(f, errs);
    if (Object.keys(errs).length) return;
    const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const all = users();
    all[v.email] = { name: v.name, email: v.email, phone: v.phone.slice(-10), salt, hash: await hashPw(v.pw, salt), since: Date.now() };
    localStorage.setItem(USERS_KEY, JSON.stringify(all));
    localStorage.setItem(SESSION_KEY, v.email);
    closeSheet(); renderAcct(); toast(`Welcome, ${v.name.split(" ")[0]}`);
  };
}
function accountSheet() {
  const u = currentUser(), orders = loadOrders();
  sheet(`<div class="acctview">
    <div class="who"><b class="av">${initials(u.name)}</b><div><h3>${esc(u.name)}</h3><p class="sub">${esc(u.email)}${u.phone ? " · +91 " + u.phone : ""}</p></div></div>
    <h4>Your orders</h4>
    ${orders.length ? orders.map((o) => `<button class="orow" data-track="${o.id}"><span><b>${o.id}</b><small>${fmt(o.ts)} · ${o.items.length} item${o.items.length > 1 ? "s" : ""}</small></span><span>${inr(o.total)} ›</span></button>`).join("") : `<p class="sub">No orders yet. Add a silk to your bag and order on WhatsApp.</p>`}
    <button class="btn ghostdark" id="signout">Sign out</button></div>`);
  $$("[data-track]").forEach((b) => (b.onclick = () => { closeSheet(); $("#orderid").value = b.dataset.track; trackOrder(b.dataset.track); location.hash = "track"; }));
  $("#signout").onclick = () => { localStorage.removeItem(SESSION_KEY); closeSheet(); renderAcct(); toast("You're signed out"); };
}
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
function renderAcct() {
  const u = currentUser(), b = $("#acct");
  b.classList.toggle("in", !!u);
  $("#acctname").textContent = u ? u.name.split(" ")[0] : "Sign in";
  b.setAttribute("aria-label", u ? "Your account" : "Sign in");
}
$("#acct").onclick = () => (currentUser() ? accountSheet() : signInForm());
renderAcct();
