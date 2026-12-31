/* Run from the repository root: node --test tests/championship-badges.test.cjs
 * Dependency-free regression test of the verified title inventory and renderer.
 * The minimal DOM validates markup; it does not replace real browser QA.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
class Element {
  constructor(tag) { this.tagName = tag; this.children = []; this.attributes = {}; }
  setAttribute(key,value) { this.attributes[key] = value; }
  append(...items) { this.children.push(...items); }
}
const sandbox = {
  window: {},
  document: { createElement: name => new Element(name), querySelector: () => null }
};
vm.runInNewContext(read("season-browser.js"), sandbox);
const render = sandbox.window.SachemsChampionshipBadges.render;

// Independently transcribed from the issue #17 audit (winter = ending year).
const expected = {
  football: {1939:2,1941:1,1944:1,1949:2,1950:1,1953:1,1959:1,1975:1,1977:1},
  "boys-ice-hockey": {1948:1,1949:1,1960:1,1965:1,1983:2,1986:1,1987:1,1998:1,1999:3,2000:1,2001:1,2003:3,2004:2,2005:2},
  softball: {1972:1,1975:1,1979:1,1980:3,1981:2,1988:1,1999:1,2001:1,2003:1,2011:1,2021:1},
  baseball: {1906:1,1932:2,1965:1,1969:1,1984:2},
  "field-hockey": {1978:1,1982:1,1986:2,1987:1},
  "boys-basketball": {1991:1}, "girls-basketball": {1973:1,2023:1,2024:1,2025:1},
  "boys-golf": {1981:1,1998:1,1999:1,2002:1},
  "boys-soccer": {1975:1,2022:1}, "boys-tennis": {1997:1},
  wrestling: {2025:2,2026:3}
};
const sports = ["football","baseball","boys-basketball","boys-cross-country","boys-golf","boys-ice-hockey","boys-indoor-track","boys-lacrosse","boys-outdoor-track","boys-soccer","boys-tennis","cheerleading","field-hockey","girls-basketball","girls-indoor-track","girls-lacrosse","girls-outdoor-track","girls-soccer","girls-tennis","girls-volleyball","softball","wrestling"];
const football = JSON.parse(read("data.json")).seasons;
const captions = (sport,year) => (render(sport,year)?.children || []).map(b=>b.children[1].textContent);

test("each documented season has exactly the verified championship badges", () => {
  const counts = { seasons: 0, badgeSeasons: 0, badges: 0 };
  for (const sport of sports) {
    let years;
    const html = read(sport+".html");
    if (sport === "football") years = football.map(s=>s.year);
    else {
      const start = html.indexOf('id="seasons"');
      assert.ok(start >= 0, sport);
      const section = html.slice(start, html.indexOf("</table>",start));
      years = [...section.matchAll(/<tr\b[^>]*\bdata-season-key="(\d+)"/g)].map(m=>Number(m[1]));
      assert.match(html, /src="season-browser\.js(?:\?[^"]*)?"/);
      assert.match(html, /href="athletics\.css"/);
    }
    assert.ok(years.length, sport);
    assert.equal(new Set(years).size,years.length, sport+" duplicate season");
    for (const year of Object.keys(expected[sport] || {})) {
      assert.ok(years.includes(Number(year)), sport+" missing candidate "+year);
    }
    for (const year of years) {
      const group = render(sport,String(year)), count = expected[sport]?.[year] || 0;
      assert.equal(group?.children.length || 0,count,sport+" "+year);
      counts.seasons++;
      if (!group) continue;
      counts.badgeSeasons++; counts.badges += count;
      assert.equal(group.attributes.role, "list");
      const labels = [];
      for (const b of group.children) {
        assert.equal(b.attributes.role, "listitem");
        const [mark,label] = b.children;
        assert.equal(mark.attributes["aria-hidden"],"true");
        assert.equal(mark.children[0].src,"logos/sachems-state-championship.png");
        assert.equal(mark.children[0].alt,"");
        assert.match(label.textContent, /Champion$/);
        labels.push(label.textContent);
      }
      assert.equal(new Set(labels).size,count);
    }
  }
  console.log("Inventory checked:", counts);
});

test("multi-title, co-title, finalist and individual distinctions remain separate", () => {
  assert.deepEqual(captions("football",1949),["North Shore Co-Champion","Exchange Bowl Champion"]);
  assert.deepEqual(captions("softball",1980),["NEC Champion","Division 1 North Champion","Division 1 State Champion"]);
  assert.deepEqual(captions("boys-ice-hockey",2005),["Conference Champion","Division 2 North Champion"]);
  assert.deepEqual(captions("field-hockey",1986),["Division 1 North Champion","Eastern Massachusetts Champion"]);
  assert.deepEqual(captions("baseball",1984),["NEC Champion","Division 2 North Champion"]);
  assert.deepEqual(captions("wrestling",2026),["NEC Dual Meet Champion","CAL/NEC Tournament Champion","Division 2 North Champion"]);
  assert.equal(render("wrestling",2026).attributes["aria-label"],"Saugus–Peabody co-op team championships");
  for (const [sport,year] of [
    ["football",1922],["boys-ice-hockey",1970],["boys-ice-hockey",1975],["boys-ice-hockey",2011],
    ["boys-basketball",2012],["girls-soccer",2006],["girls-volleyball",2021],
    ["boys-golf",1995],["wrestling",1995],["girls-outdoor-track",2025],
    ["field-hockey",2002],["field-hockey",2003],["softball",2023],["cheerleading",1993]
  ]) assert.equal(render(sport,year),null,sport+" "+year+" should not have a badge");
});

test("the football, generic and hockey popup paths share the same renderer and stylesheet", () => {
  const f = read("football.html"), shared=read("season-browser.js"), h=read("sport-navigation.js");
  assert.match(f,/championshipStatus!==["']supported["']/);
  assert.match(f,/SachemsChampionshipBadges\?\.render\('football', season\.year\)/);
  assert.doesNotMatch(f,/sachems-conference-championship\.jpeg|season-badge-ball|season-badge-conference/);
  assert.match(shared,/content\.append\(badges\)/);
  assert.match(h,/SachemsChampionshipBadges\?\.render\('boys-ice-hockey', year\)/);
  assert.match(h,/content\.prepend\(badges\)/);
  assert.match(f,/href="championship-badges\.css"/);
  assert.match(read("athletics.css"),/@import url\("championship-badges\.css"\)/);
  assert.ok(fs.statSync(path.join(root,"logos/sachems-state-championship.png")).size > 0);
});
