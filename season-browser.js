/* Shared season archive controls for the sport history pages. */
(() => {
  "use strict";
  const norm = (value) => value.toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  const details = new Map();
  document.querySelectorAll("[data-season-detail-key]").forEach(article => {
    const key = article.dataset.seasonDetailKey;
    if (!details.has(key)) details.set(key, []);
    details.get(key).push(article);
  });
  let dialog, activeTrigger;
  function makeDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "archive-modal season-browser-dialog";
    dialog.setAttribute("aria-labelledby", "season-browser-title");
    dialog.innerHTML = '<div class="archive-modal-toolbar"><h2 id="season-browser-title"></h2><button type="button" class="archive-modal-close" data-season-close>Close</button></div><div class="season-browser-content"></div>';
    document.body.append(dialog);
    dialog.querySelector("[data-season-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if(event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => activeTrigger?.focus());
    return dialog;
  }
  function readLinks(row) {
    try { return JSON.parse(row.dataset.seasonLinks || "[]"); } catch (_) { return []; }
  }
  function openSeason(row, trigger) {
    const d = makeDialog();
    const content = d.querySelector(".season-browser-content");
    const cells = Array.from(row.cells);
    d.querySelector("h2").textContent = cells[0].textContent.trim() + " season";
    content.replaceChildren();
    const list = document.createElement("dl");
    list.className = "season-summary-list";
    const baseballLayout=row.closest("[data-season-layout='baseball']");
    const labels=baseballLayout
      ? ["Overall W–L–T", "Head coach", "Championship", "Notes", "Record source"]
      : ["Overall W–L–T", "Conference W–L–T / standing", "Head coach", "Championship / distinction", "Record source"];
    labels.forEach((label,i) => {
      const div=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=label;
      dd.textContent=i===4 ? row.dataset.seasonSource || "See season notes" : cells[i+1].textContent.trim();
      div.append(dt,dd);list.append(div);
    });
    content.append(list);
    if((row.dataset.seasonSource || "").includes("MaxPreps")) {
      const p=document.createElement("p");
      p.className="season-browser-explanation";
      p.textContent="Source: MaxPreps, season histories and schedules (accessed December 19, 2026). Totals are source-reported; partial or in-progress records may omit results.";
      content.append(p);
    }
    const seasonDetails = details.get(row.dataset.seasonKey) || [];
    const links = readLinks(row);
    let hasDetail = seasonDetails.length > 0;
    for (const link of links) {
      if (link.startsWith("#")) {
        const original=document.getElementById(link.slice(1));
        // Keep linked bios and other cross-references accessible, without duplicating season cards.
        if(original && !seasonDetails.some(article => article === original || article.contains(original))) {
          const p=document.createElement("p"), a=document.createElement("a");
          a.href=link;a.textContent="Related historical record";p.append(a);content.append(p);hasDetail=true;
        }
      } else {
        const p=document.createElement("p"),a=document.createElement("a");
        a.href=link;a.textContent="Open the full season history";p.append(a);content.append(p);hasDetail=true;
      }
    }
    if (seasonDetails.length) {
      const h=document.createElement("h3");h.textContent="Season notes and sources";content.append(h);
      seasonDetails.forEach(article => {
        const copy=article.cloneNode(true);
        copy.removeAttribute("id");
        copy.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
        copy.querySelectorAll("details:not(.source-disclosure)").forEach(el=>el.open=true);
        copy.querySelectorAll("details.source-disclosure").forEach(el=>el.open=false);
        content.append(copy);
      });
    }
    if (!hasDetail) {
      const p=document.createElement("p");p.textContent="Additional season notes, player honors and game results have not yet been documented in this archive.";content.append(p);
    }
    content.querySelectorAll("a[href]").forEach(a=>a.addEventListener("click",()=>{if(a.getAttribute("href").startsWith("#")||/\.(?:jpe?g|png|webp|gif|avif)(?:[?#]|$)/i.test(a.href))d.close();}));
    activeTrigger=trigger;
    d.showModal();d.scrollTop=0;
  }
  document.querySelectorAll("[data-season-browser]").forEach(browser => {
    const input=browser.querySelector("[data-season-search]"), decade=browser.querySelector("[data-season-decade]"), sort=browser.querySelector("[data-season-sort]"), count=browser.querySelector("[data-season-count]"), tbody=browser.querySelector("tbody");
    if(!input || !decade || !sort || !count || !tbody) return;
    const rows=[...tbody.querySelectorAll("tr[data-season-year]")];
    const decades=[...new Set(rows.map(r=>Math.floor(Number(r.dataset.seasonYear)/10)*10))].sort((a,b)=>a-b);
    decades.forEach(n=>{const opt=document.createElement("option");opt.value=n;opt.textContent=n+"s";decade.append(opt);});
    const searchable=new Map(rows.map(row=>{
      const key=row.dataset.seasonKey;
      const hockeyTemplate=document.querySelector('template[data-hockey-season="'+key+'"], template#hockey-season-'+key);
      const articleText=(details.get(key)||[]).map(article=>article.textContent).join(" ");
      return [row,norm(row.textContent+" "+articleText+" "+(hockeyTemplate?.content?.textContent||""))];
    }));
    function refresh() {
      const q=norm(input.value), dec=decade.value;let visible=0;
      rows.sort((a,b)=>(Number(a.dataset.seasonYear)-Number(b.dataset.seasonYear))*(sort.value==="desc"?-1:1)).forEach(row=>{
        const match=(!dec||Math.floor(Number(row.dataset.seasonYear)/10)*10===Number(dec))&&(!q||searchable.get(row).includes(q));
        row.hidden=!match; if(match) visible++; tbody.append(row);
      });
      count.textContent="Showing "+visible+" of "+rows.length+" documented seasons.";
    }
    input.addEventListener("input",refresh);decade.addEventListener("change",refresh);sort.addEventListener("change",refresh);
    browser.addEventListener("click",event=>{
      const trigger=event.target.closest("[data-season-open]");
      if(trigger) openSeason(trigger.closest("tr"),trigger);
    });
    refresh();
  });
  function exposeHash() {
    if(!location.hash) return;
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return}
    const target=document.getElementById(id);
    if(!target)return;
    let current=target.parentElement, opened=false;
    while(current){if(current.tagName==="DETAILS"&&!current.open){current.open=true;opened=true;}current=current.parentElement}
    if(opened) requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));
  }
  window.addEventListener("hashchange",exposeHash);
  exposeHash();
})();