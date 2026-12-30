import { useMemo } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Menu, Typography } from 'antd'
import {
  DashboardOutlined,
  DatabaseOutlined,
  ExperimentOutlined,
  TagsOutlined,
  ThunderboltOutlined,
  FileTextOutlined
} from '@ant-design/icons'

import Dashboard from './pages/Dashboard'
import ModelsPage from './pages/Models'
import LorasPage from './pages/Loras'
import TagsPage from './pages/Tags'
import TagRandom from './pages/Tags/TagRandom'
import NotesPage from './pages/Notes'

const { Header, Sider, Content } = Layout
const { Title } = Typography

/**
 * 应用主框架：左侧导航 + 顶部标题 + 内容区
 * 新增一个资源大类时，在 src/pages 下建文件夹，然后在下面菜单和 Routes 里各加一行即可。
 */
export default function App() {
  const location = useLocation()
  const navigate = useNavigate()

  // 菜单配置：key 直接对应路由路径，少写一层映射
  const menuItems = useMemo(
    () => [
      { key: '/dashboard', icon: <DashboardOutlined />, label: '概览' },
      { key: '/models', icon: <DatabaseOutlined />, label: '模型管理' },
      { key: '/loras', icon: <ExperimentOutlined />, label: 'LoRA 管理' },
      { key: '/tags', icon: <TagsOutlined />, label: 'Tag 列表' },
      { key: '/tags/random', icon: <ThunderboltOutlined />, label: 'Tag 随机生成' },
      { key: '/notes', icon: <FileTextOutlined />, label: '笔记' }
    ],
    []
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={200} theme="dark" breakpoint="lg" collapsedWidth={64}>
        <div className="app-logo">
          <span className="app-logo-text">AI 资源台</span>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header className="app-header">
          <Title level={5} style={{ margin: 0, color: '#fff' }}>
            AI 模型管理台
          </Title>
          <span className="app-header-tip">ai-model-manager · 数据来自 src/data</span>
        </Header>

        <Content className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/models" element={<ModelsPage />} />
            <Route path="/loras" element={<LorasPage />} />
            <Route path="/tags" element={<TagsPage />} />
            {/* Tag 的第二个页面：按分组随机抽词 */}
            <Route path="/tags/random" element={<TagRandom />} />
            {/* 笔记：问题、参数、组合的随手记录 */}
            <Route path="/notes" element={<NotesPage />} />
            {/* 未知路径回概览 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}
