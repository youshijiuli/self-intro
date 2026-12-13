/* ============================================================
   全站内容唯一来源 — 中英两套并行，改字只动这个文件
   改化名：搜索 nameZh / nameEn；改邮箱：搜索 mysticat2001
   ============================================================ */

/* 身份信息（第 6–11 行） */
export const identity = {
  nameZh: '艾德里安·雷恩',
  nameEn: 'Adrian Wren',
  monogram: 'AW',
  email: 'mysticat2001@163.com',
};

const mailto = (subject, body) =>
  `mailto:${identity.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const content = {
  en: {
    meta: {
      title: 'Adrian Wren — Notes, Tools & Work',
      description:
        'Personal notes, small browser tools, and a static site built to stay readable.',
      ogTitle: 'Adrian Wren — Notes, Tools & Work',
      ogDescription:
        'Notes, small tools and a bilingual static site. No backend, no tracking.',
      skip: 'Skip to content',
      langLabel: 'Language',
    },
    hero: {
      name: 'Adrian Wren',
      headline: 'Things I make, and things I write.',
      subline: 'Writing · small tools · careful work',
      requestCV: 'Request CV',
      contact: 'Contact',
      cvSubject: 'Request CV',
      cvBody:
        "Hello, I'm Adrian Wren. Happy to share a short CV and talk about the work listed on this site.",
      figureLabel:
        'Abstract line figure: a coordinate grid with a converging curve.',
    },
    about: {
      title: 'About',
      alt: '关于',
      paragraphs: [
        'I keep a small set of things here: short notes, a few tools, and records of work I can show without overexplaining. Most of my time goes into reading, writing, and turning an idea into something that runs.',
        'I like plain structures. A page that loads fast, text that says what it means, and a tool whose result can be checked by someone else. When something is unclear, I write it down first and fix the wording before fixing the code. That order saves time later.',
        'I am collecting work that stays useful after a year: notes that still read correctly, tools that still run, and a way to be reached without a platform in between. This site is where those pieces live.',
      ],
    },
    focus: {
      title: 'Focus',
      alt: '关注方向',
      items: [
        {
          title: 'Writing & notes',
          desc: 'Short pieces that state one thing clearly and stay correct later.',
        },
        {
          title: 'Small tools',
          desc: 'Browser-only utilities with visible inputs and checkable outputs.',
        },
        {
          title: 'Reading & structure',
          desc: 'Keeping a plain record of what was read and what it changed.',
        },
        {
          title: 'How I work',
          desc: 'Versioned files, reproducible steps, and fewer moving parts.',
        },
      ],
    },
    demo: {
      title: 'Live Demo',
      alt: '交互演示',
      lead: 'A small text-rhythm tool: it reads a fixed sample passage on this page and draws three views of it.',
      params: {
        sentences: 'Sentences N',
        maxLen: 'Max sentence length',
        bins: 'Histogram bins',
      },
      charts: {
        sequence: 'Sentence length, in reading order',
        histogram: 'Sentence length distribution',
        convergence: 'Running mean and ±1.96 · SE band vs. N',
      },
      results: {
        mean: 'Mean length',
        se: 'Standard error',
        ci: '95% interval',
        total: 'Characters',
      },
      footnotes: [
        'Input: a fixed sample passage stored in content.js; sentences are split on punctuation, and length is the number of non-space characters.',
        'The running mean uses the first N qualifying sentences; the ±1.96 · SE band divides the sample standard deviation by √N.',
        'Averaging converges like O(1/√N): four times as many sentences halve the standard error.',
        'The first chart shows order, the histogram shows spread, and the band shows how much of the mean is sampling noise.',
        'No network calls, no stored input, no randomness: the same settings always draw the same three charts.',
      ],
      /* demo 的固定输入文本（每行一句，按标点切句） */
      sampleText: `I keep this page short on purpose.
A name, a line about what I do, and a few things I made.
The rest is notes.
I write when a thought survives a second reading.
Short sentences are easier to check later.
A note that still reads correctly after a year is worth keeping.
Tools come second.
I like a tool whose input is visible and whose output can be checked.
No account, no upload, no service behind it.
The page should open on a slow connection.
The page should open without asking for anything.
Fonts can wait.
Scripts can wait.
The words should not wait.
I keep the structure plain.
One file holds the sentences.
Two languages sit side by side.
Switching languages does not reload the page.
The address stays the same.
The year is enough for a date.
I do not keep a feed here.
I do not count visits.
I do not add a badge.
Reading is part of the work.
I copy down a line when it changes how I see a problem.
Then I write what changed.
Most of the writing is short.
Some of it is a list.
Some of it is a description of a mistake.
A mistake written down is cheaper the second time.
Small tools are the other half.
A tool should do one thing.
A tool should show its inputs.
A tool should redraw when an input moves.
A tool should not need a library bigger than itself.
Three charts are enough to describe a piece of writing.
One shows order.
One shows spread.
One shows how an average settles.
The numbers on the page are real.
They come from the text on the page.
Nothing is fetched.
Nothing is stored.
The same settings give the same picture.
That makes the result easy to check.
I would rather ship a small thing that runs.
The site is a folder of static files.
It can be hosted anywhere.
It will still work in a year.
If something here is useful, a short email is enough.`,
    },
    projects: {
      title: 'Selected Projects',
      alt: '项目选录',
      items: [
        {
          code: 'Site-Kit / 01',
          problem: 'Keep a personal page fast, bilingual, and editable from one file.',
          tags: ['HTML', 'CSS', 'JavaScript', 'Vite'],
          result:
            'One content file drives both languages; the built site is a folder of static files.',
        },
        {
          code: 'Rhythm-View / 02',
          problem: 'Show how a piece of writing is paced, without a chart library.',
          tags: ['Canvas', 'JavaScript', 'Static'],
          result:
            'Three views redraw in place under 60ms throttling; no network requests at runtime.',
        },
        {
          code: 'Note-Index / 03',
          problem: 'Make short notes findable without a CMS or a database.',
          tags: ['Markdown', 'Plain text', 'Static'],
          result:
            'Entries are plain text with a year; nothing to log in to and nothing to maintain.',
        },
      ],
    },
    notes: {
      title: 'Notes',
      alt: '笔记',
      items: [
        {
          title: 'Why one content file',
          summary: 'Keeping every sentence of a site in a place you can actually edit.',
          year: '2026',
        },
        {
          title: 'A page that loads without asking',
          summary: 'Fonts, scripts, and the order in which a browser is allowed to wait.',
          year: '2026',
        },
        {
          title: 'Drawing charts by hand',
          summary: 'What a few Canvas calls give you when a library would be larger.',
          year: '2025',
        },
        {
          title: 'Notes that survive a year',
          summary: 'Dating a piece of writing and leaving its claims checkable.',
          year: '2025',
        },
      ],
    },
    contact: {
      title: 'Contact',
      alt: '联系',
      cta: 'A short email is the simplest way to reach me.',
      emailLabel: 'Email',
      requestCV: 'Request CV',
      cvSubject: 'Request CV',
      cvBody:
        "Hello, I'm Adrian Wren. I would like to request your CV and talk about the work listed on your site.",
    },
    footer: {
      updated: 'Last updated 2026.',
      signature: 'Adrian Wren',
      note: 'Built as a static site. No backend, no tracking.',
    },
    requestCVLink: mailto(
      'Request CV',
      "Hello, I'm Adrian Wren. Happy to share a short CV and talk about the work listed on this site."
    ),
  },

  zh: {
    meta: {
      title: '艾德里安·雷恩 — 笔记、工具与工作记录',
      description:
        '个人笔记、浏览器里的小工具，以及一个保持可读的静态站点。写给想了解我做什么的人。',
      ogTitle: '艾德里安·雷恩 — 笔记、工具与工作记录',
      ogDescription:
        '笔记、小工具与中英双语的静态站点。无后端，无追踪。',
      skip: '跳到正文',
      langLabel: '语言',
    },
    hero: {
      name: '艾德里安·雷恩',
      headline: '我做的东西，和我写下的东西。',
      subline: '写作 · 小工具 · 把事情做清楚',
      requestCV: '请求简历',
      contact: '联系',
      cvSubject: 'Request CV',
      cvBody:
        '你好，我是艾德里安·雷恩。乐意提供一份简短简历，并聊聊站点上列出的工作。',
      figureLabel: '抽象细线图形：坐标网格与一条收敛曲线。',
    },
    about: {
      title: '关于',
      alt: 'About',
      paragraphs: [
        '这里放的东西不多：几篇短笔记、几个小工具，以及一些不必多解释就能看明白的工作记录。大部分时间花在读、写，和把一个想法变成能跑起来的东西上。',
        '我喜欢朴素的结构：加载快的页面、把话说准的文字、结果能被别人复核的工具。一件事没想清楚时，我先把它写下来，先改措辞，再改代码。按这个顺序做，后面省时间。',
        '我在攒那些一年后仍然有用的东西：读起来依旧成立的笔记、还能跑的工具，以及不经过任何平台就能联系到我的方式。这个站点就是放这些的地方。',
      ],
    },
    focus: {
      title: '关注方向',
      alt: 'Focus',
      items: [
        {
          title: '写作与笔记',
          desc: '短篇幅，一次说清一件事，过一年再看仍然成立。',
        },
        {
          title: '小工具',
          desc: '只在浏览器里跑，输入看得见，结果可复核。',
        },
        {
          title: '阅读与整理',
          desc: '把读过什么、改变了什么，用朴素的方式记下来。',
        },
        {
          title: '做事方式',
          desc: '有版本的文件、可复现的步骤，尽量少的中间层。',
        },
      ],
    },
    demo: {
      title: '交互演示',
      alt: 'Live Demo',
      lead: '一个文字节奏小工具：读取站内一段固定样本文字，画出三种视图。',
      params: {
        sentences: '句子数 N',
        maxLen: '句长上限',
        bins: '直方分箱数',
      },
      charts: {
        sequence: '按阅读顺序的句长',
        histogram: '句长分布',
        convergence: '累计均值与 ±1.96 · SE 置信带 对 N',
      },
      results: {
        mean: '平均句长',
        se: '标准误',
        ci: '95% 区间',
        total: '字符数',
      },
      footnotes: [
        '输入是 content.js 里的一段固定样本文字；按标点切句，句长按非空字符数计算。',
        '累计均值取前 N 条符合条件的句子；±1.96 · SE 置信带由样本标准差除以 √N 得到。',
        '均值收敛速度是 O(1/√N)：句子数翻 4 倍，标准误减半。',
        '第一张图看顺序，直方图看展布，置信带看均值里有多少是采样波动。',
        '没有网络请求、不保存输入、不使用随机数；同样的设置总是得到同样的三张图。',
      ],
      sampleText: `我把这个页面留得很短。
一个名字，一句说明，几件做过的东西。
剩下的都是笔记。
一个想法经得起第二遍读，我才写下来。
短句子过一段时间更容易核对。
一年后读起来仍然成立的笔记，才值得留着。
工具排在后面。
我喜欢输入看得见、结果能被复核的工具。
不用登录，不用上传，背后也没有服务。
页面应该在网络慢的时候也能打开。
页面不应该先要些什么。
字体可以等。
脚本可以等。
文字不该等。
结构我尽量保持朴素。
所有句子放在一个文件里。
两种语言并排放着。
切换语言不刷新页面。
地址也不会变。
日期写到年份就够了。
这里没有信息流。
我不统计访问量。
也不挂徽章。
阅读是工作的一部分。
一句话改变了我的看法，我就抄下来。
然后再写清楚它改变了什么。
写下来的东西大多很短。
有些是一份清单。
有些是一次错误的描述。
写下来的错误，第二次就便宜了。
小工具是另一半。
一个工具只做一件事。
一个工具要把输入摆出来。
输入一动，图就该跟着重画。
工具不该比它要用的库还小不下去。
三张图足够描述一段文字。
一张看顺序。
一张看展布。
一张看均值怎么稳定下来。
页面上的数字是真的。
它们来自页面上的文字。
不取任何外部数据。
不保存任何输入。
同样的设置给出同样的图。
这样结果很容易被复核。
我更愿意交付一个能跑的小东西。
站点就是一文件夹静态文件。
放在哪里都能托管。
一年以后它还能用。
如果这里有什么对你有用，一封短邮件就够了。`,
    },
    projects: {
      title: '项目选录',
      alt: 'Selected Projects',
      items: [
        {
          code: 'Site-Kit / 01',
          problem: '让个人页面保持快速、双语，并且只改一个文件就能更新。',
          tags: ['HTML', 'CSS', 'JavaScript', 'Vite'],
          result: '一个内容文件驱动两种语言；构建产物就是一文件夹静态文件。',
        },
        {
          code: 'Rhythm-View / 02',
          problem: '不引图表库，也能看出一段文字的节奏。',
          tags: ['Canvas', 'JavaScript', '静态'],
          result: '三张图在 60ms 节流下原地重绘；运行时没有网络请求。',
        },
        {
          code: 'Note-Index / 03',
          problem: '不靠 CMS 和数据库，让短笔记也能被找到。',
          tags: ['Markdown', '纯文本', '静态'],
          result: '条目是带年份的纯文本，无需登录，也无需维护。',
        },
      ],
    },
    notes: {
      title: '笔记',
      alt: 'Notes',
      items: [
        {
          title: '为什么只留一个内容文件',
          summary: '把站点上的每句话放在一个真的改得动的地方。',
          year: '2026',
        },
        {
          title: '不让浏览器等待的页面',
          summary: '字体、脚本，以及允许浏览器按什么顺序等待。',
          year: '2026',
        },
        {
          title: '手写图表',
          summary: '当引入一个库反而更大时，几次 Canvas 调用能给出什么。',
          year: '2025',
        },
        {
          title: '一年后还成立的笔记',
          summary: '给文字标上年份，并让里面的说法可以被核对。',
          year: '2025',
        },
      ],
    },
    contact: {
      title: '联系',
      alt: 'Contact',
      cta: '一封短邮件是联系我最简单的方式。',
      emailLabel: '邮箱',
      requestCV: '请求简历',
      cvSubject: 'Request CV',
      cvBody: '你好，我是艾德里安·雷恩，希望索取简历并聊聊站点上列出的工作。',
    },
    footer: {
      updated: '最后更新 2026。',
      signature: '艾德里安·雷恩',
      note: '纯静态站点，无后端、无追踪。',
    },
    requestCVLink: mailto(
      'Request CV',
      '你好，我是艾德里安·雷恩。乐意提供一份简短简历，并聊聊站点上列出的工作。'
    ),
  },
};
