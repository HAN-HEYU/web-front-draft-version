import {
  getDashboardSummary,
  listBorrowRequests,
  listRepairRequests,
  type DashboardSummary,
} from '@/services/api/assetWorkspace';
import { logout } from '@/services/api/authentication';
import {
  AppstoreOutlined,
  AreaChartOutlined,
  DeploymentUnitOutlined,
  LaptopOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { history, useAccess, useLocation, useModel } from '@umijs/max';
import { Avatar, Button, Drawer, Grid, Space, Tag, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import './index.less';

type AdaptiveShellProps = {
  children: React.ReactNode;
};

type NavItem = {
  key: string;
  title: string;
  desc: string;
  path: string;
  routeName: string;
  icon: React.ReactNode;
};

const navItems: NavItem[] = [
  {
    key: '/welcome',
    title: '首页看板',
    desc: '个人设置与概览',
    path: '/welcome',
    routeName: 'welcome',
    icon: <AppstoreOutlined />,
  },
  {
    key: '/base/department',
    title: '部门管理',
    desc: '组织结构维护',
    path: '/base/department',
    routeName: 'department',
    icon: <DeploymentUnitOutlined />,
  },
  {
    key: '/base/asset',
    title: '资产管理',
    desc: '台账维护',
    path: '/base/asset',
    routeName: 'asset',
    icon: <LaptopOutlined />,
  },
  {
    key: '/base/borrow',
    title: '借用管理',
    desc: '借用申请与审批',
    path: '/base/borrow',
    routeName: 'borrow',
    icon: <SettingOutlined />,
  },
  {
    key: '/base/repair',
    title: '维修管理',
    desc: '报修与处理',
    path: '/base/repair',
    routeName: 'repair',
    icon: <ToolOutlined />,
  },
  {
    key: '/base/charts',
    title: '统计分析',
    desc: '结构和趋势',
    path: '/base/charts',
    routeName: 'charts',
    icon: <AreaChartOutlined />,
  },
];

const AdaptiveShell: React.FC<AdaptiveShellProps> = ({ children }) => {
  const access = useAccess();
  const location = useLocation();
  const { lg } = Grid.useBreakpoint();
  const { initialState, setInitialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isMobile = !lg;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardSummary>();
  const [personalSummary, setPersonalSummary] = useState({
    borrowPending: 0,
    repairPending: 0,
    borrowCount: 0,
    repairCount: 0,
  });

  useEffect(() => {
    const loadSummary = async () => {
      const summary = await getDashboardSummary();
      setDashboard(summary);

      if (currentToken?.role === 'user') {
        const [borrows, repairs] = await Promise.all([listBorrowRequests(), listRepairRequests()]);
        const normalizedUserName = currentToken.userName.toLowerCase();
        const myBorrows = borrows.filter(
          (item) => item.applicant.toLowerCase() === normalizedUserName,
        );
        const myRepairs = repairs.filter(
          (item) => item.applicant.toLowerCase() === normalizedUserName,
        );
        setPersonalSummary({
          borrowPending: myBorrows.filter((item) => item.status === 'pending').length,
          repairPending: myRepairs.filter((item) => item.status === 'pending').length,
          borrowCount: myBorrows.length,
          repairCount: myRepairs.length,
        });
      }
    };

    loadSummary().catch(() => undefined);
  }, [currentToken?.role, currentToken?.userName, location.pathname]);

  const visibleNavItems = useMemo(() => {
    return navItems.filter((item) => access.canVisit(item.routeName));
  }, [access]);

  const activePath = useMemo(() => {
    const exact = visibleNavItems.find((item) => item.path === location.pathname);
    if (exact) {
      return exact.path;
    }
    return visibleNavItems.find((item) => location.pathname.startsWith(item.path))?.path;
  }, [location.pathname, visibleNavItems]);

  const displayName = currentToken?.nickName || currentToken?.userName || 'Guest';

  const handleNavigate = (path: string) => {
    history.push(path);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setInitialState((state) => ({
      ...state,
      currentToken: undefined,
    }));
    history.push('/user/login');
  };

  const sidebarContent = (
    <div className="app-shell-sidebar-inner">
      <div className="app-shell-sidebar-header">
        <Tag className="app-shell-badge">
          {currentToken?.role === 'admin' ? 'Admin Mode' : 'User Mode'}
        </Tag>
        <Typography.Title level={4} style={{ margin: '12px 0 6px', color: '#f8fffc' }}>
          固定资产管理系统
        </Typography.Title>
        <Typography.Paragraph style={{ margin: 0, color: 'rgba(240, 253, 250, 0.72)' }}>
          首页支持个人资料和语言切换，菜单会随角色自动变化。
        </Typography.Paragraph>
      </div>
      <div className="app-shell-nav">
        {visibleNavItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`app-shell-nav-item ${activePath === item.path ? 'is-active' : ''}`}
            onClick={() => handleNavigate(item.path)}
          >
            <span className="app-shell-nav-icon">{item.icon}</span>
            <span className="app-shell-nav-content">
              <span className="app-shell-nav-title">{item.title}</span>
              <span className="app-shell-nav-desc">{item.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      <header className="app-shell-topbar">
        <div className="app-shell-topbar-left">
          {isMobile ? (
            <Button
              type="text"
              icon={sidebarOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
              onClick={() => setSidebarOpen((value) => !value)}
            />
          ) : null}
          <div className="app-shell-brand">
            <div className="app-shell-brand-icon">
              <AppstoreOutlined />
            </div>
            <div>
              <div className="app-shell-brand-title">Asset Management Console</div>
              <div className="app-shell-brand-subtitle">
                {currentToken?.role === 'admin' ? '管理员模式' : '普通用户模式'}
              </div>
            </div>
          </div>
        </div>

        <Space size={12} wrap>
          {currentToken?.role === 'admin' ? (
            <>
              <Tag className="app-shell-summary-tag">资产 {dashboard?.totalAssets || 0}</Tag>
              <Tag className="app-shell-summary-tag">待审 {dashboard?.borrowPending || 0}</Tag>
            </>
          ) : (
            <>
              <Tag className="app-shell-summary-tag">我的借用 {personalSummary.borrowCount}</Tag>
              <Tag className="app-shell-summary-tag">我的报修 {personalSummary.repairCount}</Tag>
            </>
          )}

          <div className="app-shell-user">
            <Avatar
              size={32}
              src={currentToken?.avatar}
              icon={!currentToken?.avatar ? <UserOutlined /> : undefined}
            />
            <div>
              <div className="app-shell-user-name">{displayName}</div>
              <div className="app-shell-user-role">
                {currentToken?.role === 'admin' ? '管理员' : '普通用户'}
              </div>
            </div>
          </div>

          <Button type="text" onClick={() => setShowRightPanel((value) => !value)}>
            {showRightPanel ? '隐藏右侧信息' : '显示右侧信息'}
          </Button>
          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
            退出登录
          </Button>
        </Space>
      </header>

      <div className="app-shell-body">
        {isMobile ? (
          <Drawer
            placement="left"
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            width={300}
            bodyStyle={{ padding: 0 }}
          >
            {sidebarContent}
          </Drawer>
        ) : (
          <aside className="app-shell-sidebar">{sidebarContent}</aside>
        )}

        <main className="app-shell-main">
          <section className="app-shell-main-inner">{children}</section>
        </main>

        {showRightPanel ? (
          <aside className="app-shell-aside">
            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">
                {currentToken?.role === 'admin' ? '系统概览' : '我的流程'}
              </Typography.Text>
              <Typography.Title level={3} style={{ margin: '10px 0 18px' }}>
                {currentToken?.role === 'admin'
                  ? dashboard?.totalAssets || 0
                  : personalSummary.borrowCount + personalSummary.repairCount}
              </Typography.Title>
              <div className="app-shell-side-grid">
                {currentToken?.role === 'admin' ? (
                  <>
                    <div>
                      <span>闲置资产</span>
                      <strong>{dashboard?.idleAssets || 0}</strong>
                    </div>
                    <div>
                      <span>使用中</span>
                      <strong>{dashboard?.inUseAssets || 0}</strong>
                    </div>
                    <div>
                      <span>待审核借用</span>
                      <strong>{dashboard?.borrowPending || 0}</strong>
                    </div>
                    <div>
                      <span>待处理报修</span>
                      <strong>{dashboard?.repairPending || 0}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span>借用申请</span>
                      <strong>{personalSummary.borrowCount}</strong>
                    </div>
                    <div>
                      <span>借用待审</span>
                      <strong>{personalSummary.borrowPending}</strong>
                    </div>
                    <div>
                      <span>维修申请</span>
                      <strong>{personalSummary.repairCount}</strong>
                    </div>
                    <div>
                      <span>维修待处理</span>
                      <strong>{personalSummary.repairPending}</strong>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">当前权限</Typography.Text>
              <ul className="app-shell-side-list">
                {currentToken?.role === 'admin' ? (
                  <>
                    <li>可维护资产台账、审批借用并处理维修结单。</li>
                    <li>可进入部门管理、统计分析和系统管理模块。</li>
                    <li>可在首页维护自己的昵称、头像和语言设置。</li>
                  </>
                ) : (
                  <>
                    <li>可提交借用申请和维修申请。</li>
                    <li>仅查看本人相关流程记录。</li>
                    <li>可在首页维护自己的昵称、头像和语言设置。</li>
                  </>
                )}
              </ul>
            </div>

            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">快捷跳转</Typography.Text>
              <Space direction="vertical" style={{ width: '100%' }} size={10}>
                {visibleNavItems.slice(0, 3).map((item) => (
                  <Button block key={item.key} onClick={() => handleNavigate(item.path)}>
                    {item.title}
                  </Button>
                ))}
              </Space>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
};

export default AdaptiveShell;
