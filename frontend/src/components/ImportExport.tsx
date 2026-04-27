import React, { useState } from 'react'
import Papa from 'papaparse'

const ImportExport: React.FC = () => {
  const [importStatus, setImportStatus] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const handleExport = async () => {
    try {
      const response = await fetch('/api/export/customers')
      if (!response.ok) {
        throw new Error('导出客户数据失败')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'customers.csv'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : '导出客户数据失败')
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError('')
    setImportStatus('')

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        try {
          // 验证等级字段
          const validLevels = ['A', 'B', 'C']
          const validCustomers = results.data.filter((row: any) => {
            if (!row.name || !row.company || !row.phone || !row.email || !row.level || !row.status) {
              return false
            }
            if (!validLevels.includes(row.level.toUpperCase())) {
              return false
            }
            return true
          })

          if (validCustomers.length === 0) {
            throw new Error('没有有效的数据行或等级字段无效（只能是A、B、C）')
          }

          // 导入数据
          for (const customer of validCustomers) {
            const response = await fetch('/api/customers', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: customer.name,
                company: customer.company,
                phone: customer.phone,
                email: customer.email,
                level: customer.level.toUpperCase(),
                status: customer.status
              })
            })
            if (!response.ok) {
              throw new Error('导入客户数据失败')
            }
          }

          setImportStatus(`成功导入 ${validCustomers.length} 个客户`)
          e.target.value = ''
        } catch (err) {
          setError(err instanceof Error ? err.message : '导入客户数据失败')
        } finally {
          setLoading(false)
        }
      },
      error: () => {
        setError('解析文件失败，请检查文件格式')
        setLoading(false)
      }
    })
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">数据导入导出</h2>
      
      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md">
          {error}
        </div>
      )}
      
      {/* 导入状态提示 */}
      {importStatus && (
        <div className="bg-green-100 text-green-800 p-4 rounded-md">
          {importStatus}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 导出功能 */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">导出客户数据</h3>
          <p className="mb-4">点击下方按钮导出所有客户数据为 CSV 文件（UTF-8编码）</p>
          <button 
            onClick={handleExport}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? '处理中...' : '导出 CSV'}
          </button>
        </div>

        {/* 导入功能 */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">导入客户数据</h3>
          <p className="mb-4">选择 CSV 文件导入客户数据</p>
          <div className="space-y-4">
            <input 
              type="file" 
              accept=".csv"
              onChange={handleImport}
              className="border rounded p-2"
              disabled={loading}
            />
          </div>
        </div>
      </div>

      {/* 导入格式说明 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">导入格式说明</h3>
        <p className="mb-2">CSV 文件需要包含以下列：</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>name (姓名)</li>
          <li>company (公司)</li>
          <li>phone (电话)</li>
          <li>email (邮箱)</li>
          <li>level (等级，只能是 A、B、C)</li>
          <li>status (状态)</li>
        </ul>
        <p className="mt-4 text-sm text-gray-600">
          示例：
          <br />
          name,company,phone,email,level,status
          <br />
          张三,ABC公司,13800138000,zhangsan@example.com,A,潜在客户
        </p>
      </div>
    </div>
  )
}

export default ImportExport
