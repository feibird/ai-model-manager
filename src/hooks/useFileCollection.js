import { useCallback, useEffect, useState } from 'react'

/**
 * 读写项目里某个数据文件（配合 vite.config.js 里的 /api/<name> 接口）
 *
 * @param {string} name  集合名，例如 'tags' / 'notes'
 * @param {Array}  seed  文件读取失败时的兜底数据（打包时直接引用的那份）
 *
 * 返回：
 *  list      当前数据
 *  save(next) 覆盖保存，成功后同步界面
 *  readonly  没有开发服务器时为 true，页面应禁用增删改
 */
export default function useFileCollection(name, seed = []) {
  const [list, setList] = useState(seed)
  const [readonly, setReadonly] = useState(false)

  useEffect(() => {
    let alive = true
    fetch(`/api/${name}`)
      .then((r) => {
        if (!r.ok) throw new Error('接口不可用')
        return r.json()
      })
      .then((data) => {
        if (alive && Array.isArray(data)) setList(data)
      })
      .catch(() => {
        if (alive) setReadonly(true)
      })
    return () => {
      alive = false
    }
  }, [name])

  const save = useCallback(
    async (next) => {
      const res = await fetch(`/api/${name}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next)
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || '保存失败')
      setList(next)
      return data
    },
    [name]
  )

  return { list, save, readonly }
}
