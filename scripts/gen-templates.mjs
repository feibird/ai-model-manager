/**
 * 生成 4 个 Excel 导入模板到 public/templates/
 * 改了 src/components/common/importPresets.js 的列定义后，重新跑一次：
 *   npm run gen:templates
 */
import fs from 'node:fs'
import path from 'node:path'
import * as XLSX from 'xlsx'
import { IMPORT_PRESETS } from '../src/components/common/importPresets.js'

const OUT_DIR = path.resolve(process.cwd(), 'public/templates')

// 每个模板里放一行示例数据，照着填就行
const EXAMPLES = {
  models: {
    name: 'Illustrious XL v1.0',
    type: 'checkpoint',
    baseModel: 'Illustrious',
    triggerWords: '',
    sizeText: '6.6GB',
    filePath: 'F:\\ComfyUI\\models\\checkpoints\\illustriousXL_v10.safetensors',
    image: '',
    tags: '动漫,高质量',
    favorite: '是',
    recommendParams: '采样器：DPM++ 2M Karras\n步数：28\nCFG：6.5\n尺寸：832 × 1216',
    recommendPrompt: 'masterpiece, best quality, 1girl, solo',
    url: 'https://civitai.com/models/xxxxxx',
    note: '常用二次元底模'
  },
  loras: {
    name: 'szq_角色_v3',
    baseModel: 'Illustrious',
    triggerWords: 'szq',
    recommendWeight: 0.85,
    rating: 4,
    filePath: 'F:\\ComfyUI\\models\\loras\\szq_v3.safetensors',
    image: '',
    tags: '御姐,锁脸',
    favorite: '是',
    recommendParams: 'LoRA 权重：0.85\n采样器：DPM++ 2M Karras\n步数：28\nCFG：6.5',
    recommendPrompt: 'masterpiece, best quality, 1girl, solo, szq, looking at viewer',
    url: 'https://civitai.com/models/xxxxxx',
    note: '512px 数据集，锁脸用'
  },
  tags: {
    name: 'black pantyhose',
    translation: '黑丝',
    group: 'clothes',
    aliases: '黑丝袜',
    color: 'volcano',
    note: ''
  },
  notes: {
    title: '出图显存不足（OOM）怎么处理',
    category: 'issue',
    content: '现象：832x1216 开高清修复时爆显存\n处理：\n1. 降分辨率再二采\n2. 打开 Tiled VAE\n3. batch 改 1'
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true })

Object.entries(IMPORT_PRESETS).forEach(([key, preset]) => {
  const header = preset.columns.map((c) => c.title)
  const example = preset.columns.map((c) => {
    const value = EXAMPLES[key] ? EXAMPLES[key][c.key] : ''
    return value === undefined || value === null ? '' : value
  })

  const sheet = XLSX.utils.aoa_to_sheet([header, example])
  // 列宽按表头长度给一个舒服的值
  sheet['!cols'] = header.map((h) => ({ wch: Math.max(12, String(h).length * 2 + 4) }))

  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, preset.label)
  const file = path.join(OUT_DIR, preset.templateFile)
  XLSX.writeFile(book, file)
  console.log('已生成', path.relative(process.cwd(), file))
})
