import { listOnlineUser } from '@/services/api/onlineUser';
import { WorkspacePage } from '@/components/WorkspaceSurface';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import React, { useRef } from 'react';

const OnlineUserWorkspace: React.FC = () => {
  const refAction = useRef<ActionType>(null);

  const columns: ProColumns<API.OnlineUserVO>[] = [
    {
      title: '用户ID',
      dataIndex: 'userCode',
      fixed: true,
      width: 100,
      search: false,
    },
    {
      title: '姓名',
      search: false,
      dataIndex: 'userName',
      width: 100,
    },
    {
      title: '性别',
      dataIndex: 'sex',
      search: false,
      width: 60,
      render: (_: any, record) => (record?.sex ? '男' : '女'),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      search: false,
      width: 60,
      render: (_: any, record) => (record?.enabled ? '启用' : '禁用'),
    },
    {
      title: '浏览器',
      search: false,
      dataIndex: 'browser',
      width: 150,
      ellipsis: true,
    },
    {
      title: '操作系统',
      dataIndex: 'os',
      search: false,
      width: 100,
    },
    {
      title: '部门',
      dataIndex: 'department',
      search: false,
      ellipsis: true,
    },
    {
      title: '上次动作',
      width: 150,
      search: false,
      sorter: true,
      dataIndex: 'lastAction',
      valueType: 'dateTime',
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      dataIndex: 'option',
      valueType: 'option',
      render: () => <a>踢出</a>,
    },
  ];

  return (
    <WorkspacePage
      eyebrow="Realtime Presence"
      title="在线用户"
      description="在线用户页改造成更清透的监控面板风格，信息密度保留，但视觉不再显得老旧或厚重。"
      highlights={[
        { label: '模块类型', value: 'Realtime' },
        { label: '关注重点', value: '活跃 / 终端 / 部门', tone: 'accent' },
      ]}
      aside={{
        title: '运维视角',
        value: 'Live',
        meta: '适合展示当前在线状态与终端分布。',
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
