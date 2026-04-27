import React, { useState, useEffect } from 'react'
import CustomerManagement from './components/CustomerManagement'
import FollowUpRecords from './components/FollowUpRecords'
import Dashboard from './components/Dashboard'
import ImportExport from './components/ImportExport'
import Login from './components/Login'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true'
    setIsLoggedIn(loggedIn)
  }, [])

  const handleLogin = (success: boolean) => {
    setIsLoggedIn(success)
  }

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('username')
    setIsLoggedIn(false)
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-blue-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">CRM 客户关系管理系统</h1>
          <div className="space-x-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded ${activeTab === 'dashboard' ? 'bg-blue-700' : 'hover:bg-blue-700'}`}
            >
              仪表盘
            </button>
            <button 
              onClick={() => setActiveTab('customers')}
              className={`px-4 py-2 rounded ${activeTab === 'customers' ? 'bg-blue-700' : 'hover:bg-blue-700'}`}
            >
              客户管理
            </button>
            <button 
              onClick={() => setActiveTab('followups')}
              className={`px-4 py-2 rounded ${activeTab === 'followups' ? 'bg-blue-700' : 'hover:bg-blue-700'}`}
            >
              跟进记录
            </button>
            <button 
              onClick={() => setActiveTab('importexport')}
              className={`px-4 py-2 rounded ${activeTab === 'importexport' ? 'bg-blue-700' : 'hover:bg-blue-700'}`}
            >
              导入导出
            </button>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 rounded bg-red-600 hover:bg-red-700"
            >
              退出登录
            </button>
          </div>
        </div>
      </nav>

      {/* 主内容 */}
      <div className="container mx-auto p-4">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'customers' && <CustomerManagement />}
        {activeTab === 'followups' && <FollowUpRecords />}
        {activeTab === 'importexport' && <ImportExport />}
      </div>
    </div>
  )
}

export default App
