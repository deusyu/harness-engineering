---
description: "A subagent starts with a tool call. Its parent must decide which resources and context to share, what evidence to ask for, and how to use the result."
sourceHash: "aa14faf45cd55335cbedfaddbeb2ffa7bd7d0a9e0cbd10d70b3a14eade982b0a"
---

# A subagent is a child runtime

In “Harness series, part 7: On subagents,” 马东锡 NLP brings out a layer that product descriptions can obscure. From the outside, a subagent looks like a single tool call. On the inside, the harness starts a new child runtime. This account overlaps closely with the description of subagents in [the reverse-engineered architecture of Claude Code (Chinese translation)](../../works/claude-code-architecture-reverse-translation.md). The two pieces look at the mechanism from different levels of abstraction.

## Where the two accounts meet

The reverse-engineering article treats subagents as a question of context economics. The main agent delegates expensive jobs such as exploration, research, and review. The child spends tokens in its own TAOR loop and returns only a summary to the parent. The architectural question is **which failure modes does a subagent address?** Context collapse, one monolithic context window, and the bottleneck of a single thread.

马东锡 takes the same mechanism down to the harness runtime. A tool call launches the subagent. The examples in the piece are `spawn_agent` and `/delegate`. Their counterpart in Claude Code is the Task tool. Once the call finishes, the state of the world includes a new child session. The question here is about runtime semantics. **What exactly is a subagent?** It's a managed child runtime under a parent session. Thinking of it as a smaller agent misses the point.

Read together, the two articles line up as follows.

| Claude Code reverse engineering | 马东锡 on subagents |
|---|---|
| The child runs its own TAOR loop in an isolated context window. | A subagent is a new child session under the parent session. |
| The main window receives only a summary, keeping the child's transcript out of it. | Sharing resources doesn't mean sharing a transcript. |
| Explore, Plan, and General-purpose are different product roles. | Fresh, forked, and partial fork describe how much context the child gets. In practice this mostly comes down to prompt construction, as I argue in my second objection below. |
| Skills, agents, and agent teams sit along a spectrum of cost and isolation. | Distinguishing sessions, context, and subagents helps separate the runtime container from the projection a model call sees. |

## The distinction that matters

The most valuable sentence in the piece is **“Shared resources don't imply a shared transcript.”**

That explains why giving the child the same tools, working directory, permissions, and AGENTS.md as the parent doesn't mean it knows everything the parent knows. Inherited resources set the boundaries of what the child can do. The projection of the transcript sets the boundaries of what it knows. A child can work in the same repository, sandbox, and toolset while seeing only a slice of context carefully selected by the parent.

It also clears up the confusion between session and context.

- A session is a runtime container. It manages the thread, transcript, tools, permissions, resources, status, and artifacts.
- Context is the projection visible to a particular model call. It includes instructions, skills, AGENTS.md, recent turns, summaries, tool results, and file state.
- A subagent runs in a new child session under the parent session. It inherits some resources without automatically inheriting the full transcript.

Parallel execution is only one design decision. The parent has to answer three harder questions. Which resources should the child get? Which context should it see? What evidence must it bring back?

<DelegationLab />

## What this adds to harness engineering

Several earlier articles already include subagents in their inventories of harness components.

- LangChain's *Anatomy* lists subagents under orchestration logic.
- HumanLayer sees a subagent as a context firewall that helps prevent context rot.
- The Claude Code reverse-engineering article positions subagents between skills, forked context, and agent teams, at an intermediate level of isolation and cost.

马东锡 goes further by describing what happens to **the state the runtime must manage**. Each new worker adds more runtime state for the harness to track. The harness has to manage the child session's goal, where its context comes from, tool permissions, execution traces, scope of changes, conditions for completion, and the path by which evidence returns.

That explains why adding agents doesn't guarantee better work. More agents automatically increase runtime state. Intelligence doesn't scale automatically with it. Unless a harness can track who's working, what they know, what they changed, when they're done, and how the parent incorporates their results into its chain of evidence, the team has traded a problem with one large context for a distributed state problem.

## Three points where I'd push back

So far I've followed the article's argument on its own terms. The job of `thinking/` is to ask harder questions. Judged against the Claude Code reverse-engineering article it takes as a reference, the piece falls short in at least three places.

**First, the asymmetry between what the parent sends and what comes back is a hard constraint. The article treats it as one item on a list.** The parent can give a child a rich projection including a goal, files, instructions, and a selected slice of context. What comes back is only what the child **explicitly emits**. More precisely, line 296 of the reverse-engineering article says the subagent transcript persists on disk and the session can resume. The child's work survives, but **the parent's context receives only the summary by default. The parent can't see the process.** A full record on disk and a summary in front of the parent are two different things. That tension defines subagent design. The original article touches it at the end when it asks how results become evidence, but never connects the question to the tool call that opened the piece. The hardest part is deciding how the parent can reconcile the child's state of the world with its own using only the evidence returned.

**Second, the parent rarely gets a dial marked fresh, forked, or partial. In practice the choice mostly comes down to prompt construction.** The article and my table above make these sound like projection modes the parent can choose at will. Yet line 199 of the reverse-engineering article says the subagent forks an **isolated** TAOR loop. In Claude Code, the child starts **isolated and fresh** by default. It doesn't inherit the parent's live transcript. What looks like a forked child or a partial fork is usually something you **simulate by choosing how much context to put in the spawn prompt**. There isn't a switch to fork memory. That brings the practical question back to writing a prompt for the child, a skill you can actually practice.

**Third, the “subagent workflow” section is empty, precisely where there's the most to add.** The author stops after saying that organizing multiple subagents is a challenge. Material already in this repository could fill the gap. The reverse-engineering article describes agent teams as peer processes with a shared filesystem and two-way communication, in contrast to subagents working like child processes. Anthropic #4 has its three-part GAN of Planner, Generator, and Evaluator. *Inside the Scaffold* identifies five loop primitives. The hard questions in orchestration go well beyond how many agents to launch. **Which are child processes? Which are peers? Where does the evidence come together? How do we prevent conflicting writes?** That's one reason we isolate worktrees.

In short, the article and this Codex interpretation make the account of subagents **sound more convincing**. My three objections are meant to **make us more skeptical**. The points that invite doubt are the ones most worth pursuing.

## My take

I'd read this piece immediately after the Claude Code reverse engineering. The latter shows what a subagent looks like in a product. 马东锡 explains what it means inside the harness.

For this repository, the idea worth keeping goes beyond the familiar observation that subagents can run in parallel. I'd use a stricter definition.

> Subagent = tool-call-triggered child session + selected context projection + scoped resource inheritance + evidence-return contract.

If I had to turn that into a rule of practice, I'd put it in one sentence.

> Before deciding whether to launch a subagent, ask what resources the child runtime needs to inherit, what context it needs to see, what evidence it must produce, and how the parent will reconcile the child's state of the world with its own.
