(() => {
  const search = document.querySelector('#singleGameSearch');
  const metric = document.querySelector('#singleGameMetric');
  const sort = document.querySelector('#singleGameSort');
  const count = document.querySelector('#singleGameCount');
  const tbody = document.querySelector('#singleGameRows');
  const groups = {
    Offense: {
      rushingYards: 'Rushing yards',
      rushingTouchdowns: 'Rushing touchdowns',
      passingYards: 'Passing yards',
      passingTouchdowns: 'Passing touchdowns',
      completions: 'Completions',
      receptions: 'Receptions',
      receivingYards: 'Receiving yards',
      receivingTouchdowns: 'Receiving touchdowns',
      totalYards: 'Total yards',
    },
    Defense: {
      sacks: 'Sacks',
      tackles: 'Tackles',
      interceptions: 'Interceptions',
      fumbleRecoveries: 'Fumble recoveries',
      defensiveTouchdowns: 'Defensive touchdowns',
    },
    'Special teams': {
      fieldGoals: 'Field goals',
      extraPoints: 'Extra points',
      kickoffReturnTouchdowns: 'Kickoff return touchdowns',
      puntReturnTouchdowns: 'Punt return touchdowns',
      otherSpecialTeamsTouchdowns: 'Other special teams touchdowns',
    },
    Scoring: {points: 'Total points'},
  };
  const labels = Object.assign({}, ...Object.values(groups));
  for (const [label, stats] of Object.entries(groups)) {
    const options = document.createElement('optgroup');
    options.label = label;
    for (const [key, name] of Object.entries(stats)) options.append(new Option(name, key));
    metric.append(options);
  }
  const normalize = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, '');
  const numbers = new Intl.NumberFormat('en-US');

  async function load() {
    const response = await fetch('single-game-stats.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('Could not load single-game stats');
    const games = await response.json();
    const rows = games.flatMap(({season, opponent, performances}) =>
      performances.flatMap(({player, stats, source, note}) => {
        const searchable = normalize(`${season} ${opponent} ${player}`);
        return Object.entries(stats).map(([key, value]) =>
          ({season, opponent, player, key, value, source, note, searchable}));
      })
    );

    function render() {
      const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
      const selected = rows.filter(row =>
        (!metric.value || row.key === metric.value) && terms.every(term => row.searchable.includes(term))
      );
      const byGame = (a, b) => b.season - a.season ||
        a.opponent.localeCompare(b.opponent) || a.player.localeCompare(b.player) ||
        labels[a.key].localeCompare(labels[b.key]);
      selected.sort((a, b) => {
        if (sort.value === 'highest' && metric.value) return b.value - a.value || byGame(a, b);
        if (sort.value === 'oldest') return a.season - b.season || byGame(a, b);
        return byGame(a, b);
      });

      sort.options[2].disabled = !metric.value;
      const visibleGames = new Set(selected.map(row => `${row.season} ${row.opponent}`));
      count.textContent = selected.length
        ? `${numbers.format(selected.length)} documented figures across ${visibleGames.size} games`
        : 'No matching single-game stats.';
      const fragment = document.createDocumentFragment();
      for (const row of selected) {
        const tr = document.createElement('tr');
        for (const value of [row.season, row.opponent, row.player, labels[row.key], numbers.format(row.value)]) {
          tr.insertCell().textContent = value;
        }
        tr.cells[2].classList.add('person-name');
        const citation = tr.insertCell();
        const details = document.createElement('details');
        details.setAttribute('name', 'single-game-stat-sources');
        const summary = document.createElement('summary');
        summary.textContent = 'View source';
        summary.setAttribute('aria-label', `View source for ${row.player}, ${labels[row.key]}, ${row.season} vs. ${row.opponent}`);
        details.append(summary);
        citation.append(details);
        if (row.source.url) {
          const link = document.createElement('a');
          link.href = row.source.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = row.source.label;
          details.append(link);
        } else {
          details.append(row.source.label);
        }
        if (row.note) {
          const note = document.createElement('div');
          note.className = 'muted';
          note.textContent = row.note;
          details.append(note);
        }
        fragment.append(tr);
      }
      tbody.replaceChildren(fragment);
    }

    metric.addEventListener('change', () => {
      sort.value = metric.value ? 'highest' : 'newest';
      render();
    });
    sort.addEventListener('change', render);
    search.addEventListener('input', render);
    render();
  }
  load().catch(() => {
    count.textContent = 'Single-game stats could not load. Refresh to try again.';
  });
})();
