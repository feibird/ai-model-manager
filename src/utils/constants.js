/**
 * 全局常量 / 枚举
 * 以后要加新的底模、模型类型、标签分组，只改这个文件，各个页面会自动出现新选项。
 */

/** 模型类型：value 是存下来的值，label 是显示名，color 是标签颜色 */
export const MODEL_TYPES = [
  { value: 'checkpoint', label: 'Checkpoint 主模型', color: 'blue' },
  { value: 'unet', label: 'UNET 主干', color: 'geekblue' },
  { value: 'vae', label: 'VAE', color: 'purple' },
  { value: 'clip', label: 'CLIP / 文本编码器', color: 'magenta' },
  { value: 'controlnet', label: 'ControlNet', color: 'cyan' },
  { value: 'embedding', label: 'Embedding 内嵌', color: 'orange' },
  { value: 'upscaler', label: '放大模型', color: 'green' },
  { value: 'other', label: '其他', color: 'default' }
]

/** 底模系列（模型 / LoRA 共用） */
export const BASE_MODELS = ['SD 1.5', 'SDXL', 'Pony', 'Illustrious', 'NoobAI', 'Flux', 'Qwen-Image', '其他']

/** 标签分组 */
export const TAG_GROUPS = [
  { value: 'quality', label: '质量词', color: 'gold' },
  { value: 'style', label: '画风', color: 'purple' },
  { value: 'character', label: '人物 / 脸', color: 'magenta' },
  { value: 'clothes', label: '服装 / 丝袜', color: 'volcano' },
  { value: 'pose', label: '动作 / 姿势', color: 'cyan' },
  { value: 'scene', label: '场景 / 背景', color: 'green' },
  { value: 'light', label: '光照', color: 'orange' },
  { value: 'negative', label: '负面词', color: 'red' },
  { value: 'other', label: '其他', color: 'default' }
]

/**
 * 可选的标签颜色（antd Tag 支持的预设色）
 * 添加 Tag 表单和批量解析的默认取色都用它
 */
export const TAG_COLORS = [
  'magenta', 'red', 'volcano', 'orange', 'gold', 'lime',
  'green', 'cyan', 'blue', 'geekblue', 'purple'
]

/**
 * 笔记分类
 */
export const NOTE_CATEGORIES = [
  { value: 'issue', label: '问题 / 解决', color: 'red' },
  { value: 'params', label: '参数', color: 'blue' },
  { value: 'combo', label: '组合', color: 'purple' },
  { value: 'other', label: '其他', color: 'default' }
]

/**
 * 时间戳 -> YYYY-MM-DD HH:mm
 */
export function formatTime(ts) {
  if (!ts) return '-'
  const d = new Date(ts)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/**
 * 根据 value 从枚举里找对应的显示配置
 * 找不到时返回兜底值，避免界面上出现 undefined
 */
export function findOption(options, value) {
  return options.find((item) => item.value === value) || { value, label: value || '-', color: 'default' }
}
