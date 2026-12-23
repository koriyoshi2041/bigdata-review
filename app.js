// app.jsx — 大数据复习板外壳
// 分栏：概览 / 纵览 / 题型 / 速记；某栏没有内容就不显示。

const {
  useState: useStateA,
  useEffect: useEffectA,
  useRef: useRefA
} = React;
const TABS = [{
  id: 'overview',
  label: '概览',
  icon: '⌂'
}, {
  id: 'tour',
  label: '纵览',
  icon: '⌬'
}, {
  id: 'questions',
  label: '题型',
  icon: '✎'
}, {
  id: 'cram',
  label: '速记',
  icon: '⚡'
}];
function tabHasContent(id, data) {
  if (!data) return false;
  if (id === 'overview') return !!data.overview;
  if (id === 'tour') return !!(data.tour && data.tour.body && data.tour.body.length);
  if (id === 'questions') return !!(data.questions && data.questions.items && data.questions.items.length);
  if (id === 'cram') return !!data.cheatsheet;
  return false;
}
const LAST_KEY = 'bdboard:last';
const NARROW_QUERY = '(max-width: 820px), (max-width: 1024px) and (max-height: 500px)';
const isNarrow = () => window.matchMedia && window.matchMedia(NARROW_QUERY).matches;
function App() {
  const chapters = window.CHAPTERS;
  // 地址栏 #/l1/tour 可以直接打开某章某栏；没有时回到上次读到的位置
  const fromHash = (() => {
    const [c, t] = location.hash.replace(/^#\/?/, '').split('/');
    return c ? {
      ch: c,
      tab: t
    } : null;
  })();
  const saved = fromHash || (() => {
    try {
      return JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
    } catch (e) {
      return null;
    }
  })();
  const [chapter, setChapter] = useStateA(saved && chapters.some(c => c.id === saved.ch) ? saved.ch : window.DEFAULT_CHAPTER);
  const [tab, setTab] = useStateA(saved && saved.tab ? saved.tab : 'overview');
  const [narrow, setNarrow] = useStateA(isNarrow);
  const [sidebarOpen, setSidebarOpen] = useStateA(() => !isNarrow());
  const drawerRef = useRefA(null);
  const menuRef = useRefA(null);
  const pendingTab = useRefA(null);
  const chapterRef = useRefA(chapter);
  const firstRender = useRefA(true);
  const data = window.CONTENT[chapter];
  const ch = chapters.find(c => c.id === chapter);
  useEffectA(() => {
    const media = window.matchMedia(NARROW_QUERY);
    const onChange = () => {
      setNarrow(media.matches);
      setSidebarOpen(!media.matches);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  useEffectA(() => {
    if (!narrow || !sidebarOpen) return;
    const drawer = drawerRef.current;
    drawer.querySelector('button')?.focus();
    const onKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSidebarOpen(false);
      }
      if (event.key !== 'Tab') return;
      const buttons = [...drawer.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')];
      const first = buttons[0],
        last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      menuRef.current?.focus();
    };
  }, [narrow, sidebarOpen]);
  const pickChapter = id => {
    setChapter(id);
    if (narrow) setSidebarOpen(false);
  };
  useEffectA(() => {
    chapterRef.current = chapter;
  }, [chapter]);
  useEffectA(() => {
    // 切章时回到概览（批注跳转会指定分栏）；第一次打开时保留上次的分栏
    if (firstRender.current) {
      firstRender.current = false;
    } else {
      setTab(pendingTab.current || 'overview');
      pendingTab.current = null;
    }
    try {
      document.querySelector('.app-content').scrollTo(0, 0);
    } catch (e) {}
    if (isNarrow()) setSidebarOpen(false);
  }, [chapter]);
  useEffectA(() => {
    // 用函数形式读最新的分栏，切章时上面刚指定的分栏不会被盖掉
    setTab(cur => !data || tabHasContent(cur, data) ? cur : TABS.find(t => tabHasContent(t.id, data))?.id || 'overview');
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({
        ch: chapter,
        tab
      }));
    } catch (e) {}
    try {
      document.querySelector('.app-content').scrollTo(0, 0);
    } catch (e) {}
  }, [chapter, tab]);
  // #/l4/tour/LSTM：打开后滚动到第一个包含该文字的标题
  useEffectA(() => {
    const find = decodeURIComponent(location.hash.replace(/^#\/?/, '').split('/')[2] || '');
    if (!find) return;
    let tries = 0;
    const timer = setInterval(() => {
      const el = [...document.querySelectorAll('.app-content h2, .app-content h3')].find(h => (h.textContent || '').includes(find));
      if (el) {
        el.scrollIntoView({
          block: 'start',
          behavior: 'instant'
        });
        clearInterval(timer);
      } else if (++tries > 20) clearInterval(timer);
    }, 300);
    return () => clearInterval(timer);
  }, []);
  useEffectA(() => {
    window.gotoChapter = id => {
      if (chapters.some(c => c.id === id)) setChapter(id);
    };
    window.gotoChapterTab = (id, t) => {
      if (!chapters.some(c => c.id === id)) return;
      if (chapterRef.current === id) setTab(t || 'overview');else {
        pendingTab.current = t || 'overview';
        setChapter(id);
      }
    };
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: 'app-root ' + (sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed')
  }, narrow && sidebarOpen && /*#__PURE__*/React.createElement("button", {
    className: "sidebar-backdrop",
    "aria-label": "\u5173\u95ED\u7AE0\u8282\u76EE\u5F55",
    tabIndex: -1,
    onClick: () => setSidebarOpen(false)
  }), /*#__PURE__*/React.createElement("aside", {
    className: "app-sidebar",
    id: "chapter-menu",
    ref: drawerRef,
    role: narrow && sidebarOpen ? 'dialog' : undefined,
    "aria-modal": narrow && sidebarOpen ? true : undefined,
    "aria-label": "\u7AE0\u8282\u76EE\u5F55"
  }, sidebarOpen ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "app-brand"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "app-brand-1"
  }, "\u5927\u6570\u636E\u6280\u672F"), /*#__PURE__*/React.createElement("div", {
    className: "app-brand-2"
  }, "\u590D\u4E60\u677F"), /*#__PURE__*/React.createElement("div", {
    className: "app-brand-meta"
  }, "\u6559\u6750\u7B2C 1\u20135\u30017\u30018\u300110\u300114 \u7AE0")), /*#__PURE__*/React.createElement("button", {
    className: "sidebar-toggle",
    onClick: () => setSidebarOpen(false),
    title: "\u6536\u8D77\u76EE\u5F55",
    "aria-label": "\u6536\u8D77\u76EE\u5F55"
  }, "\u2190"))), /*#__PURE__*/React.createElement(window.NlpSidebar, {
    chapters: chapters,
    active: chapter,
    onPick: pickChapter
  })) : /*#__PURE__*/React.createElement("div", {
    className: "sidebar-collapsed-rail"
  }, /*#__PURE__*/React.createElement("button", {
    className: "sidebar-toggle",
    onClick: () => setSidebarOpen(true),
    title: "\u5C55\u5F00\u76EE\u5F55"
  }, "\u2192"), /*#__PURE__*/React.createElement("div", {
    className: "col gap-4",
    style: {
      marginTop: 14
    }
  }, chapters.map(c => /*#__PURE__*/React.createElement("button", {
    key: c.id,
    className: 'cm-ch-mini ' + (c.id === chapter ? 'active' : ''),
    onClick: () => setChapter(c.id),
    title: c.title,
    style: {
      borderLeftColor: c.id === chapter ? c.accent : 'transparent'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: c.accent
    }
  }, c.no)))))), /*#__PURE__*/React.createElement("main", {
    className: "app-main",
    inert: narrow && sidebarOpen ? '' : undefined
  }, /*#__PURE__*/React.createElement("header", {
    className: "app-topbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mobile-toolbar"
  }, /*#__PURE__*/React.createElement("button", {
    ref: menuRef,
    className: "mobile-menu-toggle",
    onClick: () => setSidebarOpen(true),
    "aria-expanded": sidebarOpen,
    "aria-controls": "chapter-menu"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2630"), " \u76EE\u5F55"), /*#__PURE__*/React.createElement("span", {
    className: "mobile-course-name"
  }, "\u5927\u6570\u636E \xB7 \u590D\u4E60\u677F")), /*#__PURE__*/React.createElement("nav", {
    className: "app-tabs",
    "aria-label": "\u672C\u7AE0\u680F\u76EE"
  }, TABS.filter(t => tabHasContent(t.id, data)).map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    className: 'app-tab ' + (tab === t.id ? 'active' : ''),
    "aria-current": tab === t.id ? 'page' : undefined,
    style: tab === t.id ? {
      color: ch.accent
    } : {},
    onClick: () => setTab(t.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: "app-tab-icon",
    "aria-hidden": "true"
  }, t.icon), /*#__PURE__*/React.createElement("span", {
    className: "app-tab-label"
  }, t.label))))), /*#__PURE__*/React.createElement("section", {
    className: "app-content"
  }, /*#__PURE__*/React.createElement(ChapterHero, {
    ch: ch
  }), /*#__PURE__*/React.createElement(ContentArea, {
    tab: tab,
    data: data,
    chId: chapter,
    ch: ch,
    setTab: setTab
  }))), window.AnnotationLayer && data && /*#__PURE__*/React.createElement(window.AnnotationLayer, {
    chId: chapter,
    tab: tab
  }));
}
function ChapterHero({
  ch
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "wh-hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: 'wh-tile',
    style: {
      background: ch.accent
    }
  }, ch.no), /*#__PURE__*/React.createElement("div", {
    className: "wh-main"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wh-kicker"
  }, !ch.src ? '复习板' : ch.src === '课件' ? '课件补充 · 教材里没有' : '教材 · ' + ch.src), /*#__PURE__*/React.createElement("h1", {
    className: "wh-title"
  }, ch.title), /*#__PURE__*/React.createElement("div", {
    className: "wh-sub"
  }, ch.sub)));
}
function ContentArea({
  tab,
  data,
  chId,
  ch,
  setTab
}) {
  if (!data) return /*#__PURE__*/React.createElement("div", {
    className: "cm-faint",
    style: {
      padding: 60,
      textAlign: 'center'
    }
  }, "\u8FD9\u4E00\u7AE0\u8FD8\u5728\u5199\u3002");
  let inner = null;
  if (tab === 'overview') inner = /*#__PURE__*/React.createElement(window.OverviewView, {
    data: data,
    ch: ch,
    onPickTab: setTab
  });else if (tab === 'tour') inner = /*#__PURE__*/React.createElement(window.TourView, {
    article: data.tour,
    accent: ch.accent
  });else if (tab === 'questions') inner = /*#__PURE__*/React.createElement(window.QuestionsView, {
    data: data,
    chId: chId,
    ch: ch
  });else if (tab === 'cram') inner = /*#__PURE__*/React.createElement(window.CramView, {
    data: data,
    ch: ch
  });
  return /*#__PURE__*/React.createElement(SectionErrorBoundary, {
    key: tab + ':' + chId
  }, inner);
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));