# 运动网站 · 跨设备使用指南

[正式网站](https://gux-worksout.surge.sh) · [仓库](https://github.com/g1653/Gux_Worksout) · [云端任务](https://github.com/g1653/Gux_Worksout/actions) · [当前交接](STATUS.md)

## 平时只需记住两句话

| 给 Codex 的话 | 预期结果 |
| --- | --- |
| 开工 | 检查当前分支，安全更新，告诉你上次停在哪 |
| 收工 | 做验证、写交接、按约定提交并核对远端，给出接手分支 |

可补充“开工，继续上次任务”“只本地收工，不推送”。这些口令由 [AGENTS.md](AGENTS.md) 约定，在仓库根目录打开 Codex 后使用，不是终端命令。Git 只传递推送过的内容。切换设备前看收工回执，尤其是分支与提交号。

### 第一次接手

- **Mac 或 Windows 新副本**：在 GitHub Desktop 克隆 `g1653/Gux_Worksout`。也可以在开发目录执行 `git clone https://github.com/g1653/Gux_Worksout.git`。用 Codex 打开克隆所得目录，确认位于 `main`，能看到 [协作约定](AGENTS.md) 和 [当前交接](STATUS.md)，然后说“开工”。两台电脑的目录名可以不同。首次推送前，在该设备配置 Git 提交身份并确认 GitHub 写入权限。
- **已有副本**：在仓库根目录对 Codex 说“开工”。手动更新 `main` 时先执行 `git fetch origin`，确认当前分支是 `main`、工作区干净且仅落后于 `origin/main`，再执行 `git merge --ff-only origin/main`。如有分叉或本地修改，保留现场并让 Codex 检查。
- **接手半成品**：先 Fetch，再切到收工回执里的分支。首次可在干净工作区执行 `git switch --track origin/work/heatmap`，已有本地分支用 `git switch work/heatmap`。用实际分支名替换示例。打开对应分支后再读交接。
- 若远端已有新提交，`git branch -r --contains <交接提交号>` 可在成功 fetch 后核对目标分支是否包含上次成果。机器人每天也会提交，最新提交号可能已经变化。

### 本地预览

使用 Node.js 22 的近期补丁版和 [package.json](package.json) 指定的 pnpm 8.9.0。两台设备各自安装依赖，勿复制 node_modules、虚拟环境或私人配置。网页预览不需要 Strava、Garmin 或 Surge 密钥。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

若缺少 pnpm 且已安装 Corepack，可改用 `corepack pnpm` 代替上面命令中的 `pnpm`。已有 Windows 副本若只有本地工具，可在确认文件存在后用 `node .tools/pnpm/package/bin/pnpm.cjs` 代替 `pnpm`，此工具不会随 Git 克隆。首次安装或依赖有变化时运行安装步骤。打开终端实际输出的本地地址，不要直接双击 HTML。

| 路径 | 验收动作 |
| --- | --- |
| `/` | 热力图和运动列表可见，年份和类型筛选有效 |
| `/?page=tracks` | 打开轨迹墙，切换活动，检查轨迹和详情 |
| `/summary` | 汇总可见，刷新后仍能进入，核对分类统计 |

另外切换中英文和深浅色，缩小窗口检查溢出。底图依赖地图服务，分别记录页面渲染和底图加载结果。停止开发服务器用 Ctrl+C。

## 一条运动如何到达页面

1. [数据工作流](.github/workflows/run_data_sync.yml) 计划在北京时间每日 00:00 启动，也可手动触发。队列可能延迟。云端执行，无需个人电脑开机。
2. [Strava](run_page/strava_sync.py) 先运行，拉取活动并补充路线、最佳成绩和时间线。[佳明中国区](run_page/garmin_personal_sync.py) 随后分页检查活动，按需解析 FIT。依赖安装成功时，即使 Strava 失败也尝试佳明。一路成功即可尝试保存数据变化，仍要看每步结果。
3. [匹配逻辑](run_page/activity_matching.py) 协助去重。`run_page/data.db` 保存处理后的活动。[前端读取逻辑](src/hooks/useActivities.ts) 使用 `src/static/activities.json`，随站点打包。[详情](src/components/Dashboard/hooks/useActivityTimeline.ts) 按需读取 `public/data/activity-timelines/`。不要用手改导出文件来长期修复数据。
4. [页面入口](src/main.tsx) 与 [仪表盘](src/pages/dashboard.tsx) 组织三个视图。React、TypeScript、Vite 负责前端，Mapbox 提供地图，Recharts 绘制图表。
5. [发布任务](.github/workflows/surge.yml) 在 main 的数据任务结束后、匹配路径的推送或手动触发时重新构建，将 dist 上传到 Surge。仅更新根目录 Markdown 不会因该次 push 触发 Surge，但可能触发 [CI](.github/workflows/ci.yml)。[GitHub Pages](.github/workflows/gh-pages.yml) 是另一路可调用的流程。

网页缺少新活动时依次检查数据任务的两个来源步骤、远端数据提交和 Publish Surge。刷新浏览器不会主动抓取手表数据。若上一环失败，发布成功也可能仍是旧内容。

## 如何选择测试

| 改动 | 最小验证 |
| --- | --- |
| 仅文档 | 检查路径、命令、交接内容和 `git diff --cached --check` |
| 网页 | `pnpm run test:dashboard`、`pnpm run typecheck`、`pnpm run build`，实测受影响的页面 |
| Python 数据逻辑 | 在独立的 Python 3.12 虚拟环境安装 [开发依赖](requirements-dev.txt)，运行 `python -m unittest discover -s tests`，避免线上写入 |
| 工作流 | 检查触发条件、权限和依赖，分别验证部署与同步 |

`pnpm run lint` 带自动修复，`pnpm run ci` 还会格式化文件，避免用它们做纯只读检查。禁用真实同步时只运行离线测试。若环境不支持某项，记录具体未测项。

## 年度报告本地验收

在开发分支启动 Vite 后访问 `/year-in-review/2026`。年报独立加载，`#08` 等数字锚点可直接定位页面。使用首页或汇总页的入口检查返回位置。检查桌面和手机视口、详情弹层、键盘与滑动翻页、图源和末页 PNG 导出。核心代码位于 [src/review](src/review)，公共摄影素材位于 [public/review](public/review)。正文使用 `public/review/` 的六张 WebP 照片。共享活动筛选位于 [reviewedActivities.ts](src/utils/reviewedActivities.ts)。

[roadTrip.ts](src/review/roadTrip.ts) 读取 [sichuan.json](src/review/sichuan.json) 中的自驾汇总、投影后的 SVG 路线和地点列表。检查 `#15` 的地图、途经点与相册、`#16` 的往年回顾和 `#17` 的海报。海报为 2160 × 4680 PNG，底部左侧显示自驾地图，右侧列出跑步最佳分段。
