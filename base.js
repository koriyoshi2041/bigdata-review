// base.jsx — 正文的基础块：文字、标题、列表、提示框；渲染出错时只跳过那一段

class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      error: null
    };
  }
  static getDerivedStateFromError(error) {
    return {
      error
    };
  }
  componentDidCatch(error, info) {
    console.error('[渲染失败]', error, info && info.componentStack);
  }
  render() {
    if (this.state.error) return /*#__PURE__*/React.createElement("div", {
      className: "nlp-src"
    }, "\uFF08\u8FD9\u4E00\u6BB5\u663E\u793A\u51FA\u9519\uFF0C\u5DF2\u8DF3\u8FC7\uFF1A", String(this.state.error.message || this.state.error), "\uFF09");
    return this.props.children;
  }
}
function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// **粗体**、`代码`、换行；内容都来自本仓库的章节文件
function mdToHtml(raw) {
  if (raw == null) return '';
  const parts = [];
  const hold = html => '\u0000' + (parts.push(html) - 1) + '\u0001';
  const text = escHtml(String(raw).replace(/`([^`\n]+)`/g, (m, c) => hold('<code class="art-code">' + escHtml(c) + '</code>'))).replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  return text.replace(/\u0000(\d+)\u0001/g, (m, k) => parts[+k]);
}

// React 只管这个空标签，里面的 HTML 自己放进去，这样批注高亮改动文字节点时不会和 React 冲突
function Rich({
  tag,
  html,
  className,
  style
}) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current) ref.current.innerHTML = mdToHtml(html);
  }, [html]);
  const Tag = tag || 'span';
  return /*#__PURE__*/React.createElement(Tag, {
    ref: ref,
    className: className,
    style: style
  });
}
function BaseBlock({
  blk,
  accent
}) {
  const [t, v] = blk;
  if (t === 'h2') return /*#__PURE__*/React.createElement(Rich, {
    tag: "h2",
    className: "art-h2",
    style: {
      color: accent
    },
    html: v
  });
  if (t === 'h3') return /*#__PURE__*/React.createElement(Rich, {
    tag: "h3",
    className: "art-h3",
    html: v
  });
  if (t === 'callout') return /*#__PURE__*/React.createElement(Rich, {
    tag: "div",
    className: "art-callout",
    style: {
      borderColor: accent
    },
    html: v
  });
  if (t === 'ul' || t === 'ol') {
    const Tag = t;
    return /*#__PURE__*/React.createElement(Tag, {
      className: 'art-' + t
    }, v.map((x, i) => /*#__PURE__*/React.createElement(Rich, {
      tag: "li",
      key: i,
      html: x
    })));
  }
  if (t === 'example') return /*#__PURE__*/React.createElement("div", {
    className: "art-example"
  }, /*#__PURE__*/React.createElement("div", {
    className: "art-example-label"
  }, "\u25B8 \u4F8B"), /*#__PURE__*/React.createElement(Rich, {
    html: v
  }));
  return /*#__PURE__*/React.createElement(Rich, {
    tag: "p",
    className: "art-p",
    html: v
  });
}
Object.assign(window, {
  SectionErrorBoundary,
  mdToHtml,
  Rich,
  BaseBlock
});