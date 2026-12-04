(function () {
  var root = document.documentElement;

  // Light and dark
  document.getElementById("themeBtn").addEventListener("click", function () {
    var cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("site-theme", next); } catch (e) {}
  });

  // Phone menu
  var menuBtn = document.getElementById("menuBtn"), mobileNav = document.getElementById("mobileNav");
  menuBtn.addEventListener("click", function () {
    var open = mobileNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // Essay list on phones
  var tocToggle = document.getElementById("tocToggle"), toc = document.getElementById("toc");
  if (tocToggle && toc) {
    tocToggle.addEventListener("click", function () {
      var open = toc.classList.toggle("open");
      tocToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    var active = toc.querySelector('[aria-current="page"]');
    if (active && window.innerWidth > 860) active.scrollIntoView({ block: "nearest" });
  }

  // Newsletter form
  var form = document.getElementById("subForm");
  if (form) {
    form.addEventListener("submit", function (ev) {
      var v = document.getElementById("subEmail").value.trim();
      var note = document.getElementById("subNote");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { ev.preventDefault(); note.textContent = "Enter a valid email address, like name@example.com."; return; }
      if (form.getAttribute("data-connected") !== "yes") { ev.preventDefault(); note.textContent = "Thanks. This form isn’t connected to a mailing service yet."; return; }
      note.textContent = "Thanks. Check your inbox to confirm your subscription.";
    });
  }

  // Search
  var overlay = document.getElementById("searchOverlay"), input = document.getElementById("searchInput"),
      results = document.getElementById("results"), activeIdx = 0, lastFocus = null, index = null;
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.getElementById("kbdHint").textContent = "Ctrl K";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function highlight(str, q) {
    var i = q ? str.toLowerCase().indexOf(q) : -1;
    if (i < 0) return esc(str);
    return esc(str.slice(0, i)) + "<mark>" + esc(str.slice(i, i + q.length)) + "</mark>" + esc(str.slice(i + q.length));
  }
  function snippet(text, q) {
    var i = text.toLowerCase().indexOf(q);
    if (i < 0) return text.slice(0, 110) + (text.length > 110 ? "…" : "");
    var s = Math.max(0, i - 50), e = Math.min(text.length, i + q.length + 70);
    return (s > 0 ? "…" : "") + text.slice(s, e) + (e < text.length ? "…" : "");
  }
  function runSearch() {
    if (!index) { results.innerHTML = '<li class="empty">Loading…</li>'; return; }
    var q = input.value.trim().toLowerCase();
    var list = q ? index.filter(function (it) { return it.title.toLowerCase().indexOf(q) > -1 || it.text.toLowerCase().indexOf(q) > -1; }) : index.slice(0, 6);
    list.sort(function (a, b) { return (b.title.toLowerCase().indexOf(q) > -1) - (a.title.toLowerCase().indexOf(q) > -1); });
    list = list.slice(0, 8);
    activeIdx = 0;
    if (!list.length) { results.innerHTML = '<li class="empty">Nothing matches “' + esc(input.value.trim()) + '”. Try a different word.</li>'; return; }
    results.innerHTML = list.map(function (it, i) {
      var sn = q ? snippet(it.text, q) : (it.date || it.text);
      return '<li><a href="' + esc(it.url) + '"' + (i === 0 ? ' class="active"' : "") + "><strong>" + highlight(it.title, q) + "</strong><span>" + highlight(sn, q) + "</span></a></li>";
    }).join("");
  }
  function loadIndex() {
    if (index) return;
    fetch("/search.json").then(function (r) { return r.json(); })
      .then(function (data) { index = data; runSearch(); })
      .catch(function () { results.innerHTML = '<li class="empty">Search couldn’t load. Refresh the page and try again.</li>'; });
  }
  function openSearch() {
    lastFocus = document.activeElement;
    overlay.classList.add("open"); input.value = ""; loadIndex(); runSearch();
    setTimeout(function () { input.focus(); }, 0);
  }
  function closeSearch() { overlay.classList.remove("open"); if (lastFocus) lastFocus.focus(); }
  function moveActive(d) {
    var links = results.querySelectorAll("a"); if (!links.length) return;
    links[activeIdx].classList.remove("active");
    activeIdx = (activeIdx + d + links.length) % links.length;
    links[activeIdx].classList.add("active"); links[activeIdx].scrollIntoView({ block: "nearest" });
  }
  document.getElementById("searchBtn").addEventListener("click", openSearch);
  input.addEventListener("input", runSearch);
  overlay.addEventListener("click", function (ev) { if (ev.target === overlay) closeSearch(); });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown") { ev.preventDefault(); moveActive(1); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); moveActive(-1); }
    else if (ev.key === "Enter") { var a = results.querySelectorAll("a")[activeIdx]; if (a) location.href = a.getAttribute("href"); }
  });
  document.addEventListener("keydown", function (ev) {
    var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); overlay.classList.contains("open") ? closeSearch() : openSearch(); }
    else if (ev.key === "/" && !typing && !overlay.classList.contains("open")) { ev.preventDefault(); openSearch(); }
    else if (ev.key === "Escape" && overlay.classList.contains("open")) closeSearch();
  });
})();
