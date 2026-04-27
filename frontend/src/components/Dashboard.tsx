import React, { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const Dashboard: React.FC = () => {
  const [levelDistribution, setLevelDistribution] = useState<any[]>([])
  const [monthlyCustomers, setMonthlyCustomers] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')
    try {
      // 获取客户等级分布
      const levelResponse = await fetch('/api/dashboard/level-distribution')
      if (!levelResponse.ok) {
        throw new Error('获取客户等级分布失败')
      }
      const levelData = await levelResponse.json()
      setLevelDistribution(levelData)

      // 获取月度新增客户
      const monthlyResponse = await fetch('/api/dashboard/monthly-customers')
      if (!monthlyResponse.ok) {
        throw new Error('获取月度新增客户失败')
      }
      const monthlyData = await monthlyResponse.json()
      setMonthlyCustomers(monthlyData)

      // 获取所有客户
      const customersResponse = await fetch('/api/customers')
      if (!customersResponse.ok) {
        throw new Error('获取客户列表失败')
      }
      const customersData = await customersResponse.json()
      setCustomers(customersData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取仪表盘数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 饼图颜色
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28']

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">仪表盘</h2>
      
      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 客户等级分布 */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">客户等级分布</h3>
          <div className="h-64">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">加载中...</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={levelDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {levelDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 月度新增客户 */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">月度新增客户</h3>
          <div className="h-64">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">加载中...</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyCustomers}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* 跟进待办提醒 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">跟进待办提醒</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left">客户名称</th>
                <th className="px-6 py-3 text-left">公司</th>
                <th className="px-6 py-3 text-left">等级</th>
                <th className="px-6 py-3 text-left">当前状态</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center">
                    加载中...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center">
                    暂无客户数据
                  </td>
                </tr>
              ) : (
                customers.map(customer => (
                  <tr key={customer.id} className="border-t">
                    <td className="px-6 py-4">{customer.name}</td>
                    <td className="px-6 py-4">{customer.company}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded ${customer.level === 'A' ? 'bg-green-100 text-green-800' : customer.level === 'B' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                        {customer.level}
                      </span>
                    </td>
                    <td className="px-6 py-4">{customer.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
