import { WorkspacePage } from '@/components/WorkspaceSurface';
import { useAppLocale } from '@/i18n/common';
import { listLoginLog } from '@/services/api/loginLog';
import { convertPageData, orderBy } from '@/utils/request';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import React, { useRef } from 'react';

const copyMap = {
  'zh-CN': {
    eyebrow: '安全追踪',
    title: '登录日志',
    description: '登录日志页保留了筛选与排序能力，但整体容器和信息气质已统一到新的高级风格里。',
    moduleType: '模块类型',
    moduleValue: 'Audit',
    dimensions: '维度',
    dimensionsValue: '时间 / 终端 / IP',
    asideTitle: '使用场景',
    asideValue: 'Trace',
    asideMeta: '更适合答辩展示与后台审计浏览。',
    id: '流水ID',
    userCode: '用户ID',
    name: '姓名',
    ip: 'IP',
    os: '操作系统',
    browser: '浏览器',
    loginTime: '登录时间',
    loginDate: '登录日期',
  },
  'zh-TW': {
    eyebrow: '安全追蹤',
    title: '登入日誌',
    description: '登入日誌頁保留了篩選與排序能力，但整體容器與資訊風格已統一到新的高級視覺中。',
    moduleType: '模組類型',
    moduleValue: 'Audit',
    dimensions: '維度',
    dimensionsValue: '時間 / 終端 / IP',
    asideTitle: '使用場景',
    asideValue: 'Trace',
    asideMeta: '更適合答辯展示與後台審計瀏覽。',
    id: '流水 ID',
    userCode: '使用者 ID',
    name: '姓名',
    ip: 'IP',
    os: '作業系統',
    browser: '瀏覽器',
    loginTime: '登入時間',
    loginDate: '登入日期',
  },
  'en-US': {
    eyebrow: 'Security Trace',
    title: 'Login Logs',
    description:
      'The login log page keeps filtering and sorting while matching the new workspace presentation style.',
    moduleType: 'Module Type',
    moduleValue: 'Audit',
    dimensions: 'Dimensions',
    dimensionsValue: 'Time / Device / IP',
    asideTitle: 'Use Case',
    asideValue: 'Trace',
    asideMeta: 'Best suited for audits and presentation-oriented reviews.',
    id: 'Record ID',
    userCode: 'User ID',
    name: 'Name',
    ip: 'IP',
    os: 'Operating System',
    browser: 'Browser',
    loginTime: 'Login Time',
    loginDate: 'Login Date',
  },
  'ja-JP': {
    eyebrow: 'セキュリティ追跡',
    title: 'ログインログ',
    description:
      'ログインログ画面では、検索と並び替えを維持したまま、新しいワークスペースの見た目に統一しています。',
    moduleType: 'モジュール種別',
    moduleValue: 'Audit',
    dimensions: '観点',
    dimensionsValue: '時間 / 端末 / IP',
    asideTitle: '利用場面',
    asideValue: 'Trace',
    asideMeta: '監査確認や発表向けの閲覧に適しています。',
    id: '記録 ID',
    userCode: 'ユーザー ID',
    name: '氏名',
    ip: 'IP',
    os: 'OS',
    browser: 'ブラウザー',
    loginTime: 'ログイン日時',
    loginDate: 'ログイン日',
  },
} as const;

const LoginLogWorkspace: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const refAction = useRef<ActionType>(null);

  const columns: ProColumns<API.LoginLogVO>[] = [
    {
      title: copy.id,
      dataIndex: 'id',
      fixed: true,
      width: 100,
      search: false,
    },
    {
      title: copy.userCode,
      dataIndex: 'userCode',
      sorter: true,
      fixed: true,
      width: 100,
    },
    {
      title: copy.name,
      search: false,
      dataIndex: 'name',
      width: 100,
    },
    {
      title: copy.ip,
      dataIndex: 'ipAddress',
      width: 150,
    },
    {
      title: copy.os,
      dataIndex: 'os',
      search: false,
      width: 100,
    },
    {
      title: copy.browser,
      dataIndex: 'browser',
      search: false,
      ellipsis: true,
    },
    {
      title: copy.loginTime,
      width: 150,
      search: false,
      sorter: true,
      dataIndex: 'createdAt',
      valueType: 'dateTime',
    },
    {
      title: copy.loginDate,
      key: 'createdAt',
      hideInTable: true,
      valueType: 'date',
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      highlights={[
        { label: copy.moduleType, value: copy.moduleValue },
        { label: copy.dimensions, value: copy.dimensionsValue, tone: 'accent' },
      ]}
      aside={{
        title: copy.asideTitle,
        value: copy.asideValue,
        meta: copy.asideMeta,
      }}
    >
      <div className="workspace-pro-table">
        <ProTable<API.LoginLogVO>
          actionRef={refAction}
          rowKey="id"
          pagination={{
            defaultPageSize: 10,
          }}
          search={{
            labelWidth: 120,
          }}
          scroll={{ x: 900 }}
          request={async (params = {}, sort) => {
            return convertPageData(await listLoginLog({ ...params, orderBy: orderBy(sort) }));
          }}
          columns={columns}
        />
      </div>
    </WorkspacePage>
  );
};

export default LoginLogWorkspace;
