(() => {
  const app = document.querySelector('.app');
  const picker = document.getElementById('chapterPicker');
  const chapterTrigger = picker.querySelector('summary');
  const bookOptions = document.getElementById('bookOptions');
  const chapterOptions = document.getElementById('chapterOptions');
  const chapterName = document.getElementById('chapterName');
  const badge = document.getElementById('chapterBadge');
  const chapters = new Map([
    ['13', {title: 'Partilha a leste', badge: 'Transjordânia'}],
    ['14', {title: 'A herança de Caleb'}],
    ['15', {title: 'A herança de Judá'}],
    ['16', {title: 'A herança de Efraim'}],
    ['17', {title: 'A herança de Manassés'}],
    ['18', {title: 'Siló e Benjamim'}],
    ['19', {title: 'As últimas heranças'}],
    ['20', {title: 'Cidades de refúgio', badge: '6 cidades'}],
    ['21', {title: 'Cidades levíticas', badge: '48 cidades'}],
    ['22', {title: 'O altar junto ao Jordão'}],
    ['23', {title: 'A despedida de Josué'}],
    ['24', {title: 'A aliança em Siquém', badge: 'Aliança'}]
  ]);

  const tabs = [...document.querySelectorAll('#mobileViews button')];
  const timeline = document.getElementById('timeline');
  const heading = document.getElementById('chapterHeading');
  const tag = document.getElementById('tag');
  const drawer = document.getElementById('readingDrawer');
  const drawerPeek = drawer.querySelector('.drawer-peek');
  const drawerContent = document.getElementById('drawerContent');
  const detailsButton = document.getElementById('toggleReadingPanel');
  const bibleLink = reference =>
    'https://www.biblegateway.com/passage/?' + new URLSearchParams({search: reference, version: 'ARC'});

  function setDrawer(open) {
    drawerContent.hidden = !open;
    detailsButton.setAttribute('aria-expanded', String(open));
    detailsButton.querySelector('span').textContent = open ? 'Recolher' : 'Mais detalhes';
  }

  detailsButton.addEventListener('click', () => {
    const open = drawerContent.hidden;
    setDrawer(open);
    if (open) tabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.focus({preventScroll: true});
  });

  const drawerObserver = new ResizeObserver(() => {
    app.style.setProperty('--drawer-height', drawer.offsetHeight + 'px');
    app.style.setProperty('--drawer-peek-height', (drawerPeek.offsetHeight + drawer.clientTop) + 'px');
  });
  drawerObserver.observe(drawer);
  drawerObserver.observe(drawerPeek);

  let pickerBook;
  const bookButtons = new Map();
  const chapterButtons = new Map();

  function updateChapterPicker(book) {
    pickerBook = book;
    for (const [key, button] of bookButtons) {
      button.setAttribute('aria-pressed', String(key === book));
    }
    for (const {step, button} of chapterButtons.values()) {
      button.hidden = step.book !== book;
    }
  }

  for (const [key, book] of Object.entries(bibleBooks)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = book.name;
    button.addEventListener('click', () => updateChapterPicker(key));
    bookOptions.append(button);
    bookButtons.set(key, button);
  }

  steps.forEach((step, index) => {
    const key = step.book + ':' + step.ch;
    if (chapterButtons.has(key)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = bibleBooks[step.book].name + ' ' + step.ch;
    button.addEventListener('click', () => {
      show(index);
      picker.open = false;
      tabs[0].click();
      timeline.scrollTop = 0;
      chapterTrigger.focus({preventScroll: true});
    });
    chapterOptions.append(button);
    chapterButtons.set(key, {step, button});
  });

  picker.addEventListener('toggle', () => {
    if (picker.open) updateChapterPicker(steps[idx].book);
  });

  document.addEventListener('click', event => {
    if (picker.open && !picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (picker.open) {
      picker.open = false;
      chapterTrigger.focus();
    } else if (!drawerContent.hidden && drawer.contains(document.activeElement)) {
      setDrawer(false);
      detailsButton.focus({preventScroll: true});
    }
  });

  function syncPassage() {
    const step = steps[idx];
    const book = bibleBooks[step.book];
    const isJudges = step.book === 'juizes';
    const chapter = isJudges ? {title: step.title} : chapters.get(step.ch);
    const label = book.name + ' ' + step.ch;
    const reference = passageReference(step);
    chapterName.textContent = chapter ? label + ' · ' + chapter.title : label;
    document.title = 'Atlas Bíblico · ' + book.name;
    badge.textContent = chapter?.badge || '';
    badge.hidden = !chapter?.badge;
    heading.textContent = label;
    document.getElementById('mapMiniStep').textContent = reference + ' · ' + step.title;
    document.getElementById('passageSummary').textContent = step.text || step.desc;
    document.getElementById('readBibleLink').href = bibleLink(label);
    document.getElementById('readPassageLink').href = step.text
      ? 'https://ebible.org/porbrbsl/JDG' + step.ch.padStart(2, '0') + '.htm#V' + step.vers
      : bibleLink(reference.replaceAll('–', '-'));

    const kingsTab = tabs.find(tab => tab.dataset.view === 'reis');
    kingsTab.hidden = isJudges;
    if (isJudges && app.dataset.mobileView === 'reis') tabs[0].click();
    if (!picker.open || !pickerBook) updateChapterPicker(step.book);
    for (const [key, {button}] of chapterButtons) {
      const active = key === step.book + ':' + step.ch;
      button.toggleAttribute('data-current', active);
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    passageButtons.forEach((button, index) => {
      button.hidden = steps[index].book !== step.book || steps[index].ch !== step.ch;
      if (index === idx) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  new MutationObserver(syncPassage).observe(tag, {childList: true});
  syncPassage();

  const panelIds = {
    passagens: 'timeline', leitura: 'passageExplanation', comentarios: 'commentaryPanel',
    ligacoes: 'bibleArc', contexto: 'studyPanel', reis: 'mobileKings'
  };
  tabs.forEach(tab => {
    const panel = document.getElementById(panelIds[tab.dataset.view]);
    tab.id = 'reading-tab-' + tab.dataset.view;
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('keydown', event => {
      const visible = tabs.filter(button => !button.hidden);
      const position = visible.indexOf(tab);
      const next = {
        ArrowLeft: (position - 1 + visible.length) % visible.length,
        ArrowRight: (position + 1) % visible.length,
        Home: 0,
        End: visible.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      visible[next].click();
      visible[next].focus();
    });
  });

  function syncTabs() {
    const view = app.dataset.mobileView;
    tabs.forEach(tab => { tab.tabIndex = tab.dataset.view === view ? 0 : -1; });
    document.getElementById('passageExplanation').setAttribute('role', view === 'contexto' ? 'presentation' : 'tabpanel');
  }

  new MutationObserver(syncTabs).observe(app, {attributes: true, attributeFilter: ['data-mobile-view']});
  syncTabs();

  function revealKing(event) {
    const king = event.target.closest('.king-marker');
    if (!king) return;
    setDrawer(true);
    document.querySelector('[data-view="reis"]').click();
    document.querySelector('#kingMobileList .selected')?.scrollIntoView({block: 'nearest'});
  }

  const map = document.getElementById('atlas-map');
  map.addEventListener('click', revealKing);
  map.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') revealKing(event);
  });
})();
