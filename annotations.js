// components-annotations.jsx — 批注层:选中正文任意文字,写学习心得
// 存储: localStorage['bdboard:annotations'] = [{id, chId, tab, quote, prefix, suffix, occurrence, note, createdAt, updatedAt}]
// 锚定: 引文 + 前后 20 字上下文 + 出现序号;内容改版后找不到原文的批注进入面板的「未匹配」区,不会丢失。

const {
  useState: useStateN,
  useEffect: useEffectN,
  useRef: useRefN,
  useCallback: useCallbackN
} = React;
const ANNO_KEY = 'bdboard:annotations';
function annoLoad() {
  try {
    const v = JSON.parse(localStorage.getItem(ANNO_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch (e) {
    return [];
  }
}
function annoSave(list) {
  try {
    localStorage.setItem(ANNO_KEY, JSON.stringify(list));
  } catch (e) {
    alert('批注保存失败(存储空间?)');
  }
}
function annoId() {
  return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---- 文本节点工具:收集内容区里可锚定的文本节点(跳过 KaTeX 和批注自身 UI) ----
function collectTextNodes(root) {
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
      const el = n.parentElement;
      if (!el) return NodeFilter.FILTER_REJECT;
      if (el.closest('.katex') || el.closest('.anno-ui')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let node,
    offset = 0;
  while (node = walker.nextNode()) {
    nodes.push({
      node,
      start: offset,
      end: offset + node.nodeValue.length
    });
    offset += node.nodeValue.length;
  }
  return {
    nodes,
    text: nodes.map(x => x.node.nodeValue).join('')
  };
}

// 全局字符区间 [s, e) 包裹成高亮 span
function paintRange(nodes, s, e, id, hasNote) {
  const affected = nodes.filter(x => x.end > s && x.start < e);
  for (const seg of affected) {
    let node = seg.node;
    const from = Math.max(0, s - seg.start);
    const to = Math.min(node.nodeValue.length, e - seg.start);
    if (to <= from) continue;
    let target = node;
    if (from > 0) target = node.splitText(from);
    if (to - from < target.nodeValue.length) target.splitText(to - from);
    const span = document.createElement('span');
    span.className = 'anno-mark';
    span.setAttribute('data-anno-id', id);
    span.style.cssText = 'background:var(--acc2-soft);border-bottom:2px solid var(--acc2);cursor:pointer;border-radius:2px;';
    if (hasNote) span.title = '点击查看批注';
    target.parentNode.insertBefore(span, target);
    span.appendChild(target);
  }
}

// 把 Range 边界(container, offset)换算成画布文本的全局偏移;支持元素节点边界(跨段落选择)
function globalOffsetOf(container, offset, nodes) {
  if (container && container.nodeType === 3) {
    const hit = nodes.find(x => x.node === container);
    if (hit) return hit.start + Math.min(offset, container.nodeValue.length);
    // 文本节点不在画布里(如公式内部):落到下面的元素边界逻辑
  }
  let probe;
  try {
    probe = document.createRange();
    probe.setStart(container, offset);
    probe.collapse(true);
  } catch (err) {
    return -1;
  }
  for (const x of nodes) {
    let cmp;
    try {
      cmp = probe.comparePoint(x.node, 0);
    } catch (err) {
      continue;
    }
    if (cmp >= 0) return x.start; // 第一个位于边界处或之后的画布文本节点
  }
  return nodes.length ? nodes[nodes.length - 1].end : -1;
}

// 在画布文本里定位一条批注 → 返回 [start, end) 或 null
function locateAnno(text, a) {
  if (!a.quote) return null;
  // 优先: 前后文精确匹配
  const ctx = (a.prefix || '') + a.quote + (a.suffix || '');
  if (a.prefix || a.suffix) {
    const i = text.indexOf(ctx);
    if (i >= 0) return [i + (a.prefix || '').length, i + (a.prefix || '').length + a.quote.length];
  }
  // 次选: 按出现序号
  let idx = -1,
    count = -1;
  while (count < (a.occurrence || 0)) {
    idx = text.indexOf(a.quote, idx + 1);
    if (idx < 0) break;
    count++;
  }
  if (idx >= 0) return [idx, idx + a.quote.length];
  // 兜底: 第一次出现
  const j = text.indexOf(a.quote);
  return j >= 0 ? [j, j + a.quote.length] : null;
}
function fmtTime(ts) {
  const d = new Date(ts);
  const p = n => n < 10 ? '0' + n : '' + n;
  return `${d.getMonth() + 1}-${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
const TAB_NAMES = {
  overview: '概览',
  tour: '纵览',
  questions: '题型',
  cram: '速记'
};

// ============================================================
// 批注层主组件 —— 在 app.jsx 里以 <AnnotationLayer chId={..} tab={..}/> 挂载
// ============================================================
function AnnotationLayer({
  chId,
  tab
}) {
  const [all, setAll] = useStateN(annoLoad);
  const [sel, setSel] = useStateN(null); // {quote, prefix, suffix, occurrence, x, y}
  const [editing, setEditing] = useStateN(null); // {mode:'new'|'edit', anno, x, y}
  const [panelOpen, setPanelOpen] = useStateN(false);
  const [repaint, setRepaint] = useStateN(0);
  const draft = useRefN('');
  const persist = useCallbackN(list => {
    setAll(list);
    annoSave(list);
    setRepaint(r => r + 1);
  }, []);

  // ---- 绘制高亮 ----
  useEffectN(() => {
    const root = document.querySelector('.app-content');
    if (!root) return;
    // 清掉旧标记(解包)
    root.querySelectorAll('.anno-mark').forEach(m => {
      const parent = m.parentNode;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize && parent.normalize();
    });
    const mine = all.filter(a => a.chId === chId && a.tab === tab);
    if (!mine.length) return;
    // 逐条定位+绘制(每条重新收集,因为绘制会切分文本节点)
    const timer = setTimeout(() => {
      for (const a of mine) {
        const {
          nodes,
          text
        } = collectTextNodes(root);
        const range = locateAnno(text, a);
        if (range) paintRange(nodes, range[0], range[1], a.id, !!a.note);
      }
    }, 350); // 等 KaTeX/渲染稳定
    return () => clearTimeout(timer);
  }, [chId, tab, all, repaint]);

  // ---- 监听选择 ----
  useEffectN(() => {
    const onUp = ev => {
      if (ev.target.closest && ev.target.closest('.anno-ui')) return;
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        setSel(null);
        return;
      }
      const root = document.querySelector('.app-content');
      if (!root) return;
      const anchorEl = selection.anchorNode && (selection.anchorNode.nodeType === 3 ? selection.anchorNode.parentElement : selection.anchorNode);
      if (!anchorEl || !root.contains(anchorEl)) {
        setSel(null);
        return;
      }
      if (anchorEl.closest('.katex')) {
        setSel(null);
        return;
      }
      const raw = selection.toString();
      if (!raw || !raw.trim()) {
        setSel(null);
        return;
      }
      // 跨段落支持:把选区两端换算成画布文本的全局偏移,引文直接从画布切出,
      // 不依赖 selection.toString() 的换行格式。
      const {
        nodes,
        text
      } = collectTextNodes(root);
      let s = -1,
        e = -1;
      try {
        const r = selection.getRangeAt(0);
        s = globalOffsetOf(r.startContainer, r.startOffset, nodes);
        e = globalOffsetOf(r.endContainer, r.endOffset, nodes);
      } catch (err) {}
      if (s < 0 || e < 0 || e <= s) {
        setSel(null);
        return;
      }
      while (s < e && /\s/.test(text[s])) s++;
      while (e > s && /\s/.test(text[e - 1])) e--;
      const quote = text.slice(s, e);
      if (quote.length < 2) {
        setSel(null);
        return;
      }
      if (quote.length > 1200) {
        setSel(null);
        return;
      }
      const prefix = text.slice(Math.max(0, s - 20), s);
      const suffix = text.slice(e, e + 20);
      let occurrence = 0,
        idx = -1,
        c = -1;
      while (true) {
        idx = text.indexOf(quote, idx + 1);
        if (idx < 0 || idx >= s + 1) break;
        c++;
      }
      occurrence = Math.max(0, c);
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      setSel({
        quote,
        prefix,
        suffix,
        occurrence,
        x: rect.left + rect.width / 2,
        y: rect.bottom
      });
    };
    // 手机上选中文字没有 mouseup，用 touchend 稍等选区稳定后再读
    let touchTimer;
    const onTouchEnd = ev => {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => onUp(ev), 80);
    };
    document.addEventListener('mouseup', onUp);
    document.addEventListener('keyup', onUp);
    document.addEventListener('touchend', onTouchEnd, {
      passive: true
    });
    return () => {
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('keyup', onUp);
      document.removeEventListener('touchend', onTouchEnd);
      clearTimeout(touchTimer);
    };
  }, []);

  // ---- 点击已有高亮 → 打开编辑 ----
  useEffectN(() => {
    const onClick = ev => {
      const mark = ev.target.closest && ev.target.closest('.anno-mark');
      if (!mark) return;
      const id = mark.getAttribute('data-anno-id');
      const anno = all.find(a => a.id === id);
      if (!anno) return;
      const rect = mark.getBoundingClientRect();
      draft.current = anno.note || '';
      setSel(null);
      setEditing({
        mode: 'edit',
        anno,
        x: rect.left + rect.width / 2,
        y: rect.bottom
      });
      ev.stopPropagation();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [all]);
  const startNew = () => {
    if (!sel) return;
    draft.current = '';
    setEditing({
      mode: 'new',
      anno: {
        id: annoId(),
        chId,
        tab,
        quote: sel.quote,
        prefix: sel.prefix,
        suffix: sel.suffix,
        occurrence: sel.occurrence,
        note: '',
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      x: sel.x,
      y: sel.y
    });
    setSel(null);
    try {
      window.getSelection().removeAllRanges();
    } catch (e) {}
  };
  const saveEditing = () => {
    if (!editing) return;
    const note = draft.current.trim();
    const a = {
      ...editing.anno,
      note,
      updatedAt: Date.now()
    };
    const rest = all.filter(x => x.id !== a.id);
    persist([...rest, a]);
    setEditing(null);
  };
  const deleteEditing = () => {
    if (!editing) return;
    persist(all.filter(x => x.id !== editing.anno.id));
    setEditing(null);
  };

  // ---- 导出 / 导入 ----
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(all, null, 2)], {
      type: 'application/json'
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '大数据_批注_' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const buildMd = () => {
    const chs = window.CHAPTERS || [];
    const byCh = {};
    for (const a of all) {
      (byCh[a.chId] = byCh[a.chId] || []).push(a);
    }
    let md = '# 学习批注导出 ' + new Date().toISOString().slice(0, 10) + '\n';
    for (const chId of Object.keys(byCh)) {
      const ch = chs.find(c => c.id === chId);
      md += '\n## ' + (ch ? 'CH' + ch.no + ' ' + ch.title : chId) + '\n';
      byCh[chId].sort((x, y) => x.createdAt - y.createdAt);
      for (const a of byCh[chId]) {
        md += '\n> ' + a.quote + '\n\n' + (a.note || '(仅划线)') + '  \n·' + (TAB_NAMES[a.tab] || a.tab) + ' · ' + fmtTime(a.createdAt) + '\n';
      }
    }
    return md;
  };
  const exportMd = () => {
    const blob = new Blob([buildMd()], {
      type: 'text/markdown'
    });
    const el = document.createElement('a');
    el.href = URL.createObjectURL(blob);
    el.download = '大数据_批注_' + new Date().toISOString().slice(0, 10) + '.md';
    el.click();
    URL.revokeObjectURL(el.href);
  };
  const [copied, setCopied] = useStateN('');
  const copyMd = () => {
    const say = t => {
      setCopied(t);
      setTimeout(() => setCopied(''), 2000);
    };
    navigator.clipboard.writeText(buildMd()).then(() => say('已复制'), () => say('复制失败'));
  };
  const importJson = ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) throw new Error('bad');
        const map = {};
        for (const a of [...all, ...arr]) map[a.id] = map[a.id] && map[a.id].updatedAt > a.updatedAt ? map[a.id] : a;
        persist(Object.values(map));
        alert('导入完成,共 ' + Object.keys(map).length + ' 条');
      } catch (e) {
        alert('导入失败:不是有效的批注 JSON');
      }
    };
    reader.readAsText(f);
    ev.target.value = '';
  };

  // ---- 跳转 ----
  const jumpTo = a => {
    setPanelOpen(false);
    if (window.gotoChapterTab) window.gotoChapterTab(a.chId, a.tab);
    setTimeout(() => {
      setRepaint(r => r + 1);
      setTimeout(() => {
        const el = document.querySelector('[data-anno-id="' + a.id + '"]');
        if (el) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
          el.style.background = 'rgba(192,57,43,.35)';
          setTimeout(() => {
            el.style.background = 'var(--acc2-soft)';
          }, 1600);
        }
      }, 700);
    }, 500);
  };

  // 当前页的孤儿检测供面板展示(简化:只在面板打开时算当前章)
  const count = all.length;
  const sorted = [...all].sort((x, y) => y.updatedAt - x.updatedAt);
  const chs = window.CHAPTERS || [];
  const chName = id => {
    const c = chs.find(x => x.id === id);
    return c ? 'CH' + c.no + ' ' + c.title : id;
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "anno-ui"
  }, sel && !editing && /*#__PURE__*/React.createElement("button", {
    className: "anno-create",
    onClick: startNew,
    style: {
      position: 'fixed',
      left: Math.min(window.innerWidth - 90, Math.max(8, sel.x - 40)),
      top: Math.min(window.innerHeight - 46, sel.y + 6),
      zIndex: 9999,
      padding: '5px 12px',
      background: 'var(--ink)',
      color: 'var(--acc2)',
      border: 'none',
      borderRadius: 16,
      cursor: 'pointer',
      fontSize: 13,
      fontWeight: 700,
      boxShadow: '0 2px 10px rgba(0,0,0,.35)'
    }
  }, "\u270E \u6279\u6CE8"), editing && /*#__PURE__*/React.createElement("div", {
    className: "anno-editor",
    role: "dialog",
    "aria-label": "\u7F16\u8F91\u6279\u6CE8",
    style: {
      position: 'fixed',
      zIndex: 10000,
      left: Math.min(window.innerWidth - 380, Math.max(10, editing.x - 180)),
      top: Math.min(window.innerHeight - 260, editing.y + 8),
      width: 360,
      background: 'var(--panel)',
      border: '1.6px solid var(--ink)',
      borderRadius: 10,
      boxShadow: '0 6px 24px rgba(0,0,0,.28)',
      padding: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--ink-soft)',
      fontWeight: 700,
      letterSpacing: '.08em',
      marginBottom: 6
    }
  }, editing.mode === 'new' ? '✎ 新批注' : '✎ 批注'), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      background: 'var(--acc2-soft)',
      borderLeft: '3px solid var(--acc2)',
      padding: '6px 10px',
      borderRadius: '0 6px 6px 0',
      marginBottom: 8,
      maxHeight: 60,
      overflow: 'auto'
    }
  }, editing.anno.quote), /*#__PURE__*/React.createElement("textarea", {
    defaultValue: draft.current,
    autoFocus: true,
    onChange: e => {
      draft.current = e.target.value;
    },
    placeholder: "\u5199\u4E0B\u7406\u89E3\u3001\u7591\u95EE\uFF0C\u6216\u5B83\u548C\u54EA\u90E8\u5206\u6709\u5173\uFF08\u7559\u7A7A\u53EA\u5212\u7EBF\uFF09",
    style: {
      width: '100%',
      minHeight: 90,
      boxSizing: 'border-box',
      padding: 8,
      fontSize: 13.5,
      lineHeight: 1.6,
      border: '1.4px solid var(--line)',
      borderRadius: 6,
      resize: 'vertical',
      fontFamily: 'inherit',
      background: 'var(--panel)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 10,
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", null, editing.mode === 'edit' && /*#__PURE__*/React.createElement("button", {
    onClick: deleteEditing,
    style: {
      padding: '5px 12px',
      background: 'var(--panel)',
      color: 'var(--bad)',
      border: '1.4px solid var(--bad)',
      borderRadius: 6,
      cursor: 'pointer',
      fontSize: 12.5
    }
  }, "\u5220\u9664")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditing(null),
    style: {
      padding: '5px 12px',
      background: 'var(--panel)',
      border: '1.4px solid var(--line)',
      borderRadius: 6,
      cursor: 'pointer',
      fontSize: 12.5
    }
  }, "\u53D6\u6D88"), /*#__PURE__*/React.createElement("button", {
    onClick: saveEditing,
    style: {
      padding: '5px 14px',
      background: 'var(--ink)',
      color: 'var(--acc2)',
      border: 'none',
      borderRadius: 6,
      cursor: 'pointer',
      fontSize: 12.5,
      fontWeight: 700
    }
  }, "\u4FDD\u5B58")))), /*#__PURE__*/React.createElement("button", {
    className: "anno-fab",
    onClick: () => setPanelOpen(!panelOpen),
    "aria-expanded": panelOpen,
    style: {
      position: 'fixed',
      right: 18,
      bottom: 18,
      zIndex: 9998,
      padding: '9px 16px',
      background: panelOpen ? 'var(--acc2)' : 'var(--ink)',
      color: panelOpen ? 'var(--ink)' : 'var(--acc2)',
      border: 'none',
      borderRadius: 20,
      cursor: 'pointer',
      fontSize: 13.5,
      fontWeight: 800,
      boxShadow: '0 3px 14px rgba(0,0,0,.35)'
    }
  }, "\u270E \u6279\u6CE8\u672C", count ? ' · ' + count : ''), panelOpen && /*#__PURE__*/React.createElement("div", {
    className: "anno-panel",
    role: "region",
    "aria-label": "\u6279\u6CE8\u672C",
    style: {
      position: 'fixed',
      right: 18,
      bottom: 66,
      zIndex: 9998,
      width: 400,
      maxHeight: '70vh',
      background: 'var(--panel)',
      border: '1.6px solid var(--ink)',
      borderRadius: 12,
      boxShadow: '0 8px 30px var(--line)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "anno-panel-header",
    style: {
      padding: '10px 14px',
      borderBottom: '1.4px solid var(--line)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 800,
      fontSize: 14,
      color: 'var(--ink)'
    }
  }, "\u270E \u6279\u6CE8\u672C(", count, ")"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: copyMd,
    title: "\u590D\u5236\u5168\u90E8\u6279\u6CE8\uFF0C\u53EF\u4EE5\u76F4\u63A5\u7C98\u8D34\u7ED9 Claude",
    style: {
      fontSize: 11.5,
      padding: '3px 8px',
      cursor: 'pointer',
      background: 'var(--ink)',
      color: 'var(--acc2)',
      border: '1px solid var(--ink)',
      borderRadius: 5
    }
  }, copied || '复制'), /*#__PURE__*/React.createElement("button", {
    onClick: exportMd,
    title: "\u5BFC\u51FA Markdown",
    style: {
      fontSize: 11.5,
      padding: '3px 8px',
      cursor: 'pointer',
      background: 'var(--panel)',
      border: '1px solid var(--line)',
      borderRadius: 5
    }
  }, "\u4E0B\u8F7D"), /*#__PURE__*/React.createElement("button", {
    onClick: exportJson,
    title: "\u5BFC\u51FA JSON \u5907\u4EFD",
    style: {
      fontSize: 11.5,
      padding: '3px 8px',
      cursor: 'pointer',
      background: 'var(--panel)',
      border: '1px solid var(--line)',
      borderRadius: 5
    }
  }, "\u5907\u4EFD"), /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11.5,
      padding: '3px 8px',
      cursor: 'pointer',
      background: 'var(--panel)',
      border: '1px solid var(--line)',
      borderRadius: 5
    }
  }, "\u5BFC\u5165", /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: ".json",
    onChange: importJson,
    style: {
      display: 'none'
    }
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowY: 'auto',
      padding: '8px 12px'
    }
  }, count === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 20,
      textAlign: 'center',
      color: 'var(--ink-soft)',
      fontSize: 13,
      lineHeight: 1.8
    }
  }, "\u8FD8\u6CA1\u6709\u6279\u6CE8\u3002", /*#__PURE__*/React.createElement("br", null), "\u5728\u6B63\u6587\u91CC", /*#__PURE__*/React.createElement("strong", null, "\u9009\u4E2D\u4E00\u6BB5\u6587\u5B57"), ",\u70B9\u300C\u270E \u6279\u6CE8\u300D\u5199\u4E0B\u5FC3\u5F97\u3002", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      opacity: .7
    }
  }, "\u6279\u6CE8\u5B58\u5728\u672C\u6D4F\u89C8\u5668;\u6362\u8BBE\u5907\u7528\u300C\u5907\u4EFD/\u5BFC\u5165\u300D\u3002")), sorted.map(a => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    style: {
      padding: '8px 10px',
      marginBottom: 8,
      background: 'var(--panel)',
      border: '1.2px solid var(--line)',
      borderLeft: '4px solid var(--acc2)',
      borderRadius: '0 8px 8px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10.5,
      color: 'var(--ink-soft)',
      fontWeight: 700,
      marginBottom: 3
    }
  }, chName(a.chId), " \xB7 ", TAB_NAMES[a.tab] || a.tab, " \xB7 ", fmtTime(a.updatedAt)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--ink-soft)',
      background: 'var(--acc2-soft)',
      padding: '3px 8px',
      borderRadius: 4,
      marginBottom: 4,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, a.quote), a.note && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--ink)',
      lineHeight: 1.55,
      whiteSpace: 'pre-wrap',
      marginBottom: 4
    }
  }, a.note), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => jumpTo(a),
    style: {
      fontSize: 11.5,
      padding: '2px 10px',
      cursor: 'pointer',
      background: 'var(--panel)',
      border: '1px solid var(--line)',
      borderRadius: 5
    }
  }, "\u8DF3\u8F6C"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      if (confirm('删除这条批注?')) persist(all.filter(x => x.id !== a.id));
    },
    style: {
      fontSize: 11.5,
      padding: '2px 10px',
      cursor: 'pointer',
      background: 'var(--panel)',
      color: 'var(--bad)',
      border: '1px solid var(--bad)',
      borderRadius: 5
    }
  }, "\u5220"))))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '7px 14px',
      borderTop: '1px solid var(--line)',
      fontSize: 10.5,
      color: 'var(--ink-soft)',
      lineHeight: 1.5
    }
  }, "\u6279\u6CE8\u6309\u300C\u5F15\u6587+\u4E0A\u4E0B\u6587\u300D\u951A\u5B9A;\u7AE0\u8282\u5185\u5BB9\u66F4\u65B0\u540E\u672A\u80FD\u5339\u914D\u7684\u6279\u6CE8\u4ECD\u4FDD\u7559\u5728\u6B64\u5904,\u53EF\u8DF3\u8F6C\u5931\u8D25\u4F46\u4E0D\u4F1A\u4E22\u5931\u3002\u5B9A\u671F\u300C\u5907\u4EFD\u300D\u3002")));
}
window.AnnotationLayer = AnnotationLayer;