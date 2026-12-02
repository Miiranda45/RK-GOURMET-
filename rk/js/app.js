/* ==========================================================================
   RK GOURMET · CARDÁPIO DE SALÃO
   Para o cliente que está na casa: ele navega, monta a sua seleção
   (com fotos e total) e mostra a tela ao garçom quando ele vem à mesa.
   Nada é enviado: a seleção fica só no celular do cliente.

   Módulos: util · estado · status · cardápio · item · seleção · comanda
            · avaliação · init
   Dados e configurações: js/data.js
   ========================================================================== */
(function () {
  "use strict";

  const C = window.RK_CONFIG;
  const CATS = window.RK_CATEGORIAS;
  const ITENS = window.RK_ITENS;
  const byId = Object.fromEntries(ITENS.map((i) => [i.id, i]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- util */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = (n) => "R$ " + Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const store = {
    get(k, d) { try { const v = localStorage.getItem("rk:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("rk:" + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } },
  };
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on"), 2000);
  }
  // foto do item, ou arte com moldura quando não houver foto
  function pic(item) {
    if (item.foto) return `<img src="${esc(item.foto)}" alt="" loading="lazy" decoding="async">`;
    return `<div class="art c-${esc(item.cat)}">${icon("a-" + (item.icone || "doce"))}</div>`;
  }
  function priceHTML(item) {
    if (item.consulta) {
      if (!item.preco) return `<span class="price ask">Consulte a equipe</span>`;
      return `<span class="price"><small style="margin:0 4px 0 0">a partir de</small>${brl(item.preco)}${item.unidade ? `<small>/ ${esc(item.unidade)}</small>` : ""}</span>`;
    }
    return `<span class="price">${brl(item.preco)}${item.unidade ? `<small>/ ${esc(item.unidade)}</small>` : ""}</span>`;
  }

  /* -------------------------------------------------------------- estado
     A seleção dura 6 horas no celular: na próxima visita começa limpa. */
  const saved = store.get("sel", null);
  const S = {
    lines: saved && Date.now() - saved.t < 6 * 3600e3 ? saved.lines : [],
    confirmClear: false,
  };
  const save = () => store.set("sel", { t: Date.now(), lines: S.lines });
  const count = () => S.lines.reduce((a, l) => a + l.qty, 0);
  const total = () => S.lines.reduce((a, l) => a + l.qty * l.unit, 0);
  const plural = (n) => `${n} ${n === 1 ? "item" : "itens"}`;

  /* -------------------------------------------------------------- status */
  function renderStatus() {
    const { dias, abre, fecha } = C.horario;
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    const h = +p.hour + +p.minute / 60;
    const open = dias.includes(dow) && h >= abre && h < fecha;
    const el = $("#status");
    el.classList.toggle("open", open);
    el.classList.toggle("closed", !open);
    if (open) { $("#statusTxt").textContent = `Aberto agora · até ${fecha}h`; return; }
    let d = dow, add = 0;
    if (!(dias.includes(dow) && h < abre)) { do { d = (d + 1) % 7; add++; } while (!dias.includes(d) && add < 8); }
    const nomes = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    $("#statusTxt").textContent = `Fechado · abre ${add === 0 ? "hoje" : add === 1 ? "amanhã" : nomes[d]} às ${abre}h`;
  }

  /* ------------------------------------------------------------ cardápio */
  function renderMenu() {
    $("#cats").innerHTML = CATS.map((c, i) => `<a href="#" data-sec="${c.id}" class="${i ? "" : "on"}">${icon("a-" + c.icone)}${esc(c.curto || c.nome)}</a>`).join("");
    $("#menu").innerHTML = CATS.map((c) => {
      const list = c.id === "destaques" ? ITENS.filter((i) => i.destaque) : ITENS.filter((i) => i.cat === c.id);
      if (!list.length) return "";
      const body = c.id === "destaques"
        ? `<div class="rail">${list.map(heroCard).join("")}</div>`
        : `<div class="list">${list.map(card).join("")}</div>`;
      return `<section class="sec" id="sec-${c.id}" data-cat="${c.id}">
        <div class="sec-h"><h2>${esc(c.nome)}</h2><span class="ln"></span></div>
        ${c.nota ? `<p class="sec-note">${esc(c.nota)}</p>` : ""}
        <div class="sec-body">${body}</div>
      </section>`;
    }).join("");
    paintQty();
  }
  const addBtn = (i) => i.consulta ? "" : `<button class="add" type="button" data-add="${i.id}" aria-label="Adicionar ${esc(i.nome)} à seleção">${icon("i-plus")}</button>`;
  function heroCard(i) {
    return `<article class="hcard" data-id="${i.id}">
      ${pic(i)}
      <button class="open" type="button" data-open="${i.id}" aria-label="Ver detalhes de ${esc(i.nome)}"></button>
      ${i.selo ? `<span class="tag">${esc(i.selo)}</span>` : ""}
      <span class="qty" data-qty="${i.id}" hidden></span>
      <div class="bd">
        <span class="nm">${esc(i.nome)}</span>
        <span class="ds">${esc(i.desc)}</span>
        <span class="pr">${brl(i.preco)}</span>
        ${addBtn(i)}
      </div>
    </article>`;
  }
  function card(i) {
    return `<article class="card" data-id="${i.id}">
      <button class="open" type="button" data-open="${i.id}" aria-label="Ver detalhes de ${esc(i.nome)}"></button>
      <div class="th">${pic(i)}<span class="qty" data-qty="${i.id}" hidden></span></div>
      <div class="tx">
        <span class="nm">${esc(i.nome)}${i.selo ? `<small>${esc(i.selo)}</small>` : ""}</span>
        <span class="ds">${esc(i.desc)}</span>
        <span class="ft">${priceHTML(i)}${addBtn(i)}</span>
      </div>
    </article>`;
  }
  function paintQty() {
    const q = {};
    S.lines.forEach((l) => (q[l.id] = (q[l.id] || 0) + l.qty));
    $$("[data-qty]").forEach((el) => {
      const n = q[el.dataset.qty] || 0;
      if (String(n) === el.textContent && !el.hidden === !!n) return;
      el.hidden = !n;
      el.textContent = n || "";
      if (n) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
    });
  }

  // categorias: rolagem suave + destaque da seção visível
  let spyLock = false;
  function setCat(id) {
    const nav = $("#cats");
    $$("a", nav).forEach((a) => {
      const on = a.dataset.sec === id;
      a.classList.toggle("on", on);
      if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
    });
  }
  function initSpy() {
    const io = new IntersectionObserver((ents) => {
      if (spyLock) return;
      ents.forEach((e) => { if (e.isIntersecting) setCat(e.target.dataset.cat); });
    }, { rootMargin: "-30% 0px -65% 0px" });
    $$(".sec").forEach((s) => io.observe(s));
  }

  /* ------------------------------------------------------------ camadas */
  const stack = [];
  function openLayer(el) {
    el.hidden = false;
    if (el.id !== "show") $("#scrim").hidden = false;
    document.body.classList.add("lock");
    stack.push({ el, from: document.activeElement });
    paintDock();
    requestAnimationFrame(() => (el.querySelector("[data-focus]") || el.querySelector("button"))?.focus({ preventScroll: true }));
  }
  function closeLayer() {
    const top = stack.pop();
    if (!top) return;
    top.el.hidden = true;
    if (!stack.some((s) => s.el.id !== "show")) $("#scrim").hidden = true;
    if (!stack.length) document.body.classList.remove("lock");
    paintDock();
    top.from?.focus?.({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- item */
  let cur = null;
  function openItem(id) {
    const it = byId[id];
    if (!it) return;
    cur = { it, qty: it.minimo || 1, obs: "", adds: [], opts: Object.fromEntries((it.opcoes || []).map((g) => [g.grupo, g.itens[0].nome])) };
    const groups = (it.opcoes || []).map((g, gi) => `
      <div class="grp"><h3>${esc(g.grupo)}</h3>
        ${g.itens.map((o, oi) => `<label class="opt"><input type="radio" name="g${gi}" data-g="${esc(g.grupo)}" value="${esc(o.nome)}" ${oi ? "" : "checked"}><span>${esc(o.nome)}</span><em>${o.preco ? (o.preco > 0 ? "+ " : "− ") + brl(Math.abs(o.preco)) : ""}</em></label>`).join("")}
      </div>`).join("");
    const adds = it.adicionais?.length ? `<div class="grp"><h3>Adicionais</h3>${it.adicionais.map((a) => `<label class="opt"><input type="checkbox" data-ad value="${esc(a.nome)}"><span>${esc(a.nome)}</span><em>+ ${brl(a.preco)}</em></label>`).join("")}</div>` : "";
    const sh = $("#sheet");
    sh.innerHTML = `
      <span class="grab"></span>
      <button class="icon-btn x-float" data-close type="button" aria-label="Fechar">${icon("i-x")}</button>
      <div class="hero-ph" data-src>${pic(it)}</div>
      <div class="sheet-body">
        <h2 id="sheetTitle">${esc(it.nome)}</h2>
        <p class="lead">${esc(it.detalhes || it.desc)}</p>
        ${priceHTML(it)}
        ${it.consulta
          ? `<div class="ask-note">${icon("i-bell")}<span>Gostou? Chame nossa equipe aqui no salão para combinar os detalhes.</span></div>`
          : groups + adds + `<div class="grp"><h3>Observação para o garçom</h3>
              <textarea class="field" id="itObs" rows="2" maxlength="120" placeholder="Ex.: sem tomate, café bem quente"></textarea></div>`}
      </div>
      ${it.consulta ? "" : `<div class="sheet-foot">
        <div class="step"><button type="button" data-step="-1" aria-label="Diminuir quantidade">${icon("i-minus")}</button><output id="itQty">${cur.qty}</output><button type="button" data-step="1" aria-label="Aumentar quantidade">${icon("i-plus")}</button></div>
        <button class="btn" id="itAdd" type="button" data-focus>Adicionar · <span id="itTot"></span></button>
      </div>`}`;
    sh.onchange = (e) => {
      const t = e.target;
      if (t.dataset.g) cur.opts[t.dataset.g] = t.value;
      if (t.hasAttribute("data-ad")) cur.adds = $$("[data-ad]:checked", sh).map((x) => x.value);
      paintItem();
    };
    sh.oninput = (e) => { if (e.target.id === "itObs") cur.obs = e.target.value; };
    sh.onclick = (e) => {
      const st = e.target.closest("[data-step]");
      if (st) { cur.qty = Math.max(1, Math.min(99, cur.qty + +st.dataset.step)); paintItem(); }
      if (e.target.closest("#itAdd")) {
        const src = $("[data-src]", sh).getBoundingClientRect();
        add(cur, src);
        closeLayer();
      }
    };
    openLayer(sh);
    paintItem();
  }
  function unitPrice(c) {
    let p = c.it.preco;
    (c.it.opcoes || []).forEach((g) => { p += g.itens.find((o) => o.nome === c.opts[g.grupo])?.preco || 0; });
    c.adds.forEach((n) => { p += c.it.adicionais.find((a) => a.nome === n)?.preco || 0; });
    return p;
  }
  function paintItem() {
    if (!cur || cur.it.consulta) return;
    $("#itQty").textContent = cur.qty;
    $("#itTot").textContent = brl(unitPrice(cur) * cur.qty);
  }

  /* ------------------------------------------------------------ seleção */
  function add(c, fromRect) {
    const opts = Object.values(c.opts);
    const key = [c.it.id, ...opts, ...c.adds, c.obs.trim()].join("|");
    const ex = S.lines.find((l) => l.key === key);
    if (ex) ex.qty += c.qty;
    else S.lines.push({ key, id: c.it.id, qty: c.qty, unit: unitPrice(c), opts, adds: c.adds, obs: c.obs.trim() });
    save();
    fly(c.it, fromRect);
    paintQty();
    setTimeout(() => paintDock(true), reduced ? 0 : 520);
    toast(`${c.it.nome} na sua seleção`);
  }
  function quickAdd(id, btn) {
    const it = byId[id];
    if (it.opcoes?.length) return openItem(id); // precisa escolher (tamanho, sabor…)
    const box = btn.closest(".hcard") || btn.closest(".card").querySelector(".th");
    add({ it, qty: 1, obs: "", adds: [], opts: {} }, box.getBoundingClientRect());
  }
  // miniatura "voa" até a seleção
  function fly(it, r) {
    if (reduced || !r) return;
    const dock = $("#dock");
    const target = (!dock.hidden ? $("#dockTh", dock) : $("#bagBtn")).getBoundingClientRect();
    const s = Math.min(r.width, r.height, 120);
    const el = document.createElement("div");
    el.className = "fly";
    el.innerHTML = pic(it);
    Object.assign(el.style, { width: s + "px", height: s + "px", left: r.left + r.width / 2 - s / 2 + "px", top: r.top + r.height / 2 - s / 2 + "px" });
    document.body.append(el);
    const dx = target.left + target.width / 2 - (r.left + r.width / 2);
    const dy = target.top + target.height / 2 - (r.top + r.height / 2);
    el.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 60}px) scale(.6)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.3 },
    ], { duration: 560, easing: "cubic-bezier(.45,0,.3,1)" }).onfinish = () => el.remove();
  }
  function paintDock(pop) {
    const n = count();
    const b = $("#bagN");
    b.textContent = n; b.classList.toggle("on", n > 0);
    const dock = $("#dock");
    dock.hidden = !n || stack.length > 0;
    if (!n) return;
    const seen = new Set();
    const thumbs = S.lines.filter((l) => !seen.has(l.id) && seen.add(l.id)).slice(-3).reverse();
    $("#dockTh").innerHTML = thumbs.map((l) => `<span>${pic(byId[l.id])}</span>`).join("");
    $("#dockN").textContent = plural(n);
    $("#dockTot").textContent = brl(total());
    if (pop) { const t = $("#bagBtn"); t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }
  }

  function renderSel() {
    const el = $("#sel");
    if (!S.lines.length) {
      el.innerHTML = `
        <div class="sel-head"><div><h2 id="selTitle">Minha seleção</h2></div>
          <button class="icon-btn" data-close type="button" aria-label="Fechar">${icon("i-x")}</button></div>
        <div class="empty"><div class="art">${icon("a-cafe")}</div><h3>Nada por aqui ainda</h3>
          <p>Toque no + dos itens para montar sua seleção e acompanhar o total.</p>
          <button class="btn" type="button" data-close>Ver o cardápio</button></div>`;
      return;
    }
    el.innerHTML = `
      <span class="grab" style="background:var(--line)"></span>
      <div class="sel-head">
        <div><h2 id="selTitle">Minha seleção</h2><p>${plural(count())} · para mostrar ao garçom</p></div>
        <button class="icon-btn" data-close type="button" aria-label="Fechar">${icon("i-x")}</button>
      </div>
      <ul class="sel-list">${S.lines.map((l, i) => {
        const it = byId[l.id];
        const meta = [...l.opts, ...l.adds.map((a) => "+ " + a)].join(" · ");
        return `<li>
          <div class="th">${pic(it)}</div>
          <div><span class="nm">${esc(it.nome)}</span>
            ${meta ? `<span class="meta">${esc(meta)}</span>` : ""}
            ${l.obs ? `<span class="meta">Obs.: ${esc(l.obs)}</span>` : ""}</div>
          <div class="rt"><span class="price">${brl(l.qty * l.unit)}</span>
            <span class="step sm"><button type="button" data-ln="${i}" data-d="-1" aria-label="${l.qty > 1 ? "Diminuir" : "Remover"} ${esc(it.nome)}">${icon(l.qty > 1 ? "i-minus" : "i-trash")}</button><output>${l.qty}</output><button type="button" data-ln="${i}" data-d="1" aria-label="Aumentar ${esc(it.nome)}">${icon("i-plus")}</button></span></div>
        </li>`;
      }).join("")}</ul>
      <div class="sel-foot">
        <div class="tot"><span>Total estimado</span><b>${brl(total())}</b></div>
        <button class="btn block" type="button" data-act="show" data-focus>${icon("i-show")}Mostrar ao garçom</button>
        <div class="sel-sub">
          <p class="fine">Valores de referência. A conta é fechada pela equipe.</p>
          ${S.confirmClear
            ? `<span><button class="link-btn danger" type="button" data-act="clear-yes">Apagar tudo</button><button class="link-btn" type="button" data-act="clear-no">Cancelar</button></span>`
            : `<button class="link-btn" type="button" data-act="clear">${icon("i-trash")}Limpar</button>`}
        </div>
      </div>`;
  }
  function onSelClick(e) {
    const ln = e.target.closest("[data-ln]");
    if (ln) {
      const l = S.lines[+ln.dataset.ln];
      l.qty += +ln.dataset.d;
      if (l.qty <= 0) S.lines.splice(+ln.dataset.ln, 1);
      return commit();
    }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "show") openShow();
    if (act === "clear") { S.confirmClear = true; renderSel(); }
    if (act === "clear-no") { S.confirmClear = false; renderSel(); }
    if (act === "clear-yes") { S.confirmClear = false; S.lines = []; commit(); toast("Seleção limpa"); }
  }
  function commit() { save(); renderSel(); paintQty(); paintDock(); }
  function openSel() { S.confirmClear = false; renderSel(); openLayer($("#sel")); }

  /* ----------------------------------------- comanda para mostrar ao garçom */
  function openShow() {
    const now = new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
    const el = $("#show");
    el.innerHTML = `
      <div class="show-bar">
        <button class="icon-btn" data-close type="button" aria-label="Voltar" data-focus>${icon("i-back")}</button>
        <p>Mostre esta tela ao garçom</p>
        <span style="width:44px"></span>
      </div>
      <article class="ticket">
        <header class="t-head">
          <div class="t-logo"><span class="rk">RK</span><span class="gm">Gourmet</span></div>
          <h2 id="showTitle">Meu pedido</h2>
          <p>${plural(count())} · ${esc(now)}</p>
        </header>
        <ul class="t-list">${S.lines.map((l) => {
          const it = byId[l.id];
          const meta = [...l.opts, ...l.adds.map((a) => "+ " + a)].join(" · ");
          return `<li><b class="t-q">${l.qty}×</b><div class="th">${pic(it)}</div>
            <div><span class="t-n">${esc(it.nome)}</span>${meta ? `<span class="t-m">${esc(meta)}</span>` : ""}${l.obs ? `<span class="t-o">${esc(l.obs)}</span>` : ""}</div></li>`;
        }).join("")}</ul>
        <div class="t-tot"><span>Total estimado</span><b>${brl(total())}</b></div>
        <p class="t-foot">Valores de referência do cardápio</p>
      </article>`;
    openLayer(el);
  }

  /* ---------------------------------------------------------- avaliação
     Política do Google: convidar todos os clientes do mesmo jeito, sem
     filtrar notas e sem brindes em troca de avaliação. O link do Google
     aparece para qualquer nota; nota baixa também convida a chamar a equipe
     para resolver ali mesmo, durante a visita. */
  const reviewUrl = () => C.GOOGLE_REVIEW_URL || "https://www.google.com/search?q=" + encodeURIComponent(`${C.nome} ${C.endereco}`);
  const hints = ["", "Poxa, sentimos muito", "Dá pra melhorar, né?", "Obrigado pela sinceridade", "Que bom!", "Uau, ficamos felizes demais!"];
  function mountReview(box) {
    let n = 0;
    const laurel = `<svg class="laurel" viewBox="0 0 160 28" aria-hidden="true"><use href="#o-laurel"/></svg>`;
    const draw = () => {
      if (!n) {
        box.innerHTML = `${laurel}<h3 id="revTitle">Como está sua visita?</h3>
          <p>Toque nas estrelas. Sua opinião ajuda a casa a melhorar todo dia.</p>
          <div class="stars" role="radiogroup" aria-label="Sua nota">${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" aria-checked="false" data-s="${i}" aria-label="${i} estrela${i > 1 ? "s" : ""}">${icon("i-star")}</button>`).join("")}</div>
          <div class="rv-hint" aria-live="polite"></div>
          <p class="rv-alt">Ou vá direto: <a href="${esc(reviewUrl())}" target="_blank" rel="noopener">avaliar a RK Gourmet no Google</a></p>`;
        const stars = $$("[data-s]", box);
        const paint = (k) => { stars.forEach((s) => s.classList.toggle("on", +s.dataset.s <= k)); $(".rv-hint", box).textContent = hints[k] || ""; };
        stars.forEach((b) => {
          b.onmouseenter = () => paint(+b.dataset.s);
          b.onmouseleave = () => paint(0);
          b.onclick = () => { n = +b.dataset.s; paint(n); setTimeout(draw, 300); };
        });
        return;
      }
      const row = `<div class="stars" aria-label="Sua nota: ${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<button type="button" tabindex="-1" aria-hidden="true" class="${i <= n ? "on" : ""}">${icon("i-star")}</button>`).join("")}</div>`;
      box.innerHTML = n >= 4
        ? `${row}<h3>Obrigado! Conta isso no Google?</h3>
           <p>Sua avaliação ajuda muita gente de Fazenda Rio Grande a conhecer a casa. Fale com suas palavras do que provou e de como foi o atendimento.</p>
           <div class="rv-row"><a class="btn cream" href="${esc(reviewUrl())}" target="_blank" rel="noopener">${icon("i-google")}Avaliar no Google</a>
           <button class="btn line" type="button" data-redo>Mudar nota</button></div>`
        : `${row}<h3>Queremos resolver agora</h3>
           <p>Chame qualquer pessoa da nossa equipe aqui no salão e conte o que aconteceu. A gente quer acertar ainda durante a sua visita.</p>
           <div class="rv-row"><button class="btn line" type="button" data-redo>Mudar nota</button></div>
           <p class="rv-alt">Se preferir, você também pode <a href="${esc(reviewUrl())}" target="_blank" rel="noopener">avaliar no Google</a>.</p>`;
      $("[data-redo]", box).onclick = () => { n = 0; draw(); };
    };
    draw();
  }

  /* ---------------------------------------------------------------- init */
  function init() {
    $("#lede").textContent = C.frase;
    $("#footHours").textContent = C.horario.texto;
    $("#footMap").href = C.mapsUrl;
    $("#footMap").textContent = C.endereco;
    $("#footInsta").href = `https://instagram.com/${C.instagram}`;
    $("#footInsta").textContent = "@" + C.instagram;

    renderStatus(); setInterval(renderStatus, 60000);
    renderMenu(); initSpy();
    mountReview($("#review"));
    paintDock();

    $("#menu").addEventListener("click", (e) => {
      const a = e.target.closest("[data-add]");
      if (a) return quickAdd(a.dataset.add, a);
      const o = e.target.closest("[data-open]");
      if (o) openItem(o.dataset.open);
    });
    $("#cats").addEventListener("click", (e) => {
      const a = e.target.closest("[data-sec]"); if (!a) return;
      e.preventDefault();
      setCat(a.dataset.sec);
      spyLock = true;
      document.getElementById("sec-" + a.dataset.sec).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      setTimeout(() => (spyLock = false), 900);
    });
    $("[data-top]").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
    $("#bagBtn").onclick = openSel;
    $("#dock").onclick = openSel;
    $("#sel").addEventListener("click", onSelClick);
    $("#scrim").onclick = closeLayer;
    document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeLayer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && stack.length) closeLayer(); });
    const hero = $(".hero");
    new IntersectionObserver(([en]) => $("#top").classList.toggle("past", en.intersectionRatio < 0.15), { rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue("--top")) || 58}px 0px 0px 0px`, threshold: 0.15 }).observe(hero);
  }
  init();
})();
