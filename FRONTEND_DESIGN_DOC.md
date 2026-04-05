# 固定资产管理系统前端设计文档

## 1. 文档说明

- 文档范围：仅描述当前仓库中的前端实现方案，不包含后端接口、数据库设计和部署脚本。
- 适用项目：固定资产管理系统前端。
- 文档目的：说明前端架构、页面结构、权限设计、数据组织和关键交互流程，便于课程提交、项目交接和后续扩展。
- 文档日期：2026-04-05。

## 2. 项目概述

本项目是一个面向企业内部的固定资产管理前端系统，目标是为管理员和普通用户提供统一的资产查看、借用、报修和个人信息维护入口。系统当前以本地 `localStorage` 作为演示数据存储层，在没有后端服务的情况下也可以完整演示主要业务流程。

系统当前支持以下核心场景：

- 管理员登录后维护资产台账。
- 普通用户查看公司资产列表。
- 普通用户提交借用申请和报修申请。
- 管理员审批借用申请、确认归还、处理维修工单。
- 管理员在报修后手动锁定资产，防止故障资产再次被借走。
- 用户在首页维护昵称、头像、部门、邮箱、手机号和语言设置。

## 3. 技术选型

| 类别 | 方案 | 说明 |
| --- | --- | --- |
| 框架 | React + Umi Max | 负责路由、运行时配置、权限接入和页面组织 |
| 语言 | TypeScript | 用于类型约束和结构化开发 |
| UI 组件 | Ant Design + Pro Components | 负责表单、表格、卡片、布局和交互组件 |
| 样式方式 | 组件内联样式 + Less | 登录页使用 Emotion CSS，壳层使用 Less |
| 状态管理 | Umi `initialState` + 页面本地状态 | 登录态使用全局初始状态，业务页主要使用 `useState`、`useMemo` |
| 数据存储 | Browser `localStorage` | 用于保存登录态、注册用户和资产业务数据 |
| 权限控制 | `src/access.ts` + 路由 `access` | 按角色控制页面访问和菜单显示 |

## 4. 前端总体架构

### 4.1 分层结构

前端整体采用“运行时入口 + 权限层 + 壳层布局 + 页面层 + 本地服务层”的结构：

1. `src/app.tsx`
   负责初始化登录态、页面跳转保护和全局布局挂载。
2. `src/access.ts`
   负责根据当前用户角色和权限集合判断页面是否可访问。
3. `src/components/AppShell/AdaptiveShell.tsx`
   负责系统主壳层，提供顶部栏、左侧导航、移动端抽屉和角色化菜单。
4. `src/pages/**`
   负责业务页面展示和交互，包括登录、首页、资产、借用、维修、统计、系统管理等模块。
5. `src/services/api/**`
   负责模拟数据访问接口，对 `localStorage` 中的数据进行读写、聚合和状态流转。

### 4.2 当前目录关注点

```text
src/
  app.tsx
  access.ts
  components/
    AppShell/
      AdaptiveShell.tsx
  pages/
    User/Login/RoleLogin.tsx
    WelcomeSettingsHome.tsx
    base/
      assetList/index.tsx
      asset/AssetWorkspace.tsx
      borrow/BorrowWorkspace.tsx
      repair/RepairWorkspace.tsx
      charts/AssetChartsWorkspace.tsx
    system/
      admin/index.tsx
      loginLog/index.tsx
      onlineUser/index.tsx
  services/api/
    authentication.ts
    assetWorkspace.ts
config/
  routes.ts
```

## 5. 路由设计

当前有效路由如下：

| 路径 | 页面 | 访问规则 | 说明 |
| --- | --- | --- | --- |
| `/user/login` | 登录页 | 所有人可访问 | 登录、身份切换、普通用户注册 |
| `/welcome` | 首页与个人设置页 | 登录后访问 | 首页概览、快捷入口、个人资料设置 |
| `/base/asset-list` | 资产列表 | 登录后所有人可访问 | 查看公司全部资产 |
| `/base/asset` | 资产台账管理 | 仅管理员 | 资产录入、编辑、删除、报废 |
| `/base/borrow` | 借用管理 | 管理员和普通用户 | 用户申请，管理员审批与归还 |
| `/base/repair` | 维修管理 | 管理员和普通用户 | 用户报修，管理员锁定资产和结单 |
| `/base/charts` | 统计分析 | 仅管理员 | 资产统计汇总、类型分布、状态分布 |
| `/system/admin` | 管理员维护 | 仅管理员 | 旧版后台管理页面 |
| `/system/loginLog` | 登录日志 | 仅管理员 | 旧版后台管理页面 |
| `/system/onlineUser` | 在线用户 | 仅管理员 | 旧版后台管理页面 |

补充说明：

- 所有非登录页面都受 `src/app.tsx` 的登录态守卫控制。
- `AdaptiveShell` 会结合 `access.canVisit(routeName)` 和 `public` 标记决定菜单是否显示。
- 原“部门管理”模块源码仍在仓库中，但已从当前路由和管理员导航中移除，不属于当前交付范围。

## 6. 权限设计

### 6.1 角色划分

系统当前分为两类角色：

| 角色 | 登录方式 | 功能范围 |
| --- | --- | --- |
| 管理员 | 固定演示账号 `admin / admin123` | 资产台账、借用审批、维修处理、统计分析、系统管理 |
| 普通用户 | 演示账号 `user / user123` 或本地注册账号 | 首页、资产列表、借用申请、报修申请、个人资料维护 |

### 6.2 权限实现方式

权限信息在 `src/services/api/authentication.ts` 中以 `privSet` 形式挂到当前登录用户上，再由 `src/access.ts` 负责解析：

- 管理员拥有 `asset.page`、`borrow.page`、`repair.page`、`charts.page`、`admin.page`、`loginLog.page`、`onlineUser.page` 等权限。
- 普通用户拥有 `welcome.page`、`borrow.page`、`repair.page`。
- 资产列表页通过菜单项 `public: true` 实现“登录后所有人可见”。

## 7. 布局设计

### 7.1 登录态页面布局

登录后的页面统一包裹在 `AdaptiveShell` 中，布局为“两栏结构”：

- 左侧：固定导航栏，展示系统名称、角色模式和菜单入口。
- 中间：主内容区，用于承载各业务页面。
- 顶部：品牌信息、角色摘要、头像与退出登录。

响应式处理：

- 桌面端展示固定侧边栏。
- 移动端将导航切换为左侧抽屉 `Drawer`。

### 7.2 登录页面布局

登录页采用单卡片居中布局，核心设计点如下：

- 顶部品牌区展示系统 Logo 和系统名称。
- 卡片内整合身份切换、演示账号提示、账号密码表单和注册入口。
- 使用 `Segmented` 切换“普通用户 / 管理员”模式。
- 显式渲染登录按钮，保证用户输入账号密码后可直接提交。

## 8. 核心页面设计

### 8.1 登录与注册页

文件：`src/pages/User/Login/RoleLogin.tsx`

主要功能：

- 支持管理员和普通用户两种登录模式切换。
- 自动带出演示账号，降低演示成本。
- 普通用户支持本地注册。
- 注册成功后自动回填登录表单。
- 登录后根据身份跳转首页或原始目标页。

主要交互：

1. 用户切换登录模式。
2. 系统自动填入对应演示账号。
3. 用户输入账号密码后点击“登录”。
4. 登录成功后更新全局 `initialState.currentToken`。
5. 普通用户若无账号，可通过弹窗完成注册。

### 8.2 首页与个人资料页

文件：`src/pages/WelcomeSettingsHome.tsx`

主要功能：

- 展示首页欢迎卡片和角色摘要。
- 根据角色动态展示快捷入口。
- 管理员查看系统概览，普通用户查看个人流程概览。
- 支持修改昵称、头像 URL、邮箱、手机、部门和语言。
- 头像支持实时预览，保存后同步顶部导航头像。

页面特点：

- 使用卡片式布局组织统计信息和个人信息。
- 管理员与普通用户看到的内容不同，但页面结构统一。
- 快捷入口会根据角色控制是否显示“资产台账”和“统计分析”。

### 8.3 资产列表页

文件：`src/pages/base/assetList/index.tsx`

定位：

- 面向所有登录用户开放的只读资产查看页面。

主要功能：

- 展示公司全部资产的名称、编号、类型、购买日期、当前状态和负责人。
- 支持按关键字搜索。
- 支持按资产状态和资产类型筛选。
- 顶部统计卡片展示筛选结果下的资产总量、闲置数、使用中数和维修/报废数。

设计价值：

- 将“查看”能力从管理员后台中拆分出来，满足普通用户查询公司资产的需求。

### 8.4 资产台账管理页

文件：`src/pages/base/asset/AssetWorkspace.tsx`

定位：

- 管理员专用的资产维护页面。

主要功能：

- 资产录入。
- 资产编辑。
- 单条删除和批量删除。
- 单条报废和批量报废。
- 演示数据重置。
- 搜索、状态筛选、类型筛选。

交互约束：

- `使用中` 和 `已报废` 资产不可重复报废。
- 报废后会清空资产的领用人字段。

### 8.5 借用管理页

文件：`src/pages/base/borrow/BorrowWorkspace.tsx`

定位：

- 管理员和普通用户共用页面，通过角色切换工作模式。

普通用户模式：

- 仅查看本人借用记录。
- 可新增借用申请。
- 只能选择状态为 `idle` 的资产。
- 默认带入本人账号和部门。

管理员模式：

- 可查看全部借用记录。
- 可审批通过、拒绝申请。
- 可在使用结束后标记归还。

状态流转：

```text
pending -> approved -> returned
pending -> rejected
```

资产联动：

- 审批通过后，资产状态改为 `in_use`。
- 标记归还后，资产状态恢复为 `idle`。

### 8.6 维修管理页

文件：`src/pages/base/repair/RepairWorkspace.tsx`

定位：

- 管理员和普通用户共用的维修工单页面。

普通用户模式：

- 可提交维修申请。
- 仅查看自己提交的报修记录。

管理员模式：

- 可查看全部维修记录。
- 可对报修资产执行“锁定资产”。
- 可标记维修完成。
- 可删除维修记录。

关键设计：

- 用户提交报修后，只生成维修工单，不自动锁定资产。
- 管理员手动锁定后，资产状态变为 `repairing`。
- 处于 `repairing` 状态的资产不会再出现在借用申请可选列表中。

状态流转：

```text
pending -> resolved
```

### 8.7 统计分析页

文件：`src/pages/base/charts/AssetChartsWorkspace.tsx`

主要功能：

- 展示资产总量、借用流程量、维修工单量。
- 按资产类型展示分布占比。
- 按资产状态展示分布占比。
- 展示最近 6 个月采购趋势。
- 展示统计明细表。

实现方式：

- 当前版本以 `Progress`、`Statistic`、`Table` 组合实现轻量统计看板。
- 数据来源统一来自 `getDashboardSummary()`。

### 8.8 系统管理页

文件：

- `src/pages/system/admin/index.tsx`
- `src/pages/system/loginLog/index.tsx`
- `src/pages/system/onlineUser/index.tsx`

说明：

- 这三页属于管理员专属模块。
- 页面风格沿用 ProTable 的后台表格模式。
- 当前主要用于展示管理员维护、登录日志和在线用户信息。
- 与资产业务页相比，这部分更偏“传统后台管理”样式。

## 9. 数据设计

### 9.1 登录态数据

登录态存储在 `src/services/api/authentication.ts` 中，主要通过以下键保存：

| Key | 说明 |
| --- | --- |
| `asset_management_current_user` | 当前登录用户 |
| `asset_management_registered_accounts` | 普通用户本地注册账号列表 |

当前登录用户包含的主要字段：

```ts
type Token = {
  userName: string;
  userCode: string;
  role: 'admin' | 'user';
  nickName?: string;
  avatar?: string;
  email?: string;
  phone?: string;
  department?: string;
  locale?: string;
  privSet: string[];
};
```

### 9.2 业务数据

资产业务数据由 `src/services/api/assetWorkspace.ts` 统一管理，使用以下键持久化：

| Key | 说明 |
| --- | --- |
| `fixed_asset_management_assets` | 资产列表 |
| `fixed_asset_management_borrows` | 借用申请列表 |
| `fixed_asset_management_repairs` | 维修申请列表 |

核心数据结构如下：

```ts
type AssetStatus = 'idle' | 'in_use' | 'repairing' | 'scrapped';
type BorrowStatus = 'pending' | 'approved' | 'rejected' | 'returned';
type RepairStatus = 'pending' | 'resolved';

interface AssetRecord {
  id: number;
  code: string;
  name: string;
  type: string;
  purchaseDate: string;
  status: AssetStatus;
  owner?: string;
  manager?: string;
  department?: string;
  remark?: string;
}

interface BorrowRecord {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  applicant: string;
  department?: string;
  status: BorrowStatus;
  applyTime: string;
  approveTime?: string;
  returnTime?: string;
  remark?: string;
}

interface RepairRecord {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  applicant: string;
  status: RepairStatus;
  applyTime: string;
  handleTime?: string;
  remark?: string;
}
```

## 10. 关键业务流程设计

### 10.1 登录流程

1. 用户进入 `/user/login`。
2. 选择“普通用户”或“管理员”模式。
3. 输入账号密码并提交。
4. 前端在 `authentication.ts` 中完成校验。
5. 登录成功后将用户信息写入 `localStorage`。
6. `src/app.tsx` 读取当前登录用户，刷新全局初始状态。
7. 系统跳转到首页或目标页面。

### 10.2 注册流程

1. 普通用户在登录页点击“立即注册”。
2. 在弹窗中填写账号、昵称、部门和密码。
3. 前端校验账号唯一性和两次密码一致性。
4. 写入本地注册账号存储。
5. 注册成功后关闭弹窗，并自动回填登录表单。

### 10.3 借用流程

1. 用户在借用管理页发起借用申请。
2. 系统仅展示 `idle` 状态资产供选择。
3. 申请提交后生成一条 `pending` 记录。
4. 管理员审批通过或拒绝。
5. 若审批通过，资产状态同步改为 `in_use`。
6. 管理员确认归还后，借用记录变为 `returned`，资产恢复为 `idle`。

### 10.4 维修流程

1. 用户选择可报修资产并提交故障描述。
2. 系统生成 `pending` 状态维修工单。
3. 管理员视情况点击“锁定资产”。
4. 被锁定的资产状态变为 `repairing`，借用申请页不再允许选择。
5. 管理员处理完成后点击“标记修复”。
6. 工单状态变为 `resolved`，资产状态恢复为 `idle`。

### 10.5 个人设置流程

1. 用户在首页打开个人设置弹窗。
2. 修改昵称、头像、邮箱、电话、部门和语言。
3. 点击保存后调用 `updateCurrentUserProfile()`。
4. 全局登录态同步更新，顶部头像和首页资料卡立即刷新。

## 11. 状态管理与数据流

当前项目没有引入独立的全局状态库，而是采用“全局登录态 + 页面局部状态”的组合方案：

- 全局层：
  - `initialState.currentToken` 负责管理登录用户、角色、权限和个性化信息。
- 页面层：
  - 使用 `useState` 管理加载状态、弹窗显隐、搜索条件、筛选条件和表格数据。
  - 使用 `useMemo` 计算过滤结果、统计数据和动态菜单。
- 服务层：
  - `assetWorkspace.ts` 提供统一的数据读写函数和聚合统计函数。
  - 页面只调用服务，不直接操作 `localStorage`。

这种方案的优点是结构简单、便于课程项目快速实现；缺点是当页面数量和交互复杂度继续增长时，状态组织会逐渐分散。

## 12. 界面与交互设计原则

当前前端在视觉和交互上遵循以下原则：

- 页面结构清晰：主要使用卡片、统计块、表格和弹窗，降低学习成本。
- 角色差异明显：管理员和普通用户共享部分页面，但界面文案和操作区分明确。
- 关键操作显式：新增、编辑、审批、锁定、报废等操作都通过按钮明确表达。
- 响应式适配：登录后壳层支持移动端抽屉导航。
- 即时反馈：创建、修改、审批、删除、报废等操作都配合 `message` 提示结果。

## 13. 当前实现的优点与不足

### 13.1 优点

- 前端功能链路完整，即使没有后端也能完整演示。
- 权限、菜单、角色模式已经形成闭环。
- 登录、注册、个人资料、资产、借用、维修、统计等模块衔接较顺畅。
- 使用统一服务层管理演示数据，便于后续替换为真实接口。

### 13.2 不足

- 当前业务数据存储在浏览器本地，不适合多人协同或正式生产环境。
- 登录和注册属于前端模拟认证，缺少真实鉴权机制。
- 统计分析页目前是轻量可视化，缺少完整图表组件和导出能力。
- 系统管理页与新业务页的视觉风格还未完全统一。
- 仓库中仍保留部分旧模块源码，后续可继续清理和整合。

## 14. 后续优化建议

1. 将 `localStorage` 服务替换为真实后端 API。
2. 将注册、登录、权限校验接入正式用户体系。
3. 为统计分析页接入 ECharts 等图表方案，提升展示效果。
4. 增加图片上传头像能力，避免纯 URL 外链不稳定。
5. 补充资产操作日志、审批历史和维修备注追踪。
6. 统一旧版系统管理页与新版业务页的视觉风格。
7. 继续清理当前已停用的旧页面和旧模块。

## 15. 结论

当前前端系统已经具备较完整的固定资产管理演示能力，覆盖了登录注册、个人资料、资产查看、资产管理、借用审批、维修处理和统计分析等关键场景。项目采用 Umi Max + Ant Design 的组合，以自定义壳层布局和本地服务层为核心，实现了一个适合展示、答辩和后续继续开发的前端基础版本。
