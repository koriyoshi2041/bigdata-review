// board.jsx — 分组侧栏、概览、纵览、题型、速记
const {
  useState,
  useEffect,
  useRef
} = React;

// 来源：'3.4;8.2' → 教材 3.4 节、8.2 节；'=…' 或以「课件」开头的原样显示
function srcLabel(spec) {
  if (/^(=|课件)/.test(spec || '')) return String(spec).replace(/^=/, '');
  return '教材 ' + String(spec || '').split(';').map(x => x.trim()).filter(Boolean).map(x => /^[\d.]+(–[\d.]+)?$/.test(x) ? x + ' 节' : x).join('、');
}

// ---------- 正文块 ----------
function ArtBlock({
  blk,
  accent
}) {
  if (!blk) return null;
  const [t, v] = blk;
  if (t === 'src') return /*#__PURE__*/React.createElement("div", {
    className: "nlp-src"
  }, srcLabel(v));
  if (t === 'table') return /*#__PURE__*/React.createElement("div", {
    className: "nlp-table-wrap"
  }, /*#__PURE__*/React.createElement("table", {
    className: "nlp-table",
    style: {
      '--nlp-columns': (v.head || v.rows[0]).length
    }
  }, v.head && /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, v.head.map((h, i) => /*#__PURE__*/React.createElement("th", {
    key: i
  }, /*#__PURE__*/React.createElement(Rich, {
    html: h
  }))))), /*#__PURE__*/React.createElement("tbody", null, v.rows.map((r, i) => /*#__PURE__*/React.createElement("tr", {
    key: i
  }, r.map((c, j) => /*#__PURE__*/React.createElement("td", {
    key: j
  }, /*#__PURE__*/React.createElement(Rich, {
    html: c
  }))))))), v.note && /*#__PURE__*/React.createElement("div", {
    className: "nlp-table-note"
  }, /*#__PURE__*/React.createElement(Rich, {
    html: v.note
  })));
  if (t === 'flow') return /*#__PURE__*/React.createElement("div", {
    className: "nlp-flow"
  }, v.map((s, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("span", {
    className: "nlp-flow-arrow"
  }, "\u2192"), /*#__PURE__*/React.createElement("span", {
    className: "nlp-flow-step"
  }, /*#__PURE__*/React.createElement(Rich, {
    html: s
  })))));
  if (t === 'idea') return /*#__PURE__*/React.createElement("div", {
    className: "nlp-idea"
  }, /*#__PURE__*/React.createElement("span", {
    className: "nlp-idea-tag"
  }, "\u76F4\u89C2\u5730\u8BF4"), /*#__PURE__*/React.createElement(Rich, {
    html: v
  }));
  if (t === 'fig') {
    const f = (window.FIGS || {})[v];
    if (!f) return /*#__PURE__*/React.createElement("div", {
      className: "nlp-src"
    }, "\uFF08\u56FE\u300C", v, "\u300D\u8FD8\u6CA1\u6709\u753B\uFF09");
    return /*#__PURE__*/React.createElement("figure", {
      className: "nlp-figure"
    }, /*#__PURE__*/React.createElement("div", {
      className: "nlp-svg",
      dangerouslySetInnerHTML: {
        __html: f.svg
      }
    }), f.caption && /*#__PURE__*/React.createElement("figcaption", null, /*#__PURE__*/React.createElement(Rich, {
      html: f.caption
    })));
  }
  if (t === 'more') return /*#__PURE__*/React.createElement("details", {
    className: "nlp-more"
  }, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("span", {
    className: "nlp-more-tag"
  }, "\u5C55\u5F00"), /*#__PURE__*/React.createElement(Rich, {
    html: v.title
  })), /*#__PURE__*/React.createElement("div", {
    className: "nlp-more-body"
  }, v.body.map((b, i) => /*#__PURE__*/React.createElement(ArtBlock, {
    key: i,
    blk: b,
    accent: accent
  }))));
  return /*#__PURE__*/React.createElement(BaseBlock, {
    blk: blk,
    accent: accent
  });
}
function TourView({
  article,
  accent
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "art-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "art-paper art-paper-full"
  }, article.kicker && /*#__PURE__*/React.createElement("div", {
    className: "art-kicker"
  }, article.kicker), article.body.map((blk, i) => /*#__PURE__*/React.createElement(SectionErrorBoundary, {
    key: i
  }, /*#__PURE__*/React.createElement(ArtBlock, {
    blk: blk,
    accent: accent
  })))));
}

// ---------- 分组侧栏 ----------
function NlpSidebar({
  chapters,
  active,
  onPick
}) {
  const groups = [];
  for (const c of chapters) {
    const last = groups[groups.length - 1];
    if (!last || last.name !== c.group) groups.push({
      name: c.group,
      items: [c]
    });else last.items.push(c);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "cm-sidebar"
  }, groups.map(g => /*#__PURE__*/React.createElement("div", {
    key: g.name,
    className: "nlp-group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cm-sidebar-title"
  }, g.name), g.items.map(c => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: c.id,
    onClick: () => onPick(c.id),
    "aria-current": c.id === active ? 'page' : undefined,
    className: 'cm-ch ' + (c.id === active ? 'active' : '')
  }, /*#__PURE__*/React.createElement("span", {
    className: 'cm-ch-no' + (c.lab ? ' nlp-lab-no' : ''),
    style: c.lab ? {
      color: c.accent
    } : {}
  }, c.no), /*#__PURE__*/React.createElement("span", {
    className: "cm-ch-body"
  }, /*#__PURE__*/React.createElement("span", {
    className: "cm-ch-title"
  }, c.title), /*#__PURE__*/React.createElement("span", {
    className: "cm-ch-sub"
  }, c.sub)), /*#__PURE__*/React.createElement("i", {
    className: "cm-ch-dot",
    style: {
      background: c.accent
    }
  }))))));
}

// ---------- 概览 ----------
function OverviewView({
  data,
  ch,
  onPickTab
}) {
  const ov = data.overview || {};
  const scope = ov.scope;
  return /*#__PURE__*/React.createElement("div", {
    className: "ov-wrap"
  }, ov.one_liner && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u4E00\u53E5\u8BDD"), /*#__PURE__*/React.createElement(Rich, {
    className: "ov-one-liner",
    html: ov.one_liner,
    style: {
      display: 'block'
    }
  })), ov.why && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u8FD9\u4E00\u7AE0\u8981\u89E3\u51B3\u4EC0\u4E48"), /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    className: "ov-why",
    html: ov.why
  })), scope && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u672C\u7AE0\u8303\u56F4"), scope.covers && /*#__PURE__*/React.createElement("div", {
    className: "nlp-scope-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "nlp-scope-key"
  }, "\u8BB2\u5230"), /*#__PURE__*/React.createElement(Rich, {
    html: scope.covers
  })), scope.skips && /*#__PURE__*/React.createElement("div", {
    className: "nlp-scope-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "nlp-scope-key nlp-skip"
  }, "\u7565\u8BB2"), /*#__PURE__*/React.createElement(Rich, {
    html: scope.skips
  })), scope.note && /*#__PURE__*/React.createElement(Rich, {
    tag: "p",
    className: "ov-why",
    html: scope.note
  })), ov.links && ov.links.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u548C\u5176\u4ED6\u7AE0\u7684\u8FDE\u63A5"), /*#__PURE__*/React.createElement("ul", {
    className: "ov-list"
  }, ov.links.map((l, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, l.to && /*#__PURE__*/React.createElement("a", {
    className: "nlp-jump",
    onClick: () => window.gotoChapterTab(l.to, l.tab || 'tour')
  }, (window.CHAPTERS.find(c => c.id === l.to) || {}).title), l.to && '：', /*#__PURE__*/React.createElement(Rich, {
    html: l.text
  }))))), ov.prereq && ov.prereq.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u8BFB\u4E4B\u524D\u6700\u597D\u4F1A"), /*#__PURE__*/React.createElement("ul", {
    className: "ov-list"
  }, ov.prereq.map((p, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, /*#__PURE__*/React.createElement(Rich, {
    html: p
  }))))), ov.story && ov.story.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "ov-block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ov-block-label"
  }, "\u7EB5\u89C8\u7684\u8D70\u5411"), ov.story_intro && /*#__PURE__*/React.createElement(Rich, {
    tag: "p",
    className: "ov-why",
    html: ov.story_intro
  }), /*#__PURE__*/React.createElement("ol", {
    className: "nlp-story"
  }, ov.story.map((s, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    onClick: () => onPickTab('tour')
  }, /*#__PURE__*/React.createElement(Rich, {
    tag: "strong",
    html: s.section
  }), /*#__PURE__*/React.createElement(Rich, {
    html: s.summary
  }))))));
}

// ---------- 题型 ----------
// 选择：options + ans（'B'，多选 'ABD'）；判断：ans true/false；填空：题干里用 [[答案]] 标出空；简答等：points、answer
const QMARK_KEY = 'bdboard:qmark';
function loadMarks() {
  try {
    return JSON.parse(localStorage.getItem(QMARK_KEY) || '{}');
  } catch (e) {
    return {};
  }
}
// 每章做到第几题，下次进来可以接着做
const QPOS_KEY = 'bdboard:qpos';
function loadPos() {
  try {
    return JSON.parse(localStorage.getItem(QPOS_KEY) || '{}');
  } catch (e) {
    return {};
  }
}
function savePos(chId, i) {
  try {
    localStorage.setItem(QPOS_KEY, JSON.stringify({
      ...loadPos(),
      [chId]: i
    }));
  } catch (e) {}
}
const LETTERS = 'ABCDEFGH';
function ChoiceBody({
  item,
  onResult
}) {
  const multi = item.ans.length > 1;
  const [picked, setPicked] = useState('');
  const [done, setDone] = useState(false);
  const finish = p => {
    setPicked(p);
    setDone(true);
    onResult(p === item.ans);
  };
  const click = l => {
    if (done) return;
    if (!multi) return finish(l);
    setPicked(p => p.includes(l) ? p.replace(l, '') : [...(p + l)].sort().join(''));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "bd-opts"
  }, item.options.map((o, i) => {
    const l = LETTERS[i],
      right = item.ans.includes(l),
      on = picked.includes(l);
    const cls = done ? right ? ' right' : on ? ' wrong' : '' : on ? ' on' : '';
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      className: 'bd-opt' + cls,
      "aria-pressed": on,
      onClick: () => click(l)
    }, /*#__PURE__*/React.createElement("b", null, l), /*#__PURE__*/React.createElement(Rich, {
      html: o
    }));
  })), multi && !done && /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next",
    disabled: !picked,
    onClick: () => finish(picked)
  }, "\u9009\u597D\u4E86\uFF0C\u770B\u5BF9\u9519"), done && /*#__PURE__*/React.createElement(Verdict, {
    ok: picked === item.ans,
    answer: item.ans,
    explain: item.explain,
    recap: item.recap,
    onReset: () => {
      setPicked('');
      setDone(false);
    }
  }));
}
function JudgeBody({
  item,
  onResult
}) {
  const [picked, setPicked] = useState(null);
  const done = picked !== null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "bd-opts bd-judge"
  }, [true, false].map(v => {
    const cls = done ? v === item.ans ? ' right' : v === picked ? ' wrong' : '' : '';
    return /*#__PURE__*/React.createElement("button", {
      key: String(v),
      className: 'bd-opt' + cls,
      onClick: () => {
        if (!done) {
          setPicked(v);
          onResult(v === item.ans);
        }
      }
    }, /*#__PURE__*/React.createElement("b", null, v ? '√' : '×'), /*#__PURE__*/React.createElement("span", null, v ? '正确' : '错误'));
  })), done && /*#__PURE__*/React.createElement(Verdict, {
    ok: picked === item.ans,
    answer: item.ans ? '√' : '×',
    explain: item.explain,
    recap: item.recap,
    onReset: () => setPicked(null)
  }));
}

// 精选题专用：答完以后，把这道题周围的考点接着讲完
function Recap({
  text
}) {
  if (!text) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "bd-recap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-label"
  }, "\u987A\u5E26\u56DE\u987E"), String(text).split(/\n\n/).map((p, i) => /*#__PURE__*/React.createElement(Rich, {
    key: i,
    tag: "p",
    html: p
  })));
}
function Verdict({
  ok,
  answer,
  explain,
  recap,
  onReset
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part"
  }, /*#__PURE__*/React.createElement("div", {
    className: 'bd-verdict ' + (ok ? 'ok' : 'no')
  }, ok ? '答对了' : '答错了，正确答案是 ' + answer), explain && /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    html: explain
  }), /*#__PURE__*/React.createElement(Recap, {
    text: recap
  }), /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next nlp-q-reset",
    onClick: onReset
  }, "\u91CD\u505A"));
}
function BlankText({
  q,
  shown,
  onShow
}) {
  let k = -1;
  return /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-text"
  }, String(q).split(/(\[\[.+?\]\])/).map((seg, i) => {
    const m = seg.match(/^\[\[(.+?)\]\]$/);
    if (!m) return seg ? /*#__PURE__*/React.createElement(Rich, {
      key: i,
      html: seg
    }) : null;
    const id = ++k;
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      className: 'bd-blank' + (shown[id] ? ' shown' : ''),
      "aria-label": shown[id] ? m[1] : '点开这个空的答案',
      onClick: () => onShow(id)
    }, shown[id] ? m[1] : '　　?　　');
  }));
}
function QuestionCard({
  item,
  index,
  accent,
  mark,
  onMark,
  onDone
}) {
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState({});
  const isBlank = item.kind === '填空';
  const nBlank = isBlank ? (item.q.match(/\[\[.+?\]\]/g) || []).length : 0;
  const allShown = isBlank && Object.values(shown).filter(Boolean).length >= nBlank;
  const quick = !!item.recap; // 有回顾的简答一次展开：要点、完整答案（折叠）、讲解、回顾
  const steps = isBlank || item.options || typeof item.ans === 'boolean' ? [] : quick ? ['要点'] : [item.think && '思路', item.points && '要点', item.answer && '参考答案', item.explain && '讲解'].filter(Boolean);
  const open = name => steps.indexOf(name) >= 0 && steps.indexOf(name) < step;
  const onResult = ok => {
    onDone();
    if (!ok) onMark('再看');
  };
  useEffect(() => {
    if (allShown || step > 0) onDone();
  }, [allShown, step]);
  return /*#__PURE__*/React.createElement("div", {
    className: "nlp-q",
    id: 'q' + (index + 1),
    style: {
      borderLeftColor: accent
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "nlp-q-no"
  }, index + 1), /*#__PURE__*/React.createElement("span", {
    className: "nlp-q-kind"
  }, item.kind, item.kind === '选择' && item.ans.length > 1 ? '（多选）' : ''), item.origin && /*#__PURE__*/React.createElement("span", {
    className: "nlp-q-origin"
  }, item.origin), /*#__PURE__*/React.createElement("span", {
    className: "nlp-q-mark"
  }, ['会了', '再看'].map(m => /*#__PURE__*/React.createElement("button", {
    key: m,
    className: mark === m ? 'on' : '',
    onClick: () => onMark(mark === m ? null : m)
  }, m)))), isBlank ? /*#__PURE__*/React.createElement(BlankText, {
    q: item.q,
    shown: shown,
    onShow: id => setShown({
      ...shown,
      [id]: !shown[id]
    })
  }) : /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    className: "nlp-q-text",
    html: item.q
  }), isBlank && !allShown && nBlank > 1 && /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next",
    style: {
      color: accent,
      borderColor: accent
    },
    onClick: () => setShown(Object.fromEntries(Array.from({
      length: nBlank
    }, (_, i) => [i, true])))
  }, "\u5168\u90E8\u70B9\u5F00"), isBlank && allShown && /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part"
  }, item.explain && /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    html: item.explain
  }), /*#__PURE__*/React.createElement(Recap, {
    text: item.recap
  }), /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next nlp-q-reset",
    onClick: () => setShown({})
  }, "\u76D6\u4F4F\uFF0C\u518D\u586B\u4E00\u904D")), item.options && /*#__PURE__*/React.createElement(ChoiceBody, {
    item: item,
    onResult: onResult
  }), typeof item.ans === 'boolean' && /*#__PURE__*/React.createElement(JudgeBody, {
    item: item,
    onResult: onResult
  }), open('思路') && /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-label"
  }, "\u601D\u8DEF"), /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    html: item.think
  })), open('要点') && /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-label"
  }, "\u8981\u70B9"), /*#__PURE__*/React.createElement("ul", null, item.points.map((p, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, /*#__PURE__*/React.createElement(Rich, {
    html: p
  })))), quick && item.explain && /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    html: item.explain
  })), quick && open('要点') && item.answer && /*#__PURE__*/React.createElement("details", {
    className: "nlp-more"
  }, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("span", {
    className: "nlp-more-tag"
  }, "\u5C55\u5F00"), "\u5B8C\u6574\u7684\u53C2\u8003\u7B54\u6848"), /*#__PURE__*/React.createElement("div", {
    className: "nlp-more-body"
  }, String(item.answer).split(/\n\n/).map((p, i) => /*#__PURE__*/React.createElement(Rich, {
    key: i,
    tag: "p",
    html: p
  })))), quick && open('要点') && /*#__PURE__*/React.createElement(Recap, {
    text: item.recap
  }), open('参考答案') && /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part nlp-q-answer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-label"
  }, "\u53C2\u8003\u7B54\u6848"), String(item.answer).split(/\n\n/).map((p, i) => /*#__PURE__*/React.createElement(Rich, {
    key: i,
    tag: "p",
    html: p
  }))), open('讲解') && /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-part"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-label"
  }, "\u8BB2\u89E3"), /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    html: item.explain
  })), step < steps.length && /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next",
    style: {
      color: accent,
      borderColor: accent
    },
    onClick: () => setStep(step + 1)
  }, "\u770B", steps[step], " \u2193"), steps.length > 0 && step >= steps.length && /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next nlp-q-reset",
    onClick: () => setStep(0)
  }, "\u6536\u8D77\uFF0C\u518D\u60F3\u4E00\u904D"));
}
function QuestionsView({
  data,
  chId,
  ch
}) {
  const qs = data.questions,
    items = qs.items;
  const [marks, setMarks] = useState(loadMarks);
  const [filter, setFilter] = useState('全部');
  const [last, setLast] = useState(() => loadPos()[chId]); // 只在进来时读一次
  const kinds = ['全部', ...Array.from(new Set(items.map(q => q.kind))), '再看'];
  const keyOf = q => (q.from || chId) + ':' + String(q.q).slice(0, 40);
  const setMark = (q, m) => {
    const next = {
      ...loadMarks()
    };
    if (m) next[keyOf(q)] = m;else delete next[keyOf(q)];
    setMarks(next);
    try {
      localStorage.setItem(QMARK_KEY, JSON.stringify(next));
    } catch (e) {}
  };
  const shown = items.map((q, i) => ({
    q,
    i
  })).filter(({
    q
  }) => filter === '全部' ? true : filter === '再看' ? marks[keyOf(q)] === '再看' : q.kind === filter);
  const known = items.filter(q => marks[keyOf(q)] === '会了').length,
    again = items.filter(q => marks[keyOf(q)] === '再看').length;
  return /*#__PURE__*/React.createElement("div", {
    className: "art-wrap"
  }, qs.intro && /*#__PURE__*/React.createElement(Rich, {
    tag: "p",
    className: "nlp-q-intro",
    html: qs.intro
  }), /*#__PURE__*/React.createElement("div", {
    className: "nlp-q-filter"
  }, kinds.map(k => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: filter === k ? 'on' : '',
    style: filter === k ? {
      background: ch.accent,
      borderColor: ch.accent
    } : {},
    onClick: () => setFilter(k)
  }, k, k === '全部' ? ' ' + items.length : k === '再看' ? ' ' + again : ''))), filter === '全部' && last > 0 && last < items.length - 1 && /*#__PURE__*/React.createElement("button", {
    className: "nlp-q-next bd-resume",
    onClick: () => {
      const el = document.getElementById('q' + (last + 2));
      if (el) el.scrollIntoView({
        block: 'start',
        behavior: 'instant'
      });
      setLast(null);
    }
  }, "\u4E0A\u6B21\u505A\u5230\u7B2C ", last + 1, " \u9898\uFF0C\u63A5\u7740\u5F80\u4E0B\u505A \u2193"), known + again > 0 && /*#__PURE__*/React.createElement("p", {
    className: "nlp-src"
  }, "\u5171 ", items.length, " \u9898\uFF0C\u4F1A\u4E86 ", known, "\uFF0C\u518D\u770B ", again), shown.map(({
    q,
    i
  }, k) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, q.group && (k === 0 || shown[k - 1].q.group !== q.group) && /*#__PURE__*/React.createElement("h2", {
    className: "nlp-q-group",
    style: {
      borderBottomColor: ch.accent
    }
  }, q.group), filter === '全部' && qs.opens && qs.opens[q.group] && (k === 0 || shown[k - 1].q.group !== q.group) && /*#__PURE__*/React.createElement("div", {
    className: "bd-open"
  }, qs.opens[q.group].split(/\n\n/).map((p, j) => /*#__PURE__*/React.createElement(Rich, {
    key: j,
    tag: "p",
    html: p
  })), /*#__PURE__*/React.createElement("a", {
    className: "nlp-jump",
    onClick: () => window.gotoChapterTab(q.from, 'tour')
  }, "\u60F3\u7EC6\u770B\uFF0C\u53BB\u8FD9\u4E00\u7AE0\u7684\u300C\u7EB5\u89C8\u300D")), /*#__PURE__*/React.createElement(SectionErrorBoundary, null, /*#__PURE__*/React.createElement(QuestionCard, {
    item: q,
    index: i,
    accent: ch.accent,
    mark: marks[keyOf(q)],
    onMark: m => setMark(q, m),
    onDone: () => savePos(chId, i)
  })))), shown.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "cm-faint",
    style: {
      padding: 40,
      textAlign: 'center'
    }
  }, "\u8FD9\u4E00\u7C7B\u6682\u65F6\u6CA1\u6709\u9898\u3002"));
}

// ---------- 速记 ----------
function CramView({
  data,
  ch
}) {
  const s = data.cheatsheet;
  if (!s) return null;
  const Section = ({
    label,
    children
  }) => /*#__PURE__*/React.createElement("div", {
    className: "nlp-cram-sec"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nlp-cram-label",
    style: {
      color: ch.accent,
      borderBottomColor: ch.accent
    }
  }, label), children);
  return /*#__PURE__*/React.createElement("div", {
    className: "ov-wrap"
  }, s.oneliner && /*#__PURE__*/React.createElement("div", {
    className: "nlp-cram-one",
    style: {
      borderLeftColor: ch.accent
    }
  }, /*#__PURE__*/React.createElement(Rich, {
    html: s.oneliner
  })), s.terms && /*#__PURE__*/React.createElement(Section, {
    label: "\u6982\u5FF5"
  }, s.terms.map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "nlp-cram-term"
  }, /*#__PURE__*/React.createElement(Rich, {
    tag: "strong",
    style: {
      color: ch.accent
    },
    html: t.term
  }), /*#__PURE__*/React.createElement(Rich, {
    html: t.def
  })))), s.formulas && /*#__PURE__*/React.createElement(Section, {
    label: "\u8981\u4F1A\u5199\u7684\u5F0F\u5B50"
  }, s.formulas.map((f, i) => /*#__PURE__*/React.createElement(Rich, {
    key: i,
    tag: "div",
    className: "nlp-cram-formula",
    html: f
  }))), s.answers && /*#__PURE__*/React.createElement(Section, {
    label: "\u7B80\u7B54\u7684\u9AA8\u67B6"
  }, s.answers.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "nlp-cram-term"
  }, /*#__PURE__*/React.createElement(Rich, {
    tag: "strong",
    html: a.q
  }), /*#__PURE__*/React.createElement(Rich, {
    html: a.a
  })))), s.traps && /*#__PURE__*/React.createElement(Section, {
    label: "\u5BB9\u6613\u9519\u7684\u5730\u65B9"
  }, /*#__PURE__*/React.createElement("ul", {
    className: "ov-list"
  }, s.traps.map((t, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, /*#__PURE__*/React.createElement(Rich, {
    html: t
  }))))));
}
Object.assign(window, {
  NlpSidebar,
  OverviewView,
  TourView,
  QuestionsView,
  CramView
});