/**
 * Tag 数据
 * 页面上的「添加 / 批量导入」会通过开发服务器接口直接写回这个文件（需要 npm run dev）
 * 也可以手动按同样格式编辑，保存后页面会自动刷新
 */
export const mockTags = [
  { id: 't1', name: 'masterpiece', group: 'quality', translation: '杰作', aliases: [], color: 'gold', note: '质量词，通常放最前面' },
  { id: 't2', name: 'best quality', group: 'quality', translation: '最佳质量', aliases: [], color: 'gold', note: '' },
  { id: 't3', name: 'szq', group: 'character', translation: '角色触发词（szq LoRA）', aliases: ['szq_角色'], color: 'magenta', note: '' },
  { id: 't4', name: 'chinese clothes', group: 'clothes', translation: '古风服装', aliases: ['hanfu'], color: 'volcano', note: '' },
  { id: 't5', name: 'black pantyhose', group: 'clothes', translation: '黑丝', aliases: [], color: 'volcano', note: '' },
  { id: 't6', name: 'standing', group: 'pose', translation: '站立', aliases: [], color: 'cyan', note: '' },
  { id: 't7', name: 'simple background', group: 'scene', translation: '纯色背景', aliases: ['white background'], color: 'green', note: '锁脸出图时常用' },
  { id: 't8', name: 'soft lighting', group: 'light', translation: '柔光', aliases: [], color: 'orange', note: '' },
  { id: 't9', name: 'low quality', group: 'negative', translation: '低质量', aliases: [], color: 'red', note: '负面词' },
  { id: 't10', name: 'watermark', group: 'negative', translation: '水印', aliases: [], color: 'red', note: '负面词' },
  { id: 't11', name: 'anime style', group: 'style', translation: '动漫风', aliases: [], color: 'purple', note: '' }
]
