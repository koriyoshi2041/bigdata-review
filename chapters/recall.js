// recall.js — 易混与必背：选择和填空要靠记的东西
(window.BD = window.BD || {}).recall = {
  overview: {
    one_liner: "把全课靠理解推不出来、只能记住的东西集中在一处：谁对应谁，哪个产品属于哪一类，容易混的名字，成组的名词，几个数字和几条固定的顺序。",
    why: "选择题和填空题考的多半是这些。理解了各章以后再来背，效率最高；没有理解直接背，很快就会混。「题型」栏是把这些内容做成的填空题，点一下空格就显示答案。",
    links: [
      { to: "drill", text: "背完做一遍自测。" },
      { to: "review", text: "名字对不上号时，回来看它为什么存在。" }
    ],
    story: [
      { section: "一、谁对应谁", summary: "谷歌技术与开源实现；哪类任务用哪个产品。" },
      { section: "二、名字像、容易混的", summary: "十八组对照。" },
      { section: "三、成组的名词", summary: "三个、四个、五个一组的，成组背。" },
      { section: "四、数字", summary: "不多，全部在这里。" },
      { section: "五、固定的顺序", summary: "流程题的骨架。" },
      { section: "六、英文缩写", summary: "认得全称，不容易选错。" }
    ]
  },
  tour: {
    kicker: "对应 → 易混 → 成组 → 数字 → 顺序 → 缩写",
    body: [
      ["h2", "一、谁对应谁"],
      ["table", { head: ["谷歌", "开源实现", "管什么"], rows: [
        ["GFS", "HDFS", "存文件"], ["MapReduce", "Hadoop MapReduce", "做计算"], ["BigTable", "HBase", "当数据库"], ["Chubby", "ZooKeeper", "做协调"]] }],
      ["table", { head: ["任务", "专用的产品", "Spark 里的组件"], rows: [
        ["批处理", "MapReduce", "Spark Core"], ["交互式查询", "Impala、Dremel、Hive", "Spark SQL"], ["流计算", "Storm、Flink、S4", "Spark Streaming"], ["机器学习", "Mahout", "MLlib"], ["图计算", "Pregel、Hama", "GraphX"]] }],
      ["table", { head: ["Hadoop 的问题", "由谁解决"], rows: [
        ["单点失效", "HDFS HA"], ["单一命名空间，无法隔离", "HDFS 联邦"], ["资源管理效率低", "YARN"], ["抽象层次低，代码多", "Pig"], ["作业之间的依赖没人管", "Oozie"], ["任务之间有重复操作", "Tez"], ["缺少统一的数据交换中介", "Kafka"]] }],
      ["table", { head: ["NoSQL 类型", "代表", "一句话"], rows: [
        ["键值", "Redis、Memcached", "凭键取值，做缓存"], ["列族", "HBase、BigTable、Cassandra", "海量数据分布式存储"], ["文档", "MongoDB、CouchDB", "可以按内容查"], ["图", "Neo4J", "社交网络、推荐"]] }],
      ["table", { head: ["CAP 的选择", "代表产品"], rows: [
        ["CA", "MySQL、SQL Server、PostgreSQL"], ["CP", "Neo4J、BigTable、HBase"], ["AP", "DynamoDB、Riak、CouchDB、Cassandra"]] }],

      ["h2", "二、名字像、容易混的"],
      ["table", { head: ["一对", "怎样区分"], rows: [
        ["FsImage / EditLog", "完整快照 / 操作流水账"],
        ["第二名称节点 / 待命名称节点", "定期合并日志，不能接班 / 热备份，随时接班"],
        ["HA / 联邦", "两个节点管同一份目录，一个工作一个待命，防单点 / 多个节点各管一份，同时工作，管扩展"],
        ["EditLog / HLog", "HDFS 名称节点的操作日志 / HBase Region 服务器的预写式日志"],
        ["-ROOT- 表 / .META. 表", "只有一个 Region，记录 .META. 的位置 / 可有多个 Region，记录用户表的位置"],
        ["MemStore / StoreFile", "在内存 / 在磁盘"],
        ["StoreFile 合并 / 分裂", "**数量**太多时触发 / **单个**太大时触发"],
        ["合并 Combine / 归并 Merge", "`<a,2>` / `<a,<1,1>>`；合并可选，归并必做"],
        ["ApplicationMaster / 应用程序管理器", "每个应用一个，管任务 / ResourceManager 的一个部件"],
        ["槽 / 容器", "MapReduce 1.0，固定，分 Map 和 Reduce / YARN，动态，不区分"],
        ["转换 / 行动", "返回 RDD，不立即计算 / 返回值，触发计算"],
        ["窄依赖 / 宽依赖", "没有 Shuffle / 有 Shuffle，在这里切分阶段"],
        ["ACID / BASE", "原子、一致、隔离、持久，优先准确 / 基本可用、软状态、最终一致，优先可用"],
        ["单调读 / 单调写", "读到新的就不再读到旧的 / 自己的多次写入按顺序执行"],
        ["会话一致性 / 读己之所写", "只在本次会话内保证 / 一直保证"],
        ["Flume / Sqoop", "采集日志 / 与关系数据库交换数据"],
        ["Hive / Pig", "类 SQL，做统计分析 / 脚本，做数据加工"],
        ["行式存储 / 列式存储", "整行连续，适合事务处理 / 整列连续，适合分析查询"]] }],

      ["h2", "三、成组的名词"],
      ["ul", [
        "三次浪潮：个人计算机、互联网、大数据与云计算和物联网。",
        "数据产生三阶段：运营式系统、用户原创内容、感知式系统。",
        "4V：数据量大、类型繁多、处理速度快、价值密度低。",
        "四种范式：实验科学、理论科学、计算科学、数据密集型科学。",
        "三种思维转变：全样而非抽样、效率而非精确、相关而非因果。",
        "四个技术层面：数据采集与预处理、数据存储和管理、数据处理与分析、数据安全和隐私保护。",
        "四种计算模式：批处理、流计算、图计算、查询分析计算。",
        "三种云服务：IaaS、PaaS、SaaS；三种云：公有云、私有云、混合云。",
        "云计算关键技术：虚拟化、分布式存储、分布式计算、多租户。",
        "物联网四层：感知层、网络层、处理层、应用层。",
        "HDFS 三条局限：不适合低延迟访问、不适合大量小文件、不支持多用户写入和任意修改。",
        "块的三个好处：支持大规模文件存储、简化系统设计、适合数据备份。",
        "多副本三个好处：加快数据传输速度、容易检查数据错误、保证数据可靠性。",
        "单名称节点四个问题：命名空间限制、性能瓶颈、隔离问题、集群可用性。",
        "NoSQL 三大基石：CAP、BASE、最终一致性。",
        "最终一致性五种：因果、读己之所写、会话、单调读、单调写。",
        "HBase 四维坐标：行键、列族、列限定符、时间戳。",
        "HBase 三个功能组件：库函数、Master 主服务器、Region 服务器。",
        "YARN 三个组件：ResourceManager、ApplicationMaster、NodeManager。",
        "JobTracker 三大功能：资源管理、任务调度、任务监控。",
        "Spark 四个特点：运行速度快、容易使用、通用性、运行模式多样。",
        "Spark 五种部署：Local、Standalone、on Mesos、on YARN、on Kubernetes。",
        "可视化四个作用：观测跟踪、分析、辅助理解、增强吸引力。",
        "可视化五类工具：入门级、信息图表、地图、时间线、高级分析。"]],

      ["h2", "四、数字"],
      ["table", { head: ["数字", "是什么"], rows: [
        ["1980、1995、2010", "三次信息化浪潮"],
        ["50%，两年翻一番多", "数据量的年增长率，大数据摩尔定律"],
        ["10% / 90%", "结构化数据 / 非结构化数据"],
        ["1024", "相邻数据单位之间的倍数"],
        ["64MB（新版 128MB）", "HDFS 默认块大小"],
        ["3", "HDFS 默认冗余复制因子"],
        ["4KB", "流水线复制中，每收到这么多就往下传"],
        ["150 字节", "每个文件、目录、块在名称节点内存中约占的大小"],
        ["100～200MB；10～1000 个", "每个 Region 的默认大小；每台 Region 服务器上的 Region 数"],
        ["1", "-ROOT- 表的 Region 数；每台 Region 服务器的 HLog 数"],
        ["100MB，0.8", "Map 端缓存大小，溢写比例"],
        ["4000", "MapReduce 1.0 支持的主机数上限"],
        ["上百倍 / 十倍", "Spark 比 MapReduce 快：基于内存 / 基于磁盘"]] }],

      ["h2", "五、固定的顺序"],
      ["ul", [
        "**HDFS 写**：创建文件 → 分包并申请数据节点 → 沿管道写入 → 确认包逆流返回 → 关闭。",
        "**HBase 寻址**：ZooKeeper → -ROOT- → .META. → 用户数据表。",
        "**HBase 写**：HLog → MemStore → 刷新成 StoreFile。**读**：MemStore → StoreFile。",
        "**MapReduce**：分片 → RecordReader → Map → Shuffle → Reduce → 输出。",
        "**Map 端 Shuffle**：写缓存 → 溢写（分区 → 排序 → 合并）→ 归并。",
        "**YARN**：提交 → 启动 AM → 注册 → 申请资源 → 分配容器 → 启动任务 → 汇报 → 注销。",
        "**Spark 层次**：应用 → 作业 → 阶段 → 任务。"]],

      ["h2", "六、英文缩写"],
      ["table", { head: ["缩写", "全称", "中文"], rows: [
        ["HDFS", "Hadoop Distributed File System", "Hadoop 分布式文件系统"],
        ["GFS", "Google File System", "谷歌文件系统"],
        ["HA", "High Availability", "高可用"],
        ["YARN", "Yet Another Resource Negotiator", "资源管理调度框架"],
        ["CAP", "Consistency, Availability, Partition tolerance", "一致性、可用性、分区容忍性"],
        ["BASE", "Basically Available, Soft-state, Eventual consistency", "基本可用、软状态、最终一致性"],
        ["ACID", "Atomicity, Consistency, Isolation, Durability", "原子性、一致性、隔离性、持久性"],
        ["RDD", "Resilient Distributed Dataset", "弹性分布式数据集"],
        ["DAG", "Directed Acyclic Graph", "有向无环图"],
        ["ETL", "Extraction, Transformation, Loading", "提取、转换、加载"],
        ["RFID", "Radio Frequency Identification", "射频识别"],
        ["IaaS / PaaS / SaaS", "Infrastructure / Platform / Software as a Service", "基础设施 / 平台 / 软件即服务"]] }]
    ]
  },
  questions: {
    intro: "点一下空格显示答案。先在心里说出来再点，说不出来的标「再看」。",
    items: [
      { kind: "填空", q: "GFS 对应[[HDFS]]，BigTable 对应[[HBase]]，Chubby 对应[[ZooKeeper]]。" },
      { kind: "填空", q: "单点失效由[[HDFS HA]]解决，单一命名空间的问题由[[HDFS 联邦]]解决，资源管理效率低由[[YARN]]解决。" },
      { kind: "填空", q: "抽象层次低由[[Pig]]解决，作业依赖管理由[[Oozie]]解决，重复操作由[[Tez]]解决，数据交换由[[Kafka]]解决。" },
      { kind: "填空", q: "Spark 中，机器学习组件是[[MLlib]]，图计算组件是[[GraphX]]，流计算组件是[[Spark Streaming]]。" },
      { kind: "填空", q: "NoSQL 四类的代表：键值[[Redis]]，列族[[HBase]]，文档[[MongoDB]]，图[[Neo4J]]。" },
      { kind: "填空", q: "名称节点的完整快照文件是[[FsImage]]，操作流水账是[[EditLog]]。" },
      { kind: "填空", q: "HDFS 中定期合并日志但不能热备份的是[[第二名称节点]]，提供热备份的是 HA 中的[[待命名称节点]]。" },
      { kind: "填空", q: "HBase 三层结构中，只有一个 Region 的表是[[-ROOT- 表]]，可以有多个 Region 的元数据表是[[.META. 表]]。" },
      { kind: "填空", q: "在内存中缓存最新数据的是[[MemStore]]，落在磁盘上的是[[StoreFile]]，预写式日志是[[HLog]]。" },
      { kind: "填空", q: "两个 `<a,1>` 合并（Combine）得到[[<a,2>]]，归并（Merge）得到[[<a,<1,1>>]]。" },
      { kind: "填空", q: "MapReduce 1.0 的资源单位是[[槽]]，YARN 的资源单位是[[容器]]。" },
      { kind: "填空", q: "RDD 的操作中，map、filter 属于[[转换]]，count、collect 属于[[行动]]。" },
      { kind: "填空", q: "map、filter、union 是[[窄]]依赖，groupByKey、sortByKey 是[[宽]]依赖。" },
      { kind: "填空", q: "采用 CP 原则的产品有[[HBase、BigTable、Neo4J]]，采用 AP 原则的有[[Cassandra、DynamoDB、Riak、CouchDB]]，传统关系数据库属于[[CA]]。" },
      { kind: "填空", q: "结构化数据约占[[10%]]，非结构化数据约占[[90%]]。" },
      { kind: "填空", q: "按教材，HDFS 默认块大小为[[64MB]]，默认副本数为[[3]]，每收到[[4KB]]数据就向下一个数据节点传递。" },
      { kind: "填空", q: "Map 端缓存默认[[100MB]]，溢写比例通常为[[0.8]]；MapReduce 1.0 支持的主机数上限约为[[4000]]。" },
      { kind: "填空", q: "从大到小，Spark 的四个层次是[[应用]]、[[作业]]、[[阶段]]、[[任务]]。" },
      { kind: "填空", q: "RDD 的全称中文是[[弹性分布式数据集]]，YARN 是[[资源管理调度]]框架，ETL 指数据的[[提取、转换、加载]]。" },
      { kind: "填空", q: "最终一致性的五种形式：[[因果一致性]]、[[读己之所写一致性]]、[[会话一致性]]、[[单调读一致性]]、[[单调写一致性]]。" }
    ]
  }
};
