# 本地 AI 资源管理台

管理本地模型（Checkpoint / VAE / ControlNet / 放大模型）、LoRA、提示词 Tag 和绘图笔记的网页界面，数据直接存成项目里的 JS 文件，离线可用。

技术栈：React 18 + antd 4.24 + Vite 5 + react-router-dom 6 + SheetJS(xlsx)

## 运行

```powershell
cd F:\document\webui-ai-admin
npm install      # 第一次运行前执行一次
npm run dev      # 开发模式，浏览器打开 http://127.0.0.1:5173
```

打包（产物在 `dist`，可以丢到任意静态服务器）：

```powershell
npm run build
npm run preview  # 本地预览打包结果
```

> 注意：增删改和导入都要通过开发服务器接口写回 `src/data/*.js`，**只在 `npm run dev` 时有效**；打包后的静态页面是只读的（页面上会有提示）。

## 目录结构

```
public/
└─ templates/               Excel 导入模板（4 个 .xlsx + README 说明），打包时原样拷进 dist
scripts/
└─ gen-templates.mjs        生成上面 4 个模板的脚本（npm run gen:templates）
src/
├─ main.jsx                 应用入口：挂载 React、中文语言包、路由
├─ App.jsx                  主框架：左侧菜单 + 顶部条 + 路由表（加新页面改这里）
├─ styles/global.css        布局样式
├─ utils/constants.js       枚举：模型类型、底模系列、Tag 分组、笔记分类（加选项改这里）
├─ data/                    数据文件（页面读写的就是这 4 个）
│  ├─ models.js
│  ├─ loras.js
│  ├─ tags.js
│  └─ notes.js
├─ components/
│  ├─ common/               通用组件（可复用的东西都放这里）
│  │  ├─ ExcelImportModal.jsx  Excel 导入弹窗（选文件 → 解析 → 预览 → 确认）
│  │  └─ importPresets.js      4 种资源的导入列定义 + 模板下载地址
│  ├─ ResourceCards.jsx     模型 / LoRA 共用卡片 + 详情弹窗
│  └─ ResourceFormModal.jsx 模型 / LoRA 共用新增·编辑表单
├─ hooks/
│  └─ useFileCollection.js  读写 /api/<集合名> 的通用 Hook
└─ pages/
   ├─ Dashboard/index.jsx   概览
   ├─ Models/index.jsx      模型：卡片 + 添加 / 编辑 / 删除 / Excel 导入
   ├─ Loras/index.jsx       LoRA：同 Models，只是 kind 不同
   ├─ Tags/
   │  ├─ index.jsx          页面1：Tag 列表 + 搜索 + 添加 + Excel 导入 + 批量删除
   │  ├─ TagList.jsx        表格列定义（固定高度、行内编辑 / 删除）
   │  ├─ AddTagModal.jsx    单个添加 / 编辑弹窗
   │  ├─ TagRandom.jsx      页面2：点选标签生成提示词（带搜索）
   │  └─ useTags.js         读写 tags.js 的 Hook
   └─ Notes/
      ├─ index.jsx          笔记列表 + 新增 / 编辑 / 删除 / Excel 导入
      └─ NoteFormModal.jsx  新增 / 编辑弹窗
```

## Excel 批量导入

模型、LoRA、Tag、笔记四个页面都是同一个通用组件 `src/components/common/ExcelImportModal.jsx`，用法：

```jsx
<ExcelImportModal
  open={importOpen}
  preset={IMPORT_PRESETS.models}   // 换这个就换列定义
  onCancel={() => setImportOpen(false)}
  onImport={handleImport}          // 解析好的行交给自己处理（去重、生成 id）
/>
```

- 模板放在 `public/templates/`，页面上「下载模板」直接取这里；改了列定义跑 `npm run gen:templates` 重新生成。
- 表头文字必须和模板一致，列顺序可以随便调；必填列是模型 / LoRA 的「名称」、Tag 的「标签」、笔记的「标题」。
- 下拉列（类型 / 分组 / 分类）写中文标签或英文值都认，比较时忽略空格（`问题/解决` = `问题 / 解决`）。
- 「标签 / 别名」用逗号、顿号、分号分隔；「收藏」写 `是` / `否`；单元格内可以有换行。
- 导入前有预览表 + 逐行错误提示（第几行哪一列有问题），确认后才写文件；同名已存在的会跳过并提示跳过几条。

## Tag 的两个页面

- **Tag 列表** `/tags`：工具栏是「添加 | 批量导入 | 删除 | 搜索框」，行内有「编辑 / 删除」。搜索能匹配英文名、中文释义、别名、备注和分组名；表格高度固定（跟窗口高度挂钩），数据多时在表格内部滚动，页面结构不变。保存后直接写回 `src/data/tags.js`。
- **Tag 随机生成** `/tags/random`：所有标签按分组平铺，显示中文名，点一下选中、再点取消，分组可收起展开；上方搜索框可按中文 / 英文 / 别名过滤（搜索时分组自动展开，已选的不会丢）；点「生成」同时给出英文提示词和中文提示词两段，各自可复制，「随机选词」从当前筛选结果里抽。

## 笔记

`/notes` 记录绘图时的问题和解决办法、某模型的参数、LoRA 组合等。新增/编辑弹窗填标题、分类（问题 / 参数 / 组合 / 其他）和多行正文，列表按卡片展示，支持 Excel 批量导入，数据写回 `src/data/notes.js`。

## 后续自己加功能的位置

- **加字段**：直接在 `src/data/*.js` 的对象里加键，卡片详情（`ResourceCards.jsx`）和表单（`ResourceFormModal.jsx`）里加一行就能显示 / 填写；Excel 导入要同步在 `src/components/common/importPresets.js` 加一列并重新生成模板。
- **加新的导入列类型**：`ExcelImportModal.jsx` 的 `convertCell` 里加一个 if 分支（现在是 text / number / tags / bool / enum）。
- **加新的通用组件**：放到 `src/components/common/`，页面里按相对路径引入。
- **加新的资源大类**（比如「作品」）：复制 `pages/Models` 整个文件夹改名，再在 `App.jsx` 的菜单和 `Routes` 里各加一行，`vite.config.js` 的 `COLLECTIONS` 加一条数据文件。
- **模型 / LoRA 卡片样式**：在 `styles/global.css` 的 `.res-card*`、`.res-grid`。
- **想在别的数据文件上也做读写**：在 `vite.config.js` 的 `COLLECTIONS` 里加一条（接口名 / 文件路径 / 导出变量名），页面里用 `useFileCollection('<接口名>', 默认数据)`。
