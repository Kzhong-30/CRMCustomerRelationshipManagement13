import React, { useState, useEffect } from 'react'

interface FollowUp {
  id: number
  customer_id: number
  content: string
  tags: string
  created_at: string
}

interface Customer {
  id: number
  name: string
  company: string
}

const FollowUpRecords: React.FC = () => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [formData, setFormData] = useState({
    customer_id: '',
    content: '',
    tags: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchFollowUps()
    fetchCustomers()
  }, [])

  const fetchFollowUps = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/followups')
      if (!response.ok) {
        throw new Error('获取跟进记录失败')
      }
      const data = await response.json()
      setFollowUps(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取跟进记录失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/customers')
      if (!response.ok) {
        throw new Error('获取客户列表失败')
      }
      const data = await response.json()
      setCustomers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取客户列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/followups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          customer_id: parseInt(formData.customer_id)
        })
      })
      if (!response.ok) {
        throw new Error('添加跟进记录失败')
      }

      setFormData({ customer_id: '', content: '', tags: '' })
      fetchFollowUps()
    } catch (err) {
      setError(err instanceof Error ? err.message : '添加跟进记录失败')
    } finally {
      setLoading(false)
    }
  }

  const getCustomerName = (id: number) => {
    const customer = customers.find(c => c.id === id)
    return customer ? `${customer.name} (${customer.company})` : '未知客户'
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">跟进记录</h2>
      
      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md">
          {error}
        </div>
      )}
      
      {/* 添加跟进记录 */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">添加跟进记录</h3>
        <div className="space-y-4">
          <div>
            <label className="block mb-2">客户</label>
            <select 
              name="customer_id" 
              value={formData.customer_id} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading || customers.length === 0}
            >
              <option value="">选择客户</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.company})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-2">内容</label>
            <textarea 
              name="content" 
              value={formData.content} 
              onChange={handleInputChange} 
              required
              rows={4}
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            ></textarea>
          </div>
          <div>
            <label className="block mb-2">标签</label>
            <input 
              type="text" 
              name="tags" 
              value={formData.tags} 
              onChange={handleInputChange}
              placeholder="用逗号分隔多个标签"
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
          <div>
            <button 
              type="submit" 
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? '处理中...' : '添加记录'}
            </button>
          </div>
        </div>
      </form>

      {/* 跟进记录时间线 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">跟进记录时间线</h3>
        <div className="relative">
          {/* 时间线 */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          
          {/* 记录列表 */}
          <div className="space-y-6">
            {loading ? (
              <div className="ml-10">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="text-center">加载中...</div>
                </div>
              </div>
            ) : followUps.length === 0 ? (
              <div className="ml-10">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="text-center">暂无跟进记录</div>
                </div>
              </div>
            ) : (
              followUps.map((followUp, index) => (
                <div key={followUp.id} className="ml-10 relative">
                  {/* 时间点 */}
                  <div className="absolute -left-10 top-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
                    {index + 1}
                  </div>
                  
                  {/* 记录内容 */}
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{getCustomerName(followUp.customer_id)}</h4>
                      <span className="text-sm text-gray-500">{new Date(followUp.created_at).toLocaleString()}</span>
                    </div>
                    <p className="mb-2">{followUp.content}</p>
                    {followUp.tags && (
                      <div className="flex flex-wrap gap-2">
                        {followUp.tags.split(',').map((tag, i) => (
                          <span key={i} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FollowUpRecords
