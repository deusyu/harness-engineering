import { editionOf, originalFile } from './editions.mjs'

// 构建纯文本副本和校验静态页面时共用。交互组件仍由主题按需加载。
export const inlineLabs = [
  {
    route: 'concepts/01-repo-as-source-of-truth', id: 'handoff-lab', component: 'HandoffLab',
    question: '换个智能体，规则还在吗？',
    description: '把计数规则写进文档，从 AGENTS.md 链接到它，再模拟一次新会话，看看接手者能否找到约定。',
    en: {
      question: 'Can a new agent find the rule?',
      description: 'Write down the counting rule, link to it from AGENTS.md, then start a fresh session. See what the next agent can find.',
    },
    ja: {
      question: '別のエージェントにもルールは伝わる？',
      description: '数え方のルールを文書に残し、AGENTS.md からリンクを張る。新しいセッションで、次のエージェントがルールを見つけられるか試してみよう。',
    },
    ko: {
      question: '새 에이전트도 규칙을 찾을 수 있을까?',
      description: '줄을 세는 규칙을 문서에 적고 AGENTS.md에 링크를 추가해 보자. 새 세션에서 다음 에이전트가 규칙을 찾을 수 있는지 확인한다.',
    },
  },
  {
    route: 'concepts/02-mechanical-enforcement', id: 'rein-lab', component: 'ReinLab',
    question: '怎样让文字不再压线？',
    description: '调整缰绳图的文字位置，再设置间距和边界检查，观察智能体如何根据反馈修正下一次改稿。',
    en: {
      question: 'How do you keep a label clear of a curve?',
      description: 'Move the label, then set a minimum gap and check the canvas bounds. See how the agent uses that feedback to fix the next draft.',
    },
    ja: {
      question: '文字が曲線と重ならないようにするには？',
      description: '図のラベルを動かし、最小間隔と領域外へのはみ出しをチェックする。結果を受け取ったエージェントが次の案をどう直すか見てみよう。',
    },
    ko: {
      question: '글자가 곡선과 겹치지 않게 하려면?',
      description: '그림의 글자를 옮기고 최소 간격과 경계 검사를 설정해 보자. 에이전트가 검사 결과를 보고 다음 시안을 어떻게 고치는지 확인한다.',
    },
  },
  {
    route: 'concepts/03-entropy-and-garbage-collection', id: 'cleanup-lab', component: 'CleanupLab',
    question: '周五再清理，来得及吗？',
    description: '把周五的清理分到前几天，观察旧代码被照抄时，为什么同样的清理次数会留下不同的积压。',
    en: {
      question: 'Can cleanup wait until Friday?',
      description: 'Move some of Friday’s cleanup to earlier in the week. When agents copy old patterns, the same amount of cleanup can leave a different backlog.',
    },
    ja: {
      question: '金曜にまとめて直せば間に合う？',
      description: '金曜の作業を月曜から木曜に振り分ける。古い書き方がまねされると、直す回数が同じでも積み残しに差が出る理由を確かめよう。',
    },
    ko: {
      question: '금요일에 한꺼번에 정리해도 될까?',
      description: '금요일에 할 일을 며칠 앞당겨 보자. 에이전트가 기존 코드를 따라 쓸 때 같은 횟수만큼 정리해도 밀린 작업량이 왜 달라지는지 살펴본다.',
    },
  },
  {
    route: 'concepts/04-agent-readability', id: 'startup-lab', component: 'StartupLab',
    question: '启动慢了 140 毫秒，先改哪里？',
    description: '给两次同样耗时的启动提速。打开分段耗时，找出每次启动最值得优化的环节。',
    en: {
      question: 'Startup is 140 ms over target. What would you fix first?',
      description: 'Two startups take the same total time. Reveal the timing for each phase and find where an optimization would help most in each run.',
    },
    ja: {
      question: '起動が目標より 140 ミリ秒遅い。どこから直す？',
      description: '起動にかかった時間が同じでも、どこで時間を使ったかは違う。工程別の内訳を開き、それぞれで最も効果の大きい改善箇所を探そう。',
    },
    ko: {
      question: '시작 시간이 목표보다 140ms 길다면 어디부터 고칠까?',
      description: '시작에 걸린 시간이 같은 두 사례를 비교한다. 단계별 소요 시간을 열어 각각 어느 단계를 줄여야 효과가 가장 큰지 찾아보자.',
    },
  },
  {
    route: 'concepts/05-throughput-changes-merge', id: 'merge-lab', component: 'MergeLab',
    question: '每次合并，都值得等人审吗？',
    description: '改变提交间隔，比较逐个审查和只审重点的累计等待，再算上一次返工的代价。',
    en: {
      question: 'Should every merge wait for human review?',
      description: 'Change how often submissions arrive. Compare total wait times for reviewing every change and reviewing only key changes, then add the cost of one round of rework.',
    },
    ja: {
      question: 'マージのたびに人のレビューを待つ？',
      description: '提出間隔を変え、全件をレビューする場合と重要な変更だけを見る場合の待ち時間の合計を比べよう。手戻りが一度起きたらどうなるだろう。',
    },
    ko: {
      question: '병합할 때마다 사람의 리뷰를 기다려야 할까?',
      description: '제출 간격을 바꾸고, 모든 변경을 검토할 때와 중요한 변경만 검토할 때의 누적 대기 시간을 비교해 보자. 한 번의 재작업에 드는 시간도 더해 본다.',
    },
  },
  {
    route: 'feedback/2026-04-14-translation-as-harness', id: 'glossary-lab', component: 'GlossaryLab',
    question: '术语统一了，意思就对了吗？',
    description: '用术语表统一两份译稿，再按译文模拟一次重试，找出术语检查发现不了的语义偏差。',
    en: {
      question: 'Do consistent terms guarantee the right meaning?',
      description: 'Apply one glossary to two drafts, then simulate a retry. Find a change in meaning that a terminology check misses.',
    },
    ja: {
      question: '訳語がそろえば意味も正しい？',
      description: '用語集で二つの訳文の表記をそろえ、訳文に従って再試行してみよう。用語のチェックだけでは見つからない意味のずれを探す。',
    },
    ko: {
      question: '용어를 통일하면 뜻도 맞을까?',
      description: '용어집으로 두 번역문의 표현을 통일한 뒤 번역문에 따라 재시도를 해 보자. 용어 검사로는 잡을 수 없는 의미 차이를 찾아본다.',
    },
  },
  {
    route: 'thinking/evaluation-elephant-in-the-room', id: 'evaluation-lab', component: 'EvaluationLab',
    question: '测试全过了，这算几行？',
    description: '去掉末尾的换行符，比较两个计数器的结果，再切换验收标准，看看哪种实现符合预期。',
    en: {
      question: 'All tests pass. How many lines are there?',
      description: 'Remove the final newline and compare two counters. Change the acceptance criterion to see which implementation meets it.',
    },
    ja: {
      question: 'テストは全件合格。何行と数える？',
      description: '末尾の改行を消し、二つのカウンターの結果を比べる。受け入れ基準を切り替えて、どちらの実装が条件を満たすか確かめよう。',
    },
    ko: {
      question: '테스트는 다 통과했다. 몇 줄로 셀까?',
      description: '마지막 줄바꿈을 지우고 두 구현이 센 줄 수를 비교해 보자. 인수 기준을 바꾸면서 어느 구현이 기대에 맞는지 확인한다.',
    },
  },
  {
    route: 'thinking/subagent-is-child-runtime', id: 'delegation-lab', component: 'DelegationLab',
    question: '只说「偏了」，你能复查吗？',
    description: '模拟委派一次手机页面复查，选择子智能体可用的工具和已知的目标，再比较三种回传内容。',
    en: {
      question: 'Can you verify a report that just says “it’s off”?',
      description: 'Delegate a mobile layout check. Choose the tools and target the subagent gets, then compare three ways of reporting back.',
    },
    ja: {
      question: '「ずれていた」だけで再確認できる？',
      description: 'スマホ表示の再確認をサブエージェントに任せる。使えるツールと伝える目標を選び、三つの報告を比べてみよう。',
    },
    ko: {
      question: '‘어긋났다’는 말만으로 확인할 수 있을까?',
      description: '모바일 화면 점검을 하위 에이전트에게 맡겨 보자. 사용할 도구와 전달할 목표를 고르고 세 가지 보고 방식을 비교한다.',
    },
  },
]

export const labLabels = {
  root: { title: '随文实验', try: '动手试试', duration: '约 30 秒', open: '展开', close: '收起', reset: '重置', resume: '继续阅读' },
  en: { title: 'Lab', try: 'Try it', duration: 'About 30 sec', open: 'Open', close: 'Close', reset: 'Reset', resume: 'Keep reading' },
  ja: { title: '実験', try: '試してみよう', duration: '約30秒', open: '開く', close: '閉じる', reset: 'リセット', resume: '続きを読む' },
  ko: { title: '실습', try: '직접 해 보기', duration: '약 30초', open: '열기', close: '닫기', reset: '초기화', resume: '계속 읽기' },
}

export function labFor(file) {
  const path = originalFile(file).replace(/\.(?:html|md)$/, '')
  const lab = inlineLabs.find(item => item.route === path)
  if (!lab) return
  const locale = editionOf(file)
  const { question, description } = locale === 'root' ? lab : lab[locale]
  return { component: lab.component, id: lab.id, route: file.replace(/\.(?:html|md)$/, ''), question, description }
}
