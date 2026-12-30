import { useCallback, useEffect, useState } from 'react'
import { mockTags } from '../../data/tags'

/**
 * Tag 数据的读写 Hook
 *
 * 数据存在 src/data/tags.js，通过开发服务器接口读写：
 *   GET  /api/tags  读
 *   POST /api/tags  写（直接改文件）
 *
 * 接口只在 npm run dev 时存在；打包后打开只读，返回的 readonly 会是 true，
 * 页面据此把「添加 / 删除」按钮禁用并提示。
 */
export default function useTags() {
  // 先用打包进来的数据兜底，接口可用时再覆盖
  const [tags, setTags] = useState(mockTags)
  const [readonly, setReadonly] = useState(false)
  const [loading, setLoading] = useState(true)

  // 首次加载：从接口读最新数据（比如你手动改过 tags.js）
  useEffect(() => {
    let alive = true
    fetch('/api/tags')
      .then((r) => {
        if (!r.ok) throw new Error('接口不可用')
        return r.json()
      })
      .then((data) => {
        if (!alive) return
        if (Array.isArray(data)) setTags(data)
      })
      .catch(() => {
        // 没有开发服务器时就走兜底数据，标记为只读
        if (alive) setReadonly(true)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  /** 保存整个数组，成功后同步更新界面 */
  const save = useCallback(async (list) => {
    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list)
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || '保存失败')
    setTags(list)
    return data
  }, [])

  return { tags, save, readonly, loading }
}
