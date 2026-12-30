/**
 * LoRA 数据
 * 页面上的「添加 / 编辑 / 删除」会通过开发服务器接口直接写回这个文件（需要 npm run dev）
 * 也可以手动按同样格式编辑，保存后页面会自动刷新
 */
export const mockLoras = [
  { id: 'l1', name: 'szq_角色_v3', baseModel: 'Illustrious', triggerWords: 'szq', recommendWeight: 0.85, rating: 4, filePath: 'F:\\ComfyUI\\models\\loras\\szq_v3.safetensors', tags: ['御姐', '锁脸'], favorite: true, note: '512px 数据集，脸部占 60%~80%，含正脸和 3/4 侧脸', image: '', recommendParams: 'LoRA 权重：0.85\n底模：Illustrious XL\n采样器：DPM++ 2M Karras\n步数：28\nCFG：6.5\n尺寸：832 × 1216', recommendPrompt: 'masterpiece, best quality, 1girl, solo, szq, looking at viewer, upper body', url: 'https://civitai.com/models/000001' },
  { id: 'l2', name: '机能风服装_女', baseModel: 'Illustrious', triggerWords: 'techwear outfit', recommendWeight: 0.7, rating: 3, filePath: 'F:\\ComfyUI\\models\\loras\\techwear_v1.safetensors', tags: ['机能风', '服装'], favorite: false, note: '和角色 LoRA 叠加时权重压到 0.6 左右', image: '', recommendParams: 'LoRA 权重：0.6 - 0.7\n与角色 LoRA 同时使用时取低值\n尺寸：832 × 1216', recommendPrompt: 'masterpiece, best quality, 1girl, full body, techwear outfit, standing', url: 'https://civitai.com/models/000002' },
  { id: 'l3', name: '黑丝细节增强', baseModel: 'Illustrious', triggerWords: 'black pantyhose detail', recommendWeight: 0.6, rating: 4, filePath: 'F:\\ComfyUI\\models\\loras\\pantyhose_v2.safetensors', tags: ['丝袜', '细节'], favorite: false, note: '配合腿环描述使用', image: '', recommendParams: 'LoRA 权重：0.55 - 0.65\n细分：建议开 hires fix 补纹路', recommendPrompt: 'masterpiece, best quality, 1girl, black pantyhose, black pantyhose detail, legs crossed, high heels', url: 'https://civitai.com/models/000003' },
  { id: 'l4', name: '清冷气质脸', baseModel: 'SDXL', triggerWords: 'cold expression', recommendWeight: 0.75, rating: 3, filePath: 'F:\\ComfyUI\\models\\loras\\coldface_v1.safetensors', tags: ['人物', '气质'], favorite: false, note: '', image: '', recommendParams: 'LoRA 权重：0.75\n底模：SDXL 1.0\n步数：30\nCFG：7', recommendPrompt: 'masterpiece, best quality, 1girl, cold expression, close-up, pale skin', url: 'https://civitai.com/models/000004' }
]
