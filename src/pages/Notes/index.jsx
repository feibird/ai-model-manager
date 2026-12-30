import { useState } from 'react'
import { Typography, Space, Tag, Button, Alert, message, Card, List, Popconfirm, Empty } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ImportOutlined } from '@ant-design/icons'
import useFileCollection from '../../hooks/useFileCollection'
import { NOTE_CATEGORIES, findOption, formatTime } from '../../utils/constants'
import { mockNotes } from '../../data/notes'
import NoteFormModal from './NoteFormModal'
// 通用 Excel 导入组件
import ExcelImportModal from '../../components/common/ExcelImportModal'
import { IMPORT_PRESETS } from '../../components/common/importPresets'

const { Title, Text } = Typography

/** 新笔记 id：接着 nN 往下排 */
function nextSeq(list) {
  return list.reduce((max, n) => {
    const m = String(n.id || '').match(/^n(\d+)$/)
    return m ? Math.max(max, Number(m[1])) : max
  }, 0)
}

/**
 * 笔记页
 * 用来记录绘图时遇到的问题、解决方式、模型参数、LoRA 组合等
 * 数据保存在 src/data/notes.js（需要 npm run dev 才能写回文件）
 */
export default function NotesPage() {
  const { list, save, readonly } = useFileCollection('notes', mockNotes)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [importOpen, setImportOpen] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (note) => {
    setEditing(note)
    setModalOpen(true)
  }

  // 新增 / 编辑 保存
  const handleSubmit = async (values) => {
    const now = Date.now()
    try {
      if (editing) {
        await save(list.map((n) => (n.id === editing.id ? { ...n, ...values, updatedAt: now } : n)))
        message.success('已保存修改')
      } else {
        const note = { id: `n${nextSeq(list) + 1}`, ...values, createdAt: now, updatedAt: now }
        // 新笔记放最上面，方便马上看到
        await save([note, ...list])
        message.success('已添加笔记')
      }
      setModalOpen(false)
      setEditing(null)
    } catch (err) {
      message.error('保存失败：' + err.message)
    }
  }

  // 删除
  const handleDelete = async (note) => {
    try {
      await save(list.filter((n) => n.id !== note.id))
      message.success('已删除')
    } catch (err) {
      message.error('删除失败：' + err.message)
    }
  }

  // Excel 批量导入：同标题跳过，id 接着 nN 排，时间用导入时刻
  const handleImport = async (rows) => {
    const titles = new Set(list.map((n) => String(n.title || '').trim().toLowerCase()))
    let seq = nextSeq(list)
    const now = Date.now()
    const fresh = []
    let skipped = 0

    rows.forEach((row) => {
      const key = String(row.title || '').trim().toLowerCase()
      if (!key || titles.has(key)) {
        skipped += 1
        return
      }
      titles.add(key)
      seq += 1
      fresh.push({ id: `n${seq}`, ...row, createdAt: now, updatedAt: now })
    })

    if (!fresh.length) {
      message.warning('这些笔记标题都已经存在了')
      return
    }

    try {
      await save([...fresh, ...list])
      message.success(`已导入 ${fresh.length} 条笔记${skipped ? `，跳过重复 ${skipped} 条` : ''}`)
      setImportOpen(false)
    } catch (err) {
      message.error('导入失败：' + err.message)
    }
  }

  return (
    <div>
      <div className="page-title">
        <Title level={4} style={{ margin: 0 }}>
          笔记
        </Title>
        <Space size={8}>
          <Text type="secondary">共 {list.length} 条</Text>
          <Tag color="orange">数据文件 src/data/notes.js</Tag>
        </Space>
      </div>
      <div className="page-desc">
        记录绘图时踩的坑、解决办法、某模型该用什么参数、LoRA 怎么组合，写给自己看的。
      </div>

      {readonly ? (
        <Alert
          style={{ marginBottom: 12 }}
          type="info"
          showIcon
          message="当前是只读模式（没有启动开发服务器），只能查看不能保存。用 npm run dev 启动后才能新增和修改。"
        />
      ) : null}

      <div className="page-toolbar">
        <Button type="primary" icon={<PlusOutlined />} disabled={readonly} onClick={openCreate}>
          添加笔记
        </Button>
        <Button icon={<ImportOutlined />} disabled={readonly} onClick={() => setImportOpen(true)}>
          批量导入
        </Button>
      </div>

      {list.length ? (
        <List
          dataSource={list}
          split={false}
          renderItem={(item) => {
            const cat = findOption(NOTE_CATEGORIES, item.category)
            return (
              <List.Item style={{ display: 'block', padding: 0, marginBottom: 12, border: 'none' }}>
                <Card
                  size="small"
                  title={
                    <Space size={8}>
                      <Tag color={cat.color}>{cat.label}</Tag>
                      <Text strong>{item.title}</Text>
                    </Space>
                  }
                  extra={
                    readonly ? null : (
                      <Space size={0}>
                        <Button
                          type="link"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => openEdit(item)}
                        >
                          编辑
                        </Button>
                        <Popconfirm
                          title="删除这条笔记？"
                          okText="删除"
                          cancelText="取消"
                          okButtonProps={{ danger: true }}
                          onConfirm={() => handleDelete(item)}
                        >
                          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                            删除
                          </Button>
                        </Popconfirm>
                      </Space>
                    )
                  }
                >
                  {/* 多行内容原样显示，保留换行 */}
                  <div className="note-content">{item.content}</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    更新于 {formatTime(item.updatedAt)}
                  </Text>
                </Card>
              </List.Item>
            )
          }}
        />
      ) : (
        <Empty description="还没有笔记，点「添加笔记」写第一条" />
      )}

      <NoteFormModal
        open={modalOpen}
        editing={editing}
        onCancel={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmit}
      />

      {/* 通用 Excel 导入：传 preset 就能用，落库逻辑在本页的 handleImport 里 */}
      <ExcelImportModal
        open={importOpen}
        preset={IMPORT_PRESETS.notes}
        onCancel={() => setImportOpen(false)}
        onImport={handleImport}
      />
    </div>
  )
}
