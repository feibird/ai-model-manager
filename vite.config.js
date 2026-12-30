import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))

/**
 * 可以被页面直接写入的数据集合
 * 以后想让别的数据文件也能在页面上改，只要在这里加一条：
 *   key        接口名，前端请求 /api/<key>
 *   file       目标 js 文件
 *   exportName 文件里导出的变量名
 *   title      写进文件头的说明
 */
const COLLECTIONS = {
  tags: {
    file: path.resolve(ROOT, 'src/data/tags.js'),
    exportName: 'mockTags',
    title: 'Tag 数据',
    hint: '页面上的「添加 / 批量导入」会通过开发服务器接口直接写回这个文件（需要 npm run dev）'
  },
  notes: {
    file: path.resolve(ROOT, 'src/data/notes.js'),
    exportName: 'mockNotes',
    title: '笔记数据',
    hint: '页面上的「添加 / 编辑」会通过开发服务器接口直接写回这个文件（需要 npm run dev）'
  },
  models: {
    file: path.resolve(ROOT, 'src/data/models.js'),
    exportName: 'mockModels',
    title: '模型数据',
    hint: '页面上的「添加 / 编辑 / 删除」会通过开发服务器接口直接写回这个文件（需要 npm run dev）'
  },
  loras: {
    file: path.resolve(ROOT, 'src/data/loras.js'),
    exportName: 'mockLoras',
    title: 'LoRA 数据',
    hint: '页面上的「添加 / 编辑 / 删除」会通过开发服务器接口直接写回这个文件（需要 npm run dev）'
  }
}

/** 转成单引号 JS 字符串，转义反斜杠、换行和引号 */
function q(value) {
  return (
    "'" +
    String(value ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/'/g, "\\'") +
    "'"
  )
}

/** 单个字段值 -> 源码 */
function serializeValue(value) {
  if (Array.isArray(value)) return `[${value.map(q).join(', ')}]`
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (value === null || value === undefined) return "''"
  return q(value)
}

/** 整个数组 -> js 文件内容 */
function serializeCollection(conf, list) {
  const lines = list.map((item) => {
    // 按对象自身的字段顺序输出，保持文件好读
    const parts = Object.entries(item)
      .filter(([, v]) => v !== undefined)
      .map(([key, v]) => `${key}: ${serializeValue(v)}`)
    return `  { ${parts.join(', ')} }`
  })
  return (
    '/**\n' +
    ` * ${conf.title}\n` +
    ` * ${conf.hint}\n` +
    ' * 也可以手动按同样格式编辑，保存后页面会自动刷新\n' +
    ' */\n' +
    `export const ${conf.exportName} = [\n` +
    lines.join(',\n') +
    '\n]\n'
  )
}

/** js 源码 -> 数组（兼容单/双引号、手写格式） */
function parseCollection(text) {
  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start === -1 || end === -1) return []
  // 本地文件、内容可信，直接当数组字面量求值
  const arr = new Function(`return (${text.slice(start, end + 1)})`)()
  return Array.isArray(arr) ? arr : []
}

/** 给某个集合生成读写中间件 */
function collectionHandler(conf) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')

    if (req.method === 'GET') {
      try {
        const text = await fs.readFile(conf.file, 'utf-8')
        res.end(JSON.stringify(parseCollection(text)))
      } catch (err) {
        res.statusCode = 500
        res.end(JSON.stringify({ error: String(err.message) }))
      }
      return
    }

    if (req.method === 'POST') {
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', async () => {
        try {
          const list = JSON.parse(body)
          if (!Array.isArray(list)) throw new Error('请求体必须是数组')
          await fs.writeFile(conf.file, serializeCollection(conf, list), 'utf-8')
          res.end(JSON.stringify({ ok: true, count: list.length }))
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: String(err.message) }))
        }
      })
      return
    }

    res.statusCode = 405
    res.end(JSON.stringify({ error: '只支持 GET / POST' }))
  }
}

/**
 * 开发服务器接口插件（只在 npm run dev 时生效）
 *   GET  /api/tags、/api/notes     读取对应的 js 文件
 *   POST /api/tags、/api/notes     用请求体数组覆盖写入
 * 注意：npm run build 产物是纯静态的，没有这些接口，页面只能看不能改。
 */
function dataApiPlugin() {
  return {
    name: 'data-file-api',
    configureServer(server) {
      Object.entries(COLLECTIONS).forEach(([name, conf]) => {
        server.middlewares.use(`/api/${name}`, collectionHandler(conf))
      })
    }
  }
}

// Vite 配置：开发端口 5173，打包产物在 dist 目录
export default defineConfig({
  plugins: [react(), dataApiPlugin()],
  base: './',
  server: {
    port: 5173,
    open: false,
    host: '127.0.0.1'
  },
  build: {
    outDir: 'dist'
  }
})
