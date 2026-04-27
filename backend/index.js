const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
const port = 3001;

// 启用 CORS
app.use(cors());
app.use(express.json());

// 简单的基于文件的存储
const dataFile = './crm-data.json';

// 初始化数据
let data = {
  users: [
    { id: 1, username: 'admin', password: 'admin123' }
  ],
  customers: [
    {
      id: 1,
      name: '张三',
      company: 'ABC公司',
      phone: '13800138000',
      email: 'zhangsan@example.com',
      level: 'A',
      status: '潜在客户',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      name: '李四',
      company: 'XYZ科技',
      phone: '13900139000',
      email: 'lisi@example.com',
      level: 'B',
      status: '已跟进',
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      name: '王五',
      company: 'DEF集团',
      phone: '13700137000',
      email: 'wangwu@example.com',
      level: 'C',
      status: '已成交',
      created_at: new Date().toISOString()
    }
  ],
  follow_ups: [
    {
      id: 1,
      customer_id: 1,
      content: '初次接触，了解客户需求',
      tags: '初次接触,需求分析',
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      customer_id: 1,
      content: '发送产品方案',
      tags: '方案发送',
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      customer_id: 2,
      content: '电话跟进，确认需求细节',
      tags: '电话跟进,需求确认',
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
};

// 加载数据
if (fs.existsSync(dataFile)) {
  try {
    data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (e) {
    console.error('Failed to load data:', e);
  }
}

// 保存数据
const saveData = () => {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
};

// 生成 ID
const generateId = (array) => {
  return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
};

// 登录 API
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = data.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({ success: true, message: '登录成功' });
  } else {
    res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
});

// 客户管理 API

// 获取所有客户
app.get('/api/customers', (req, res) => {
  res.json(data.customers);
});

// 获取单个客户
app.get('/api/customers/:id', (req, res) => {
  const customer = data.customers.find(c => c.id == req.params.id);
  res.json(customer);
});

// 创建客户
app.post('/api/customers', (req, res) => {
  const newCustomer = {
    id: generateId(data.customers),
    ...req.body,
    created_at: new Date().toISOString()
  };
  data.customers.push(newCustomer);
  saveData();
  res.json(newCustomer);
});

// 更新客户
app.put('/api/customers/:id', (req, res) => {
  const index = data.customers.findIndex(c => c.id == req.params.id);
  if (index !== -1) {
    data.customers[index] = {
      ...data.customers[index],
      ...req.body
    };
    saveData();
    res.json(data.customers[index]);
  } else {
    res.status(404).json({ error: 'Customer not found' });
  }
});

// 删除客户
app.delete('/api/customers/:id', (req, res) => {
  // 删除相关的跟进记录
  data.follow_ups = data.follow_ups.filter(f => f.customer_id != req.params.id);
  // 删除客户
  data.customers = data.customers.filter(c => c.id != req.params.id);
  saveData();
  res.json({ success: true });
});

// 跟进记录 API

// 获取所有跟进记录
app.get('/api/followups', (req, res) => {
  const sortedFollowUps = [...data.follow_ups].sort((a, b) => 
    new Date(b.created_at) - new Date(a.created_at)
  );
  res.json(sortedFollowUps);
});

// 获取客户的跟进记录
app.get('/api/customers/:id/followups', (req, res) => {
  const customerFollowUps = data.follow_ups
    .filter(f => f.customer_id == req.params.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(customerFollowUps);
});

// 创建跟进记录
app.post('/api/followups', (req, res) => {
  const newFollowUp = {
    id: generateId(data.follow_ups),
    ...req.body,
    created_at: new Date().toISOString()
  };
  data.follow_ups.push(newFollowUp);
  saveData();
  res.json(newFollowUp);
});

// 导入导出 API

// 导出客户为 CSV（UTF-8 BOM编码，支持Excel中文显示）
app.get('/api/export/customers', (req, res) => {
  const headers = ['ID', '姓名', '公司', '电话', '邮箱', '等级', '状态', '创建时间'];
  const csvContent = [
    headers.join(','),
    ...data.customers.map(customer => [
      customer.id,
      `"${customer.name}"`,
      `"${customer.company}"`,
      `"${customer.phone}"`,
      `"${customer.email}"`,
      customer.level,
      `"${customer.status}"`,
      `"${customer.created_at}"`
    ].join(','))
  ].join('\n');
  
  // UTF-8 BOM (Byte Order Mark) - 用于Excel正确识别UTF-8编码
  const BOM = '\uFEFF';
  
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=customers.csv');
  res.send(BOM + csvContent);
});

// 仪表盘数据 API

// 获取客户等级分布
app.get('/api/dashboard/level-distribution', (req, res) => {
  const distribution = data.customers.reduce((acc, customer) => {
    acc[customer.level] = (acc[customer.level] || 0) + 1;
    return acc;
  }, {});
  
  const result = Object.entries(distribution).map(([level, count]) => ({
    level,
    count
  }));
  
  res.json(result);
});

// 获取月度新增客户
app.get('/api/dashboard/monthly-customers', (req, res) => {
  const monthlyData = data.customers.reduce((acc, customer) => {
    const month = customer.created_at.substring(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  
  const result = Object.entries(monthlyData).map(([month, count]) => ({
    month,
    count
  })).sort((a, b) => a.month.localeCompare(b.month));
  
  res.json(result);
});

// 启动服务器
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
