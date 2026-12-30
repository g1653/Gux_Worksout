# 开发日志

按工作项在文末追加。记录日期、分支、变化、验证和未完成事项。日常数据同步及凭据轮换留在 Git 历史中。相同工作项合并记录，不粘贴完整会话或日志输出。

## 2026-12-30 · main · 建立跨设备交接

- 新增 [协作约定](AGENTS.md)、[网站指南](PROJECT.md)、[当前进度](STATUS.md)、本日志和 [决策记录](DECISIONS.md)。
- 核对云端工作流、依赖、页面路径及数据处理逻辑。本次只涉及文档，不改变网站和同步频率。
- Windows 从 `fdc51db` 快进至 `2c47229`，核对五份文档的哈希，内容均保留。两个版本的仪表盘测试各通过 34 项。核对文档中的仓库内链接。
- 待完成 Mac 首次本地预览及 Windows 回读。下一次验收请记录实际结果和未测项。

## 2026-12-30 · main · 修复 Ruff E401

- `93bda3f` 将 [test_virtual_location.py](tests/test_virtual_location.py) 中的 `sys` 和 `unittest` 分行导入。未修改测试逻辑、网站功能、运动数据或工作流。
- Windows 本地全仓 Ruff 检查、该文件的 Black 检查和 76 项 Python 单测均通过。仅在本机虚拟环境补齐依赖，使用 `h3 3.7.7` 兼容 `timezonefinder 6.0.1`。
- [GitHub CI](https://github.com/g1653/Gux_Worksout/actions/runs/52708256733) 5 项全部通过，覆盖 Python 3.12、3.13、3.14 和 Node.js 20、22。Mac 浏览器预览待验收。
