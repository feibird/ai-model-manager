/**
 * 笔记数据
 * 页面上的「添加 / 编辑」会通过开发服务器接口直接写回这个文件（需要 npm run dev）
 * 也可以手动按同样格式编辑，保存后页面会自动刷新
 */
export const mockNotes = [
  { id: 'n1', title: '出图显存不足（OOM）怎么处理', category: 'issue', content: '现象：832x1216 + hires fix 时提示显存不足。\n处理办法：\n1. 关掉其他占显存的程序（浏览器 GPU 加速也占）\n2. 分辨率降到 768x1152，再二采放大\n3. Tiled VAE / 分块采样打开，n_tiles 从 2 起调\n4. 实在不行就 batch 1、降低放大倍数', createdAt: 1767052800000, updatedAt: 1767052800000 },
  { id: 'n2', title: 'Illustrious 出图常用参数', category: 'params', content: '底模：Illustrious XL v1.0\n采样器：DPM++ 2M Karras，步数 28，CFG 6.5\n尺寸：832x1216，高清修复 4x-UltraSharp，重绘 0.4\n正向前缀：masterpiece, best quality, amazing quality, absurdres, very aesthetic', createdAt: 1767056400000, updatedAt: 1767056400000 },
  { id: 'n3', title: '锁脸 + 服装 + 细节 LoRA 组合', category: 'combo', content: '角色：szq_角色_v3 权重 0.85\n服装：机能风服装_女 权重 0.6（叠加时压低）\n细节：黑丝细节增强 权重 0.55\n注意：三个同时开时总权重别超过 2.0，容易糊', createdAt: 1767060000000, updatedAt: 1767060000000 }
]
