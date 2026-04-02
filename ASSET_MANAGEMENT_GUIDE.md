# 公司资产管理系统

## 功能概述

完整的公司资产管理解决方案，包括资产登记、借用审批、维修跟踪等功能。

## 模块说明

### 1. 资产管理 (`/base/asset`)
主要的资产管理模块，包含资产的增删改查和统计分析。

**主要功能：**
- **资产列表展示**：以表格形式展示所有资产信息
- **资产查询**：按资产编码、名称等字段查询
- **资产筛选**：按资产类型、状态等条件筛选
- **新增资产**：添加新的公司资产
- **编辑资产**：修改现有资产信息
- **删除资产**：删除不需要的资产记录
- **统计分析**：显示以下统计数据：
  - 总资产数量
  - 按状态统计（使用中、闲置、维修中）
  - 按类型统计

**资产字段：**
```
- 资产编码：唯一标识
- 资产名称：资产的名称
- 资产类型：电脑、手机、打印机、办公设备、会议设备等
- 资产状态：闲置、使用中、维修中、报废
- 购置日期：采购时间
- 所有者：资产的拥有者名称
- 管理员：资产的管理员名称
```

### 2. 资产借用 (`/base/borrow`)
管理资产的借用流程，包括申请、审批、归还等。

**主要功能：**
- **借用申请列表**：展示所有借用申请
- **新增借用申请**：发起资产借用请求
- **申请审批**：
  - 通过：批准借用申请
  - 拒绝：拒绝借用申请
- **标记归还**：在资产归还后标记为已归还
- **统计分析**：
  - 待审核申请数
  - 已通过申请数
  - 已拒绝申请数
  - 已归还申请数

**借用流程：**
```
员工申请 → 管理员审核 → 审批通过/拒绝 → 使用资产 → 标记归还
```

### 3. 维修管理 (`/base/repair`)
跟踪资产的维修申报和处理进度。

**主要功能：**
- **维修申请列表**：展示所有维修申请
- **新增维修申请**：申报资产维修问题
- **标记修复**：在维修完成后标记为已修复
- **删除记录**：删除维修记录
- **统计分析**：
  - 总申报数
  - 待处理申请数
  - 已修复申请数
  - 完成率百分比

**维修流程：**
```
员工申报 → 维修中心接收 → 处理维修 → 标记完成
```

## 数据存储

系统使用 `localStorage` 进行数据持久化：
- `fixed_asset_management_assets`：资产列表数据
- `fixed_asset_management_borrows`：借用申请数据
- `fixed_asset_management_repairs`：维修申请数据

## 页面路由

```
/base
├── /base/asset      → 资产管理
├── /base/borrow     → 资产借用
├── /base/repair     → 维修管理
├── /base/department → 部门管理
└── /base/charts     → 图表示例
```

## 技术栈

- **框架**：UMI Max v4.x
- **UI 库**：Ant Design Pro Components
- **数据管理**：localStorage 本地存储
- **表格**：ProTable（支持搜索、筛选、排序）
- **表单**：ProForm（支持模态框表单）
- **图表**：Statistic（统计组件）
- **样式**：Ant Design 4.x

## API 服务层

### asset.ts 提供的主要函数：

```typescript
// 资产管理
listAssets()                          // 查询资产列表
addAsset(asset: AssetVO)             // 新增资产
updateAsset(asset: AssetVO)          // 更新资产
deleteAssets(ids: number[])          // 删除资产
initDefaultAssets()                  // 初始化默认数据

// 借用管理
listBorrowRequests()                 // 查询借用申请列表
addBorrowRequest(request)            // 新增借用申请
updateBorrowRequest(request)         // 更新借用申请状态

// 维修管理
listRepairRequests()                 // 查询维修申请列表
addRepairRequest(request)            // 新增维修申请
updateRepairRequest(request)         // 更新维修申请状态
```

## 使用指南

### 初次使用
1. 打开 `/base/asset` 页面
2. 系统会自动初始化 3 条示例数据
3. 可以进行增删改查操作

### 常见操作流程

**借用资产的流程：**
1. 进入 `/base/borrow` 页面
2. 点击"新增借用"按钮
3. 选择要借用的资产
4. 填写申请人信息
5. 提交申请
6. 管理员在列表中审批
7. 归还资产后标记为已归还

**申报维修的流程：**
1. 进入 `/base/repair` 页面
2. 点击"新增维修申请"按钮
3. 选择需要维修的资产
4. 填写申报人和维修描述
5. 提交申请
6. 维修部门在列表中处理
7. 维修完成后标记为已修复

## 扩展建议

1. **后端集成**：将 localStorage 替换为真实的 API 和数据库
2. **权限管理**：不同角色看到不同操作选项
3. **报表导出**：支持导出 Excel 文件
4. **资产二维码**：支持二维码扫描和识别
5. **定时提醒**：资产维护、保养提醒
6. **资产折旧**：计算资产折旧价值
7. **资产转移**：支持资产在部门间转移

## 常见问题

**Q：如何删除所有数据重新开始？**
A：打开浏览器开发者工具，在 Console 中运行：
```javascript
localStorage.removeItem('fixed_asset_management_assets');
localStorage.removeItem('fixed_asset_management_borrows');
localStorage.removeItem('fixed_asset_management_repairs');
```

**Q：数据会保留多久？**
A：数据存储在 localStorage 中，除非手动清除或浏览器清空 localStorage，否则会永久保留。

**Q：支持多少条记录？**
A：localStorage 通常支持 5-10MB 的数据，在实际使用中可以存放数千条记录。
