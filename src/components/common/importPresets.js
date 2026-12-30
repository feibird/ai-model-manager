import { MODEL_TYPES, TAG_GROUPS, NOTE_CATEGORIES } from '../../utils/constants.js'

/**
 * Excel 导入预设（通用导入组件用）
 *
 * 每个预设描述一件事：
 *   label          资源名称，用在按钮和提示文字里
 *   templateFile   模板文件名，模板放在 public/templates/ 下
 *   columns        列定义，顺序就是 Excel 里的列顺序
 *
 * 列定义字段：
 *   title      Excel 表头文字（第一行必须一模一样，改列顺序没关系）
 *   key        写进数据里的字段名
 *   required   必填
 *   type       text（默认）| number | tags（逗号分隔的数组）| bool（是/否）| enum（下拉选项）
 *   options    type=enum 时的可选值，label 是 Excel 里写的文字
 *   default    空值时用的默认值
 */

const toOptions = (list) => list.map((item) => ({ label: item.label, value: item.value }))

export const IMPORT_PRESETS = {
  /* ---------------- 模型 ---------------- */
  models: {
    label: '模型',
    templateFile: '模型导入模板.xlsx',
    columns: [
      { title: '名称', key: 'name', required: true },
      { title: '类型', key: 'type', type: 'enum', options: toOptions(MODEL_TYPES), default: 'checkpoint' },
      { title: '底模', key: 'baseModel' },
      { title: '触发词', key: 'triggerWords' },
      { title: '文件大小', key: 'sizeText' },
      { title: '文件路径', key: 'filePath' },
      { title: '缩略图地址', key: 'image' },
      { title: '标签', key: 'tags', type: 'tags' },
      { title: '收藏', key: 'favorite', type: 'bool', default: false },
      { title: '推荐参数', key: 'recommendParams' },
      { title: '推荐提示词', key: 'recommendPrompt' },
      { title: '网址', key: 'url' },
      { title: '备注', key: 'note' }
    ]
  },

  /* ---------------- LoRA ---------------- */
  loras: {
    label: 'LoRA',
    templateFile: 'LoRA导入模板.xlsx',
    columns: [
      { title: '名称', key: 'name', required: true },
      { title: '底模', key: 'baseModel' },
      { title: '触发词', key: 'triggerWords' },
      { title: '推荐权重', key: 'recommendWeight', type: 'number', default: 0.7 },
      { title: '评分', key: 'rating', type: 'number', default: 3 },
      { title: '文件路径', key: 'filePath' },
      { title: '缩略图地址', key: 'image' },
      { title: '标签', key: 'tags', type: 'tags' },
      { title: '收藏', key: 'favorite', type: 'bool', default: false },
      { title: '推荐参数', key: 'recommendParams' },
      { title: '推荐提示词', key: 'recommendPrompt' },
      { title: '网址', key: 'url' },
      { title: '备注', key: 'note' }
    ]
  },

  /* ---------------- Tag ---------------- */
  tags: {
    label: 'Tag',
    templateFile: 'Tag导入模板.xlsx',
    columns: [
      { title: '标签', key: 'name', required: true },
      { title: '中文释义', key: 'translation' },
      { title: '分组', key: 'group', type: 'enum', options: toOptions(TAG_GROUPS), default: 'other' },
      { title: '别名', key: 'aliases', type: 'tags' },
      { title: '颜色', key: 'color' },
      { title: '备注', key: 'note' }
    ]
  },

  /* ---------------- 笔记 ---------------- */
  notes: {
    label: '笔记',
    templateFile: '笔记导入模板.xlsx',
    columns: [
      { title: '标题', key: 'title', required: true },
      { title: '分类', key: 'category', type: 'enum', options: toOptions(NOTE_CATEGORIES), default: 'other' },
      { title: '内容', key: 'content' }
    ]
  }
}

/** 模板下载地址：放在 public/templates 下，打包后同样能访问 */
export function templateUrl(preset) {
  return `${import.meta.env.BASE_URL}templates/${preset.templateFile}`
}

export default IMPORT_PRESETS
