import LocaleSwitcher from '@/components/LocaleSwitcher';
import { resolveAppLocale, type AppLocale } from '@/constants/locales';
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
  LaptopOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { history, setLocale, useAccess, useIntl, useLocation, useModel } from '@umijs/max';
import { Avatar, Button, Drawer, Grid, Space, Tag, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import './index.less';

type AdaptiveShellProps = {
  children: React.ReactNode;
};

type NavItem = {
  key:
    | '/welcome'
    | '/base/asset-list'
    | '/base/asset'
    | '/base/borrow'
    | '/base/repair'
    | '/base/charts';
  path: string;
  routeName: string;
  public?: boolean;
  icon: React.ReactNode;
};

type ShellCopy = {
  badgeAdmin: string;
  badgeUser: string;
  systemTitle: string;
  systemDesc: string;
  brandTitle: string;
  brandSubtitleAdmin: string;
  brandSubtitleUser: string;
  adminRole: string;
  userRole: string;
  totalAssets: string;
  pendingReviews: string;
  myBorrows: string;
  myRepairs: string;
  logout: string;
  guest: string;
  nav: Record<NavItem['key'], { title: string; desc: string }>;
};

const navItems: NavItem[] = [
  {
    key: '/welcome',
    path: '/welcome',
    routeName: 'welcome',
    icon: <AppstoreOutlined />,
  },
  {
    key: '/base/asset-list',
    path: '/base/asset-list',
    routeName: 'assetList',
    public: true,
    icon: <LaptopOutlined />,
  },
  {
    key: '/base/asset',
    path: '/base/asset',
    routeName: 'asset',
    icon: <LaptopOutlined />,
  },
  {
    key: '/base/borrow',
    path: '/base/borrow',
    routeName: 'borrow',
    icon: <SettingOutlined />,
  },
  {
    key: '/base/repair',
    path: '/base/repair',
    routeName: 'repair',
    icon: <ToolOutlined />,
  },
  {
    key: '/base/charts',
    path: '/base/charts',
    routeName: 'charts',
    icon: <AreaChartOutlined />,
  },
];

const shellCopy: Record<AppLocale, ShellCopy> = {
  'zh-CN': {
    badgeAdmin: '管理员模式',
    badgeUser: '用户模式',
    systemTitle: '固定资产管理系统',
    systemDesc: '首页支持个人资料和语言切换，菜单会随角色自动变化。',
    brandTitle: '资产管理控制台',
    brandSubtitleAdmin: '管理员模式',
    brandSubtitleUser: '普通用户模式',
    adminRole: '管理员',
    userRole: '普通用户',
    totalAssets: '资产',
    pendingReviews: '待审',
    myBorrows: '我的借用',
    myRepairs: '我的报修',
    logout: '退出登录',
    guest: '访客',
    nav: {
      '/welcome': { title: '首页看板', desc: '个人设置与概览' },
      '/base/asset-list': { title: '资产列表', desc: '查看公司全部资产' },
      '/base/asset': { title: '资产管理', desc: '台账维护' },
      '/base/borrow': { title: '借用管理', desc: '借用申请与审批' },
      '/base/repair': { title: '维修管理', desc: '报修与处理' },
      '/base/charts': { title: '统计分析', desc: '结构和趋势' },
    },
  },
  'zh-TW': {
    badgeAdmin: '管理員模式',
    badgeUser: '使用者模式',
    systemTitle: '固定資產管理系統',
    systemDesc: '首頁支援個人資料與語言切換，選單會依角色自動變化。',
    brandTitle: '資產管理控制台',
    brandSubtitleAdmin: '管理員模式',
    brandSubtitleUser: '一般使用者模式',
    adminRole: '管理員',
    userRole: '一般使用者',
    totalAssets: '資產',
    pendingReviews: '待審',
    myBorrows: '我的借用',
    myRepairs: '我的報修',
    logout: '登出',
    guest: '訪客',
    nav: {
      '/welcome': { title: '首頁看板', desc: '個人設定與概覽' },
      '/base/asset-list': { title: '資產列表', desc: '查看公司全部資產' },
      '/base/asset': { title: '資產管理', desc: '台帳維護' },
      '/base/borrow': { title: '借用管理', desc: '借用申請與審批' },
      '/base/repair': { title: '維修管理', desc: '報修與處理' },
      '/base/charts': { title: '統計分析', desc: '結構與趨勢' },
    },
  },
  'en-US': {
    badgeAdmin: 'Admin Mode',
    badgeUser: 'User Mode',
    systemTitle: 'Fixed Asset Management',
    systemDesc:
      'Your profile and language settings are available on the home page, and menus change automatically by role.',
    brandTitle: 'Asset Management Console',
    brandSubtitleAdmin: 'Administrator Mode',
    brandSubtitleUser: 'User Mode',
    adminRole: 'Administrator',
    userRole: 'User',
    totalAssets: 'Assets',
    pendingReviews: 'Pending',
    myBorrows: 'My Borrows',
    myRepairs: 'My Repairs',
    logout: 'Sign Out',
    guest: 'Guest',
    nav: {
      '/welcome': { title: 'Home Dashboard', desc: 'Profile settings and overview' },
      '/base/asset-list': { title: 'Asset List', desc: 'View all company assets' },
      '/base/asset': { title: 'Asset Management', desc: 'Maintain the asset ledger' },
      '/base/borrow': { title: 'Borrow Management', desc: 'Borrow requests and approvals' },
      '/base/repair': { title: 'Repair Management', desc: 'Repair reports and handling' },
      '/base/charts': { title: 'Analytics', desc: 'Structure and trends' },
    },
  },
  'ja-JP': {
    badgeAdmin: '管理者モード',
    badgeUser: 'ユーザーモード',
    systemTitle: '固定資産管理システム',
    systemDesc:
      'ホームではプロフィール編集と言語切替ができ、メニューは役割に応じて自動で変わります。',
    brandTitle: '資産管理コンソール',
    brandSubtitleAdmin: '管理者モード',
    brandSubtitleUser: '一般ユーザーモード',
    adminRole: '管理者',
    userRole: '一般ユーザー',
    totalAssets: '資産',
    pendingReviews: '承認待ち',
    myBorrows: '私の貸出',
    myRepairs: '私の修理',
    logout: 'ログアウト',
    guest: 'ゲスト',
    nav: {
      '/welcome': { title: 'ホームダッシュボード', desc: '個人設定と概要' },
      '/base/asset-list': { title: '資産一覧', desc: '全社資産を確認' },
      '/base/asset': { title: '資産管理', desc: '台帳を保守' },
      '/base/borrow': { title: '貸出管理', desc: '申請と承認' },
      '/base/repair': { title: '修理管理', desc: '報修と対応' },
      '/base/charts': { title: '分析', desc: '構成と推移' },
    },
  },
};

const AdaptiveShell: React.FC<AdaptiveShellProps> = ({ children }) => {
  const access = useAccess();
  const intl = useIntl();
  const locale = resolveAppLocale(intl.locale);
  const copy = shellCopy[locale];
  const location = useLocation();
  const { lg } = Grid.useBreakpoint();
  const { initialState, setInitialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isMobile = !lg;
  const activeLocale = resolveAppLocale(intl.locale);
  const preferredLocale = resolveAppLocale(currentToken?.locale || intl.locale);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardSummary>();
  const [personalSummary, setPersonalSummary] = useState({
    borrowPending: 0,
    repairPending: 0,
    borrowCount: 0,
    repairCount: 0,
  });

  useEffect(() => {
    if (currentToken?.locale && preferredLocale !== activeLocale) {
      setLocale(preferredLocale, false);
    }
  }, [activeLocale, currentToken?.locale, preferredLocale]);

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
    return navItems.filter((item) => item.public || access.canVisit(item.routeName));
  }, [access]);

  const activePath = useMemo(() => {
    const exact = visibleNavItems.find((item) => item.path === location.pathname);
    if (exact) {
      return exact.path;
    }

    return visibleNavItems.find((item) => location.pathname.startsWith(item.path))?.path;
  }, [location.pathname, visibleNavItems]);

  const displayName = currentToken?.nickName || currentToken?.userName || copy.guest;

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
          {currentToken?.role === 'admin' ? copy.badgeAdmin : copy.badgeUser}
        </Tag>
        <Typography.Title level={4} style={{ margin: '12px 0 6px', color: '#f8fffc' }}>
          {copy.systemTitle}
        </Typography.Title>
        <Typography.Paragraph style={{ margin: 0, color: 'rgba(240, 253, 250, 0.72)' }}>
          {copy.systemDesc}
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
              <span className="app-shell-nav-title">{copy.nav[item.key].title}</span>
              <span className="app-shell-nav-desc">{copy.nav[item.key].desc}</span>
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
              <img className="app-shell-brand-logo" alt="山东大学校徽" src="/sdu-emblem.jpg" />
            </div>
            <div>
              <div className="app-shell-brand-title">{copy.brandTitle}</div>
              <div className="app-shell-brand-subtitle">
                {currentToken?.role === 'admin' ? copy.brandSubtitleAdmin : copy.brandSubtitleUser}
              </div>
            </div>
          </div>
        </div>

        <Space size={12} wrap>
          {currentToken?.role === 'admin' ? (
            <>
              <Tag className="app-shell-summary-tag">
                {copy.totalAssets} {dashboard?.totalAssets || 0}
              </Tag>
              <Tag className="app-shell-summary-tag">
                {copy.pendingReviews} {dashboard?.borrowPending || 0}
              </Tag>
            </>
          ) : (
            <>
              <Tag className="app-shell-summary-tag">
                {copy.myBorrows} {personalSummary.borrowCount}
              </Tag>
              <Tag className="app-shell-summary-tag">
                {copy.myRepairs} {personalSummary.repairCount}
              </Tag>
            </>
          )}

          <div className="app-shell-user">
            <Avatar
              size={32}
              src={currentToken?.avatar?.trim() || undefined}
              icon={!currentToken?.avatar?.trim() ? <UserOutlined /> : undefined}
            />
            <div>
              <div className="app-shell-user-name">{displayName}</div>
              <div className="app-shell-user-role">
                {currentToken?.role === 'admin' ? copy.adminRole : copy.userRole}
              </div>
            </div>
          </div>

          <LocaleSwitcher className="app-shell-locale-switcher" />

          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
            {copy.logout}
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
      </div>
    </div>
  );
};

export default AdaptiveShell;
