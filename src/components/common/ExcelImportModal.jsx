import { useState } from 'react'
import { Modal, Upload, Button, Table, Alert, Typography, Space, Tag as AntTag, message } from 'antd'
import { InboxOutlined, DownloadOutlined } from '@ant-design/icons'
import * as XLSX from 'xlsx'
import { templateUrl } from './importPresets'

const { Text } = Typography

/**
 * 通用 Excel 导入弹窗
 *
 * 用法：传一个预设（src/components/common/importPresets.js 里的 IMPORT_PRESETS.xxx），
 * 选文件 → 解析 → 预览 → 确认，确认后把行数据交给 onImport 处理（去重、生成 id 由页面自己做）。
 *
 * props:
 *   open      是否显示
 *   preset    IMPORT_PRESETS 里的一个预设
 *   onCancel  关闭
 *   onImport  (rows) => Promise，rows 已经按列定义转换好类型
 */
export default function ExcelImportModal({ open, preset, onCancel, onImport }) {
  const [rows, setRows] = useState([])
  const [errors, setErrors] = useState([])
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setRows([])
    setErrors([])
    setFileName('')
  }

  const handleClose = () => {
    reset()
    onCancel()
  }

  /** 把单元格值按列类型转成数据里的值 */
  const convertCell = (raw, col) => {
    const text = raw === undefined || raw === null ? '' : String(raw).trim()
    if (!text) return undefined

    if (col.type === 'number') {
      const num = Number(text)
      return Number.isFinite(num) ? num : undefined
    }
    if (col.type === 'tags') {
      return text
        .split(/[,，、;；]/)
        .map((s) => s.trim())
        .filter(Boolean)
    }
    if (col.type === 'bool') {
      return ['是', '对', 'true', '1', 'y', 'yes', '√'].includes(text.toLowerCase())
    }
    if (col.type === 'enum') {
      const opts = col.options || []
      // 比较时忽略空格，这样「问题/解决」也能匹配「问题 / 解决」
      const norm = (s) => String(s).replace(/\s+/g, '').toLowerCase()
      const t = norm(text)
      // 允许写中文标签、英文值，甚至只写前半段（比如「主模型」能匹配到 Checkpoint 主模型）
      const hit =
        opts.find((o) => norm(o.label) === t) ||
        opts.find((o) => norm(o.value) === t) ||
        opts.find((o) => norm(o.label).includes(t))
      return hit ? hit.value : undefined
    }
    return text
  }

  /** 解析 Excel：第一行是表头，按列定义里的 title 找列 */
  const parseWorkbook = (data) => {
    const wb = XLSX.read(data, { type: 'array' })
    const sheet = wb.Sheets[wb.SheetNames[0]]
    if (!sheet) return { rows: [], errors: [{ row: '-', message: '这个文件里没有工作表' }] }

    // header:1 → 每行是数组，raw:false → 用单元格显示的文字（日期、数字不会变科学计数法）
    const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false })
    if (!matrix.length) return { rows: [], errors: [{ row: '-', message: '表格是空的' }] }

    const header = matrix[0].map((h) => String(h || '').trim())
    // 表头文字 → 列定义
    const colIndex = {}
    const missing = []
    preset.columns.forEach((col) => {
      const i = header.findIndex((h) => h === col.title || h === col.key)
      if (i >= 0) colIndex[col.key] = i
      else if (col.required) missing.push(col.title)
    })

    if (missing.length) {
      return {
        rows: [],
        errors: [{ row: '-', message: `表头缺少必填列：${missing.join('、')}，表头要和模板一致` }]
      }
    }

    const out = []
    const errs = []

    matrix.slice(1).forEach((cells, index) => {
      const excelRow = index + 2 // 第一行是表头
      const item = {}
      let empty = true

      preset.columns.forEach((col) => {
        const raw = cells[colIndex[col.key]]
        const value = convertCell(raw, col)
        if (value !== undefined) empty = false
        item[col.key] = value
      })

      if (empty) return // 整行空着，跳过（Excel 常见尾部空行）

      preset.columns.forEach((col) => {
        if (col.required && (item[col.key] === undefined || item[col.key] === '')) {
          errs.push({ row: excelRow, message: `「${col.title}」没填` })
        }
        if (col.type === 'number' && item[col.key] === undefined && cells[colIndex[col.key]]) {
          errs.push({ row: excelRow, message: `「${col.title}」不是数字：${cells[colIndex[col.key]]}` })
        }
        if (col.type === 'enum' && item[col.key] === undefined && cells[colIndex[col.key]]) {
          errs.push({
            row: excelRow,
            message: `「${col.title}」不认识：${cells[colIndex[col.key]]}（可选：${(col.options || [])
              .map((o) => o.label)
              .join(' / ')}）`
          })
        }
      })

      // 必填列空了的行不算解析成功
      const invalid = preset.columns.some(
        (col) => col.required && (item[col.key] === undefined || item[col.key] === '')
      )
      if (invalid) return

      // 没填的列用默认值兜底
      preset.columns.forEach((col) => {
        if (item[col.key] === undefined && col.default !== undefined) item[col.key] = col.default
      })

      out.push(item)
    })

    return { rows: out, errors: errs }
  }

  /** 选文件后立刻解析，不自动上传 */
  const beforeUpload = async (file) => {
    setLoading(true)
    // 换文件时先清掉上一次的预览
    setRows([])
    setErrors([])
    try {
      const data = await file.arrayBuffer()
      const result = parseWorkbook(data)
      setRows(result.rows)
      setErrors(result.errors)
      setFileName(file.name)
      if (!result.rows.length && !result.errors.length) {
        message.warning('没读到数据，检查一下是不是只填了表头')
      }
    } catch (err) {
      message.error('解析失败：' + err.message)
    } finally {
      setLoading(false)
    }
    return false // 阻止 antd 自己上传
  }

  const confirm = async () => {
    if (!rows.length) {
      message.warning('没有可导入的数据')
      return
    }
    await onImport(rows)
    reset()
  }

  // 预览表格：列就是预设里的列，内容太长省略
  const previewColumns = preset.columns.map((col) => ({
    title: col.title,
    dataIndex: col.key,
    width: 150,
    ellipsis: true,
    render: (value) => {
      if (Array.isArray(value)) return value.join('、')
      if (typeof value === 'boolean') return value ? '是' : '否'
      if (value === undefined || value === '') return <Text type="secondary">-</Text>
      return String(value)
    }
  }))

  return (
    <Modal
      open={open}
      title={`导入${preset.label}（Excel）`}
      width={860}
      okText={`导入 ${rows.length} 条`}
      okButtonProps={{ disabled: !rows.length }}
      cancelText="取消"
      onOk={confirm}
      onCancel={handleClose}
      maskClosable={false}
    >
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 12 }}
        message={
          <Space size={8} wrap>
            <span>
              先下载模板，按表头填好再上传。表头文字要和模板一致，列顺序可以调；「名称 / 标签 / 标题」这类
              必填列不能空。
            </span>
            <Button
              size="small"
              icon={<DownloadOutlined />}
              href={templateUrl(preset)}
              target="_blank"
              rel="noreferrer"
            >
              下载模板
            </Button>
          </Space>
        }
      />

      <Upload.Dragger
        accept=".xlsx,.xls"
        multiple={false}
        showUploadList={false}
        beforeUpload={beforeUpload}
        disabled={loading}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">点这里选 Excel 文件，或者直接把文件拖进来</p>
        <p className="ant-upload-hint">
          支持 .xlsx / .xls，只读第一个工作表{fileName ? ` · 当前文件：${fileName}` : ''}
        </p>
      </Upload.Dragger>

      {errors.length ? (
        <Alert
          style={{ marginTop: 12 }}
          type="warning"
          showIcon
          message={`有 ${errors.length} 处需要看下（这些行没有算进导入）`}
          description={
            <div style={{ maxHeight: 120, overflow: 'auto', fontSize: 12 }}>
              {errors.slice(0, 20).map((e, i) => (
                <div key={i}>
                  第 {e.row} 行：{e.message}
                </div>
              ))}
            </div>
          }
        />
      ) : null}

      {rows.length ? (
        <>
          <div style={{ margin: '12px 0 8px' }}>
            <Space size={8}>
              <AntTag color="green">解析成功 {rows.length} 条</AntTag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                下面只预览，点「导入」才会写进数据文件
              </Text>
            </Space>
          </div>
          <Table
            size="small"
            rowKey={(_, i) => i}
            dataSource={rows}
            columns={previewColumns}
            scroll={{ x: preset.columns.length * 150, y: 220 }}
            pagination={false}
          />
        </>
      ) : null}
    </Modal>
  )
}
