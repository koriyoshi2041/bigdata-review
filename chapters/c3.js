// c3.js — 03 Hadoop 和它的生态（教材第 2 章 + 8.1 节）
(window.BD = window.BD || {}).c3 = {
  overview: {
    one_liner: "Hadoop 是谷歌几篇论文的开源实现，用一群廉价的普通机器存下并算完海量数据。它的核心是负责存的 HDFS 和负责算的 MapReduce，周围又长出一圈组件，各自补上一处不足，合起来就是 Hadoop 生态系统。",
    why: "后面六章讲的都是这个生态里的成员。先把每个组件「管什么、对应谷歌的哪项技术、解决什么问题」认清楚，后面就不会乱。这一章也是选择题的富矿：给一个功能选组件，给一个组件选功能。",
    scope: { covers: "教材第 2 章 2.1–2.2 节、第 8 章 8.1 节。", skips: "2.3 节安装过程。考试不考编程，但老师的随堂小测问过端口、SSH 和格式化，所以在最后的「展开」里留了几条。" },
    links: [
      { to: "c4", text: "负责存储的核心 HDFS，以及 2.0 新增的 HA 和联邦。" },
      { to: "c7", text: "负责计算的核心 MapReduce。" },
      { to: "c8", text: "针对 1.0 不足的改进：YARN、Pig、Tez、Kafka。" }
    ],
    story: [
      { section: "一、Hadoop 从哪里来", summary: "一个搜索引擎的难题，和谷歌的三篇论文。" },
      { section: "二、Hadoop 有哪些特性", summary: "七条特性背后只有两件事：多副本，廉价集群。" },
      { section: "三、三代版本", summary: "2.0 多了 HA、联邦和 YARN；3.0 换到 JDK 1.8。" },
      { section: "四、生态系统：每个组件管什么", summary: "按「存、管、算、用、运」分组认识十几个组件。" },
      { section: "五、Hadoop 1.0 的不足与改进", summary: "七条不足，和对应的补救办法。" }
    ]
  },
  tour: {
    kicker: "谷歌的论文 → 开源实现 → 生态系统 → 不足与改进",
    body: [
      ["h2", "一、Hadoop 从哪里来"],
      ["p", "2002 年，Doug Cutting 等人在做一个开源搜索引擎 **Nutch**，遇到一个难题：网页有数十亿，一台机器既存不下也算不完。恰好谷歌也遇到过同样的问题，并且把自己的办法写成论文公开了：2003 年发表了分布式文件系统 **GFS**，解决怎么存；2004 年发表了 **MapReduce**，解决怎么算。Nutch 团队照着论文做了自己的版本，先有了文件系统 NDFS（也就是 HDFS 的前身），又在 2005 年实现了 MapReduce。2006 年 2 月，这两部分从 Nutch 中独立出来，取名 **Hadoop**；2008 年 1 月成为 Apache 顶级项目。"],
      ["p", "所以理解 Hadoop，最好的线索就是它和谷歌技术的对应关系。这张表后面会反复用到，也是最常见的选择题。"],
      ["table", { head: ["谷歌的技术", "开源实现", "管什么"], rows: [
        ["GFS", "**HDFS**", "分布式存储文件"],
        ["MapReduce", "**Hadoop MapReduce**", "分布式计算"],
        ["BigTable", "**HBase**", "分布式数据库"],
        ["Chubby", "**ZooKeeper**", "协同服务"]] }],
      ["p", "由此可以给 Hadoop 下定义：Hadoop 是 **Apache 软件基金会**旗下的一个**开源分布式计算平台**，为用户提供系统底层细节透明的分布式基础架构。它基于 **Java** 开发，跨平台性好，可以部署在廉价的计算机集群中，**核心是 HDFS 和 MapReduce**。所谓「底层细节透明」，是说数据分散在哪些机器上、哪台机器坏了怎么办，这些事都由 Hadoop 处理，程序员不用操心。"],
      ["more", { title: "发展简史里可能出选择题的细节", body: [
        ["ul", [
          "Hadoop 这个名字没有特别的含义，是小孩子给一头棕黄色大象玩具取的名字，所以标志是一头大象。",
          "Hadoop 最初源自 Apache Nutch，而 Nutch 是 Apache Lucene（文本搜索库）项目的一部分，创始人都是 Doug Cutting。",
          "2008 年 4 月，Hadoop 用 910 个节点的集群给 1TB 数据排序，只用 209 秒，打破世界纪录；2009 年 5 月缩短到 62 秒。",
          "2007 年雅虎建立了 M45 集群；国内使用 Hadoop 的有百度、淘宝、网易、华为、中国移动等。"]]
      ] }],
      ["src", "2.1.1;2.1.2;2.1.4"],

      ["h2", "二、Hadoop 有哪些特性"],
      ["p", "教材列了七条特性，逐条背容易漏。其实它们来自两个设计：**同一份数据存多个副本**，以及**用大量廉价机器并行工作**。"],
      ["p", "因为有多个副本，一个副本坏了，其他副本仍能提供服务，这是**高可靠性**；系统能自动保存多个副本，并把失败的任务自动重新分配，这是**高容错性**。因为是很多机器一起存、一起算，能高效处理 PB 级数据，这是**高效性**；机器不够就再加，可以扩展到数以千计的节点，这是**高可扩展性**；用的都是廉价机器，普通人也能用自己的电脑搭建，这是**成本低**。剩下两条说的是使用环境：Hadoop 用 Java 开发，**运行在 Linux 操作系统上**效果较好；应用程序则**支持多种编程语言**，例如 C++。"],
      ["callout", "可靠性和容错性最容易混。可靠性强调**一个副本坏了，数据还在、服务还在**；容错性强调**出了错能自动恢复**，尤其是失败的任务会被重新分配。"],
      ["src", "2.1.3"],

      ["h2", "三、三代版本"],
      ["p", "Hadoop 有三代。第一代的核心只有 HDFS 和 MapReduce。第二代是一套全新的架构，增加了 **HDFS 联邦**和资源管理框架 **YARN**，把资源管理从 MapReduce 里分离出来；HDFS HA 也是在这一阶段成为重要特性的。第三代基于 **JDK 1.8** 重新发布，增加了可擦除编码、多名称节点支持等功能。"],
      ["p", "Hadoop 本身是免费开源的，也有公司在它的基础上推出商业发行版，易用性更好、功能更多、性能更高。2008 年成立的 **Cloudera** 是第一家 Hadoop 商业化公司，此外还有 MapR、Hortonworks、星环等。"],
      ["src", "2.1.5"],

      ["h2", "四、生态系统：每个组件管什么"],
      ["p", "只有 HDFS 和 MapReduce，很多事情做起来并不方便：写一个简单的统计也要写一大段程序，数据要实时查询做不到，几十台机器的状态没有人协调。于是围绕这两个核心出现了一批组件，每个解决一个具体问题。按用途分组记，比逐个背容易得多。"],
      ["fig", "hadoop_stack"],
      ["table", { head: ["用途", "组件", "一句话说明"], rows: [
        ["存", "HDFS", "分布式文件系统，把硬件故障当作常态来设计，吞吐率高"],
        ["存", "HBase", "建在 HDFS 之上的分布式列式数据库，能实时读写"],
        ["管资源", "YARN", "资源管理和调度框架（2.0 新增）"],
        ["算", "MapReduce", "离线批处理的编程模型，思想是「分而治之」"],
        ["算", "Tez、Spark", "用有向无环图组织计算，减少读写磁盘，比 MapReduce 快"],
        ["用得更方便", "Hive", "数据仓库工具，用类似 SQL 的 **HiveQL**，自动转换为 MapReduce 任务"],
        ["用得更方便", "Pig", "数据流语言，写简单脚本就能处理数据，自动转换为 MapReduce 作业"],
        ["用得更方便", "Mahout", "机器学习算法库：聚类、分类、推荐过滤、频繁子项挖掘"],
        ["数据进出", "Flume", "Cloudera 提供的**日志**采集、聚合和传输系统"],
        ["数据进出", "Sqoop", "在 Hadoop 和**关系数据库**之间交换数据"],
        ["协调管理", "ZooKeeper", "分布式协同服务：统一命名、状态同步、集群管理、分布式锁"],
        ["协调管理", "Ambari", "基于 Web 的工具，安装、部署、配置和管理 Hadoop 集群"]] }],
      ["p", "几个容易选错的地方值得单独说。Hive 和 Pig 都能让人不写 MapReduce 程序，区别在于 **Hive 像 SQL**，适合数据仓库的统计分析，**Pig 是脚本**，适合加工、清洗半结构化数据。Flume 和 Sqoop 都负责把数据搬进来，区别在于 **Flume 搬日志**，**Sqoop 搬关系数据库里的表**（名字就是 SQL-to-Hadoop 的缩写）。ZooKeeper 和 Ambari 都在做管理，区别在于 ZooKeeper 是给**程序**用的协调服务，Ambari 是给**管理员**用的安装和监控工具。"],
      ["src", "2.2"],

      ["h2", "五、Hadoop 1.0 的不足与改进"],
      ["p", "Hadoop 诞生时在架构和性能上都有不尽人意的地方。教材第 8 章总结了 Hadoop 1.0 核心组件的七条不足，可以归成三类来理解。"],
      ["p", "第一类是**写起来累**。抽象层次低，实现一个简单功能也要手工编写大量代码；表达能力有限，什么计算都得套进 Map 和 Reduce 两步，有些应用套不进去；一个实际问题常常要拆成很多个作业，作业之间谁先谁后得由开发者自己管理；处理逻辑藏在代码细节里，很难看出程序的整体思路。"],
      ["p", "第二类是**跑起来慢**。机器学习这类算法要反复迭代，每一轮都要从 HDFS 读数据、再把结果写回 HDFS，迭代效率很低；它只适合离线批处理，不支持交互式和实时处理，实时性差。"],
      ["p", "第三类是**资源浪费**。Reduce 任务要等所有 Map 任务都完成才能开始，等待期间资源闲着。"],
      ["p", "后来的改进从**两个方面**入手，这也是课后习题的第一问：一方面改进 Hadoop **自身的两大核心组件** HDFS 和 MapReduce，另一方面**不断丰富生态系统中的其他组件**。"],
      ["table", { head: ["存在的问题", "改进办法", "在哪一章"], rows: [
        ["单一名称节点，存在单点失效问题", "**HDFS HA**，提供名称节点热备份", "04"],
        ["单一命名空间，无法实现资源隔离", "**HDFS 联邦**，管理多个命名空间", "04"],
        ["MapReduce 资源管理效率低", "新的资源管理框架 **YARN**", "08"],
        ["抽象层次低，需要手工编写大量代码", "**Pig**，写几条脚本自动转换成 MapReduce 作业", "08"],
        ["没有提供作业依赖关系管理机制", "**Oozie**，工作流和协作服务引擎", "—"],
        ["不同 MapReduce 任务之间有重复操作", "**Tez**，把多个作业合成一个大的 DAG 作业", "08"],
        ["各组件和其他产品之间缺乏统一的数据交换中介", "**Kafka**，分布式发布订阅消息系统", "08"]], note: "前三行是 Hadoop 自身从 1.0 到 2.0 的改进，后四行是生态系统的新成员。" }],
      ["p", "这张表是第 04 章后半部分和第 08 章的提纲，现在只要知道「哪个问题由谁解决」，后面再看它们具体怎么做到。"],
      ["more", { title: "课后习题问到的安装知识：两种模式、配置文件、进程", body: [
        ["p", "考试不考编程，这几条作为选择和填空的保险看一眼。老师的随堂小测里就有三道出自这里。"],
        ["ul", [
          "**单机模式**：Hadoop 只在一台机器上运行，存储用本地文件系统，没有用 HDFS。**伪分布式模式**：也在一台机器上，但存储采用 HDFS，名称节点和数据节点都在这台机器上，用来模拟一个小集群。**完全分布式**：名称节点和数据节点位于不同机器。",
          "Java 路径 JAVA_HOME：单机安装时写在环境变量文件 `~/.bashrc` 里；Hadoop 自己的环境配置文件是 `hadoop-env.sh`。",
          "HDFS 的地址和端口（fs.default.name，新版本叫 fs.defaultFS）在 `core-site.xml` 中设置；副本数 dfs.replication 在 `hdfs-site.xml` 中设置。",
          "伪分布式启动 HDFS 后，用 jps 可以看到 **NameNode、DataNode、SecondaryNameNode** 三个进程。",
          "启动后用浏览器访问 `http://localhost:9870`，可以查看 HDFS 的状态。9870 是 Hadoop 3 的端口；9000 是客户端和名称节点通信用的端口，不是网页。",
          "安装时要配置 **SSH 无密码登录**，因为名称节点要通过 SSH 登录到各台机器，启动上面的守护进程，而 Hadoop 没有提供输入密码的地方。",
          "第一次启动前要执行 `hdfs namenode -format` 格式化。这个命令会清空名称节点保存的元数据，**不能反复执行**。"]]
      ] }],
      ["src", "8.1"]
    ]
  },
  questions: {
    items: [
      { kind: "选择", q: "HDFS 是对谷歌哪项技术的开源实现？（　）", options: ["BigTable", "GFS", "Chubby", "Dremel"], ans: "B", explain: "GFS → HDFS，BigTable → HBase，Chubby → ZooKeeper，MapReduce → Hadoop MapReduce。" },
      { kind: "选择", q: "ZooKeeper 是针对谷歌（　）的开源实现。", options: ["GFS", "BigTable", "Pregel", "Chubby"], ans: "D", explain: "Chubby 是谷歌的分布式锁服务，ZooKeeper 提供类似的分布式协同服务。" },
      { kind: "选择", q: "需要把 MySQL 中的订单表导入 HDFS，最合适的工具是（　）", options: ["Sqoop", "Flume", "Pig", "Ambari"], ans: "A", explain: "Sqoop 是 SQL-to-Hadoop 的缩写，专门在关系数据库和 Hadoop 之间交换数据。Flume 采集的是日志。" },
      { kind: "选择", q: "下列关于 Hive 的说法，正确的是（　）", options: ["Hive 提供类似 SQL 的 HiveQL，可以转换为 MapReduce 任务运行", "Hive 是一种列式数据库", "Hive 是对谷歌 Chubby 的开源实现", "Hive 用于采集日志"], ans: "A", explain: "Hive 是基于 Hadoop 的数据仓库工具，学习门槛低，因为查询语言像 SQL。" },
      { kind: "选择", q: "提供聚类、分类、推荐等机器学习算法实现的 Hadoop 组件是（　）", options: ["Ambari", "Mahout", "Pig", "HBase"], ans: "B", explain: "Mahout 是机器学习算法库。Ambari 是集群安装和管理工具。" },
      { kind: "选择", q: "Hadoop 某个数据副本所在的机器损坏，系统仍能用其他副本正常对外服务，这主要体现了 Hadoop 的（　）", options: ["高效性", "高可扩展性", "高可靠性", "成本低"], ans: "C", explain: "冗余副本保证服务不中断，是高可靠性。如果题目说的是「自动将失败的任务重新分配」，那是高容错性。" },
      { kind: "选择", q: "Hadoop 2.0 相对 1.0 新增的有（　）", options: ["YARN", "HDFS 联邦", "HDFS HA", "MapReduce"], ans: "ABC", explain: "MapReduce 在 1.0 就有。2.0 的三项重要新增是 HA、联邦和 YARN。" },
      { kind: "选择", q: "为了解决「没有提供作业依赖关系管理机制」的问题，Hadoop 生态引入的组件是（　）", options: ["Pig", "Tez", "Kafka", "Oozie"], ans: "D", explain: "Oozie 是工作流和协作服务引擎。Pig 解决抽象层次低，Tez 解决重复操作，Kafka 解决缺少统一的数据交换中介。" },
      { kind: "选择", q: "下列**不属于** Hadoop 1.0 局限的是（　）", options: ["实时性差，只适合离线批处理", "执行迭代操作效率低", "不能处理大规模数据", "抽象层次低，需要手工编写代码"], ans: "C", explain: "处理大规模数据恰恰是 Hadoop 的长处，它的问题在于写起来累、跑起来慢、资源浪费。" },
      { kind: "判断", q: "Hadoop 是用 Java 开发的，因此 Hadoop 上的应用程序只能用 Java 编写。", ans: false, explain: "Hadoop 支持多种编程语言，应用程序也可以用 C++ 等语言编写。" },
      { kind: "判断", q: "Hadoop 需要部署在昂贵的高性能服务器上。", ans: false, explain: "Hadoop 的设计目标就是在廉价的普通机器集群上稳定运行，因此成本低。" },
      { kind: "判断", q: "Hadoop 伪分布式模式使用本地文件系统，没有使用 HDFS。", ans: false, explain: "使用本地文件系统的是单机模式。伪分布式采用 HDFS，只是名称节点和数据节点都在同一台机器上。" },
      { kind: "填空", q: "Hadoop 的核心是分布式文件系统[[HDFS]]和分布式计算模型[[MapReduce]]，它基于[[Java]]语言开发。" },
      { kind: "填空", q: "谷歌的 BigTable 对应的开源实现是[[HBase]]，Chubby 对应的开源实现是[[ZooKeeper]]。" },
      { kind: "填空", q: "在 Hadoop 和关系数据库之间交换数据的组件是[[Sqoop]]，采集日志的组件是[[Flume]]，提供类 SQL 查询的数据仓库工具是[[Hive]]。" },
      { kind: "填空", q: "Hadoop 2.0 把资源管理功能从 MapReduce 中分离出来，形成了[[YARN]]；用[[HDFS HA]]解决单点失效问题，用[[HDFS 联邦]]管理多个命名空间。" },
      { kind: "填空", q: "Hadoop 伪分布式模式启动 HDFS 后，会有[[NameNode]]、[[DataNode]]和[[SecondaryNameNode]]三个进程。" },
      { kind: "简答", origin: "课后习题", q: "试述 Hadoop 和谷歌的 MapReduce、GFS 等技术之间的关系。",
        points: ["Hadoop 的核心是 HDFS 和 MapReduce", "HDFS 是 GFS 的开源实现", "Hadoop MapReduce 是谷歌 MapReduce 的开源实现", "可补充：HBase 对应 BigTable，ZooKeeper 对应 Chubby"],
        answer: "Hadoop 是对谷歌相关技术的开源实现，核心是 HDFS 和 MapReduce。HDFS 是针对谷歌文件系统 GFS 的开源实现，面向普通硬件环境，用冗余存储保证数据安全，支持大规模数据的分布式存储。Hadoop MapReduce 是针对谷歌 MapReduce 的开源实现，允许用户在不了解分布式系统底层细节的情况下开发并行程序，对分布式文件系统上的数据进行处理。此外，HBase 是 BigTable 的开源实现，ZooKeeper 是 Chubby 的开源实现。",
        explain: "答案就是那张对应表，用文字写出来即可。谷歌发表论文但没有公开代码，Hadoop 照着思想做出了开源版本。" },
      { kind: "简答", origin: "课后习题", q: "试述 Hadoop 具有哪些特性。",
        points: ["高可靠性、高容错性（来自多副本）", "高效性、高可扩展性、成本低（来自廉价集群并行）", "运行在 Linux 上、支持多种编程语言"],
        answer: "Hadoop 具有以下特性。高可靠性：采用冗余数据存储，一个副本发生故障，其他副本仍可正常对外服务。高效性：采用分布式存储和分布式处理两大核心技术，能高效处理 PB 级数据。高可扩展性：可以运行在廉价的计算机集群上，扩展到数以千计的节点。高容错性：自动保存数据的多个副本，并能自动将失败的任务重新分配。成本低：采用廉价的计算机集群，普通用户也能用自己的 PC 搭建。运行在 Linux 操作系统上。支持多种编程语言，如 C++。",
        explain: "先想两个来源：多副本带来可靠和容错，廉价集群并行带来高效、可扩展、便宜；最后补两条使用环境。这样七条不会漏。" },
      { kind: "简答", origin: "课后习题", q: "试述 Hadoop 生态系统以及每个部分的具体功能。",
        points: ["存储：HDFS、HBase", "计算：MapReduce（及 2.0 的 YARN 负责资源调度）", "分析工具：Hive、Pig、Mahout", "数据采集与交换：Flume、Sqoop", "协调与管理：ZooKeeper、Ambari"],
        answer: "HDFS：分布式文件系统，是针对 GFS 的开源实现，提供海量数据的分布式存储。HBase：建在 HDFS 之上的高可靠、可伸缩、能实时读写的分布式列式数据库。MapReduce：分布式并行编程模型，用于大规模数据集的并行运算，核心思想是分而治之。Hive：基于 Hadoop 的数据仓库工具，提供类似 SQL 的 HiveQL，可转换为 MapReduce 任务。Pig：数据流语言和运行环境，用简单脚本处理大型半结构化数据集。Mahout：提供可扩展的机器学习算法实现。ZooKeeper：分布式协同服务，提供统一命名、状态同步、集群管理等。Flume：日志采集、聚合和传输系统。Sqoop：在 Hadoop 和关系数据库之间交换数据。Ambari：基于 Web 的集群安装、部署、配置和管理工具。",
        explain: "按「存、算、分析工具、搬数据、管理」五组写，每个组件一句话。时间不够时先写前六个。" },
      { kind: "简答", q: "Hadoop 1.0 的核心组件存在哪些不足？后来的优化与发展体现在哪两个方面？",
        points: ["写起来累：抽象层次低、表达能力有限、作业依赖要自己管理、难以看到整体逻辑", "跑起来慢：迭代效率低、实时性差", "资源浪费：Reduce 要等所有 Map 完成", "两个方面：核心组件自身的改进；生态系统其他组件的丰富"],
        answer: "不足主要有：抽象层次低，需要手工编写代码；表达能力有限，只有 Map 和 Reduce 两个函数；开发者要自己管理作业之间的依赖关系；难以看到程序的整体逻辑；执行迭代操作效率低，每次迭代都要反复读写 HDFS；资源浪费，Reduce 任务必须等待所有 Map 任务完成；实时性差，只适用于离线批处理。\n\n优化与发展体现在两个方面：一是 Hadoop 自身两大核心组件 HDFS 和 MapReduce 的架构改进，如 HDFS HA 解决单点失效、HDFS 联邦管理多个命名空间、YARN 负责资源管理；二是生态系统其他组件的不断丰富，如 Pig 解决抽象层次低的问题，Oozie 管理作业依赖，Tez 减少重复操作，Kafka 充当数据交换枢纽。",
        explain: "七条不足归成「累、慢、浪费」三类就好记。两个方面分别对应教材里的两张表。" },
      {"kind":"选择","group":"老师的随堂小测","origin":"随堂小测","q":"Hadoop 的两大核心组件是（　）","options":["HBase 和 Hive","HDFS 和 MapReduce","YARN 和 ZooKeeper","Flume 和 Sqoop"],"ans":"B","explain":"HDFS 负责分布式存储，MapReduce 负责分布式计算。"},
      {"kind":"选择","group":"老师的随堂小测","origin":"随堂小测","q":"Hadoop 2.0 中负责集群资源管理与任务调度的组件是（　）","options":["MapReduce","HDFS","YARN","Hive"],"ans":"C","explain":"YARN 是从 MapReduce 1.0 里分离出来的资源管理调度框架。细分的话，一个应用内部的任务调度由 ApplicationMaster 负责。"},
      {"kind":"选择","group":"老师的随堂小测","origin":"随堂小测","q":"伪分布式模式下 HDFS 的 Web UI 访问地址为（　）","options":["http://localhost:8080","http://localhost:9870","http://localhost:9000","http://localhost:50070"],"ans":"B","explain":"Hadoop 3 是 9870，课件用的是 3.3.5。50070 是 Hadoop 2 及更早版本的端口，9000 是 HDFS 的通信端口。"},
      {"kind":"选择","group":"老师的随堂小测","origin":"随堂小测","q":"下列哪个工具主要用于日志数据采集（　）","options":["Sqoop","Flume","Pig","Oozie"],"ans":"B","explain":"Flume 搬日志，Sqoop 搬关系数据库里的表，Pig 写脚本处理数据，Oozie 管理作业之间的依赖。"},
      {"kind":"选择","group":"老师的随堂小测","origin":"随堂小测","q":"安装 Hadoop 配置 SSH 无密码登录的主要目的是（　）","options":["提高上网速度","加密业务数据","NameNode 可远程启动各节点守护进程","防止黑客攻击"],"ans":"C","explain":"名称节点要登录每台机器启动守护进程，Hadoop 没有提供输入密码的形式，所以要配置成无密码登录。"},
      {"kind":"判断","group":"老师的随堂小测","origin":"随堂小测","q":"Hadoop 是用 C++ 语言开发的，不支持跨平台。","ans":false,"explain":"Hadoop 用 Java 开发，具有很好的跨平台特性。"},
      {"kind":"判断","group":"老师的随堂小测","origin":"随堂小测","q":"Hadoop 3.0 最低要求 JDK 版本为 1.8。","ans":true,"explain":"Hadoop 2.0 基于 JDK 1.7，3.0 起最低要求 JDK 1.8。"},
      {"kind":"判断","group":"老师的随堂小测","origin":"随堂小测","q":"Hive 是一个关系型数据库，可以实现数据实时随机读写。","ans":false,"explain":"Hive 是数据仓库工具，语言像 SQL，但查询会转换成 MapReduce 作业，延迟高，不适合实时读写。能实时随机读写的是 HBase。"},
      {"kind":"判断","group":"老师的随堂小测","origin":"随堂小测","q":"`hdfs namenode -format` 是格式化 HDFS，可以频繁反复执行。","ans":false,"explain":"格式化会清空名称节点的元数据，原有的文件就找不回来了，一般只在第一次启动前执行一次。"},
      {"kind":"判断","group":"老师的随堂小测","origin":"随堂小测","q":"单机模式会启动 HDFS 分布式文件系统。","ans":false,"explain":"单机模式使用本地文件系统。伪分布式和完全分布式才使用 HDFS。"}
    ]
  },
  cheatsheet: {
    oneliner: "Hadoop = 谷歌论文的开源实现；核心是 HDFS（存）和 MapReduce（算），周围的组件各补一处不足。",
    terms: [
      { term: "谷歌对应", def: "GFS → HDFS；MapReduce → Hadoop MapReduce；BigTable → HBase；Chubby → ZooKeeper。" },
      { term: "七条特性", def: "高可靠、高效、高可扩展、高容错、成本低、运行在 Linux 上、支持多种语言。" },
      { term: "Hive / Pig", def: "类 SQL 的数据仓库工具 / 脚本式数据流语言，都自动转成 MapReduce。" },
      { term: "Flume / Sqoop", def: "采集日志 / 与关系数据库交换数据。" },
      { term: "ZooKeeper / Ambari", def: "给程序用的协同服务 / 给管理员用的 Web 安装管理工具。" },
      { term: "2.0 的三项新增", def: "HDFS HA、HDFS 联邦、YARN。" },
      { term: "问题与解决", def: "单点失效 HA；单一命名空间 联邦；资源管理 YARN；抽象低 Pig；作业依赖 Oozie；重复操作 Tez；缺交换中介 Kafka。" }
    ],
    traps: ["Hadoop 用 Java 开发，但程序可以用其他语言写。", "单机模式用本地文件系统，伪分布式才用 HDFS。", "Hadoop 源自 Nutch（搜索引擎），不是直接由谷歌开源的。"]
  }
};
