import { Modal, Form, Input, Select, Row, Col } from 'antd'
import { NOTE_CATEGORIES } from '../../utils/constants'

/**
 * 新增 / 编辑笔记弹窗
 * props:
 *  open      是否显示
 *  editing   编辑中的笔记；为 null 表示新增
 *  onCancel  关闭
 *  onSubmit  (values) => Promise
 */
export default function NoteFormModal({ open, editing, onCancel, onSubmit }) {
  const [form] = Form.useForm()

  // 用 initialValues + key 回填，保证每次打开都是干净表单
  const initialValues = editing
    ? {
        title: editing.title,
        category: editing.category,
        content: editing.content
      }
    : { category: 'issue', content: '' }

  const handleOk = async () => {
    const values = await form.validateFields()
    await onSubmit(values)
  }

  return (
    <Modal
      open={open}
      title={editing ? '编辑笔记' : '添加笔记'}
      okText={editing ? '保存' : '添加'}
      cancelText="取消"
      width={760}
      onOk={handleOk}
      onCancel={onCancel}
      destroyOnClose
      maskClosable={false}
    >
      <Form
        key={editing ? editing.id : 'new'}
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={initialValues}
      >
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item label="标题" name="title" rules={[{ required: true, message: '写个标题，方便以后找' }]}>
              <Input placeholder="例如：出图显存不足怎么处理" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="分类" name="category" rules={[{ required: true, message: '选个分类' }]}>
              <Select options={NOTE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="内容"
              name="content"
              rules={[{ required: true, message: '写点内容' }]}
              extra="支持多行，回车换行会原样保留"
            >
              <Input.TextArea
                rows={12}
                placeholder={'例如：\n现象：……\n处理办法：\n1. ……\n2. ……'}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
