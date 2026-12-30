import { Form, Modal, Input, Select, InputNumber, Rate, Switch, Row, Col } from 'antd'
import { MODEL_TYPES, BASE_MODELS } from '../utils/constants'

/**
 * 模型 / LoRA 共用的新增、编辑弹窗
 * props:
 *  open      是否显示
 *  kind      'model' | 'lora'
 *  editing   编辑中的对象；为 null 表示新增
 *  onCancel  关闭
 *  onSubmit  (values) => Promise
 */
export default function ResourceFormModal({ open, kind, editing, onCancel, onSubmit }) {
  const [form] = Form.useForm()
  const isModel = kind === 'model'
  const label = isModel ? '模型' : 'LoRA'

  // 新增时的默认值；编辑时用整条数据回填
  const initialValues = editing
    ? {
        name: editing.name,
        type: editing.type,
        baseModel: editing.baseModel,
        triggerWords: editing.triggerWords,
        sizeText: editing.sizeText,
        recommendWeight: editing.recommendWeight,
        rating: editing.rating,
        filePath: editing.filePath,
        image: editing.image,
        tags: editing.tags || [],
        favorite: !!editing.favorite,
        recommendParams: editing.recommendParams,
        recommendPrompt: editing.recommendPrompt,
        url: editing.url,
        note: editing.note
      }
    : isModel
      ? { type: 'checkpoint', favorite: false, tags: [] }
      : { favorite: false, tags: [], recommendWeight: 0.7, rating: 3 }

  const handleOk = async () => {
    const values = await form.validateFields()
    await onSubmit({ ...values, tags: values.tags || [] })
  }

  return (
    <Modal
      open={open}
      title={editing ? `编辑${label}：${editing.name}` : `添加${label}`}
      okText={editing ? '保存' : '添加'}
      cancelText="取消"
      width={780}
      top={24}
      // 表单比较长，弹窗主体做成内部滚动，窗口再小也能看到底部按钮
      bodyStyle={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', paddingRight: 12 }}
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
            <Form.Item label="名称" name="name" rules={[{ required: true, message: '给个名字' }]}>
              <Input placeholder={isModel ? '例如：Illustrious XL v1.0' : '例如：szq_角色_v3'} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="底模系列" name="baseModel">
              <Select
                allowClear
                placeholder="例如 Illustrious / SDXL"
                options={BASE_MODELS.map((b) => ({ value: b, label: b }))}
              />
            </Form.Item>
          </Col>

          {isModel ? (
            <>
              <Col span={12}>
                <Form.Item label="类型" name="type" rules={[{ required: true, message: '选类型' }]}>
                  <Select options={MODEL_TYPES.map((t) => ({ value: t.value, label: t.label }))} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="文件大小" name="sizeText">
                  <Input placeholder="例如 6.6GB" />
                </Form.Item>
              </Col>
            </>
          ) : (
            <>
              <Col span={12}>
                <Form.Item label="推荐权重" name="recommendWeight">
                  <InputNumber min={0} max={2} step={0.05} style={{ width: '100%' }} placeholder="0.7" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="评分" name="rating">
                  <Rate />
                </Form.Item>
              </Col>
            </>
          )}

          <Col span={24}>
            <Form.Item
              label="触发词"
              name="triggerWords"
              extra={isModel ? '模型自带的触发词写这里，没有可留空' : '不含触发词的话，写完提示词也出不来效果'}
            >
              <Input placeholder="例如：szq" />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="文件路径" name="filePath">
              <Input placeholder="F:\ComfyUI\models\loras\xxx.safetensors" />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="缩略图地址" name="image" extra="填图片 URL 才会在卡片上显示缩略图；留空显示类型占位块">
              <Input placeholder="https://... 或 data:... " />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="标签" name="tags" extra="输入后回车添加，多个标签就多个">
              <Select mode="tags" placeholder="例如：御姐、锁脸" tokenSeparators={[',', '，']} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="推荐参数" name="recommendParams">
              <Input.TextArea
                rows={4}
                placeholder={'采样器：DPM++ 2M Karras\n步数：28\nCFG：6.5\n尺寸：832 × 1216'}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="推荐提示词" name="recommendPrompt">
              <Input.TextArea
                rows={3}
                placeholder="masterpiece, best quality, 1girl, solo, ..."
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item label="网址" name="url">
              <Input placeholder="https://civitai.com/models/xxxxxx" />
            </Form.Item>
          </Col>

          <Col span={16}>
            <Form.Item label="备注" name="note">
              <Input placeholder="用途、搭配、注意事项" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="收藏" name="favorite" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
