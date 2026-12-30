import { useEffect, useMemo, useState } from 'react'
import { Typography, Space, Tag, Button, Alert, message, Modal, Input } from 'antd'
import { PlusOutlined, ImportOutlined, DeleteOutlined } from '@ant-design/icons'
import TagList from './TagList'
import AddTagModal from './AddTagModal'
import useTags from './useTags'
// 通用 Excel 导入组件
import ExcelImportModal from '../../components/common/ExcelImportModal'
import { IMPORT_PRESETS } from '../../components/common/importPresets'
import { TAG_GROUPS, findOption } from '../../utils/constants'

const { Title, Text } = Typography

/** 表格区域的固定高度：跟屏幕高度挂钩，这样数据多少都不会把页面撑开 */
function calcTableHeight() {
  return Math.max(280, window.innerHeight - 400)
}

/** 找出 tN 编号里最大的 N，新 id 接着往下排 */
function nextSeq(list) {
  return list.reduce((max, t) => {
    const m = String(t.id || '').match(/^t(\d+)$/)
    return m ? Math.max(max, Number(m[1])) : max
  }, 0)
}

/**
 * Tag 列表页（页面1）
 * 工具栏：添加 | 批量导入 | 删除（勾选后批量删）
 * 行操作：编辑 / 删除
 * 数据写回 src/data/tags.js（需要 npm run dev）
 */
export default function TagsPage() {
  const { tags, save, readonly } = useTags()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [importOpen, setImportOpen] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [tableHeight, setTableHeight] = useState(calcTableHeight)
  const [keyword, setKeyword] = useState('')

  // 搜索：英文名、中文释义、别名、备注、分组名都能搜到
  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    if (!kw) return tags
    return tags.filter((t) => {
      const groupLabel = findOption(TAG_GROUPS, t.group).label
      return [t.name, t.translation, t.note, groupLabel, ...(t.aliases || [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(kw))
    })
  }, [tags, keyword])

  // 窗口尺寸变了重新算表格高度，保证结构稳定
  useEffect(() => {
    const onResize = () => setTableHeight(calcTableHeight())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // ---- 新增 / 编辑 提交 ----
  const handleSubmit = async (values) => {
    try {
      if (editing) {
        await save(tags.map((t) => (t.id === editing.id ? { ...t, ...values } : t)))
        message.success('已保存修改')
      } else {
        const key = String(values.name).trim().toLowerCase()
        if (tags.some((t) => String(t.name).toLowerCase() === key)) {
          message.warning('这个标签已经存在了')
          return
        }
        const id = `t${nextSeq(tags) + 1}`
        await save([...tags, { ...values, id }])
        message.success('已添加')
      }
      setModalOpen(false)
      setEditing(null)
    } catch (err) {
      message.error('保存失败：' + err.message)
    }
  }

  // ---- 批量导入（Excel）----
  const handleImport = async (items) => {
    const names = new Set(tags.map((t) => String(t.name).trim().toLowerCase()))
    let seq = nextSeq(tags)
    const fresh = []
    let skipped = 0

    items.forEach((item) => {
      const key = String(item.name || '').trim().toLowerCase()
      if (!key || names.has(key)) {
        skipped += 1
        return
      }
      names.add(key)
      seq += 1
      // 没填颜色就按分组取默认色
      const color = item.color || findOption(TAG_GROUPS, item.group).color
      fresh.push({ ...item, aliases: item.aliases || [], color, id: `t${seq}` })
    })

    if (!fresh.length) {
      message.warning('这些标签都已经存在了')
      return
    }

    try {
      await save([...tags, ...fresh])
      message.success(`已导入 ${fresh.length} 个标签${skipped ? `，跳过重复 ${skipped} 个` : ''}`)
      setImportOpen(false)
    } catch (err) {
      message.error('导入失败：' + err.message)
    }
  }

  // ---- 删除单条 ----
  const handleDelete = async (record) => {
    try {
      await save(tags.filter((t) => t.id !== record.id))
      setSelectedRowKeys((keys) => keys.filter((k) => k !== record.id))
      message.success(`已删除「${record.name}」`)
    } catch (err) {
      message.error('删除失败：' + err.message)
    }
  }

  // ---- 批量删除 ----
  const handleBatchDelete = () => {
    Modal.confirm({
      title: `删除选中的 ${selectedRowKeys.length} 个标签？`,
      content: '删除后要恢复只能重新添加，tags.js 里也会同步删掉。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          const keySet = new Set(selectedRowKeys)
          await save(tags.filter((t) => !keySet.has(t.id)))
          setSelectedRowKeys([])
          message.success(`已删除 ${keySet.size} 个标签`)
        } catch (err) {
          message.error('删除失败：' + err.message)
        }
      }
    })
  }

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (record) => {
    setEditing(record)
    setModalOpen(true)
  }

  return (
    <div>
      <div className="page-title">
        <Title level={4} style={{ margin: 0 }}>
          Tag 列表
        </Title>
        <Space size={8}>
          <Text type="secondary">
            共 {tags.length} 个
            {keyword.trim() ? ` · 筛出 ${filtered.length} 个` : ''}
          </Text>
          <Tag color="magenta">数据文件 src/data/tags.js</Tag>
        </Space>
      </div>
      <div className="page-desc">
        添加 / 编辑的标签会直接写进 <Text code>src/data/tags.js</Text>
        ，批量导入用 Excel 模板；表格上方可以搜标签、中文意思、别名。
      </div>

      {readonly ? (
        <Alert
          style={{ marginBottom: 12 }}
          type="info"
          showIcon
          message="当前是只读模式（没有启动开发服务器），只能查看不能保存。用 npm run dev 启动后才能添加、修改和删除。"
        />
      ) : null}

      <div className="page-toolbar">
        <Button type="primary" icon={<PlusOutlined />} disabled={readonly} onClick={openCreate}>
          添加
        </Button>
        <Button icon={<ImportOutlined />} disabled={readonly} onClick={() => setImportOpen(true)}>
          批量导入
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          disabled={readonly || !selectedRowKeys.length}
          onClick={handleBatchDelete}
        >
          删除{selectedRowKeys.length ? `（${selectedRowKeys.length}）` : ''}
        </Button>
        <Input.Search
          allowClear
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索标签 / 中文意思 / 别名"
          style={{ width: 260, marginLeft: 'auto' }}
        />
      </div>

      <TagList
        data={filtered}
        readonly={readonly}
        tableHeight={tableHeight}
        selectedRowKeys={selectedRowKeys}
        onSelectedChange={setSelectedRowKeys}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <AddTagModal
        open={modalOpen}
        editing={editing}
        onCancel={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmit}
      />

      <ExcelImportModal
        open={importOpen}
        preset={IMPORT_PRESETS.tags}
        onCancel={() => setImportOpen(false)}
        onImport={handleImport}
      />
    </div>
  )
}
