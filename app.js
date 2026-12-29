"use strict";
(function () {
  const app = document.getElementById("app");
  const byId = Object.fromEntries(BOOKS.map(b => [b.id, b]));
  const KEY = "book-battle-v1";
  const SKILLS = [["author", "Knows the author"], ["title", "Knows the title"], ["said", "Says it from memory"]];
  const STAR_AT = 2;      // right answers in a row, in separate rounds
  const COMES_BACK = 3;   // a miss returns after this many questions

  // ---------- saved progress (this device only) ----------
  let saved = { streaks: {}, hooks: {} };
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old && typeof old === "object") saved = { streaks: old.streaks || {}, hooks: old.hooks || {} };
  } catch (e) { /* start fresh */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch (e) { return false; }
  }
  const streak = (id, skill) => (saved.streaks[id] || {})[skill] || 0;
  function record(id, skill, right) {
    const s = saved.streaks[id] = saved.streaks[id] || {};
    s[skill] = right ? (s[skill] || 0) + 1 : 0;
    save();
  }
  const hasStar = (id, skill) => streak(id, skill) >= STAR_AT;

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, "<b>$1</b>");
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const booksOn = shelf => shelf === "all" ? BOOKS : BOOKS.filter(b => b.shelf === Number(shelf));
  const shelfName = shelf => shelf === "all" ? "All 16 books" : "Shelf " + shelf;

  function stars(id) {
    const n = SKILLS.filter(([k]) => hasStar(id, k)).length;
    return `<span class="stars" role="img" aria-label="${n} of 3 stars">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
  }

  function scene(b, wordless) {
    const text = b.sign && !wordless
      ? `<text class="sign" x="${b.sign[1]}" y="${b.sign[2]}" fill="${b.light ? "#fff" : "#17263a"}">${esc(b.sign[0])}</text>` : "";
    const fence = b.fence ? `<g fill="#6f4522"><rect x="30" y="112" width="176" height="12"/><rect x="30" y="150" width="176" height="12"/>${[30, 66, 102, 138, 174].map(x => `<rect x="${x}" y="100" width="16" height="96" rx="4"/>`).join("")}</g>` : "";
    const coins = (b.coins || []).map(([x, y, size, words]) => `<circle cx="${x}" cy="${y}" r="${size}" fill="#c3ccd4" stroke="#7c8a97" stroke-width="${size / 9}"/><text class="mint" x="${x}" y="${y}" font-size="${size}">${wordless ? "5¢" : words}</text>`).join("");
    return `<svg class="scene" viewBox="0 0 400 240" role="img" aria-label="${esc(wordless ? "Picture clue" : b.picture)}">
      <rect width="400" height="240" fill="${b.sky}"/>
      ${b.hill ? `<ellipse cx="200" cy="262" rx="260" ry="92" fill="${b.ground}"/>` : `<rect y="178" width="400" height="62" fill="${b.ground}"/>`}
      ${fence}
      ${b.line ? `<polyline points="${b.line}" fill="none" stroke="#ffe27a" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>` : ""}
      ${b.art.map(([e, x, y, size, turn]) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ""}>${e}</text>`).join("")}
      ${coins}${text}</svg>`;
  }

  function hookBlock(b) {
    const own = saved.hooks[b.id];
    return `<p class="hook">${rich(b.hook)}</p>${own ? `<p class="own"><span>My hook</span>${esc(own)}</p>` : ""}`;
  }

  function show(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    const h = app.querySelector("h1");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  // ---------- home ----------
  function home() {
    const total = BOOKS.reduce((n, b) => n + SKILLS.filter(([k]) => hasStar(b.id, k)).length, 0);
    const buttons = shelf => `<div class="modes">
      <button data-go="learn" data-shelf="${shelf}" aria-label="Learn, ${shelfName(shelf)}">Learn</button>
      <button data-go="quiz" data-shelf="${shelf}" aria-label="Quiz, ${shelfName(shelf)}">Quiz</button>
      <button data-go="say" data-shelf="${shelf}" aria-label="Say it, ${shelfName(shelf)}">Say it</button></div>`;
    show(`<header class="top"><div><h1>Book Battle</h1><p>Learn a shelf, quiz it, then say it out loud.</p></div>
        <p class="tally"><b>${total}</b> of ${BOOKS.length * 3} stars</p></header>
      ${[1, 2, 3, 4].map(n => `<section class="shelf"><div class="shelfhead"><h2>Shelf ${n}</h2>${buttons(n)}</div>
        <div class="row">${booksOn(n).map(b => `<button class="book" style="--c:${b.cover[1]}" data-go="book" data-id="${b.id}">
          <span class="pic" aria-hidden="true">${b.cover[0]}</span><span class="name${b.title.length > 30 ? " long" : ""}">${esc(b.title)}</span>${stars(b.id)}</button>`).join("")}</div></section>`).join("")}
      <section class="shelf everything"><div class="shelfhead"><h2>All 16 books</h2>${buttons("all")}</div></section>
      <section class="shelf everything"><div class="shelfhead"><h2>Battle questions</h2><div class="modes"><button data-go="dog">Play</button></div></div></section>`);
  }

  // ---------- learn ----------
  let learn = null;
  function card() {
    const b = byId[learn.ids[learn.i]];
    const many = learn.ids.length > 1;
    show(`${bar(many ? `${learn.i + 1} of ${learn.ids.length}` : "")}
      <article class="card">
        ${scene(b)}
        <div class="words"><h1>${esc(b.title)}</h1><p class="by">by ${esc(b.author)}</p>
        ${hookBlock(b)}
        ${b.twin ? `<p class="twin"><span>Don't mix up</span>${rich(b.twin)}</p>` : ""}
        ${b.note ? `<p class="small">${esc(b.note)}</p>` : ""}
        <details><summary>${saved.hooks[b.id] ? "Change my hook" : "Write my own hook"}</summary>
          <label for="own">What helps you remember this one?</label>
          <textarea id="own" rows="2" maxlength="300">${esc(saved.hooks[b.id] || "")}</textarea>
          <button class="plain" data-go="savehook" data-id="${b.id}">Save my hook</button></details>
        <ul class="skills">${SKILLS.map(([k, label]) => `<li class="${hasStar(b.id, k) ? "on" : ""}">${label}${hasStar(b.id, k) ? '<span class="sr"> (star earned)</span>' : ""}</li>`).join("")}</ul></div>
      </article>
      ${many ? `<div class="foot"><button class="plain" data-go="prev" ${learn.i ? "" : "disabled"}>Back</button>
        ${learn.i < learn.ids.length - 1 ? '<button class="main" data-go="next">Next book</button>'
          : `<button class="main" data-go="quiz" data-shelf="${learn.shelf}">Quiz me on these</button>`}</div>` : ""}`);
  }
  const bar = label => `<nav class="bar"><button class="plain" data-go="home">Bookshelf</button><span>${label}</span></nav>`;

  // ---------- quiz ----------
  let round = null;
  function start(mode, shelf) {
    const books = booksOn(shelf);
    let list;
    if (mode === "quiz") {
      list = books.flatMap(b => [{ id: b.id, skill: "author" }, { id: b.id, skill: "title" }]);
    } else {
      const flip = Math.floor(Math.random() * 2);
      list = books.map((b, i) => ({ id: b.id, skill: "said", from: (i + flip) % 2 ? "picture" : "title" }));
    }
    // Weakest first, then keep a comfortable number and mix them up.
    list = shuffle(list).sort((a, b) => streak(a.id, a.skill) - streak(b.id, b.skill)).slice(0, mode === "quiz" ? 12 : 8);
    round = { mode, shelf, queue: spread(shuffle(list)), asked: 0, total: list.length, first: 0, missed: [], hint: false, answer: null };
    ask();
  }
  // Avoid asking about the same book twice in a row, which gives the answer away.
  function spread(list) {
    for (let i = 1; i < list.length; i++) {
      if (list[i].id !== list[i - 1].id) continue;
      let j = list.findIndex((q, k) => k > i && q.id !== list[i].id);
      if (j < 0) j = list.findIndex((q, k) => k < i - 1 && q.id !== list[i].id && (k === 0 || list[k - 1].id !== list[i].id) && list[k + 1].id !== list[i].id);
      if (j >= 0) [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  // The two "Nic(h)ol" authors and the two "Light" titles always turn up together.
  const RIVALS = { author: { spark: ["lightair"], lightair: ["spark"] }, title: { lightning: ["lightair"], lightair: ["lightning"] } };
  function choicesFor(q) {
    const rivals = (RIVALS[q.skill] || {})[q.id] || [];
    const rest = shuffle(BOOKS.filter(b => b.id !== q.id && !rivals.includes(b.id)).map(b => b.id));
    return shuffle([q.id, ...rivals, ...rest].slice(0, 4));
  }

  const roundBar = () => bar(`${Math.min(round.asked + 1, round.total)} of ${round.total}${round.queue[0] && round.queue[0].again ? ", trying again" : ""}`);

  function ask() {
    const q = round.queue[0];
    if (!q) return finish();
    const b = byId[q.id];
    round.answer = null;
    round.hint = false;
    if (round.mode === "say") return askSay(q, b);
    q.choices = choicesFor(q);
    const want = q.skill;
    show(`${roundBar()}<section class="ask"><p class="kind">${want === "author" ? "Who wrote it?" : "Which book?"}</p>
      <h1>${esc(want === "author" ? b.title : b.author)}</h1>
      <div id="clue"><button class="plain" data-go="hint">Show me the picture</button></div>
      <div class="choices">${q.choices.map(id => `<button data-go="pick" data-id="${id}">${esc(byId[id][want])}</button>`).join("")}</div>
      <div id="after" aria-live="polite"></div></section>`);
  }

  function askSay(q, b) {
    show(`${roundBar()}<section class="ask"><p class="kind">${q.from === "picture" ? "Say the title and the author" : "Say the author"}</p>
      <h1>${q.from === "picture" ? "Which book is this?" : esc(b.title)}</h1>
      ${q.from === "picture" ? scene(b, true) : ""}
      <div id="after"><button class="main big" data-go="reveal">I said it. Show me!</button></div></section>`);
  }

  function settle(q, right) {
    round.queue.shift();
    if (!q.again) {
      round.asked++;
      // A right answer with the picture showing is fine, but it isn't from memory yet.
      if (right) { round.first++; if (!round.hint) record(q.id, q.skill, true); }
      else { round.missed.push(q.id); record(q.id, q.skill, false); }
    }
    if (!right) {
      const line = round.queue;
      const last = line.length;
      let at = Math.min(COMES_BACK, last);
      // Slide later if the same book would come up right before or after it.
      const touches = i => (line[i - 1] || {}).id === q.id || (line[i] || {}).id === q.id;
      for (let i = at; i <= last; i++) if (!touches(i)) { at = i; break; }
      line.splice(at, 0, { id: q.id, skill: q.skill, from: q.from, again: true });
    }
  }

  function pick(id) {
    if (round.answer) return;
    const q = round.queue[0], b = byId[q.id], right = id === q.id;
    round.answer = id;
    app.querySelectorAll(".choices button").forEach(el => {
      el.disabled = true;
      if (el.dataset.id === q.id) { el.classList.add("right"); el.insertAdjacentHTML("beforeend", '<span class="tag">Answer</span>'); }
      else if (el.dataset.id === id) { el.classList.add("wrong"); el.insertAdjacentHTML("beforeend", '<span class="tag">Your pick</span>'); }
    });
    const picked = byId[id];
    const clue = document.getElementById("clue");
    clue.innerHTML = "";
    settle(q, right);
    document.getElementById("after").innerHTML = `
      <div class="result ${right ? "yes" : "no"}"><h2>${right ? "Yes!" : "Not this time. It'll come back."}</h2>
      ${right ? "" : `<p>${esc(picked.author)} wrote <b>${esc(picked.title)}</b>.</p>`}
      <p><b>${esc(b.title)}</b> is by <b>${esc(b.author)}</b>.</p>
      ${right ? "" : scene(b)}${hookBlock(b)}</div>
      <button class="main big" data-go="onward">${round.queue.length ? "Next question" : "See how I did"}</button>`;
    document.getElementById("after").scrollIntoView({ block: "nearest" });
  }

  function reveal() {
    const b = byId[round.queue[0].id];
    document.getElementById("after").innerHTML = `
      <div class="result"><h2>${esc(b.title)}</h2><p class="by">by ${esc(b.author)}</p>${hookBlock(b)}</div>
      <p class="kind">Did you say it?</p>
      <div class="judge"><button class="main" data-go="judge" data-right="1">Got all of it</button>
      <button class="plain" data-go="judge">Not yet</button></div>`;
  }

  function finish() {
    const missed = [...new Set(round.missed)].map(id => byId[id]);
    const perfect = round.first === round.total;
    show(`${bar("")}<section class="ask done"><h1>${round.first} of ${round.total} on the first try</h1>
      <p>${perfect ? "Every single one. Do it again tomorrow and see if they stick." : "You got every missed one right before the end. Look at these pictures once more:"}</p>
      ${missed.length ? `<ul class="again">${missed.map(b => `<li><button data-go="book" data-id="${b.id}"><span aria-hidden="true">${b.cover[0]}</span><span><b>${esc(b.title)}</b><br>${esc(b.author)}</span></button></li>`).join("")}</ul>` : ""}
      <div class="foot"><button class="plain" data-go="home">Bookshelf</button>
      <button class="main" data-go="${round.mode}" data-shelf="${round.shelf}">Go again</button></div></section>`);
  }

  // ---------- taps ----------
  const actions = {
    home,
    book: d => { learn = { ids: [d.id], i: 0 }; card(); },
    learn: d => { learn = { ids: booksOn(d.shelf).map(b => b.id), i: 0, shelf: d.shelf }; card(); },
    next: () => { learn.i++; card(); },
    prev: () => { learn.i--; card(); },
    quiz: d => start("quiz", d.shelf),
    say: d => start("say", d.shelf),
    hint: () => { round.hint = true; document.getElementById("clue").innerHTML = scene(byId[round.queue[0].id], true); },
    pick: d => pick(d.id),
    reveal,
    judge: d => { settle(round.queue[0], !!d.right); ask(); },
    onward: ask,
    savehook: (d, el) => {
      const text = document.getElementById("own").value.trim();
      if (text) saved.hooks[d.id] = text; else delete saved.hooks[d.id];
      if (save()) card(); else el.textContent = "Couldn't save on this device";
    }
  };
  const dog = obobDog({ show, bar, esc, scene, hookBlock });
  Object.assign(actions, dog.actions);
  app.addEventListener("click", e => {
    const el = e.target.closest("[data-go]");
    if (!el || el.disabled) return;
    dog.leave(); // a slow reply must not replace the screen being opened
    actions[el.dataset.go](el.dataset, el);
  });
  home();
})();
