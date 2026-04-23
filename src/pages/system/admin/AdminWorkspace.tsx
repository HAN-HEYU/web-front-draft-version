import { WorkspacePage } from '@/components/WorkspaceSurface';
import { useAppLocale } from '@/i18n/common';
import { deleteAdmin, listAdmin } from '@/services/api/admin';
import { convertPageData } from '@/utils/request';
import { openConfirm } from '@/utils/ui';
import { PlusOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Input, message, Space } from 'antd';
import React, { useRef, useState } from 'react';
import InputDialog from './InputDialog';

const copyMap = {
  'zh-CN': {
    eyebrow: '系统控制台',
    title: '管理员维护',
    description:
      '旧版系统管理页已经接入新的工作台视觉层，保留 ProTable 的能力，但不再和新版业务页割裂。',
    selected: '已选中',
    moduleType: '模块类型',
    moduleValue: 'Admin',
    actionCreate: '新建管理员',
    asideTitle: '管理能力',
    asideValue: 'CRUD',
    asideMeta: '支持新增、修改、删除和批量操作。',
    deleteConfirm: '您确定要删除选中的',
    deleteSuccess: '成功删除记录数',
    batchDelete: '批量删除',
    clearSelection: '取消选择',
    toolbarCreate: '新建',
    colUserId: '用户ID',
    colUserIdTip: '用户ID唯一',
    colKeyword: '关键词',
    colName: '姓名',
    colSex: '性别',
    sexMale: '男',
    sexFemale: '女',
    colStatus: '状态',
    enabled: '启用',
    disabled: '禁用',
    colPhone: '电话',
    colEmail: '电子邮件',
    colDepartment: '部门',
    colCreatedBy: '创建人',
    colUpdatedAt: '上次更新',
    colAction: '操作',
    modify: '修改',
    delete: '删除',
  },
  'zh-TW': {
    eyebrow: '系統控制台',
    title: '管理員維護',
    description:
      '舊版系統管理頁已接入新的工作台視覺層，保留 ProTable 的能力，但不再與新版業務頁割裂。',
    selected: '已選中',
    moduleType: '模組類型',
    moduleValue: 'Admin',
    actionCreate: '新增管理員',
    asideTitle: '管理能力',
    asideValue: 'CRUD',
    asideMeta: '支援新增、修改、刪除與批次操作。',
    deleteConfirm: '您確定要刪除選中的',
    deleteSuccess: '成功刪除記錄數',
    batchDelete: '批次刪除',
    clearSelection: '取消選取',
    toolbarCreate: '新增',
    colUserId: '使用者 ID',
    colUserIdTip: '使用者 ID 唯一',
    colKeyword: '關鍵字',
    colName: '姓名',
    colSex: '性別',
    sexMale: '男',
    sexFemale: '女',
    colStatus: '狀態',
    enabled: '啟用',
    disabled: '停用',
    colPhone: '電話',
    colEmail: '電子郵件',
    colDepartment: '部門',
    colCreatedBy: '建立人',
    colUpdatedAt: '上次更新',
    colAction: '操作',
    modify: '修改',
    delete: '刪除',
  },
  'en-US': {
    eyebrow: 'System Console',
    title: 'Administrator Management',
    description:
      'The legacy system management page now uses the new workspace shell while keeping ProTable capabilities aligned with the updated business pages.',
    selected: 'Selected',
    moduleType: 'Module Type',
    moduleValue: 'Admin',
    actionCreate: 'Create Admin',
    asideTitle: 'Management Scope',
    asideValue: 'CRUD',
    asideMeta: 'Supports create, update, delete, and batch actions.',
    deleteConfirm: 'Are you sure you want to delete',
    deleteSuccess: 'Deleted records',
    batchDelete: 'Batch Delete',
    clearSelection: 'Clear Selection',
    toolbarCreate: 'Create',
    colUserId: 'User ID',
    colUserIdTip: 'User ID must be unique',
    colKeyword: 'Keyword',
    colName: 'Name',
    colSex: 'Gender',
    sexMale: 'Male',
    sexFemale: 'Female',
    colStatus: 'Status',
    enabled: 'Enabled',
    disabled: 'Disabled',
    colPhone: 'Phone',
    colEmail: 'Email',
    colDepartment: 'Department',
    colCreatedBy: 'Created By',
    colUpdatedAt: 'Updated At',
    colAction: 'Action',
    modify: 'Edit',
    delete: 'Delete',
  },
  'ja-JP': {
    eyebrow: 'システムコンソール',
    title: '管理者管理',
    description:
      '旧来のシステム管理画面も新しいワークスペース外観に統一し、ProTable の機能を維持したまま最新の業務画面と揃えています。',
    selected: '選択中',
    moduleType: 'モジュール種別',
    moduleValue: 'Admin',
    actionCreate: '管理者を追加',
    asideTitle: '管理機能',
    asideValue: 'CRUD',
    asideMeta: '追加・編集・削除・一括操作に対応します。',
    deleteConfirm: '選択した',
    deleteSuccess: '削除した件数',
    batchDelete: '一括削除',
    clearSelection: '選択解除',
    toolbarCreate: '新規作成',
    colUserId: 'ユーザー ID',
    colUserIdTip: 'ユーザー ID は一意です',
    colKeyword: 'キーワード',
    colName: '氏名',
    colSex: '性別',
    sexMale: '男性',
    sexFemale: '女性',
    colStatus: '状態',
    enabled: '有効',
    disabled: '無効',
    colPhone: '電話',
    colEmail: 'メール',
    colDepartment: '部署',
    colCreatedBy: '作成者',
    colUpdatedAt: '最終更新',
    colAction: '操作',
    modify: '編集',
    delete: '削除',
  },
} as const;

const AdminWorkspace: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const [visible, setVisible] = useState(false);
  const refAction = useRef<ActionType>(null);
  const [id, setId] = useState<number | undefined>();
  const [selectedRowKeys, selectRow] = useState<number[]>([]);

  const handleDelete = (userCodes: number[]) => {
    if (!userCodes?.length) {
      return;
    }

    openConfirm(`${copy.deleteConfirm} ${userCodes.length} ?`, async () => {
      const result = await deleteAdmin(userCodes);
      message.success(`${copy.deleteSuccess}: ${result}`);
      refAction.current?.clearSelected?.();
      refAction.current?.reload();
    });
  };

  const columns: ProColumns<API.AdminVO>[] = [
    {
      title: copy.colUserId,
      dataIndex: 'userCode',
      fixed: true,
      width: 100,
      search: false,
      tip: copy.colUserIdTip,
      render: (dom, record) => (
        <a
          onClick={() => {
            setId(record.id);
            setVisible(true);
          }}
        >
          {dom}
        </a>
      ),
    },
    {
      title: copy.colKeyword,
      key: 'keyword',
      hideInTable: true,
      renderFormItem: (_: any, { type }) => {
        if (type === 'form') {
          return null;
        }
        return <Input allowClear />;
      },
    },
    {
      title: copy.colName,
      search: false,
      dataIndex: 'name',
      width: 100,
    },
    {
      title: copy.colSex,
      dataIndex: 'sex',
      search: false,
      width: 60,
      render: (_: any, record) => (record?.sex ? copy.sexMale : copy.sexFemale),
    },
    {
      title: copy.colStatus,
      dataIndex: 'enabled',
      search: false,
      width: 60,
      render: (_: any, record) => (record?.enabled ? copy.enabled : copy.disabled),
    },
    {
      title: copy.colPhone,
      search: false,
      dataIndex: 'phone',
      width: 120,
    },
    {
      title: copy.colEmail,
      dataIndex: 'email',
      search: false,
      width: 160,
    },
    {
      title: copy.colDepartment,
      dataIndex: 'department',
      search: false,
      ellipsis: true,
    },
    {
      title: copy.colCreatedBy,
      dataIndex: 'createdByDesc',
      search: false,
      width: 100,
    },
    {
      title: copy.colUpdatedAt,
      width: 150,
      search: false,
      sorter: true,
      dataIndex: 'updatedAt',
      valueType: 'dateTime',
    },
    {
      title: copy.colAction,
      width: 100,
      fixed: 'right',
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="modify"
          onClick={() => {
            setId(record.id);
            setVisible(true);
          }}
        >
          {copy.modify}
        </a>,
        <a
          key="delete"
          onClick={() => {
            handleDelete([record.id!]);
          }}
        >
          {copy.delete}
        </a>,
      ],
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      highlights={[
        { label: copy.selected, value: selectedRowKeys.length },
        { label: copy.moduleType, value: copy.moduleValue, tone: 'accent' },
      ]}
      actions={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => {
            setId(undefined);
            setVisible(true);
          }}
        >
          {copy.actionCreate}
        </Button>
      }
      aside={{
        title: copy.asideTitle,
        value: copy.asideValue,
        meta: copy.asideMeta,
      }}
    >
      <div className="workspace-pro-table">
        <ProTable<API.AdminVO>
          actionRef={refAction}
          rowKey="id"
          scroll={{ x: 1000 }}
          search={{
            labelWidth: 120,
          }}
          request={async (params = {}) => {
            return convertPageData(await listAdmin(params));
          }}
          tableAlertOptionRender={() => (
            <Space size={16}>
              <a onClick={() => handleDelete(selectedRowKeys)}>{copy.batchDelete}</a>
              <a onClick={() => refAction.current?.clearSelected?.()}>{copy.clearSelection}</a>
            </Space>
          )}
          toolBarRender={() => [
            <Button
              type="primary"
              key="primary"
              onClick={() => {
                setId(undefined);
                setVisible(true);
              }}
            >
              <PlusOutlined /> {copy.toolbarCreate}
            </Button>,
          ]}
          columns={columns}
          rowSelection={{
            onChange: (rowKeys) => {
              selectRow(rowKeys as number[]);
            },
          }}
        />
      </div>

      <InputDialog
        visible={visible}
        onClose={(result) => {
          if (result) {
            refAction.current?.reload();
          }
          setVisible(false);
          setId(undefined);
        }}
        id={id}
      />
    </WorkspacePage>
  );
};

export default AdminWorkspace;
