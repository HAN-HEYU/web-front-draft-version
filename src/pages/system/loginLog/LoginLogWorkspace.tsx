import { listLoginLog } from '@/services/api/loginLog';
import { WorkspacePage } from '@/components/WorkspaceSurface';
import { convertPageData, orderBy } from '@/utils/request';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import React, { useRef } from 'react';

const LoginLogWorkspace: React.FC = () => {
  const refAction = useRef<ActionType>(null);

  const columns: ProColumns<API.LoginLogVO>[] = [
    {
      title: '流水ID',
      dataIndex: 'id',
      fixed: true,
      width: 100,
      search: false,
    },
    {
      title: '用户ID',
      dataIndex: 'userCode',
      sorter: true,
      fixed: true,
      width: 100,
    },
    {
      title: '姓名',
      search: false,
      dataIndex: 'name',
      width: 100,
    },
    {
      title: 'IP',
      dataIndex: 'ipAddress',
      width: 150,
    },
    {
      title: '操作系统',
      dataIndex: 'os',
      search: false,
      width: 100,
    },
    {
      title: '浏览器',
      dataIndex: 'browser',
      search: false,
      ellipsis: true,
    },
    {
      title: '登录时间',
      width: 150,
      search: false,
      sorter: true,
      dataIndex: 'createdAt',
      valueType: 'dateTime',
    },
    {
      title: '登录日期',
      key: 'createdAt',
      hideInTable: true,
      valueType: 'date',
    },
  ];

  return (
    <WorkspacePage
      eyebrow="Security Trace"
      title="登录日志"
      description="登录日志页保留了筛选与排序能力，但整体容器和信息气质已经统一到新的高级风格里。"
      highlights={[
        { label: '模块类型', value: 'Audit' },
        { label: '维度', value: '时间 / 终端 / IP', tone: 'accent' },
      ]}
      aside={{
        title: '使用场景',
        value: 'Trace',
        meta: '更适合答辩展示与后台审计浏览。',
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
