# practice/02-harness-check/ — harness 体检脚本

给任意仓库的 harness 打分（满分 100），课程用它代替手动自检清单。完整说明见 [README.md](README.md)。

## 文件清单

| 文件 | 内容 |
|------|------|
| [harness-check.mjs](harness-check.mjs) | 脚本本体：零依赖、只读、零网络，单文件可复制运行 |
| [harness-check.test.mjs](harness-check.test.mjs) | `node:test` 单元测试，用临时目录造仓库 |
| [package.json](package.json) | 预留 `bin` 入口，未发布到 npm |

## 修改约定

- 保持零依赖、只读、零网络：不执行被检查仓库里的任何命令。
- 新增或调整检查项时，各项 `max` 之和必须仍为 100（测试会断言）。
- 每个失败项都要带一句能照着做的 `hint`，并标明对应第几讲。
- 判断宁可宽松：认不出的工具会让学员白丢分，比多给分更伤信任。
- 改完跑：`node --test practice/02-harness-check/harness-check.test.mjs`

## 下一步

- 课程讲义里的「自检清单」改为调用本脚本验收。
- Agent 带教技能包用 `--json` 输出判断一讲是否完成。
