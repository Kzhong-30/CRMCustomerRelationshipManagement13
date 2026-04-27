import React, { useState, useEffect } from 'react'

interface Customer {
  id: number
  name: string
  company: string
  phone: string
  email: string
  level: 'A' | 'B' | 'C'
  status: string
  created_at: string
}

const CustomerManagement: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    level: 'A' as 'A' | 'B' | 'C',
    status: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchCustomers()
  }, [])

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      if (editingCustomer) {
        // 更新客户
        const response = await fetch(`/api/customers/${editingCustomer.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        if (!response.ok) {
          throw new Error('更新客户失败')
        }
      } else {
        // 创建客户
        const response = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        if (!response.ok) {
          throw new Error('创建客户失败')
        }
      }

      setFormData({ name: '', company: '', phone: '', email: '', level: 'A', status: '' })
      setEditingCustomer(null)
      fetchCustomers()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      company: customer.company,
      phone: customer.phone,
      email: customer.email,
      level: customer.level,
      status: customer.status
    })
  }

  const handleDelete = async (id: number) => {
    if (window.confirm('确定要删除这个客户吗？')) {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(`/api/customers/${id}`, {
          method: 'DELETE'
        })
        if (!response.ok) {
          throw new Error('删除客户失败')
        }
        fetchCustomers()
      } catch (err) {
        setError(err instanceof Error ? err.message : '删除客户失败')
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">客户管理</h2>
      
      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md">
          {error}
        </div>
      )}
      
      {/* 表单 */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">{editingCustomer ? '编辑客户' : '添加客户'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2">姓名</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block mb-2">公司</label>
            <input 
              type="text" 
              name="company" 
              value={formData.company} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block mb-2">电话</label>
            <input 
              type="text" 
              name="phone" 
              value={formData.phone} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block mb-2">邮箱</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block mb-2">等级</label>
            <select 
              name="level" 
              value={formData.level} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
            </select>
          </div>
          <div>
            <label className="block mb-2">状态</label>
            <input 
              type="text" 
              name="status" 
              value={formData.status} 
              onChange={handleInputChange} 
              required
              className="w-full px-3 py-2 border rounded"
              disabled={loading}
            />
          </div>
        </div>
        <div className="mt-4">
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? '处理中...' : (editingCustomer ? '更新' : '添加')}
          </button>
          {editingCustomer && (
            <button 
              type="button" 
              onClick={() => {
                setEditingCustomer(null)
                setFormData({ name: '', company: '', phone: '', email: '', level: 'A', status: '' })
              }}
              className="ml-2 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              disabled={loading}
            >
              取消
            </button>
          )}
        </div>
      </form>

      {/* 客户列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left">姓名</th>
              <th className="px-6 py-3 text-left">公司</th>
              <th className="px-6 py-3 text-left">电话</th>
              <th className="px-6 py-3 text-left">邮箱</th>
              <th className="px-6 py-3 text-left">等级</th>
              <th className="px-6 py-3 text-left">状态</th>
              <th className="px-6 py-3 text-left">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center">
                  加载中...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center">
                  暂无客户数据
                </td>
              </tr>
            ) : (
              customers.map(customer => (
                <tr key={customer.id} className="border-t">
                  <td className="px-6 py-4">{customer.name}</td>
                  <td className="px-6 py-4">{customer.company}</td>
                  <td className="px-6 py-4">{customer.phone}</td>
                  <td className="px-6 py-4">{customer.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded ${customer.level === 'A' ? 'bg-green-100 text-green-800' : customer.level === 'B' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {customer.level}
                    </span>
                  </td>
                  <td className="px-6 py-4">{customer.status}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleEdit(customer)}
                      className="text-blue-600 hover:text-blue-800 mr-2"
                      disabled={loading}
                    >
                      编辑
                    </button>
                    <button 
                      onClick={() => handleDelete(customer.id)}
                      className="text-red-600 hover:text-red-800"
                      disabled={loading}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CustomerManagement
