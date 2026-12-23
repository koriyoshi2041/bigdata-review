// c9.js — 09 Spark（教材第 10 章）
(window.BD = window.BD || {}).c9 = {
  overview: {
    one_liner: "MapReduce 每算一步都要读写磁盘，反复迭代时特别慢。Spark 把中间结果留在内存里，先记下整套计算步骤、画成一张图，再切成几段一口气算完；数据丢了，就按记录重算一遍。",
    why: "Spark 是计算部分的终点，把 MapReduce、DAG、YARN 都串了起来。重点有四个：Spark 比 MapReduce 好在哪里，生态里每个组件对应什么场景，RDD 的两类操作和惰性调用，宽窄依赖怎样决定阶段的划分。",
    scope: { covers: "教材 10.1–10.4 节。", skips: "10.5 节的 Scala 代码，考试不考编程。" },
    links: [
      { to: "c7", text: "Shuffle 的概念在那里讲过，宽依赖就是含有 Shuffle 的依赖。" },
      { to: "c8", text: "Tez 的 DAG 思想，以及 Spark 运行其上的 YARN。" },
      { to: "c1", text: "四种计算模式，Spark 的组件几乎都有对应。" }
    ],
    story: [
      { section: "一、MapReduce 慢在哪里，Spark 怎么改", summary: "三条缺点，三条改进；四个特点。" },
      { section: "二、一个软件栈满足不同场景", summary: "Spark Core、SQL、Streaming、MLlib、GraphX。" },
      { section: "三、RDD：分散在很多机器上的只读数据集", summary: "分区；转换与行动；惰性调用；血缘关系。" },
      { section: "四、窄依赖与宽依赖", summary: "有没有 Shuffle；怎样划分阶段。" },
      { section: "五、一个应用怎样运行", summary: "Driver、Executor、作业、阶段、任务。" },
      { section: "六、部署方式，以及和 Hadoop 的关系", summary: "五种部署；取代的是 MapReduce，不是 Hadoop。" }
    ]
  },
  tour: {
    kicker: "把中间结果放进内存 → RDD 记住怎么来的 → 按宽依赖切成阶段 → 分给各台机器",
    body: [
      ["h2", "一、MapReduce 慢在哪里，Spark 怎么改"],
      ["p", "很多算法要对同一批数据反复计算，例如机器学习的训练，一轮一轮地修正结果。用 MapReduce 做，每一轮都是一个独立的作业：从磁盘读数据，算完写回磁盘，下一轮再读出来。真正计算的时间不多，大部分时间花在读写磁盘上。教材把 Hadoop MapReduce 的缺点总结为三条：**表达能力有限**，什么计算都要套成 Map 和 Reduce 两步；**磁盘 IO 开销大**；**延迟高**，任务之间衔接要读写磁盘，前一个没完成后一个就不能开始。"],
      ["p", "**Spark** 由加州大学伯克利分校的 AMP 实验室于 2009 年开发，是**基于内存计算的大数据并行计算框架**。它针对这三条逐一改进。"],
      ["table", { head: ["MapReduce 的缺点", "Spark 的改进"], rows: [
        ["表达能力有限，只有 Map 和 Reduce", "提供多种数据集操作类型，编程模型更灵活"],
        ["中间结果写磁盘，IO 开销大", "**内存计算**，中间结果直接放在内存中，迭代效率高"],
        ["多个作业之间衔接慢，延迟高", "基于 **DAG** 的任务调度执行机制，优于 MapReduce 的迭代执行机制"]] }],
      ["p", "效果很明显：2014 年，Spark 用 206 个节点花 23 分钟完成了 100TB 数据的排序，而 Hadoop 用了 2000 个节点、72 分钟。大约用十分之一的机器，快了约 3 倍。"],
      ["p", "Spark 有四个主要特点：**运行速度快**，基于内存时比 MapReduce 快上百倍，基于磁盘也快十倍左右；**容易使用**，支持 Scala、Java、Python 和 R，还能用 Spark Shell 交互式编程；**通用性**，SQL 查询、流计算、机器学习、图算法都有现成组件；**运行模式多样**，可以独立运行，也可以运行在 Hadoop 或云环境中，能访问 HDFS、HBase、Hive 等多种数据源。Spark 主要用 **Scala** 语言编写。"],
      ["src", "10.1"],

      ["h2", "二、一个软件栈满足不同场景"],
      ["p", "企业里的大数据处理主要有三类：时间跨度在数十分钟到数小时的**复杂批量处理**，数十秒到数分钟的**交互式查询**，数百毫秒到数秒的**流数据处理**。过去要分别部署 MapReduce、Impala、Storm 三套软件，数据格式要转来转去，要养不同的维护团队，资源也难以统一分配。"],
      ["p", "Spark 的设计理念是**「一个软件栈满足不同应用场景」**。它以 **Spark Core** 为底座，上面放几个组件，数据可以无缝共享。"],
      ["table", { head: ["场景", "时间跨度", "其他框架", "Spark 的组件"], rows: [
        ["复杂的批量数据处理", "小时级", "MapReduce、Hive", "**Spark Core**"],
        ["基于历史数据的交互式查询", "分钟级、秒级", "Impala、Dremel、Drill", "**Spark SQL**"],
        ["基于实时数据流的处理", "毫秒级、秒级", "Storm、S4", "**Spark Streaming**、Structured Streaming"],
        ["基于历史数据的数据挖掘", "—", "Mahout", "**MLlib**"],
        ["图结构数据的处理", "—", "Pregel、Hama", "**GraphX**"]] }],
      ["p", "其中 **Spark Streaming** 有一个常考的细节：它不是真的来一条算一条，而是把流数据切成一系列**短小的批处理作业**，每一小批交给 Spark Core 快速处理。所以它**通常做不到毫秒级响应**，要求毫秒级实时的应用仍然要用 Storm 这样的流计算框架。"],
      ["src", "10.2"],

      ["h2", "三、RDD：分散在很多机器上的只读数据集"],
      ["p", "Spark 的核心是一个叫 **RDD（弹性分布式数据集）**的抽象，所有组件都建立在它之上。一个 RDD 就是一个**分布式的对象集合，本质上是只读的分区记录集合**：数据被切成很多**分区**，分散在集群的不同机器上，于是可以并行计算。「只读」是说 RDD 建好以后不能修改，想要改动，只能通过计算生成一个新的 RDD。"],
      ["p", "对 RDD 的操作分两类，一定要分清："],
      ["table", { head: ["", "转换（Transformation）", "行动（Action）"], rows: [
        ["输入 → 输出", "RDD → **RDD**", "RDD → **一个值或结果**"],
        ["作用", "指定 RDD 之间的依赖关系", "执行计算，并指定输出的形式"],
        ["什么时候算", "**不会立即计算**，只记录下来", "**触发真正的计算**"],
        ["例子", "map、filter、groupBy、join", "count、collect"]] }],
      ["idea", "转换操作为什么不立即算？这叫**惰性调用**。\n\n假设要从一个大文件里挑出含有某个词的行，再数一数有多少行。如果每步都马上算，就要先把整个文件读进来存好，再挑一遍存好，再数。Spark 先不动手，只记下「读这个文件 → 挑出含某词的行」；等遇到 count 这个**行动**操作，知道最终要的是行数，才从头到尾一次算完：读一行，判断一行，数一行，中间不用保存任何东西。\n\n先看完整个计划再动手，就能省掉很多不必要的读写。"],
      ["p", "Spark 记下的这一串「谁由谁变来」的关系，叫**血缘关系（Lineage）**，画出来就是一张**有向无环图 DAG**。它有两个用处。一是可以把连续的操作连成**管道**，前一步的结果直接流进后一步，不用存中间结果。二是**容错**：某个分区的数据丢了，按照血缘关系重新算出这个分区就行，不必像其他系统那样事先复制很多副本。"],
      ["p", "由此可以回答「Spark 采用 RDD 后为什么能高效计算」：**高效的容错性**，靠血缘关系重算，不需要大量复制数据；**中间结果持久化到内存**，避免了不必要的读写磁盘；**存放的数据可以是 Java 对象**，避免了不必要的序列化和反序列化。"],
      ["callout", "RDD 适合对数据集中**所有元素执行相同操作**的批处理应用，不适合需要异步、细粒度更新状态的应用，例如 Web 应用系统、增量式的网页爬虫。"],
      ["src", "10.3.4"],

      ["h2", "四、窄依赖与宽依赖"],
      ["p", "一个 RDD 由另一个 RDD 变来，它们的分区之间就有了依赖。依赖有两种，区别只在一点：**有没有 Shuffle**，也就是数据需不需要在机器之间重新分发。"],
      ["fig", "rdd_dependency"],
      ["ul", [
        "**窄依赖**：父 RDD 的**每个分区最多只被子 RDD 的一个分区使用**。例如 map、filter、union，每个分区自己算自己的，不需要和别的机器交换数据。",
        "**宽依赖**：父 RDD 的**一个分区被子 RDD 的多个分区使用**。例如 groupByKey、sortByKey，相同的 key 分散在各处，必须重新分发，也就是 Shuffle。"]],
      ["p", "**join（连接）操作要分情况**：如果两边的数据事先已经按 key 划分好了，相同 key 落在对应的分区里（协同划分），就是窄依赖；没有事先划分好（非协同划分），就是宽依赖。"],
      ["p", "这两种依赖带来两方面的差别。**容错**方面，窄依赖丢了一个分区，只要重算对应的父分区，还可以在不同机器上并行重算，效率高；宽依赖丢了一个分区，往往要牵涉多个父分区，开销大。**执行**方面，窄依赖可以做**流水线优化**，几步连着算，不用等；宽依赖必须等所有父分区都算完，才能开始分发。"],
      ["h3", "怎样划分阶段"],
      ["idea", "既然窄依赖能连成流水线，宽依赖必须停下来等，那就按宽依赖把整个计算切成几段，每一段叫一个**阶段（Stage）**，段内一口气算完，段与段之间才需要 Shuffle。\n\n具体做法是**从最后的结果往前倒着看**（反向解析）：**遇到宽依赖就断开，遇到窄依赖就把前一个 RDD 加入当前阶段**。"],
      ["fig", "rdd_stage"],
      ["p", "图里 A 到 B 是 groupByKey，属于宽依赖；C 经 map 得到 D，D 和 E 经 union 得到 F，都是窄依赖；B 和 F 通过 join 得到 G，其中 B 到 G 是窄依赖，F 到 G 是宽依赖。从 G 往前看，在 F 和 G 之间断开，在 A 和 B 之间断开，得到**三个阶段**：A 单独是阶段 1；C、D、E、F 是阶段 2；B 和 G 是阶段 3。教材正文把「B 和 F 到 G」一起说成了宽依赖，但它的图里 B 的每个分区只连到 G 的一个分区，是窄依赖，也只有这样才正好得到三个阶段，以图为准。"],
      ["p", "做这类题，先逐条箭头标出宽窄，再在宽依赖处画一刀，数一数剪成了几块。"],
      ["more", { title: "Spark 号称内存计算，为什么 Shuffle 还要写磁盘", body: [
        ["p", "Shuffle 要把 Map 端的结果分发给不同的 Reduce 任务，数据量可能超过内存，所以 Spark 的 Shuffle 过程仍然要把数据写入磁盘，会产生磁盘 IO 和网络开销。「基于内存」说的是中间结果尽量放在内存，不是完全不碰磁盘。"],
        ["p", "和 MapReduce 相比，Spark 的 Shuffle 有两处改进：不强制排序，因为像词频统计这样的任务根本不需要排序；最新版本里每个 Map 任务只写一个数据文件和一个**索引文件**，不再为每个 Reduce 任务单独建文件，避免了文件数量爆炸。"]
      ] }],
      ["src", "10.3.4"],

      ["h2", "五、一个应用怎样运行"],
      ["p", "先把几个名词的层次理清楚，从大到小是：**应用 → 作业 → 阶段 → 任务**。用户写的一个 Spark 程序是一个**应用（Application）**；应用里每遇到一次行动操作，就产生一个**作业（Job）**；作业按宽依赖切成若干个**阶段（Stage）**，阶段也叫任务集；每个阶段由许多**任务（Task）**组成，任务是真正在机器上执行的单元。"],
      ["p", "运行架构里有四个角色。"],
      ["fig", "spark_arch"],
      ["ul", [
        "**任务控制节点（Driver）**：每个应用一个，负责指挥。它创建 **SparkContext**，由 SparkContext 申请资源、分配任务、监控执行。",
        "**集群管理器（Cluster Manager）**：负责整个集群的资源，可以是 Spark 自带的，也可以是 YARN 或 Mesos。",
        "**工作节点（Worker Node）**：真正干活的机器。",
        "**执行进程（Executor）**：运行在工作节点上的进程，负责运行任务，并为应用程序存储数据。"]],
      ["ol", [
        "Driver 创建 SparkContext，向资源管理器注册，并申请运行 Executor 的资源。",
        "资源管理器分配资源，启动 Executor 进程，Executor 的运行情况通过心跳汇报。",
        "SparkContext 根据 RDD 的依赖关系构建 **DAG**，交给 **DAG 调度器（DAGScheduler）**分解成多个阶段；每个阶段的任务集再交给**任务调度器（TaskScheduler）**，由它把任务分发给 Executor。",
        "任务在 Executor 上运行，结果反馈回去；运行完毕后写入数据，释放所有资源。"]],
      ["p", "Executor 相比 MapReduce 有两个优点：一是用**多线程**执行任务，MapReduce 用的是进程，启动开销大；二是有一个 **BlockManager** 存储模块，把内存和磁盘共同作为存储设备，中间结果放在这里，下次直接取用，减少了 IO 开销。"],
      ["src", "10.3.1;10.3.2;10.3.3"],

      ["h2", "六、部署方式，以及和 Hadoop 的关系"],
      ["p", "Spark 支持五种部署方式：**Local**（单机）、**Standalone**、**Spark on Mesos**、**Spark on YARN**、**Spark on Kubernetes**。除了 Local，其他都是分布式部署。"],
      ["ul", [
        "**Standalone**：使用 Spark 自带的资源调度服务，不依赖其他系统。它也以槽为资源单位，但只有统一的一种槽，不像 MapReduce 1.0 那样分成 Map 槽和 Reduce 槽。",
        "**Spark on Mesos**：由 Mesos 管理资源，教材说这是官方推荐的模式，运行起来更加灵活、自然。",
        "**Spark on YARN**：资源管理和调度依赖 YARN，分布式存储依赖 HDFS，可以和 Hadoop 统一部署。",
        "**Spark on Kubernetes**：由 Kubernetes 管理，从 Spark 2.3.0 开始支持。"]],
      ["p", "过去企业为了同时做批处理和流处理，常用「Hadoop + Storm」架构，也叫 **Lambda 架构**，要维护两套系统。Spark 两者都支持，换成 Spark 架构后，可以一键式安装和配置，降低了硬件、软件维护和应用开发的难度，也便于形成统一的计算资源池。"],
      ["callout", "**Spark 不能完全替代 Hadoop**，它取代的只是其中的 **MapReduce 计算模型**。Spark 自己没有分布式文件系统，存储仍要借助 HDFS，资源管理可以借助 YARN；它对内存和 CPU 的要求也比 Hadoop 高。所以现实中常见的做法，是在 YARN 之上把 Hadoop 和 Spark 统一部署。"],
      ["src", "10.4;10.1.3"]
    ]
  },
  questions: {
    items: [
      { kind: "选择", q: "Spark 最初由哪所大学的 AMP 实验室开发？（　）", options: ["麻省理工学院", "加州大学伯克利分校", "斯坦福大学", "卡内基梅隆大学"], ans: "B", explain: "2009 年由加州大学伯克利分校 AMP 实验室开发，后来成为 Apache 顶级项目。" },
      { kind: "选择", q: "Spark 比 Hadoop MapReduce 更适合迭代运算，主要原因是（　）", options: ["Spark 不需要集群", "Spark 使用 Scala 语言", "中间结果存放在内存中，减少了磁盘 IO", "Spark 有自己的分布式文件系统"], ans: "C", explain: "MapReduce 每次迭代都要从磁盘读写中间数据，Spark 把数据载入内存后反复使用。Spark 并没有自己的分布式文件系统。" },
      { kind: "选择", q: "Spark 生态系统中用于**机器学习**的组件是（　）", options: ["GraphX", "Spark SQL", "Spark Streaming", "MLlib"], ans: "D", explain: "MLlib 对应 Mahout，GraphX 对应 Pregel，Spark SQL 对应 Impala，Spark Streaming 对应 Storm。" },
      { kind: "选择", q: "下列 RDD 操作中，属于**行动（Action）**操作的是（　）", options: ["count", "filter", "map", "join"], ans: "A", explain: "count 返回一个数，会触发计算。map、filter、join 都返回新的 RDD，是转换操作。" },
      { kind: "选择", q: "关于 RDD 的说法，**错误**的是（　）", options: ["RDD 可以分成多个分区，保存在不同节点上", "RDD 是只读的，不能直接修改", "RDD 可以通过血缘关系恢复丢失的数据", "RDD 的转换操作会立即触发计算"], ans: "D", explain: "转换操作采用惰性调用，只记录轨迹，遇到行动操作才真正计算。" },
      { kind: "选择", q: "下列操作通常会产生**宽依赖**的是（　）", options: ["groupByKey", "filter", "map", "union"], ans: "A", explain: "groupByKey 要把相同 key 的数据汇集到一起，需要 Shuffle。其他三个是窄依赖。" },
      { kind: "选择", q: "Spark 划分阶段（Stage）的依据是（　）", options: ["Executor 的个数", "RDD 之间的宽依赖", "任务的执行时间", "RDD 的数量"], ans: "B", explain: "在 DAG 中反向解析，遇到宽依赖就断开，遇到窄依赖就加入当前阶段。" },
      { kind: "选择", q: "某 DAG 经分析共有 2 处宽依赖把它断开，且断开后各部分互不相连，则共划分为（　）个阶段。", options: ["1", "2", "3", "4"], ans: "C", explain: "两刀剪成三段。教材的例子正是在 A→B 和 F→G 两处断开，得到三个阶段。" },
      { kind: "选择", q: "在 Spark 运行架构中，负责创建 SparkContext 的是（　）", options: ["Executor", "Worker Node", "Driver", "Cluster Manager"], ans: "C", explain: "Driver 是每个应用的任务控制节点，由它创建 SparkContext，再由 SparkContext 申请资源、分配任务。" },
      { kind: "选择", q: "把 DAG 分解成多个阶段的是（　）", options: ["TaskScheduler", "ResourceManager", "Executor", "DAGScheduler"], ans: "D", explain: "DAGScheduler 划分阶段，TaskScheduler 把任务分发给 Executor。" },
      { kind: "选择", q: "从大到小排列正确的是（　）", options: ["作业、阶段、应用、任务", "应用、作业、阶段、任务", "作业、应用、阶段、任务", "应用、阶段、作业、任务"], ans: "B", explain: "一个应用包含若干作业，一个作业分成若干阶段，一个阶段由若干任务组成。" },
      { kind: "选择", q: "Spark Streaming 处理流数据的方式是（　）", options: ["来一条数据立即处理一条", "先把流数据全部存入 HDFS 再处理", "将流数据分解成一系列短小的批处理作业", "用 MapReduce 处理"], ans: "C", explain: "因此通常做不到毫秒级响应，毫秒级实时仍要用 Storm 等流计算框架。" },
      { kind: "选择", q: "Spark 支持的编程语言包括（　）", options: ["Python", "Java", "Scala", "R"], ans: "ABCD", explain: "四种都支持，其中 Scala 是 Spark 的主要编程语言。" },
      { kind: "选择", q: "下列**不属于** Spark 部署方式的是（　）", options: ["Spark on ZooKeeper", "Standalone", "Spark on YARN", "Spark on Mesos"], ans: "A", explain: "ZooKeeper 是协同服务，不是资源管理框架。五种部署方式是 Local、Standalone、on Mesos、on YARN、on Kubernetes。" },
      { kind: "判断", q: "Spark 可以完全替代 Hadoop。", ans: false, explain: "Spark 主要替代 Hadoop 中的 MapReduce 计算模型，存储仍借助 HDFS，资源管理可以借助 YARN。" },
      { kind: "判断", q: "Spark 是基于内存的计算框架，因此 Shuffle 过程不会产生磁盘 IO。", ans: false, explain: "Spark 的 Shuffle 过程仍需要把数据写入磁盘。" },
      { kind: "判断", q: "窄依赖的失败恢复比宽依赖更高效。", ans: true, explain: "窄依赖只需重新计算丢失分区对应的父分区，而且可以并行进行；宽依赖往往牵涉多个父分区。" },
      { kind: "判断", q: "join 操作一定属于宽依赖。", ans: false, explain: "对输入进行协同划分的 join 属于窄依赖，非协同划分的才是宽依赖。" },
      { kind: "填空", q: "RDD 的操作分为[[转换（Transformation）]]和[[行动（Action）]]两种类型。" },
      { kind: "填空", q: "RDD 的中文名称是[[弹性分布式数据集]]，DAG 的中文名称是[[有向无环图]]。" },
      { kind: "填空", q: "Spark 只在遇到行动操作时才真正计算，这种机制称为[[惰性调用]]；RDD 之间的生成关系称为[[血缘关系（Lineage）]]。" },
      { kind: "填空", q: "RDD 的依赖关系分为[[窄依赖]]和[[宽依赖]]，区别在于是否包含[[Shuffle]]操作。" },
      { kind: "填空", q: "Spark 生态中，处理交互式查询的是[[Spark SQL]]，处理流数据的是[[Spark Streaming]]，进行图计算的是[[GraphX]]。" },
      { kind: "填空", q: "同时进行批处理和流处理的「Hadoop + Storm」架构也称为[[Lambda]]架构。" },
      { kind: "简答", origin: "课后习题", q: "Spark 是基于内存计算的大数据计算平台，试述 Spark 的主要特点。",
        points: ["运行速度快", "容易使用", "通用性", "运行模式多样"],
        answer: "（1）运行速度快：使用先进的 DAG 执行引擎，支持循环数据流与内存计算，基于内存的执行速度可比 Hadoop MapReduce 快上百倍，基于磁盘的执行速度也能快十倍左右。（2）容易使用：支持使用 Scala、Java、Python 和 R 语言编程，API 简洁，还可以通过 Spark Shell 进行交互式编程。（3）通用性：提供了完整而强大的技术栈，包括 SQL 查询、流式计算、机器学习和图算法组件，这些组件可以无缝整合在同一个应用中。（4）运行模式多样：可以运行于独立的集群模式中，或者运行于 Hadoop 中，也可以运行于 Amazon EC2 等云环境中，并且可以访问 HDFS、Cassandra、HBase、Hive 等多种数据源。",
        explain: "四个字概括：快、易、通、多。每条后面跟一个具体事实。" },
      { kind: "简答", origin: "课后习题", q: "试列举 Hadoop MapReduce 的几个缺陷，并说明 Spark 具备哪些优点。",
        points: ["缺陷：表达能力有限、磁盘 IO 开销大、延迟高", "优点：操作类型多更灵活、内存计算、基于 DAG 的调度"],
        answer: "Hadoop MapReduce 的缺陷：一是表达能力有限，计算都必须转化成 Map 和 Reduce 两个操作，难以描述复杂的数据处理过程；二是磁盘 IO 开销大，每次执行都要从磁盘读取数据，中间结果也要写入磁盘；三是延迟高，一次计算可能分解成一系列按顺序执行的 MapReduce 任务，任务之间的衔接涉及 IO 开销，且前一个任务完成之前后面的任务无法开始，难以胜任复杂、多阶段的计算。\n\nSpark 的优点：一是计算模式也属于 MapReduce，但不局限于 Map 和 Reduce 操作，还提供了多种数据集操作类型，编程模型更灵活；二是提供了内存计算，中间结果直接放到内存中，迭代运算效率更高；三是基于 DAG 的任务调度执行机制，优于 MapReduce 的迭代执行机制。",
        explain: "三条缺陷和三条优点一一对应，对着写最整齐。" },
      { kind: "简答", origin: "课后习题", q: "大数据处理可以分为哪三种类型？试述 Spark 的生态系统。",
        points: ["三类：批量处理、交互式查询、流数据处理（附时间跨度）", "Spark Core、Spark SQL、Spark Streaming / Structured Streaming、MLlib、GraphX", "理念：一个软件栈满足不同应用场景"],
        answer: "大数据处理主要包括三种类型：复杂的批量数据处理，时间跨度通常在数十分钟到数小时；基于历史数据的交互式查询，时间跨度通常在数十秒到数分钟；基于实时数据流的数据处理，时间跨度通常在数百毫秒到数秒。\n\nSpark 遵循「一个软件栈满足不同应用场景」的理念，形成了完整的生态系统。Spark Core 包含内存计算、任务调度、故障恢复、存储管理等基本功能，主要面向批量数据处理。Spark SQL 可以直接处理 RDD，也可以查询 Hive、HBase 等外部数据源，用于交互式查询。Spark Streaming 支持高吞吐量、可容错的实时流数据处理，把流数据分解成一系列短小的批处理作业；Structured Streaming 是基于 Spark SQL 引擎的流处理引擎。MLlib 提供聚类、分类、回归、协同过滤等机器学习算法。GraphX 用于图计算。各组件之间可以无缝集成、共享数据。",
        explain: "三种类型正好对应前三个组件，再加机器学习和图计算。" },
      { kind: "简答", origin: "课后习题", q: "试述 Spark 的几个主要概念：RDD、DAG、阶段、分区、窄依赖、宽依赖。",
        points: ["RDD：分布式内存的抽象，只读的分区记录集合", "DAG：反映 RDD 之间的依赖关系", "阶段：作业的基本调度单位，一组任务", "分区：RDD 的数据片段", "窄依赖：父分区只被一个子分区使用", "宽依赖：父分区被多个子分区使用，含 Shuffle"],
        answer: "RDD：弹性分布式数据集，是分布式内存的一个抽象概念，提供了一种高度受限的共享内存模型，本质上是一个只读的分区记录集合。DAG：有向无环图，反映 RDD 之间的依赖关系。阶段：作业的基本调度单位，一个作业会分为多组任务，每组任务称为一个阶段，也称为任务集。分区：一个 RDD 可以分成多个分区，每个分区是一个数据集片段，不同分区可以保存在集群的不同节点上，从而实现并行计算。窄依赖：父 RDD 的一个分区只被一个子 RDD 的一个分区所使用，不包含 Shuffle 操作，如 map、filter、union。宽依赖：父 RDD 的一个分区被子 RDD 的多个分区使用，通常包含 Shuffle 操作，如 groupByKey、sortByKey。",
        explain: "串成一句话：数据切成分区组成 RDD，RDD 之间的依赖画成 DAG，按宽依赖把 DAG 切成阶段。" },
      { kind: "简答", origin: "课后习题", q: "Spark 对 RDD 的操作主要分为行动和转换两种类型，两种操作的区别是什么？",
        points: ["转换：接受 RDD 返回 RDD，指定依赖关系，不立即计算", "行动：接受 RDD 返回值或结果，触发计算", "例子；惰性调用"],
        answer: "转换操作（如 map、filter、groupBy、join 等）接受 RDD 并返回新的 RDD，用于指定 RDD 之间的相互依赖关系。行动操作（如 count、collect 等）接受 RDD 但返回非 RDD，即输出一个值或结果，用于执行计算并指定输出的形式。\n\n两者在执行时机上也不同。Spark 采用惰性调用：遇到转换操作时，只记录 RDD 的生成轨迹，不会触发真正的计算；遇到行动操作时，才根据 RDD 的依赖关系生成 DAG，并从头开始真正的计算。",
        explain: "判断一个操作属于哪类，看它返回的还是不是 RDD。" },
      { kind: "简答", q: "Spark 是如何划分阶段的？为什么要这样划分？",
        points: ["反向解析 DAG：遇到宽依赖断开，遇到窄依赖加入当前阶段", "窄依赖可以流水线执行，不需要等待", "宽依赖涉及 Shuffle，必须等父分区全部算完"],
        answer: "Spark 通过分析各个 RDD 之间的依赖关系生成 DAG，再根据分区之间的依赖关系划分阶段。具体方法是：在 DAG 中进行反向解析，遇到宽依赖就断开，遇到窄依赖就把当前的 RDD 加入当前的阶段中。\n\n这样划分是因为窄依赖不涉及 Shuffle 操作，可以以流水线的方式连续计算，不需要等待其他分区，也不需要保存中间结果；而宽依赖涉及 Shuffle 操作，需要先计算好所有父分区的数据，再在节点之间重新分发，无法以流水线方式处理。按宽依赖断开后，每个阶段内部都是没有 Shuffle 依赖的任务，可以高效地并行执行。",
        explain: "一句话：能连着算的放一段，必须停下来等的地方切一刀。" },
      { kind: "简答", origin: "课后习题", q: "试述「Spark on YARN」的概念，以及从 Hadoop + Storm 架构转向 Spark 架构的好处。",
        points: ["Spark on YARN：资源管理依赖 YARN，存储依赖 HDFS，与 Hadoop 统一部署", "好处：一键式安装配置、线程级监控；降低维护和开发难度；统一资源池"],
        answer: "Spark on YARN 是指 Spark 运行于 YARN 之上，与 Hadoop 进行统一部署，资源管理和调度依赖于 YARN，分布式存储依赖于 HDFS。\n\nHadoop + Storm 架构中，Hadoop 负责批处理，Storm 负责流处理，部署较为烦琐。Spark 同时支持批处理与流处理，转向 Spark 架构有以下好处：实现一键式安装和配置、线程级别的任务监控和警告；降低硬件集群、软件维护、任务监控和应用开发的难度；便于集成统一的硬件、计算平台资源池。需要注意的是，Spark Streaming 通常无法实现毫秒级的响应，对于需要毫秒级实时响应的应用，仍需要采用 Storm 等流计算框架。",
        explain: "先解释名词（谁管资源、谁管存储），再写三条好处，最后补一句 Spark Streaming 的局限更稳妥。" }
    ]
  },
  cheatsheet: {
    oneliner: "中间结果留在内存，步骤记成 DAG，按宽依赖切成阶段，丢了就按血缘重算。",
    terms: [
      { term: "四个特点", def: "快（内存百倍、磁盘十倍）、易用、通用、运行模式多样。" },
      { term: "五个组件", def: "Core 批处理；SQL 交互查询；Streaming 流；MLlib 机器学习；GraphX 图。" },
      { term: "RDD", def: "弹性分布式数据集；只读的分区记录集合。" },
      { term: "转换 / 行动", def: "RDD→RDD，不立即算（map、filter、groupBy、join）/ RDD→值，触发计算（count、collect）。" },
      { term: "窄 / 宽依赖", def: "无 Shuffle（map、filter、union）/ 有 Shuffle（groupByKey、sortByKey）；join 看是否协同划分。" },
      { term: "划分阶段", def: "反向解析，遇宽依赖断开，遇窄依赖并入。" },
      { term: "四个层次", def: "应用 > 作业 > 阶段 > 任务。" },
      { term: "两个调度器", def: "DAGScheduler 切阶段，TaskScheduler 分任务。" },
      { term: "五种部署", def: "Local、Standalone、on Mesos、on YARN、on Kubernetes。" }
    ],
    traps: ["Spark 取代的是 MapReduce，不是整个 Hadoop。", "Spark 的 Shuffle 仍要写磁盘。", "Spark Streaming 是小批量处理，做不到毫秒级。", "Executor 用多线程，MapReduce 用多进程。"]
  }
};
