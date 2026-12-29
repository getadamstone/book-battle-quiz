"use strict";
// Live practice questions from https://obob.dog (free, non-commercial, independent).
//
// Rules this file keeps (https://obob.dog/developers/terms):
// - No question, key or reader code is ever written into this repository.
// - The key and reader code are typed on the iPad and stored there encrypted.
// - Questions are held only while they are on screen, never saved.
// - Every question shows its source, and only real answers are sent back.
function obobDog(ui) {
  const API = "https://obob.dog/api/v1";
  const { show, bar, esc, scene, hookBlock } = ui;
  const KINDS = { both: "A mix of both", "in-which-book": "In Which Book", content: "About the story" };
  const HOW_MANY = 8;
  let pass = null;   // { key, code } once unlocked
  let game = null;
  let visit = 0;     // goes up on every screen, so a late reply can't replace a newer screen

  // ---------- the locked box on this device ----------
  const db = () => new Promise((ok, no) => {
    const r = indexedDB.open("book-battle-box", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("box");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  async function box(mode, work) {
    const d = await db();
    try {
      return await new Promise((ok, no) => {
        const t = d.transaction("box", mode), r = work(t.objectStore("box"));
        t.oncomplete = () => ok(r.result);
        t.onerror = t.onabort = () => no(t.error);
      });
    } finally { d.close(); }
  }
  async function lock(value) {
    // The browser keeps this key and will not hand it back to any script.
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value)));
    await box("readwrite", s => s.put({ key, iv, data }, "pass"));
  }
  async function unlock() {
    const v = await box("readonly", s => s.get("pass"));
    if (!v) return null;
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: v.iv }, v.key, v.data)));
  }

  // ---------- talking to OBOB.dog ----------
  async function call(path, { body, reader, using } = {}) {
    const p = using || pass;
    const headers = { Authorization: "Bearer " + p.key };
    if (reader) headers["X-Reader-Code"] = p.code;
    if (body) headers["Content-Type"] = "application/json";
    let res, data;
    try {
      res = await fetch(API + path, { method: body ? "POST" : "GET", headers, body: body && JSON.stringify(body), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
    } catch (e) { throw { code: "offline" }; }
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) throw { status: res.status, code: (data.error || {}).code || "", message: (data.error || {}).message || "" };
    return data;
  }
  function explain(e) {
    if (e.code === "offline") return ["Can't reach OBOB.dog", "Check the internet connection, then try again."];
    if (e.status === 401) return ["The key didn't work", "Ask a grown-up to check the key, or make a new one on OBOB.dog."];
    if (e.status === 403) return ["A grown-up is needed", "OBOB.dog has new developer terms to accept on its Developers page."];
    if (e.status === 404) return ["That reader code didn't work", "Ask a grown-up to check the code on the OBOB.dog dashboard."];
    if (e.status === 423) return ["Battles are closed right now", e.message];
    if (e.code === "daily_battle_limit") return ["That's all the battles for today", "You've played 50! More open up tomorrow."];
    if (e.status === 429) return ["Time for a short breather", "OBOB.dog asks for a few minutes' rest. Try again soon."];
    return ["OBOB.dog had a problem", "Nothing is broken here. Try again in a little while."];
  }

  // ---------- screens ----------
  const screen = html => { visit++; show(html); return visit; };
  const credit = `<p class="small">Questions come from <a href="https://obob.dog" target="_blank" rel="noopener">OBOB.dog</a>, written by volunteers and libraries. OBOB.dog doesn't run this app, and these aren't official Battle questions.</p>`;

  function trouble(e) {
    const [title, text] = explain(e);
    const fix = [401, 403, 404].includes(e.status);
    screen(`${bar("")}<section class="ask"><h1>${title}</h1><p>${esc(text)}</p>
      <div class="foot"><button class="plain" data-go="home">Bookshelf</button>
      <button class="main" data-go="${fix ? "dogsetup" : "dog"}">${fix ? "Grown-up setup" : "Try again"}</button></div></section>`);
  }

  async function open() {
    const here = screen(`${bar("")}<section class="ask"><h1>One moment...</h1></section>`);
    if (!pass) { try { pass = await unlock(); } catch (e) { pass = null; } }
    if (here !== visit) return;
    if (!pass) return setup();
    screen(`${bar("")}<section class="ask"><h1>Battle questions</h1>
      <p>${HOW_MANY} questions from the books you've started. Say each answer out loud, then check it.</p>
      <div class="choices kinds">${Object.entries(KINDS).map(([k, name]) => `<button data-go="dogplay" data-kind="${k}">${name}</button>`).join("")}</div>
      ${credit}<button class="plain quiet" data-go="dogsetup">Grown-up setup</button></section>`);
  }

  function setup() {
    screen(`${bar("")}<section class="ask"><p class="kind">For a grown-up</p><h1>Connect to OBOB.dog</h1>
      <ol class="steps">
        <li>On <a href="https://obob.dog/login?as=parent" target="_blank" rel="noopener">OBOB.dog</a>, make a free parent account and add a reader. A nickname is plenty.</li>
        <li>Add the books they've started, and keep the page numbers current. Questions stop where the reading stops.</li>
        <li>On its <a href="https://obob.dog/developers" target="_blank" rel="noopener">Developers page</a>, make an API key.</li>
        <li>Paste the key and the reader's code here.</li>
      </ol>
      <label for="dogkey">API key (starts with obob_)</label>
      <input id="dogkey" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
      <label for="dogcode">Reader code</label>
      <input id="dogcode" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false">
      <p id="dogsays" role="status"></p>
      <button class="main big" data-go="dogsave">Connect</button>
      <p class="small">Both are stored encrypted on this device and sent only to OBOB.dog. Answers go there too, so its battles can bring back the ones that were missed.</p>
      ${pass ? '<button class="plain quiet" data-go="dogforget">Disconnect this device</button>' : ""}</section>`);
  }

  async function connect(d, button) {
    const says = document.getElementById("dogsays");
    const mine = { key: document.getElementById("dogkey").value.trim(), code: document.getElementById("dogcode").value.trim().toUpperCase() };
    if (!/^obob_[a-z0-9]+$/.test(mine.key)) { says.textContent = "The key should start with obob_ and have no spaces."; return; }
    if (!/^[A-Z0-9-]+$/.test(mine.code)) { says.textContent = "Add the reader code. It looks like BARK-7X2M3Q."; return; }
    const here = visit;
    button.disabled = true;
    says.textContent = "Checking...";
    try {
      await call("/me", { using: mine });
      await call("/reader", { using: mine, reader: true });
    } catch (e) {
      if (here !== visit) return;
      button.disabled = false;
      says.textContent = explain(e).join(". ");
      return;
    }
    if (here !== visit) return;
    try { await lock(mine); } catch (e) {
      if (here !== visit) return;
      button.disabled = false;
      says.textContent = "This device wouldn't save the connection. Private browsing can cause that.";
      return;
    }
    pass = mine;
    if (here === visit) open();
  }

  async function forget(d, button) {
    try { await box("readwrite", s => s.delete("pass")); }
    catch (e) { button.textContent = "Couldn't disconnect. Try again."; return; }
    pass = null;
    setup();
  }

  // ---------- a battle ----------
  async function play(d) {
    const here = screen(`${bar("")}<section class="ask"><h1>Fetching questions...</h1></section>`);
    let got;
    try { got = await call("/battle", { reader: true, body: { count: HOW_MANY, type: d.kind } }); }
    catch (e) { if (here === visit) trouble(e); return; }
    if (here !== visit) return;
    if (!got.battle || !(got.questions || []).length) {
      screen(`${bar("")}<section class="ask"><h1>No questions yet</h1>
        <p>${esc(got.message || "OBOB.dog needs to know which books you've started.")}</p>${got.hint ? `<p>${esc(got.hint)}</p>` : ""}
        <p>A grown-up can add books and page numbers on the OBOB.dog dashboard.</p>
        <div class="foot"><button class="plain" data-go="dog">Back</button></div></section>`);
      return;
    }
    game = { id: got.battle.id, kind: d.kind, list: got.questions, i: 0, right: 0, part: 0, missed: [], unsent: [], sending: Promise.resolve(), note: got.message };
    question();
  }

  const source = q => `<p class="small">Question by ${esc((q.source || {}).name || "OBOB.dog volunteers")}, from OBOB.dog</p>`;
  function question() {
    const q = game.list[game.i];
    screen(`${bar(`${game.i + 1} of ${game.list.length}`)}<section class="ask">
      ${game.i === 0 && game.note ? `<p class="small">${esc(game.note)}</p>` : ""}
      <p class="kind">${q.type === "in-which-book" ? "Say the title and the author" : esc((q.book || {}).title || "Say your answer")}</p>
      <h1 class="long">${esc((q.prompt || {}).full || q.text)}</h1>
      ${(q.parts || {}).label ? `<p class="kind">${esc(q.parts.label)}</p>` : ""}
      ${source(q)}
      <div id="after"><button class="main big" data-go="dogreveal">I said it. Show me!</button></div></section>`);
  }

  // Our own picture and hook for the book, found by title.
  const plain = s => String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
  const ours = q => BOOKS.find(b => plain(b.title) === plain((q.book || {}).title));

  function reveal() {
    const q = game.list[game.i], where = (q.reference || {}).label, say = (q.book || {}).authorPronunciation;
    document.getElementById("after").innerHTML = `<div class="result"><h2>${esc(q.answer)}</h2>
      ${say && q.type === "in-which-book" ? `<p>Say the author: ${esc(say)}</p>` : ""}
      ${where ? `<p class="small">Find it in the book: ${esc(where)}</p>` : ""}</div>
      <p class="kind">Did you say it?</p>
      <div class="judge three"><button class="main" data-go="dogjudge" data-result="correct">Got all of it</button>
      <button class="plain" data-go="dogjudge" data-result="partial">Part of it</button>
      <button class="plain" data-go="dogjudge" data-result="incorrect">Not yet</button></div>`;
  }

  // Saves run one at a time. Anything that fails goes along with the next answer.
  function send(g) {
    g.sending = g.sending.then(async () => {
      const batch = g.unsent.slice();
      if (!batch.length) return;
      try {
        const got = await call("/battle/answers", { body: { battleId: g.id, answers: batch } });
        g.unsent = g.unsent.filter(a => !batch.includes(a));
        // After two misses in a row OBOB.dog may offer an easier question for later on.
        const s = got.swap;
        if (s && s.question && s.position > g.i && (g.list[s.position] || {}).id === s.replaces) g.list[s.position] = s.question;
      } catch (e) { /* kept in g.unsent */ }
    });
    return g.sending;
  }

  function judge(d) {
    const q = game.list[game.i], b = ours(q);
    game.unsent.push({ questionId: q.id, result: d.result });
    if (d.result === "correct") game.right++;
    else { if (d.result === "partial") game.part++; game.missed.push(q); }
    send(game);
    if (d.result === "correct" || q.type !== "in-which-book" || !b) return next();
    // Missed the book itself? This is the moment for the memory hook.
    document.getElementById("after").innerHTML = `<div class="result"><h2>${esc(b.title)}</h2><p class="by">by ${esc(b.author)}</p>${scene(b)}${hookBlock(b)}</div>
      <button class="main big" data-go="dognext">${game.i + 1 < game.list.length ? "Next question" : "See how I did"}</button>`;
  }
  function next() {
    game.i++;
    if (game.i < game.list.length) question(); else finish();
  }

  async function finish() {
    const g = game;
    const here = screen(`${bar("")}<section class="ask done"><h1>${g.right} of ${g.list.length} all the way right</h1>
      ${g.part ? `<p>Plus ${g.part} partly right.</p>` : ""}
      ${g.missed.length ? `<p>Worth another look:</p><ul class="recap">${g.missed.map(q => `<li><p>${esc((q.prompt || {}).full || q.text)}</p><p><b>${esc(q.answer)}</b></p>${source(q)}</li>`).join("")}</ul>` : "<p>Every single one. That's a team captain's round.</p>"}
      <p id="dogsays" role="status"></p>
      <div class="foot"><button class="plain" data-go="home">Bookshelf</button>
      <button class="main" data-go="dogplay" data-kind="${g.kind}">Go again</button></div>${credit}</section>`);
    await send(g);
    if (here === visit && g.unsent.length) document.getElementById("dogsays").textContent = "Some answers couldn't be saved to OBOB.dog. Your score here still counts.";
  }

  return {
    leave: () => { visit++; },
    actions: { dog: open, dogsetup: setup, dogsave: connect, dogforget: forget, dogplay: play, dogreveal: reveal, dogjudge: judge, dognext: next }
  };
}
