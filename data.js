// data.jsx — 章节列表。正文由 chapters/<id>.js 写入 window.BD[id]
// 顺序按理解的先后：先认识全貌，再按「存 → 算 → 看和用」走，和教材章节顺序不同；c12、c13 是课件里有、教材里没有的
const LECTURE = ['#e74b36', '#237fc2', '#6657b9', '#b07c10', '#24947d'];
const CHAPTERS = [{
  id: 'thread',
  no: '◎',
  group: '开始',
  title: '全课一条线',
  sub: '考什么 · 全课地图 · 怎么复习 · 题目怎样答'
}, {
  id: 'review',
  no: '串',
  group: '开始',
  title: '考前串讲',
  sub: '从头到尾讲一遍 · 每样东西为什么出现、在做什么'
}, {
  id: 'visual',
  no: '图',
  group: '开始',
  title: '图解串讲',
  sub: '架构图和流程图 · 按课程顺序看懂关键机制'
}, {
  id: 'recall',
  no: '记',
  group: '开始',
  title: '易混与必背',
  sub: '填空和选择要靠记的 · 对照表 · 数字 · 名词'
}, {
  id: 'drill',
  no: '练',
  group: '开始',
  title: '按章自测',
  sub: '各章精选选择、填空、简答 · 考前做一遍'
}, {
  id: 'class',
  no: '课',
  group: '开始',
  title: '老师出过的题',
  sub: '随堂小测 · HDFS 和 HBase 讨论题 · 群里的题'
}, {
  id: 'c1',
  no: '01',
  group: '认识大数据',
  title: '大数据是什么',
  sub: '三次浪潮 · 4V · 思维方式 · 关键技术 · 计算模式',
  src: '第 1 章'
}, {
  id: 'c2',
  no: '02',
  group: '认识大数据',
  title: '云计算与物联网',
  sub: '三种服务 · 三种云 · 物联网四层 · 三者的关系',
  src: '第 1 章 1.8 节'
}, {
  id: 'c3',
  no: '03',
  group: '认识大数据',
  title: 'Hadoop 和它的生态',
  sub: '来历 · 特性 · 版本 · 每个组件管什么 · 1.0 的不足',
  src: '第 2 章 · 第 8 章 8.1 节'
}, {
  id: 'c4',
  no: '04',
  group: '怎么存',
  title: '分布式文件系统 HDFS',
  sub: '块 · 名称节点 · 副本 · 读写过程 · HA 与联邦',
  src: '第 3 章 · 第 8 章 8.2 节'
}, {
  id: 'c5',
  no: '05',
  group: '怎么存',
  title: 'NoSQL 数据库',
  sub: '为什么出现 · 四大类型 · CAP · BASE · 最终一致性',
  src: '第 5 章'
}, {
  id: 'c6',
  no: '06',
  group: '怎么存',
  title: '分布式数据库 HBase',
  sub: '数据模型 · Region 定位 · 读写与恢复',
  src: '第 4 章'
}, {
  id: 'c7',
  no: '07',
  group: '怎么算',
  title: 'MapReduce',
  sub: 'Map 与 Reduce · Shuffle · 词频统计 · 关系运算',
  src: '第 7 章'
}, {
  id: 'c8',
  no: '08',
  group: '怎么算',
  title: 'YARN、Pig、Tez 与 Kafka',
  sub: '资源管理独立出来 · Hadoop 的几处补强',
  src: '第 8 章 8.3–8.4 节'
}, {
  id: 'c9',
  no: '09',
  group: '怎么算',
  title: 'Spark',
  sub: '内存计算 · RDD · 宽窄依赖 · 阶段划分 · 部署',
  src: '第 10 章'
}, {
  id: 'c10',
  no: '10',
  group: '怎么看，怎么用',
  title: '数据可视化',
  sub: '作用 · 五类工具 · 格式塔原则 · 选图',
  src: '第 3 版第 14 章 + 课件'
}, {
  id: 'c11',
  no: '11',
  group: '怎么看，怎么用',
  title: '大数据应用',
  sub: '推荐系统 · 医疗 · 物流 · 金融 · 零售 · 安全',
  src: '第 4 版第 14 章'
}, {
  id: 'c12',
  no: '12',
  group: '课件补充（书里没有）',
  title: '数据预处理与降维',
  sub: '抽样 · 标准化 · PCA · t-SNE · 特征选取',
  src: '课件'
}, {
  id: 'c13',
  no: '13',
  group: '课件补充（书里没有）',
  title: '分类与聚类',
  sub: '决策树 · 随机森林 · XGBoost · K-Means · DBSCAN',
  src: '课件'
}];
const FRONT = CHAPTERS.filter(c => c.group === '开始').length;
CHAPTERS.forEach((c, i) => {
  c.accent = i < FRONT ? '#211d19' : LECTURE[(i - FRONT) % LECTURE.length];
});
const CONTENT = {};
for (const c of CHAPTERS) CONTENT[c.id] = (window.BD || {})[c.id] || null;
window.CHAPTERS = CHAPTERS;
window.CONTENT = CONTENT;
window.DEFAULT_CHAPTER = 'thread';