/* Issue #17: verified team titles only. Winter keys are the ending year.
 * This explicit inventory, reviewed against the sport's season rows and source
 * notes, prevents individual honors, opponents' titles, banners of unknown
 * level, and runners-up from acquiring winner badges. Keep it in sync with
 * sourced season corrections; no title is inferred from the record alone.
 * See research/championship-season-inventory-2026-12-09.csv and the
 * championship/season notes on each sport page for evidence. */
(() => {
  "use strict";
  const artwork = "logos/sachems-state-championship.png";
  const titles = {
    "football": {
      1939: ["North Shore Champion", "Bowl Game Champion"],
      1941: ["Class C State Champion"],
      1944: ["Class B State Co-Champion"],
      1949: ["North Shore Co-Champion", "Exchange Bowl Champion"],
      1950: ["Exchange Bowl Champion"],
      1953: ["North Shore League Champion"],
      1959: ["North Shore League Co-Champion"],
      1975: ["NEC Co-Champion"],
      1977: ["NEC Champion"]
    },
    "boys-ice-hockey": {
      1948: ["North Shore League Champion"],
      1949: ["North Shore League Champion"],
      1960: ["North Shore League Champion"],
      1965: ["North Shore League Champion"],
      1983: ["NEC Co-Champion", "Woodman Cup Conference Playoff Champion"],
      1986: ["NEC Champion"],
      1987: ["NEC Champion"],
      1998: ["NEC Champion"],
      1999: ["NEC Champion", "Division 2 North Champion", "Division 2 State Champion"],
      2000: ["NEC Champion"],
      2001: ["NEC Champion"],
      2003: ["NEC Champion", "Division 2 North Champion", "Division 2 State Champion"],
      2004: ["Division 2 North Champion", "Division 2 State Champion"],
      // Both NEC North and NEC/CAL Tier 1 appear in the existing sources.
      2005: ["Conference Champion", "Division 2 North Champion"]
    },
    "softball": {
      1972: ["NEC Champion"],
      1975: ["NEC Champion"],
      1979: ["Division 1 North Champion"],
      1980: ["NEC Champion", "Division 1 North Champion", "Division 1 State Champion"],
      1981: ["NEC Champion", "Division 1 North Champion"],
      1988: ["NEC Co-Champion"],
      1999: ["NEC Champion"],
      2001: ["NEC Co-Champion"],
      2003: ["NEC Champion"],
      2011: ["NEC South Champion"],
      2021: ["NEC South Champion"]
    },
    "baseball": {
      1906: ["Middlesex–Essex League Champion"],
      1932: ["NEC Class A Champion", "Overall Conference Champion"],
      1965: ["Essex County League Champion"],
      1969: ["NEC Champion"],
      1984: ["NEC Champion", "Division 2 North Champion"]
    },
    "field-hockey": {
      1978: ["NEC Co-Champion"],
      1982: ["NEC Champion"],
      1986: ["Division 1 North Champion", "Eastern Massachusetts Champion"],
      1987: ["NEC Champion"]
    },
    "boys-basketball": {
      1991: ["NEC Co-Champion"]
    },
    "girls-basketball": {
      1973: ["NEC Champion"],
      2023: ["NEC Lynch Co-Champion"],
      2024: ["NEC Lynch Champion"],
      2025: ["NEC Lynch Champion"]
    },
    "boys-golf": {
      1981: ["NEC Champion"],
      1998: ["Division 3 North Champion"],
      1999: ["Division 3 North Champion"],
      2002: ["NEC Champion"]
    },
    "boys-soccer": {
      1975: ["NEC Co-Champion"],
      2022: ["NEC Lynch Champion"]
    },
    "boys-tennis": {
      1997: ["NEC Co-Champion"]
    },
    "wrestling": {
      2025: ["NEC Dual Meet Champion", "CAL/NEC Tournament Champion"],
      2026: ["NEC Dual Meet Champion", "CAL/NEC Tournament Champion", "Division 2 North Champion"]
    }
  };

  function render(sport, year) {
    const labels = Object.hasOwn(titles, sport) && Object.hasOwn(titles[sport], year)
      ? titles[sport][year] : [];
    if (!labels.length) return null;
    const group = document.createElement("div");
    group.className = "season-badges";
    group.setAttribute("role", "list");
    group.setAttribute("aria-label", sport === "wrestling"
      ? "Saugus–Peabody co-op team championships" : "Team championships");
    for (const label of labels) {
      const badge = document.createElement("div");
      badge.className = "season-badge";
      badge.setAttribute("role", "listitem");
      const mark = document.createElement("span");
      mark.className = "season-badge-mark";
      mark.setAttribute("aria-hidden", "true");
      const img = document.createElement("img");
      img.src = artwork;
      img.alt = "";
      img.width = 44;
      img.height = 44;
      mark.append(img);
      const caption = document.createElement("span");
      caption.className = "season-badge-caption";
      caption.textContent = label;
      badge.append(mark, caption);
      group.append(badge);
    }
    return group;
  }
  window.SachemsChampionshipBadges = Object.freeze({ render });
})();

/* Shared season archive controls for the sport history pages. */
(() => {
  "use strict";
  // Football loads this file for the shared renderer only.
  if (!document.querySelector("[data-season-browser]")) return;
  const sport = location.pathname.split("/").pop().replace(/\.html$/, "");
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
    const badges = window.SachemsChampionshipBadges.render(sport, row.dataset.seasonKey);
    if (badges) {
      if (sport === "wrestling") {
        const team = document.createElement("p");
        team.className = "season-badge-team";
        team.textContent = "Saugus–Peabody co-op";
        content.append(team);
      }
      content.append(badges);
    }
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