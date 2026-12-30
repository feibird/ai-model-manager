# Excel 导入模板

这 4 个文件就是页面「批量导入」用的模板，被 `scripts/gen-templates.mjs` 生成，也会被复制到打包产物里（`public/` 会被原样拷到 `dist/`）。

| 文件 | 用在哪 |
| --- | --- |
| `模型导入模板.xlsx` | 模型管理 → 批量导入 |
| `LoRA导入模板.xlsx` | LoRA 管理 → 批量导入 |
| `Tag导入模板.xlsx` | Tag 列表 → 批量导入 |
| `笔记导入模板.xlsx` | 笔记 → 批量导入 |

填写规则：

- 第一行表头不能改名，**列顺序可以随便调**，多余的空列会被忽略。
- 必填列：模型 / LoRA 的「名称」，Tag 的「标签」，笔记的「标题」。
- 「类型 / 分组 / 分类」这类下拉列，写中文标签（如 `Checkpoint 主模型`、`服装`、`问题/解决`）或英文值（如 `checkpoint`、`clothes`、`issue`）都认。
- 「标签 / 别名」用逗号、顿号或分号分隔，例如 `御姐,锁脸`。
- 「收藏」写 `是` / `否`。
- 单元格里可以有换行（推荐参数、笔记内容这类），Excel 里按 `Alt + Enter` 换行。
- 同一个名字在数据里已经存在时，导入会跳过并提示跳过了几条。

改了列定义（`src/components/common/importPresets.js`）后重新生成模板：

```powershell
npm run gen:templates
```
