import { Modal, Form, Input, Select, Row, Col, Tag } from 'antd'
import { TAG_COLORS, TAG_GROUPS } from '../../utils/constants'

/**
 * 添加 / 编辑 Tag 弹窗（只处理单个）
 * props:
 *  open      是否显示
 *  editing   编辑中的标签；为 null 表示新增
 *  onCancel  关闭
 *  onSubmit  (values) => Promise
 */
export default function AddTagModal({ open, editing, onCancel, onSubmit }) {
  const [form] = Form.useForm()

  // 编辑 / 新增用不同的初始值；配合 destroyOnClose + key，每次打开都是干净的新表单
  const initialValues = editing
    ? {
        name: editing.name,
        group: editing.group,
        translation: editing.translation,
        color: editing.color,
        aliases: editing.aliases || [],
        note: editing.note
      }
    : { group: 'quality', color: 'gold', aliases: [] }

  const handleOk = async () => {
    const values = await form.validateFields()
    await onSubmit({ ...values, aliases: values.aliases || [] })
  }

  return (
    <Modal
      open={open}
      title={editing ? `编辑 Tag：${editing.name}` : '添加 Tag'}
      okText={editing ? '保存' : '添加'}
      cancelText="取消"
      width={720}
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
          <Col span={12}>
            <Form.Item label="标签（英文提示词）" name="name" rules={[{ required: true, message: '填标签内容' }]}>
              <Input placeholder="例如：cinematic lighting" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="分组" name="group" rules={[{ required: true, message: '选分组' }]}>
              <Select options={TAG_GROUPS.map((g) => ({ value: g.value, label: g.label }))} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="中文释义" name="translation">
              <Input placeholder="例如：电影感光照" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="颜色" name="color">
              <Select
                options={TAG_COLORS.map((c) => ({ value: c, label: <Tag color={c}>{c}</Tag> }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="别名" name="aliases" extra="输入后回车添加，多个别名就多个">
              <Select mode="tags" placeholder="例如：倾斜镜头" tokenSeparators={[',', '，']} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="备注" name="note">
              <Input.TextArea rows={2} placeholder="可选" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
