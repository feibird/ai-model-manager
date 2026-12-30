import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/lib/locale/zh_CN'
// antd 4.x 的样式需要整体引入
import 'antd/dist/antd.css'
import App from './App'
import './styles/global.css'

/**
 * 应用入口
 * 使用 HashRouter：打包后不需要后端路由，任何静态服务器（甚至本地简单的 http 服务）都能直接跑，
 * 弱网/离线环境比较稳。
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <HashRouter>
        <App />
      </HashRouter>
    </ConfigProvider>
  </React.StrictMode>
)
