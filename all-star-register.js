(() => {
  "use strict";
  const search = document.getElementById("register-search");
  const sport = document.getElementById("register-sport");
  const category = document.getElementById("register-category");
  const result = document.getElementById("register-results");
  const empty = document.getElementById("register-empty");
  const sections = Array.from(document.querySelectorAll(".register-section"));
  const normalize = text => text.toLowerCase().replace(/[‘’“”"']/g, "").replace(/\s+/g, " ").trim();
  const records = sections.map(section => ({
    section,
    count: section.querySelector(".register-count"),
    rows: Array.from(section.querySelectorAll("tbody tr"), row => ({ row, text: normalize(row.textContent), categories: row.dataset.category.split(" ") }))
  }));
  function filter() {
    const tokens = normalize(search.value).split(" ").filter(Boolean);
    let number = 0;
    for (const record of records) {
      const sportMatches = !sport.value || record.section.dataset.sport === sport.value;
      let count = 0;
      for (const entry of record.rows) {
        const match = sportMatches && (!category.value || entry.categories.includes(category.value)) && tokens.every(token => entry.text.includes(token));
        entry.row.hidden = !match;
        if (match) count++;
      }
      record.count.textContent = count ? "(" + count + ")" : "";
      record.section.hidden = !sportMatches || ((tokens.length || category.value) && count === 0);
      number += count;
    }
    result.textContent = number.toLocaleString() + (number === 1 ? " entry shown" : " entries shown");
    empty.hidden = number !== 0;
  }
  search.addEventListener("input", filter);
  sport.addEventListener("change", filter);
  category.addEventListener("change", filter);
  // Sports in the sticky navigation remain useful even if filters had hidden a section.
  for (const link of document.querySelectorAll(".archive-nav a[href^='#']")) link.addEventListener("click", () => {
    const id = link.getAttribute("href").slice(1);
    if (records.some(record => record.section.id === id)) {
      search.value = "";
      category.value = "";
      sport.value = "";
      filter();
    }
  });
  filter();
})();
