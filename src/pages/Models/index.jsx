import { useState } from 'react'
import { Typography, Space, Tag, Button, Alert, message } from 'antd'
import { PlusOutlined, ImportOutlined } from '@ant-design/icons'
import useFileCollection from '../../hooks/useFileCollection'
import { mockModels } from '../../data/models'
import ResourceCards from '../../components/ResourceCards'
import ResourceFormModal from '../../components/ResourceFormModal'
// 通用 Excel 导入组件
import ExcelImportModal from '../../components/common/ExcelImportModal'
import { IMPORT_PRESETS } from '../../components/common/importPresets'

const { Title, Text } = Typography

/** 新模型 id：接着 mN 往下排 */
function nextSeq(list) {
  return list.reduce((max, it) => {
    const m = String(it.id || '').match(/^m(\d+)$/)
    return m ? Math.max(max, Number(m[1])) : max
  }, 0)
}

/**
 * 模型管理页
 * 卡片列表 + 详情，支持添加 / 编辑 / 删除，数据写回 src/data/models.js（需要 npm run dev）
 */
export default function ModelsPage() {
  const { list, save, readonly } = useFileCollection('models', mockModels)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [importOpen, setImportOpen] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setModalOpen(true)
  }

  // 新增 / 编辑 保存
  const handleSubmit = async (values) => {
    try {
      if (editing) {
        await save(list.map((it) => (it.id === editing.id ? { ...it, ...values } : it)))
        message.success('已保存修改')
      } else {
        const item = { id: `m${nextSeq(list) + 1}`, favorite: false, ...values }
        await save([item, ...list])
        message.success('已添加模型')
      }
      setModalOpen(false)
      setEditing(null)
    } catch (err) {
      message.error('保存失败：' + err.message)
    }
  }

  // 删除
  const handleDelete = async (item) => {
    try {
      await save(list.filter((it) => it.id !== item.id))
      message.success(`已删除「${item.name}」`)
    } catch (err) {
      message.error('删除失败：' + err.message)
    }
  }

  // Excel 批量导入：同名跳过，id 接着 mN 排
  const handleImport = async (rows) => {
    const names = new Set(list.map((it) => String(it.name || '').trim().toLowerCase()))
    let seq = nextSeq(list)
    const fresh = []
    let skipped = 0

    rows.forEach((row) => {
      const key = String(row.name || '').trim().toLowerCase()
      if (!key || names.has(key)) {
        skipped += 1
        return
      }
      names.add(key)
      seq += 1
      fresh.push({ id: `m${seq}`, ...row })
    })

    if (!fresh.length) {
      message.warning('这些模型都已经存在了')
      return
    }

    try {
      await save([...fresh, ...list])
      message.success(`已导入 ${fresh.length} 个模型${skipped ? `，跳过重复 ${skipped} 个` : ''}`)
      setImportOpen(false)
    } catch (err) {
      message.error('导入失败：' + err.message)
    }
  }

  return (
    <div>
      <div className="page-title">
        <Title level={4} style={{ margin: 0 }}>
          模型管理
        </Title>
        <Space size={8}>
          <Text type="secondary">共 {list.length} 个</Text>
          <Tag color="magenta">数据文件 src/data/models.js</Tag>
        </Space>
      </div>
      <div className="page-desc">
        Checkpoint / VAE / ControlNet / 放大模型的清单，点卡片看推荐参数、推荐提示词和网址。
      </div>

      {readonly ? (
        <Alert
          style={{ marginBottom: 12 }}
          type="info"
          showIcon
          message="当前是只读模式（没有启动开发服务器），只能查看不能保存。用 npm run dev 启动后才能添加、编辑和删除。"
        />
      ) : null}

      <div className="page-toolbar">
        <Button type="primary" icon={<PlusOutlined />} disabled={readonly} onClick={openCreate}>
          添加模型
        </Button>
        <Button icon={<ImportOutlined />} disabled={readonly} onClick={() => setImportOpen(true)}>
          批量导入
        </Button>
      </div>

      <ResourceCards
        items={list}
        kind="model"
        readonly={readonly}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <ResourceFormModal
        open={modalOpen}
        kind="model"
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
        preset={IMPORT_PRESETS.models}
        onCancel={() => setImportOpen(false)}
        onImport={handleImport}
      />
    </div>
  )
}
