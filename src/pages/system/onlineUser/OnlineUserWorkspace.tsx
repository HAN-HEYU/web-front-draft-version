import { WorkspacePage } from '@/components/WorkspaceSurface';
import { getEnabledLabel, getGenderLabel, useAppLocale } from '@/i18n/common';
import { listOnlineUser } from '@/services/api/onlineUser';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import React, { useRef } from 'react';

const copyMap = {
  'zh-CN': {
    eyebrow: '实时在线',
    title: '在线用户',
    description: '在线用户页改造成更清透的监控面板风格，信息密度保留，但视觉不再显得老旧或厚重。',
    moduleType: '模块类型',
    moduleValue: 'Realtime',
    focus: '关注重点',
    focusValue: '活跃 / 终端 / 部门',
    asideTitle: '运维视角',
    asideValue: 'Live',
    asideMeta: '适合展示当前在线状态与终端分布。',
    userCode: '用户ID',
    userName: '姓名',
    sex: '性别',
    status: '状态',
    browser: '浏览器',
    os: '操作系统',
    department: '部门',
    lastAction: '上次动作',
    action: '操作',
    kickout: '踢出',
  },
  'zh-TW': {
    eyebrow: '即時在線',
    title: '線上使用者',
    description: '線上使用者頁改造成更清透的監控面板風格，保留資訊密度，同時避免畫面顯得老舊厚重。',
    moduleType: '模組類型',
    moduleValue: 'Realtime',
    focus: '關注重點',
    focusValue: '活躍 / 終端 / 部門',
    asideTitle: '維運視角',
    asideValue: 'Live',
    asideMeta: '適合展示目前在線狀態與終端分布。',
    userCode: '使用者 ID',
    userName: '姓名',
    sex: '性別',
    status: '狀態',
    browser: '瀏覽器',
    os: '作業系統',
    department: '部門',
    lastAction: '上次動作',
    action: '操作',
    kickout: '踢出',
  },
  'en-US': {
    eyebrow: 'Realtime Presence',
    title: 'Online Users',
    description:
      'The online user page now feels more like a real-time monitoring panel while preserving the information density you need.',
    moduleType: 'Module Type',
    moduleValue: 'Realtime',
    focus: 'Focus',
    focusValue: 'Activity / Device / Department',
    asideTitle: 'Ops View',
    asideValue: 'Live',
    asideMeta: 'Useful for showing current online activity and device distribution.',
    userCode: 'User ID',
    userName: 'Name',
    sex: 'Gender',
    status: 'Status',
    browser: 'Browser',
    os: 'Operating System',
    department: 'Department',
    lastAction: 'Last Action',
    action: 'Action',
    kickout: 'Kick Out',
  },
  'ja-JP': {
    eyebrow: 'リアルタイム状況',
    title: 'オンラインユーザー',
    description:
      'オンラインユーザー画面は、情報量を維持しながら、より軽快なリアルタイム監視パネル風の見た目に更新しています。',
    moduleType: 'モジュール種別',
    moduleValue: 'Realtime',
    focus: '注目項目',
    focusValue: 'アクティブ / 端末 / 部署',
    asideTitle: '運用視点',
    asideValue: 'Live',
    asideMeta: '現在のオンライン状況と端末分布の確認に適しています。',
    userCode: 'ユーザー ID',
    userName: '氏名',
    sex: '性別',
    status: '状態',
    browser: 'ブラウザー',
    os: 'OS',
    department: '部署',
    lastAction: '最終操作',
    action: '操作',
    kickout: '切断',
  },
} as const;

const OnlineUserWorkspace: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const refAction = useRef<ActionType>(null);

  const columns: ProColumns<API.OnlineUserVO>[] = [
    {
      title: copy.userCode,
      dataIndex: 'userCode',
      fixed: true,
      width: 100,
      search: false,
    },
    {
      title: copy.userName,
      search: false,
      dataIndex: 'userName',
      width: 100,
    },
    {
      title: copy.sex,
      dataIndex: 'sex',
      search: false,
      width: 60,
      render: (_: any, record) => getGenderLabel(record?.sex, locale),
    },
    {
      title: copy.status,
      dataIndex: 'enabled',
      search: false,
      width: 60,
      render: (_: any, record) => getEnabledLabel(record?.enabled, locale),
    },
    {
      title: copy.browser,
      search: false,
      dataIndex: 'browser',
      width: 150,
      ellipsis: true,
    },
    {
      title: copy.os,
      dataIndex: 'os',
      search: false,
      width: 100,
    },
    {
      title: copy.department,
      dataIndex: 'department',
      search: false,
      ellipsis: true,
    },
    {
      title: copy.lastAction,
      width: 150,
      search: false,
      sorter: true,
      dataIndex: 'lastAction',
      valueType: 'dateTime',
    },
    {
      title: copy.action,
      width: 100,
      fixed: 'right',
      dataIndex: 'option',
      valueType: 'option',
      render: () => <a>{copy.kickout}</a>,
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      highlights={[
        { label: copy.moduleType, value: copy.moduleValue },
        { label: copy.focus, value: copy.focusValue, tone: 'accent' },
      ]}
      aside={{
        title: copy.asideTitle,
        value: copy.asideValue,
        meta: copy.asideMeta,
      }}
    >
      <div className="workspace-pro-table">
        <ProTable<API.OnlineUserVO>
          actionRef={refAction}
          rowKey="userCode"
          search={false}
          scroll={{ x: 900 }}
          request={async () => {
            const list = (await listOnlineUser()) || [];
            return {
              data: list,
              total: list.length,
              success: true,
            };
          }}
          columns={columns}
        />
      </div>
    </WorkspacePage>
  );
};

export default OnlineUserWorkspace;
