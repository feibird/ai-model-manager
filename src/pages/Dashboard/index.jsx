import { Row, Col, Card, Statistic, List, Typography, Button } from 'antd'
import { DatabaseOutlined, ExperimentOutlined, TagsOutlined, RightOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { mockModels } from '../../data/models'
import { mockLoras } from '../../data/loras'
import { mockTags } from '../../data/tags'

const { Title, Text } = Typography

/**
 * 概览页：三类资源的数量统计 + 快捷入口
 * 数据同样来自 src/data，接接口时替换即可。
 */
export default function Dashboard() {
  const navigate = useNavigate()

  // 最近添加的模型（示例数据没有时间字段，这里就直接取前 5 条）
  const recentModels = mockModels.slice(0, 5)

  const cards = [
    { title: '模型', value: mockModels.length, icon: <DatabaseOutlined />, color: '#1890ff', path: '/models' },
    { title: 'LoRA', value: mockLoras.length, icon: <ExperimentOutlined />, color: '#722ed1', path: '/loras' },
    { title: 'Tag', value: mockTags.length, icon: <TagsOutlined />, color: '#eb2f96', path: '/tags' }
  ]

  return (
    <div>
      <Title level={4} style={{ marginTop: 0 }}>
        概览
      </Title>
      <div className="page-desc">本地模型、LoRA 和标签的总体情况，点卡片可以直接进对应列表。</div>

      <Row gutter={16}>
        {cards.map((c) => (
          <Col xs={24} sm={8} key={c.title}>
            <Card hoverable onClick={() => navigate(c.path)}>
              <Statistic
                title={c.title}
                value={c.value}
                prefix={<span style={{ color: c.color }}>{c.icon}</span>}
                suffix={<Text type="secondary" style={{ fontSize: 14 }}>个</Text>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        title="最近的模型"
        style={{ marginTop: 16 }}
        extra={
          <Button type="link" onClick={() => navigate('/models')}>
            查看全部 <RightOutlined />
          </Button>
        }
      >
        <List
          size="small"
          dataSource={recentModels}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta title={item.name} description={item.note || item.filePath} />
              <Text type="secondary">{item.baseModel || '-'}</Text>
            </List.Item>
          )}
        />
      </Card>
    </div>
  )
}
