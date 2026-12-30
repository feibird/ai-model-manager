import { useMemo, useState } from 'react'
import {
  Card, Button, Space, Typography, Tag, Input, message, Divider
} from 'antd'
import {
  DownOutlined, RightOutlined, ThunderboltOutlined, CopyOutlined, ClearOutlined
} from '@ant-design/icons'
import { TAG_GROUPS } from '../../utils/constants'
import useTags from './useTags'

const { Title, Text } = Typography

/** 复制到剪贴板，带老浏览器兜底 */
async function copyText(text) {
  if (!text) {
    message.warning('还没有内容')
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
    else message.error('复制失败，手动全选复制吧')
  }
}

/**
 * Tag 随机生成页（页面2）
 *
 * 交互：
 *   1. 上方按分组列出全部标签，中文名显示，点一下就选中（再点取消）
 *   2. 分组可以收起 / 展开，标签多的时候不占地方
 *   3. 点「生成提示词」，把选中的词分别拼成英文、中文两段，各自有复制按钮
 */
export default function TagRandom() {
  const { tags } = useTags()

  // 选中的标签（存 name，英文提示词就是它本身）
  const [selected, setSelected] = useState([])
  // 收起的分组 value 列表（默认都展开）
  const [collapsed, setCollapsed] = useState([])
  // 搜索词：搜中文释义、英文名、别名，搜的时候自动展开所有分组
  const [keyword, setKeyword] = useState('')

  const [enText, setEnText] = useState('')
  const [zhText, setZhText] = useState('')

  // 按搜索词过滤后的标签
  const kw = keyword.trim().toLowerCase()
  const matched = useMemo(() => {
    if (!kw) return tags
    return tags.filter((t) =>
      [t.name, t.translation, ...(t.aliases || [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(kw))
    )
  }, [tags, kw])

  // 按 TAG_GROUPS 顺序把标签分组，空分组不显示
  const groups = useMemo(
    () =>
      TAG_GROUPS.map((g) => ({
        ...g,
        items: matched.filter((t) => t.group === g.value)
      })).filter((g) => g.items.length),
    [matched]
  )

  const isSelected = (name) => selected.includes(name)

  /** 点标签：选中 / 取消 */
  const toggleTag = (name) => {
    setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]))
  }

  /** 收起 / 展开一个分组 */
  const toggleGroup = (value) => {
    setCollapsed((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]))
  }

  const expandAll = () => setCollapsed([])
  const collapseAll = () => setCollapsed(groups.map((g) => g.value))

  /** 随机选 6 个（从当前筛选出来的标签里抽，不重复） */
  const randomPick = () => {
    if (!matched.length) return
    const shuffled = [...matched]
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    setSelected(shuffled.slice(0, Math.min(6, shuffled.length)).map((t) => t.name))
  }

  /** 生成：按数据里的顺序拼英文 / 中文两段 */
  const generate = () => {
    const picked = tags.filter((t) => selected.includes(t.name))
    if (!picked.length) {
      message.warning('先点选几个标签')
      return
    }
    setEnText(picked.map((t) => t.name).join(', '))
    // 中文用 translation，没有就退回英文名
    setZhText(picked.map((t) => t.translation || t.name).join('，'))
  }

  return (
    <div>
      <div className="page-title">
        <Title level={4} style={{ margin: 0 }}>
          Tag 随机生成
        </Title>
        <Text type="secondary">点选中文标签 → 生成英文提示词</Text>
      </div>
      <div className="page-desc">
        分组下面的中文标签点一下就选中（蓝色高亮），选错了再点一下取消。标签多的分组可以收起，上面的搜索框可以直接找词。
      </div>

      {/* 搜索：只影响下面展示哪些标签，已选的不会丢 */}
      <Input.Search
        allowClear
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="搜索标签 / 中文意思 / 别名"
        style={{ maxWidth: 360, marginBottom: 12 }}
      />

      {/* 第一步：点选标签 */}
      <Card
        size="small"
        title={
          <Space size={8}>
            <span>1. 点选标签</span>
            <Text type="secondary" style={{ fontSize: 12 }}>
              已选 {selected.length} 个
              {kw ? ` · 搜到 ${matched.length} 个` : ''}
            </Text>
          </Space>
        }
        extra={
          <Space size={4}>
            <Button size="small" onClick={expandAll}>
              全部展开
            </Button>
            <Button size="small" onClick={collapseAll}>
              全部收起
            </Button>
            <Button size="small" icon={<ThunderboltOutlined />} onClick={randomPick}>
              随机选词
            </Button>
            <Button size="small" icon={<ClearOutlined />} onClick={() => setSelected([])} disabled={!selected.length}>
              清空选择
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        {groups.length ? (
          groups.map((g, index) => {
            // 搜索时所有分组都展开，方便直接看到结果
            const open = kw ? true : !collapsed.includes(g.value)
            const pickedCount = g.items.filter((t) => isSelected(t.name)).length

            return (
              <div key={g.value}>
                {index > 0 ? <Divider style={{ margin: '10px 0' }} /> : null}

                {/* 分组标题：点一下收起 / 展开 */}
                <div
                  onClick={() => toggleGroup(g.value)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    userSelect: 'none',
                    padding: '2px 0'
                  }}
                >
                  {open ? <DownOutlined style={{ fontSize: 10 }} /> : <RightOutlined style={{ fontSize: 10 }} />}
                  <Tag color={g.color} style={{ marginRight: 0 }}>
                    {g.label}
                  </Tag>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {g.items.length} 个
                    {pickedCount ? ` · 已选 ${pickedCount}` : ''}
                  </Text>
                </div>

                {/* 分组内容：中文标签一排排 */}
                {open ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, paddingLeft: 18 }}>
                    {g.items.map((t) => (
                      <Tag.CheckableTag
                        key={t.id || t.name}
                        checked={isSelected(t.name)}
                        onChange={() => toggleTag(t.name)}
                      >
                        <span title={t.name}>{t.translation || t.name}</span>
                      </Tag.CheckableTag>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })
        ) : (
          <Text type="secondary">
            {kw ? '没搜到标签，换个词试试' : '还没有标签，先去「Tag 列表」页添加'}
          </Text>
        )}
      </Card>

      {/* 第二步：生成两段提示词 */}
      <Card
        size="small"
        title="2. 生成提示词"
        extra={
          <Button type="primary" icon={<ThunderboltOutlined />} onClick={generate}>
            生成
          </Button>
        }
      >
        <div style={{ marginBottom: 12 }}>
          <Space style={{ marginBottom: 6 }}>
            <Text strong>英文提示词</Text>
            <Button size="small" icon={<CopyOutlined />} onClick={() => copyText(enText)}>
              复制
            </Button>
          </Space>
          <Input.TextArea
            value={enText}
            onChange={(e) => setEnText(e.target.value)}
            rows={3}
            placeholder="生成后这里是对应的英文 tag，可以直接粘到正向提示词里"
          />
        </div>

        <div>
          <Space style={{ marginBottom: 6 }}>
            <Text strong>中文提示词</Text>
            <Button size="small" icon={<CopyOutlined />} onClick={() => copyText(zhText)}>
              复制
            </Button>
          </Space>
          <Input.TextArea
            value={zhText}
            onChange={(e) => setZhText(e.target.value)}
            rows={3}
            placeholder="生成后这里是中文释义，方便自己看或给别人解释"
          />
        </div>
      </Card>
    </div>
  )
}
