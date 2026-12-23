// c8.js — 08 YARN、Pig、Tez 与 Kafka（教材 8.3–8.4 节）
(window.BD = window.BD || {}).c8 = {
  overview: {
    one_liner: "MapReduce 1.0 让一个 JobTracker 既管资源又管所有作业，累而且危险。YARN 把这些职责拆开，变成专门的资源管理框架，任何计算框架都能跑在它上面。Pig、Tez、Kafka 则分别补上写代码麻烦、多个作业衔接慢、数据交换混乱这三处不足。",
    why: "YARN 是第 8 章的重点，三个组件的分工和八步流程是标准的简答题。Pig、Tez、Kafka 通常考「它是什么、解决什么问题」，选择题居多。",
    scope: { covers: "教材 8.3–8.4 节。", note: "8.1 节的不足与改进总表在第 03 章，8.2 节的 HDFS HA 和联邦在第 04 章。第 4 版教材和老师的课件都没有 8.4 节，Pig、Tez、Kafka 只在总表里各占一行，所以后三节知道它们解决什么问题就够，精力放在 YARN 上。" },
    links: [
      { to: "c7", text: "先要知道 MapReduce 作业由哪些任务组成。" },
      { to: "c3", text: "哪个问题由哪个组件解决，总表在那里。" },
      { to: "c9", text: "Spark 也可以跑在 YARN 上。" }
    ],
    story: [
      { section: "一、MapReduce 1.0 哪里不行", summary: "JobTracker 大包大揽；四条缺陷。" },
      { section: "二、YARN 怎样拆分职责", summary: "三个组件各管什么；容器代替槽。" },
      { section: "三、一个作业在 YARN 上怎样跑完", summary: "八步流程。" },
      { section: "四、YARN 好在哪里，目标是什么", summary: "三条优势；一个集群多个框架。" },
      { section: "五、Pig：少写代码", summary: "脚本自动转成 MapReduce 作业。" },
      { section: "六、Tez：把多个作业并成一个", summary: "拆成元操作，组成 DAG。" },
      { section: "七、Kafka：数据交换的枢纽", summary: "发布订阅；实时和离线都能满足。" }
    ]
  },
  tour: {
    kicker: "JobTracker 太累 → 拆成三个组件 → 一个集群多个框架 → 三处补强",
    body: [
      ["h2", "一、MapReduce 1.0 哪里不行"],
      ["p", "MapReduce 1.0 也是主从结构：一个 **JobTracker** 负责作业的调度和资源的管理，若干个 **TaskTracker** 负责执行分配给自己的任务。问题出在 JobTracker 身上，它一个人干了三件事：**资源管理、任务调度、任务监控**。"],
      ["ul", [
        "**存在单点故障**。只有一个 JobTracker，它坏了整个系统就用不了。",
        "**JobTracker「大包大揽」导致任务过重**。作业一多，它需要巨大的内存开销，也更容易出错。业内总结出的上限是 **4000** 台主机。",
        "**容易出现内存溢出**。分配资源时只看任务的个数，不看实际用多少内存。两个很吃内存的任务分到同一台机器上，就会溢出。",
        "**资源划分不合理**。CPU 和内存被强行等量划分成许多个**槽（Slot）**，又分成 Map 槽和 Reduce 槽，互相不能借用。只有 Map 任务在跑时，Reduce 槽即使全空着也不能用，白白浪费。"]],
      ["src", "8.3.1"],

      ["h2", "二、YARN 怎样拆分职责"],
      ["p", "针对这些问题，Hadoop 2.0 重新设计了体系结构，基本思路就是两个字：**「放权」**。把原来 JobTracker 的三大功能拆开，交给不同的组件，由此产生了 **YARN**。"],
      ["fig", "yarn_split"],
      ["table", { head: ["组件", "数量", "负责什么"], rows: [
        ["**ResourceManager（RM）**", "整个集群一个", "处理客户端请求；启动和监控 ApplicationMaster；监控 NodeManager；**资源的分配与调度**"],
        ["**ApplicationMaster（AM）**", "每个应用程序一个", "为应用程序申请资源，并分配给内部的任务；**任务的调度、监控与容错**"],
        ["**NodeManager（NM）**", "每台机器一个", "**单个节点上的资源管理**；处理来自 ResourceManager 和 ApplicationMaster 的命令"]] }],
      ["idea", "可以把它想成一家公司。以前是一个总经理（JobTracker），既管全公司的人力和场地，又亲自盯每个项目的进度，项目一多就垮了。现在总经理（ResourceManager）只管**分配资源**；每来一个项目，就派一个**项目经理**（ApplicationMaster）专门负责，由他去申请人手、安排任务、盯进度、处理出错；每个办公室有一个**管理员**（NodeManager），负责本办公室的人和设备，按指令开工或停工，定期汇报情况。项目再多，总经理也不会累垮，因为每个项目都有自己的项目经理。"],
      ["p", "资源的单位也换了。YARN 不再用固定的槽，而是用**容器（Container）**：一个容器封装一定数量的 CPU、内存、磁盘等资源，需要多少分多少，是**动态资源分配单位**，也不再区分 Map 和 Reduce。ResourceManager 把容器分给 ApplicationMaster，ApplicationMaster 再分给自己内部的各个任务，这叫资源的**「二次分配」**。分配容器时，会优先选择离数据近的位置，仍然遵循「计算向数据靠拢」。"],
      ["p", "从此分工就清楚了：**YARN 是纯粹的资源管理调度框架，不做计算；MapReduce 2.0 是纯粹的计算框架，运行在 YARN 之上**，不再自己管资源。"],
      ["more", { title: "ResourceManager 内部的两个组件，以及和 HDFS 怎样部署在一起", body: [
        ["p", "ResourceManager 包括**资源调度器（Resource Scheduler）**和**应用程序管理器（Applications Manager）**。调度器只负责按容量、队列等条件把资源以容器的形式分出去，不跟踪应用程序的执行状态，它是可插拔的，用户可以换成自己设计的调度器。应用程序管理器负责接收应用程序的提交、协商资源来启动 ApplicationMaster、监控它的运行并在失败时重启。"],
        ["p", "注意两个名字很像：Application**s Manager** 是 ResourceManager 里的一个部件，Application**Master** 是每个应用程序各有一个的独立组件。"],
        ["p", "部署时，ResourceManager 通常和 HDFS 的名称节点在同一台机器上；ApplicationMaster、NodeManager、容器和数据节点部署在一起，这样计算就在数据旁边。"]
      ] }],
      ["src", "8.3.2;8.3.3"],

      ["h2", "三、一个作业在 YARN 上怎样跑完"],
      ["fig", "yarn_flow"],
      ["ol", [
        "用户编写客户端应用程序，向 YARN **提交**，内容包括 ApplicationMaster 程序、启动它的命令、用户程序等。",
        "ResourceManager 接到请求，分配一个容器，并与该容器所在的 NodeManager 通信，在容器中**启动 ApplicationMaster**。",
        "ApplicationMaster 首先向 ResourceManager **注册**，这样用户可以通过 ResourceManager 查看应用程序的运行状态。",
        "ApplicationMaster 用**轮询**的方式，通过 RPC 协议向 ResourceManager **申请资源**。",
        "ResourceManager 以**容器**的形式分配资源；ApplicationMaster 拿到后，与容器所在的 NodeManager 通信，要求它启动任务。",
        "在容器中设置好运行环境，**启动任务**。",
        "各个任务向 ApplicationMaster **汇报状态和进度**，如果任务失败，ApplicationMaster 可以重新启动它。",
        "全部完成后，ApplicationMaster 向 ResourceManager **注销**并关闭自己。"]],
      ["p", "八步可以归成四段来记：**提交**（1）、**请来项目经理**（2、3）、**要资源并开工**（4、5、6）、**盯进度到收工**（7、8）。如果 ApplicationMaster 自己出了故障，由 ResourceManager 里的应用程序管理器重新启动它。"],
      ["src", "8.3.4"],

      ["h2", "四、YARN 好在哪里，目标是什么"],
      ["p", "和 MapReduce 1.0 相比，YARN 有三条优势，正好对应前面的缺陷。第一，**大大减少了中心服务的资源消耗**：ResourceManager 只管资源，最费力的任务调度和监控交给了每个作业自己的 ApplicationMaster，监控工作分散开了。第二，**支持多种计算框架**：MapReduce 1.0 既是计算框架又是资源管理框架，只能跑 MapReduce；YARN 只管资源，只要为某个框架写一个 ApplicationMaster，Spark、Storm 都能跑在它上面。第三，**资源管理更加高效**：以容器为单位按需分配，避免了槽的闲置浪费。"],
      ["p", "从 1.0 升级到 2.0 并不麻烦，客户端的大部分调用接口都保持兼容，原来的代码不用做大的改动。"],
      ["p", "YARN 的目标不止于修补缺陷。企业里往往同时需要离线批处理、交互式查询、流处理等多种框架，过去只能**「一个框架一个集群」**：有的集群忙不过来，有的闲着，资源利用率低；集群之间无法直接共享数据，要来回搬运；还要多个管理员分别维护。YARN 要实现的是**「一个集群多个框架」**：在一个集群上统一部署 YARN，上面运行 MapReduce、Spark、Storm、Tez 等各种框架，共享资源、共享底层存储，降低运维成本。"],
      ["src", "8.3.5;8.3.6"],

      ["h2", "五、Pig：少写代码"],
      ["p", "用 MapReduce 做一个「统计每个网址的访问量，再取前十名」，要写很多 Java 代码。**Pig** 提供一种类似 SQL 的脚本语言 **Pig Latin**，写几行就行：LOAD 读数据，GROUP、JOIN、FILTER 等语句处理数据，STORE 存结果。Pig 会**自动把脚本转换成 MapReduce 作业**来运行，还会自动优化。它解决的是 Hadoop **抽象层次低、需要手工编写大量代码**的问题。"],
      ["p", "在企业的数据分析系统里，Pig 通常负责**数据的提取、转换和加载（ETL）**：把各处收集来的数据加工好，再加载到数据仓库 Hive 里做分析。它和 MapReduce 一样面向批处理，如果只想从大数据集里查一小部分数据，仍然要扫描大部分数据，性能不会很好。"],
      ["src", "8.4.1"],

      ["h2", "六、Tez：把多个作业并成一个"],
      ["p", "一个稍复杂的查询往往要拆成好几个 MapReduce 作业，一个接一个地跑。每个作业结束都要把结果写进 HDFS，下一个再从 HDFS 读出来，来回读写很费时间；有些作业的 Map 阶段其实什么也没做，纯属多余。"],
      ["idea", "**Tez** 的办法是把 Map 和 Reduce **拆得更细**，变成输入、处理、排序、归并、输出这样的**元操作**，再根据需要自由组合，把原来的多个作业拼成**一个大的 DAG 作业**。DAG 是**有向无环图**：每个点是一个操作，箭头表示谁的结果交给谁，并且不会绕回来。看到了完整的图，就能去掉多余的 Map 阶段，中间结果也直接传给下一步，不用再写 HDFS。"],
      ["fig", "tez_dag"],
      ["p", "教材的例子是三张表连接后再分组统计：用 MapReduce 要 3 个作业，用 Tez 只要 1 个。Hortonworks 把 Tez 用在 Hive 的优化上，性能提升了约 **100 倍**。"],
      ["p", "Tez 运行在 YARN 之上，MapReduce、Hive、Pig 又可以运行在 Tez 之上。它和 Impala、Dremel 都想让查询变快，但思路不同：Impala、Dremel **抛弃了 MapReduce**，用类似并行数据库的查询引擎直接查；「Tez + Hive」**仍然采用 MapReduce 计算框架**，只是对作业之间的依赖关系做了裁剪和合并。"],
      ["src", "8.4.2"],

      ["h2", "七、Kafka：数据交换的枢纽"],
      ["p", "一家公司里可能同时有关系数据库、NoSQL 数据库、流计算系统、批处理系统、搜索系统，它们之间都要交换数据。如果两两之间都单独开发导入导出工具，每增加一个新系统，就要为它和所有旧系统各写一套，很快就乱成一团。"],
      ["p", "**Kafka** 是 LinkedIn 开发的一种**高吞吐量的分布式发布/订阅消息系统**：产生数据的一方把消息**发布**到 Kafka，需要数据的一方去**订阅**。所有系统都只和 Kafka 打交道，新系统加入时，只要写好和 Kafka 的接口就行。它因此常常扮演**数据交换枢纽**的角色，解决的是「缺乏统一的、高效的数据交换中介」的问题。"],
      ["fig", "kafka_hub"],
      ["p", "Kafka 有两点特别之处。一是**同时满足在线实时处理的低延迟和批量离线处理的高吞吐量**，多数消息系统只能顾一头。二是能**缓解生产和消费速率不同的问题**：线上数据来得又快又突然，直接写 HDFS 可能在高峰时写入失败，先写入 Kafka，再由 Kafka 慢慢导入 HDFS，就稳妥得多。"],
      ["src", "8.4.3"]
    ]
  },
  questions: {
    items: [
      { kind: "选择", q: "MapReduce 1.0 中，负责作业调度和资源管理的是（　）", options: ["NodeManager", "JobTracker", "NameNode", "TaskTracker"], ans: "B", explain: "JobTracker 大包大揽，TaskTracker 只执行任务。NodeManager 是 YARN 的组件。" },
      { kind: "选择", q: "在 YARN 中，负责整个系统资源管理和分配的是（　）", options: ["JobTracker", "NodeManager", "ApplicationMaster", "ResourceManager"], ans: "D", explain: "ResourceManager 全局一个，管资源；ApplicationMaster 每个应用一个，管任务。" },
      { kind: "选择", q: "在 YARN 中，负责一个应用程序内部任务调度、监控与容错的是（　）", options: ["ApplicationMaster", "资源调度器", "NodeManager", "ResourceManager"], ans: "A", explain: "它承担了原 JobTracker 的任务调度和监控功能，每个应用程序都有自己的一个。" },
      { kind: "选择", q: "YARN 中资源分配的单位是（　）", options: ["分片（Split）", "块（Block）", "槽（Slot）", "容器（Container）"], ans: "D", explain: "槽是 MapReduce 1.0 的单位，固定而且区分 Map 和 Reduce；容器按需封装 CPU、内存等资源，是动态的。" },
      { kind: "选择", q: "关于 YARN 和 MapReduce 2.0，说法正确的是（　）", options: ["YARN 是一个计算框架", "MapReduce 2.0 运行在 YARN 之上，是纯粹的计算框架", "MapReduce 2.0 自己负责资源管理", "YARN 上只能运行 MapReduce"], ans: "B", explain: "YARN 只管资源，MapReduce 2.0 只管计算。YARN 上还能运行 Spark、Storm、Tez 等。" },
      { kind: "选择", q: "MapReduce 1.0 存在的缺陷包括（　）", options: ["存在单点故障", "JobTracker 任务过重", "容易出现内存溢出", "资源划分不合理"], ans: "ABCD", explain: "这四条就是教材列出的全部缺陷。" },
      { kind: "选择", q: "Pig 主要解决的问题是（　）", options: ["资源利用率低", "缺乏数据交换中介", "抽象层次低，需要手工编写大量代码", "单点故障"], ans: "C", explain: "Pig 用简单的 Pig Latin 脚本自动生成 MapReduce 作业。" },
      { kind: "选择", q: "支持 DAG 作业、把多个 MapReduce 作业合并成一个大作业的计算框架是（　）", options: ["Tez", "Oozie", "Kafka", "Sqoop"], ans: "A", explain: "Tez 把 Map 和 Reduce 拆成元操作，重新组合成一个大的 DAG 作业，减少不必要的操作和 HDFS 读写。" },
      { kind: "选择", q: "Kafka 是一种（　）", options: ["数据仓库工具", "资源管理框架", "分布式文件系统", "分布式发布/订阅消息系统"], ans: "D", explain: "它由 LinkedIn 开发，常作为企业大数据平台的数据交换枢纽。" },
      { kind: "选择", q: "ApplicationMaster 向 ResourceManager 申请资源采用的方式是（　）", options: ["广播", "中断", "轮询", "心跳触发"], ans: "C", explain: "教材写明：采用轮询的方式，通过 RPC 协议申请资源。" },
      { kind: "选择", q: "下列关于 Tez 与 Impala 的说法，正确的是（　）", options: ["Tez 是一种消息系统", "Tez + Hive 仍采用 MapReduce 计算框架，但对作业依赖进行了裁剪合并", "两者都抛弃了 MapReduce 计算框架", "Impala 把 SQL 翻译成 MapReduce 程序"], ans: "B", explain: "Impala、Dremel 抛弃 MapReduce，用类似并行数据库的查询引擎；Tez 是在 MapReduce 的框架内做优化。" },
      { kind: "判断", q: "在 YARN 中，每个应用程序都有一个与之对应的 ApplicationMaster。", ans: true, explain: "正因如此，监控任务才能分散开，不再集中在一个节点上。" },
      { kind: "判断", q: "NodeManager 负责管理每个 Map 任务和 Reduce 任务自身的状态。", ans: false, explain: "NodeManager 只管理容器，不管理任务自身的状态，任务状态由 ApplicationMaster 掌握。" },
      { kind: "判断", q: "MapReduce 1.0 中，当 Map 槽用完时，可以临时使用空闲的 Reduce 槽来运行 Map 任务。", ans: false, explain: "两种槽不能互相借用，所以会造成资源浪费。" },
      { kind: "判断", q: "YARN 的目标是实现「一个集群多个框架」。", ans: true, explain: "在一个集群上统一部署 YARN，之上运行多种计算框架，共享资源和底层存储。" },
      { kind: "填空", q: "YARN 的三个组件是[[ResourceManager]]、[[ApplicationMaster]]和[[NodeManager]]。" },
      { kind: "填空", q: "YARN 设计的基本思路是「[[放权]]」，把原 JobTracker 的三大功能[[资源管理]]、[[任务调度]]和[[任务监控]]拆分开。" },
      { kind: "填空", q: "ResourceManager 包含两个组件：[[资源调度器]]和[[应用程序管理器]]。" },
      { kind: "填空", q: "Tez 中的 DAG 指的是[[有向无环图]]；Pig 使用的脚本语言叫[[Pig Latin]]。" },
      { kind: "简答", origin: "课后习题", q: "请阐述 MapReduce 1.0 体系结构中存在的问题。",
        points: ["单点故障", "JobTracker 大包大揽，任务过重", "容易内存溢出", "资源划分不合理（槽）"],
        answer: "第一，存在单点故障：系统中只有一个 JobTracker 负责所有作业的调度，它出现故障会导致系统不可用。第二，JobTracker「大包大揽」导致任务过重：它既负责作业的调度和失败恢复，又负责资源的管理和分配，作业很多时内存开销巨大，也增加了失败的风险，业内总结其支持的主机数上限为 4000 个。第三，容易出现内存溢出：TaskTracker 端的资源分配只考虑任务的个数，不考虑任务实际使用的 CPU 和内存，两个内存消耗大的任务分到同一个 TaskTracker 上，就容易溢出。第四，资源划分不合理：资源被强制等量划分成多个槽，又分为 Map 槽和 Reduce 槽，彼此不能共用，当只有一种任务时，会造成资源浪费。",
        explain: "前两条说的是 JobTracker 这一个节点，后两条说的是资源怎么分。" },
      { kind: "简答", origin: "课后习题", q: "请描述 YARN 架构中各组件的功能。",
        points: ["ResourceManager：全局资源管理，启动/监控 AM，监控 NM", "ApplicationMaster：为应用申请资源，任务调度、监控与容错", "NodeManager：单个节点的资源管理，执行 RM 和 AM 的命令"],
        answer: "ResourceManager 负责整个系统的资源管理和分配：处理客户端请求，启动和监控 ApplicationMaster，监控 NodeManager，进行资源分配与调度。它包括资源调度器和应用程序管理器两个组件。\n\nApplicationMaster 负责单个应用程序：为应用程序申请资源，并把资源分配给内部的各个任务；与 NodeManager 通信来启动和停止任务；监控所有任务的执行状态和进度，在任务失败时重新申请资源并重启任务；定时向 ResourceManager 发送心跳；作业完成时向 ResourceManager 注销。\n\nNodeManager 是每个节点上的代理，负责单个节点上的资源管理：管理容器的生命周期，监控每个容器的资源使用情况，跟踪节点的健康状况，以心跳方式与 ResourceManager 保持通信，处理来自 ResourceManager 和 ApplicationMaster 的命令。",
        explain: "三者的范围分别是：整个集群、一个应用、一台机器。先写范围，再写职责。" },
      { kind: "简答", origin: "课后习题", q: "请描述在 YARN 框架中执行一个 MapReduce 程序时，从提交到完成需要经历的具体步骤。",
        points: ["提交应用程序", "RM 分配容器，启动 AM", "AM 向 RM 注册", "AM 轮询申请资源", "RM 分配容器，AM 联系 NM 启动任务", "容器中启动任务", "任务向 AM 汇报状态", "完成后 AM 注销并关闭"],
        answer: "（1）用户编写客户端应用程序，向 YARN 提交，内容包括 ApplicationMaster 程序、启动 ApplicationMaster 的命令、用户程序等。（2）ResourceManager 接收请求，为应用程序分配一个容器，并与该容器所在的 NodeManager 通信，在该容器中启动一个 ApplicationMaster。（3）ApplicationMaster 被创建后首先向 ResourceManager 注册，使用户可以通过 ResourceManager 查看应用程序的运行状态。（4）ApplicationMaster 采用轮询的方式，通过 RPC 协议向 ResourceManager 申请资源。（5）ResourceManager 以容器的形式分配资源，ApplicationMaster 申请到资源后，与该容器所在的 NodeManager 通信，要求它启动任务。（6）ApplicationMaster 为任务设置好运行环境，把启动命令写到脚本中，在容器中运行该脚本来启动任务。（7）各个任务通过 RPC 协议向 ApplicationMaster 汇报自己的状态和进度，任务失败时可以重新启动。（8）应用程序运行完成后，ApplicationMaster 向 ResourceManager 注销并关闭自己。",
        explain: "主线是 ApplicationMaster 的一生：被启动、注册、要资源、派任务、盯进度、注销。" },
      { kind: "简答", origin: "课后习题", q: "请对 YARN 和 MapReduce 1.0 框架进行优劣势对比分析。",
        points: ["中心节点负担：JobTracker 三项全包 vs RM 只管资源", "支持的框架：只支持 MapReduce vs 多种计算框架", "资源单位：槽 vs 容器"],
        answer: "第一，中心服务的资源消耗。MapReduce 1.0 的 JobTracker 同时承担资源管理、任务调度和任务监控三大功能，负担很重；YARN 的 ResourceManager 只负责资源管理，任务调度和监控交给每个作业各自的 ApplicationMaster，监控任务分布化。第二，对计算框架的支持。MapReduce 1.0 既是计算框架又是资源管理调度框架，只支持 MapReduce 编程模型；YARN 是纯粹的资源管理调度框架，只要编写相应的 ApplicationMaster，就可以运行 MapReduce、Spark、Storm 等不同的计算框架。第三，资源管理的效率。MapReduce 1.0 以槽为单位，Map 槽和 Reduce 槽不能共用，容易闲置浪费；YARN 以容器为单位进行动态分配，大大提高了资源利用率。\n\n此外，YARN 对客户端保持兼容，原有代码不需要大的改动即可运行。",
        explain: "三个比较点：中心累不累、能跑什么、资源怎么分。" },
      { kind: "简答", origin: "课后习题", q: "请分别描述 Pig、Tez 和 Kafka 的功能。",
        points: ["Pig：类 SQL 脚本自动转 MapReduce，解决抽象层次低", "Tez：DAG 计算框架，合并多个作业，减少重复操作", "Kafka：分布式发布订阅消息系统，数据交换枢纽"],
        answer: "Pig 是处理大规模数据的脚本语言和运行环境，提供类似 SQL 的 Pig Latin，用户只需编写几条简单的语句，系统会自动转换为 MapReduce 作业并进行优化，解决了 Hadoop 抽象层次低、需要手工编写大量代码的问题，常用于数据的提取、转换和加载。\n\nTez 是支持 DAG 作业的计算框架，直接源于 MapReduce。它把 Map 和 Reduce 操作拆分成更细的元操作，重新组合成一个大的 DAG 作业，去除多余的 Map 阶段，减少对 HDFS 的读写，解决了不同 MapReduce 任务之间存在重复操作、效率低的问题。\n\nKafka 是一种高吞吐量的分布式发布/订阅消息系统，能同时满足在线实时处理和批量离线处理。它一般作为企业大数据平台的数据交换枢纽，各类分布式系统统一接入 Kafka，实现与 Hadoop 各组件之间不同类型数据的实时高效交换，还能缓解数据生产和消费速率不同的问题。",
        explain: "每个写两句：是什么，解决了 Hadoop 的哪个问题。" }
    ]
  },
  cheatsheet: {
    oneliner: "JobTracker 一人三职太累，YARN 放权：RM 管资源，AM 管任务，NM 管单机。",
    terms: [
      { term: "1.0 四条缺陷", def: "单点故障；JobTracker 过重（上限 4000 台）；易内存溢出；槽划分不合理。" },
      { term: "RM / AM / NM", def: "整个集群一个，管资源 / 每个应用一个，管任务 / 每台机器一个，管容器。" },
      { term: "容器 / 槽", def: "按需动态分配，不分 Map 和 Reduce / 固定等量，两种槽不能互借。" },
      { term: "八步", def: "提交 → 启动 AM → 注册 → 轮询申请 → 分配容器 → 启动任务 → 汇报 → 注销。" },
      { term: "目标", def: "从「一个框架一个集群」到「一个集群多个框架」。" },
      { term: "Pig", def: "Pig Latin 脚本 → 自动转 MapReduce；常用于 ETL。" },
      { term: "Tez", def: "拆成元操作，拼成一个 DAG 作业；仍属 MapReduce 体系。" },
      { term: "Kafka", def: "分布式发布订阅消息系统；数据交换枢纽；实时和离线都能满足。" }
    ],
    traps: ["YARN 不是计算框架。", "Applications Manager（RM 的部件）和 ApplicationMaster（每个应用一个）不是一回事。", "NodeManager 管容器，不管任务状态。", "Impala 抛弃了 MapReduce，Tez 没有。"]
  }
};
