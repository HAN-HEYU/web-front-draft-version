import { getAssetDashboard, type AssetDashboard } from '@/services/api/assetManagement';
import {
  AppstoreOutlined,
  AreaChartOutlined,
  DeploymentUnitOutlined,
  LaptopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { history, useLocation } from '@umijs/max';
import { Button, Drawer, Grid, Space, Tag, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import './index.less';

type AppShellProps = {
  children: React.ReactNode;
};

type NavItem = {
  key: string;
  title: string;
  desc: string;
  path: string;
  icon: React.ReactNode;
};

const navItems: NavItem[] = [
  {
    key: '/welcome',
    title: '首页看板',
    desc: '项目总览',
    path: '/welcome',
    icon: <AppstoreOutlined />,
  },
  {
    key: '/base/department',
    title: '部门管理',
    desc: '组织结构',
    path: '/base/department',
    icon: <DeploymentUnitOutlined />,
  },
  {
    key: '/base/asset',
    title: '资产管理',
    desc: '台账维护',
    path: '/base/asset',
    icon: <LaptopOutlined />,
  },
  {
    key: '/base/borrow',
    title: '借用管理',
    desc: '审批归还',
    path: '/base/borrow',
    icon: <SettingOutlined />,
  },
  {
    key: '/base/repair',
    title: '维修管理',
    desc: '故障处理',
    path: '/base/repair',
    icon: <ToolOutlined />,
  },
  {
    key: '/base/charts',
    title: '统计分析',
    desc: '结构趋势',
    path: '/base/charts',
    icon: <AreaChartOutlined />,
  },
];

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const { lg } = Grid.useBreakpoint();
  const isMobile = !lg;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [dashboard, setDashboard] = useState<AssetDashboard>();

  useEffect(() => {
    getAssetDashboard()
      .then(setDashboard)
      .catch(() => undefined);
  }, [location.pathname]);

  const activePath = useMemo(() => {
    const exact = navItems.find((item) => item.path === location.pathname);
    if (exact) {
      return exact.path;
    }
    return navItems.find((item) => location.pathname.startsWith(item.path))?.path;
  }, [location.pathname]);

  const handleNavigate = (path: string) => {
    history.push(path);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const navContent = (
    <div className="app-shell-sidebar-inner">
      <div className="app-shell-sidebar-header">
        <Tag className="app-shell-badge">Asset Hub</Tag>
        <Typography.Title level={4} style={{ margin: '12px 0 6px', color: '#f8fffc' }}>
          固定资产管理系统
        </Typography.Title>
        <Typography.Paragraph style={{ margin: 0, color: 'rgba(240, 253, 250, 0.72)' }}>
          简洁、克制、清晰地组织资产与流程数据。
        </Typography.Paragraph>
      </div>
      <div className="app-shell-nav">
        {navItems.map((item) => (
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
              onClick={() => setSidebarOpen((current) => !current)}
            />
          ) : null}
          <div className="app-shell-brand">
            <div className="app-shell-brand-icon">
              <AppstoreOutlined />
            </div>
            <div>
              <div className="app-shell-brand-title">Online Notebook</div>
              <div className="app-shell-brand-subtitle">Asset Management Console</div>
            </div>
          </div>
        </div>
        <Space size={12}>
          <Tag className="app-shell-summary-tag">资产 {dashboard?.totalAssets || 0}</Tag>
          <Tag className="app-shell-summary-tag">待审 {dashboard?.borrowPending || 0}</Tag>
          <Button type="text" onClick={() => setShowRightPanel((current) => !current)}>
            {showRightPanel ? '隐藏右侧信息' : '显示右侧信息'}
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
            {navContent}
          </Drawer>
        ) : (
          <aside className="app-shell-sidebar">{navContent}</aside>
        )}

        <main className="app-shell-main">
          <section className="app-shell-main-inner">{children}</section>
        </main>

        {showRightPanel ? (
          <aside className="app-shell-aside">
            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">资产概览</Typography.Text>
              <Typography.Title level={3} style={{ margin: '10px 0 18px' }}>
                {dashboard?.totalAssets || 0}
              </Typography.Title>
              <div className="app-shell-side-grid">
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
              </div>
            </div>

            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">今日关注</Typography.Text>
              <ul className="app-shell-side-list">
                <li>优先处理待审核借用申请，避免闲置资产流转变慢。</li>
                <li>跟进维修中设备，及时恢复关键会议设备可用性。</li>
                <li>对闲置资产进行盘点，提升资产利用率。</li>
              </ul>
            </div>

            <div className="app-shell-side-card">
              <Typography.Text className="app-shell-side-label">快捷跳转</Typography.Text>
              <Space direction="vertical" style={{ width: '100%' }} size={10}>
                <Button block onClick={() => handleNavigate('/base/asset')}>
                  进入资产台账
                </Button>
                <Button block onClick={() => handleNavigate('/base/borrow')}>
                  处理借用审批
                </Button>
                <Button block onClick={() => handleNavigate('/base/repair')}>
                  查看维修工单
                </Button>
              </Space>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
};

export default AppShell;
