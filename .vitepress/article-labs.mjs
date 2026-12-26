// 构建纯文本副本和校验静态页面时共用。交互组件仍由主题按需加载。
export const inlineLabs = [
  {
    route: 'concepts/01-repo-as-source-of-truth', id: 'handoff-lab', component: 'HandoffLab',
    question: '换个智能体，规则还在吗？',
    description: '把计数规则写进文档，从 AGENTS.md 链接到它，再模拟一次新会话，看看接手者能否找到约定。',
  },
  {
    route: 'concepts/02-mechanical-enforcement', id: 'rein-lab', component: 'ReinLab',
    question: '怎样让文字不再压线？',
    description: '调整缰绳图的文字位置，再设置间距和边界检查，观察智能体如何根据反馈修正下一次改稿。',
  },
  {
    route: 'concepts/03-entropy-and-garbage-collection', id: 'cleanup-lab', component: 'CleanupLab',
    question: '周五再清理，来得及吗？',
    description: '把周五的清理分到前几天，观察旧代码被照抄时，为什么同样的清理次数会留下不同的积压。',
  },
  {
    route: 'concepts/04-agent-readability', id: 'startup-lab', component: 'StartupLab',
    question: '启动慢了 140 毫秒，先改哪里？',
    description: '给两次同样耗时的启动提速。打开分段耗时，找出每次启动最值得优化的环节。',
  },
  {
    route: 'concepts/05-throughput-changes-merge', id: 'merge-lab', component: 'MergeLab',
    question: '每次合并，都值得等人审吗？',
    description: '改变提交间隔，比较逐个审查和只审重点的累计等待，再算上一次返工的代价。',
  },
  {
    route: 'feedback/2026-04-14-translation-as-harness', id: 'glossary-lab', component: 'GlossaryLab',
    question: '术语统一了，意思就对了吗？',
    description: '用术语表统一两份译稿，再按译文模拟一次重试，找出术语检查发现不了的语义偏差。',
  },
  {
    route: 'thinking/evaluation-elephant-in-the-room', id: 'evaluation-lab', component: 'EvaluationLab',
    question: '测试全过了，这算几行？',
    description: '去掉末尾的换行符，比较两个计数器的结果，再切换验收标准，看看哪种实现符合预期。',
  },
  {
    route: 'thinking/subagent-is-child-runtime', id: 'delegation-lab', component: 'DelegationLab',
    question: '只说「偏了」，你能复查吗？',
    description: '模拟委派一次手机页面复查，选择子智能体可用的工具和已知的目标，再比较三种回传内容。',
  },
]
