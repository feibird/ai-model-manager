import { Table, Tag, Space, Typography, Popconfirm, Button } from 'antd'
import { TAG_GROUPS, findOption } from '../../utils/constants'

const { Text } = Typography

/**
 * Tag 表格
 * props:
 *  data              标签数组
 *  readonly          只读时隐藏编辑/删除
 *  tableHeight       表格主体的固定高度（纵向滚动在表格内部，页面高度不变）
 *  selectedRowKeys   勾选的行 id
 *  onSelectedChange  勾选变化
 *  onEdit / onDelete 行操作
 */
export default function TagList({
  data,
  readonly,
  tableHeight,
  selectedRowKeys,
  onSelectedChange,
  onEdit,
  onDelete
}) {
  const columns = [
    {
      title: '标签',
      dataIndex: 'name',
      width: 190,
      render: (name, record) => <Tag color={record.color || 'blue'}>{name}</Tag>
    },
    {
      title: '分组',
      dataIndex: 'group',
      width: 110,
      filters: TAG_GROUPS.map((g) => ({ text: g.label, value: g.value })),
      onFilter: (value, record) => record.group === value,
      render: (group) => {
        const opt = findOption(TAG_GROUPS, group)
        return <Tag color={opt.color}>{opt.label}</Tag>
      }
    },
    {
      title: '中文释义',
      dataIndex: 'translation',
      width: 160,
      ellipsis: { showTitle: true },
      render: (v) => v || <Text type="secondary">-</Text>
    },
    {
      title: '别名',
      dataIndex: 'aliases',
      width: 140,
      render: (aliases) =>
        aliases && aliases.length ? (
          <Space size={[0, 4]} wrap>
            {aliases.map((a) => (
              <Tag key={a}>{a}</Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        )
    },
    {
      title: '备注',
      dataIndex: 'note',
      ellipsis: { showTitle: true },
      render: (v) => v || <Text type="secondary">-</Text>
    },
    {
      title: '操作',
      width: 110,
      fixed: 'right',
      className: 'table-action',
      render: (_, record) =>
        readonly ? (
          <Text type="secondary">-</Text>
        ) : (
          <Space size={0}>
            <Button type="link" size="small" onClick={() => onEdit(record)}>
              编辑
            </Button>
            <Popconfirm
              title="删除这个标签？"
              okText="删除"
              cancelText="取消"
              okButtonProps={{ danger: true }}
              onConfirm={() => onDelete(record)}
            >
              <Button type="link" size="small" danger>
                删除
              </Button>
            </Popconfirm>
          </Space>
        )
    }
  ]

  return (
    // fixed-table 配合 global.css 里的样式，让表格主体高度固定：数据多少页面都不动
    <div className="fixed-table" style={{ '--table-h': `${tableHeight}px` }}>
      <Table
        rowKey="id"
        size="middle"
        dataSource={data}
        columns={columns}
        // y 固定高度：表头和分页不动，数据在表格里滚动
        scroll={{ x: 860, y: tableHeight }}
        rowSelection={
          readonly
            ? undefined
            : {
                selectedRowKeys,
                onChange: onSelectedChange,
                preserveSelectedRowKeys: true
              }
        }
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 个标签`
        }}
      />
    </div>
  )
}
