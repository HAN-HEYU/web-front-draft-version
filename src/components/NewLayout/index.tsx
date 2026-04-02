import React, { useMemo, useState } from 'react';
import { Button, Grid } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, AppstoreOutlined } from '@ant-design/icons';
import { history, useLocation } from '@umijs/max';
import Sidebar, { type NewLayoutMenuItem } from './Sidebar';
import MainContent from './MainContent';
import RightPanel from './RightPanel';
import './index.less';

type NewLayoutProps = {
  children: React.ReactNode;
};

const menuItems: NewLayoutMenuItem[] = [
  { key: '/welcome', label: '首页', path: '/welcome' },
  { key: '/base/department', label: '部门管理', path: '/base/department' },
  { key: '/base/asset', label: '资产管理', path: '/base/asset' },
  { key: '/base/borrow', label: '借还记录', path: '/base/borrow' },
  { key: '/base/repair', label: '报修管理', path: '/base/repair' },
  { key: '/base/charts', label: '统计图表', path: '/base/charts' },
  { key: '/system/admin', label: '管理员', path: '/system/admin' },
  { key: '/system/loginLog', label: '登录日志', path: '/system/loginLog' },
  { key: '/system/onlineUser', label: '在线用户', path: '/system/onlineUser' },
];

const NewLayout: React.FC<NewLayoutProps> = ({ children }) => {
  const location = useLocation();
  const { lg } = Grid.useBreakpoint();
  const isMobile = !lg;
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const activePath = useMemo(() => {
    const exact = menuItems.find((item) => item.path === location.pathname);
    if (exact) return exact.path;
    const fuzzy = menuItems.find((item) => location.pathname.startsWith(item.path));
    return fuzzy?.path;
  }, [location.pathname]);

  const handleNavigate = (path: string) => {
    history.push(path);
    if (isMobile) {
      setMobileSidebarOpen(false);
    }
  };

  return (
    <div className="nl-shell">
      <header className="nl-topbar">
        <div className="nl-topbar-left">
          {isMobile ? (
            <Button
              type="text"
              icon={mobileSidebarOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
              onClick={() => setMobileSidebarOpen((open) => !open)}
            />
          ) : null}
          <span className="nl-brand">
            <AppstoreOutlined />
            <span>Online Notebook</span>
          </span>
        </div>
        <Button type="text" onClick={() => setShowRightPanel((visible) => !visible)}>
          {showRightPanel ? '隐藏右侧栏' : '显示右侧栏'}
        </Button>
      </header>

      <div className="nl-body">
        <Sidebar
          items={menuItems}
          activePath={activePath}
          isMobile={isMobile}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onNavigate={handleNavigate}
        />

        <MainContent>{children}</MainContent>

        {showRightPanel ? <RightPanel /> : null}
      </div>
    </div>
  );
};

export default NewLayout;
