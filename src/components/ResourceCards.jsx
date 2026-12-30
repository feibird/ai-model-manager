import { useState } from 'react'
import {
  Modal, Descriptions, Tag, Typography, Space, Button, Empty, Rate, Divider, message, Popconfirm
} from 'antd'
import { FileImageOutlined, CopyOutlined, LinkOutlined, StarFilled } from '@ant-design/icons'
import { MODEL_TYPES, findOption } from '../utils/constants'

const { Text } = Typography

/**
 * 模型 / LoRA 共用的卡片列表 + 详情弹窗
 *
 * props:
 *  items  数据数组（模型或 LoRA，字段略有不同，下面按 kind 区分）
 *  kind   'model' | 'lora'
 *
 * 卡片样式：方形缩略图 + 底部一行（名称 + 小字说明），点击弹出详情，
 * 详情里展示：基本信息、推荐参数、推荐提示词、网址。
 */

// 两种资源的差异集中在这里，页面上只传 kind
const KIND_CONFIG = {
  model: {
    name: '模型',
    placeholder: '模型',
    // 卡片右下角的小字
    sub: (item) => item.baseModel || item.sizeText || '',
    // 占位块上显示的短标签
    thumbLabel: (item) => findOption(MODEL_TYPES, item.type).label.replace(/ .*/, '')
  },
  lora: {
    name: 'LoRA',
    placeholder: 'LoRA',
    sub: (item) => (item.recommendWeight || item.recommendWeight === 0 ? `w ${item.recommendWeight}` : item.baseModel || ''),
    thumbLabel: () => 'LoRA'
  }
}

/** 复制文本（推荐提示词用） */
async function copyText(text) {
  if (!text) {
    message.warning('这条没有推荐提示词')
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    message.success('已复制')
  } catch (e) {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    if (ok) message.success('已复制')
    else message.error('复制失败，手动选中复制吧')
  }
}

/** 一张卡片 */
function ResourceCard({ item, kind, onOpen }) {
  const config = KIND_CONFIG[kind]
  return (
    <div className="res-card" onClick={() => onOpen(item)}>
      <div className="res-card-thumb">
        {item.image ? (
          <img src={item.image} alt={item.name} />
        ) : (
          <div className="res-card-ph">
            <FileImageOutlined />
            <span>{config.thumbLabel(item)}</span>
          </div>
        )}
        {item.favorite ? (
          <span className="res-card-fav">
            <StarFilled />
          </span>
        ) : null}
      </div>
      <div className="res-card-meta">
        <span className="res-card-name" title={item.name}>
          {item.name}
        </span>
        <span className="res-card-sub">{config.sub(item)}</span>
      </div>
    </div>
  )
}

/** 详情弹窗 */
function DetailModal({ item, kind, onClose, readonly, onEdit, onDelete }) {
  if (!item) return null
  const isModel = kind === 'model'

  return (
    <Modal
      open={!!item}
      onCancel={onClose}
      // 底部：删除 / 编辑 / 关闭（只读时只有关闭）
      footer={
        <Space>
          {!readonly && onDelete ? (
            <Popconfirm
              title={`删除「${item.name}」？`}
              okText="删除"
              cancelText="取消"
              okButtonProps={{ danger: true }}
              onConfirm={() => {
                onClose()
                onDelete(item)
              }}
            >
              <Button danger>删除</Button>
            </Popconfirm>
          ) : null}
          {!readonly && onEdit ? (
            <Button
              onClick={() => {
                onClose()
                onEdit(item)
              }}
            >
              编辑
            </Button>
          ) : null}
          <Button type="primary" onClick={onClose}>
            关闭
          </Button>
        </Space>
      }
      width={760}
      title={
        <Space size={8}>
          <span>{item.name}</span>
          {item.favorite ? <StarFilled style={{ color: '#faad14', fontSize: 14 }} /> : null}
        </Space>
      }
    >
      {/* 基本信息 */}
      <Descriptions size="small" column={2} bordered style={{ marginBottom: 16 }}>
        {isModel ? (
          <>
            <Descriptions.Item label="类型">
              <Tag color={findOption(MODEL_TYPES, item.type).color}>
                {findOption(MODEL_TYPES, item.type).label}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="底模">{item.baseModel || '-'}</Descriptions.Item>
            <Descriptions.Item label="文件大小">{item.sizeText || '-'}</Descriptions.Item>
            <Descriptions.Item label="触发词">{item.triggerWords || '-'}</Descriptions.Item>
          </>
        ) : (
          <>
            <Descriptions.Item label="底模">{item.baseModel || '-'}</Descriptions.Item>
            <Descriptions.Item label="推荐权重">
              {item.recommendWeight || item.recommendWeight === 0 ? item.recommendWeight : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="评分">
              {item.rating ? <Rate disabled value={item.rating} style={{ fontSize: 13 }} /> : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="触发词">{item.triggerWords || '-'}</Descriptions.Item>
          </>
        )}
        <Descriptions.Item label="文件路径" span={2}>
          <Text copyable={{ text: item.filePath }} style={{ wordBreak: 'break-all' }}>
            {item.filePath || '-'}
          </Text>
        </Descriptions.Item>
        {item.tags && item.tags.length ? (
          <Descriptions.Item label="标签" span={2}>
            <Space size={[0, 4]} wrap>
              {item.tags.map((t) => (
                <Tag key={t} color="blue">
                  {t}
                </Tag>
              ))}
            </Space>
          </Descriptions.Item>
        ) : null}
        {item.note ? (
          <Descriptions.Item label="备注" span={2}>
            {item.note}
          </Descriptions.Item>
        ) : null}
      </Descriptions>

      {/* 推荐参数 */}
      <div className="detail-section">
        <Text strong>推荐参数</Text>
        <pre className="detail-pre">{item.recommendParams || '还没有记录'}</pre>
      </div>

      {/* 推荐提示词 */}
      <div className="detail-section">
        <Space style={{ marginBottom: 0 }}>
          <Text strong>推荐提示词</Text>
          <Button size="small" icon={<CopyOutlined />} onClick={() => copyText(item.recommendPrompt)}>
            复制
          </Button>
        </Space>
        <pre className="detail-pre">{item.recommendPrompt || '还没有记录'}</pre>
      </div>

      {/* 网址 */}
      <div className="detail-section">
        <Text strong>网址</Text>
        <div style={{ marginTop: 6 }}>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer">
              <LinkOutlined /> {item.url}
            </a>
          ) : (
            <Text type="secondary">还没有记录</Text>
          )}
        </div>
      </div>

      <Divider style={{ margin: '16px 0 0' }} />
      <Text type="secondary" style={{ fontSize: 12 }}>
        数据来自 src/data/{isModel ? 'models' : 'loras'}.js，加字段改那个文件即可
      </Text>
    </Modal>
  )
}

export default function ResourceCards({ items, kind, readonly, onEdit, onDelete }) {
  const [active, setActive] = useState(null)

  if (!items || !items.length) {
    return <Empty description={`还没有${KIND_CONFIG[kind].name}数据`} />
  }

  return (
    <>
      <div className="res-grid">
        {items.map((item) => (
          <ResourceCard key={item.id || item.name} item={item} kind={kind} onOpen={setActive} />
        ))}
      </div>
      <DetailModal
        item={active}
        kind={kind}
        readonly={readonly}
        onEdit={onEdit}
        onDelete={onDelete}
        onClose={() => setActive(null)}
      />
    </>
  )
}
