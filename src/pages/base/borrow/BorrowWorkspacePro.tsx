import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import { getAssetStatusLabel, getBorrowStatusLabel, useAppLocale } from '@/i18n/common';
import {
  addBorrowRequest,
  approveBorrowRequest,
  listAssets,
  listBorrowRequests,
  markBorrowReturned,
  rejectBorrowRequest,
  type AssetRecord,
  type BorrowRecord,
  type BorrowStatus,
} from '@/services/api/assetWorkspace';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlusOutlined,
  RollbackOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useAccess, useModel } from '@umijs/max';
import {
  Button,
  Col,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const statusColorMap: Record<BorrowStatus, string> = {
  pending: 'processing',
  approved: 'success',
  rejected: 'error',
  returned: 'default',
};

const copyMap = {
  'zh-CN': {
    eyebrow: '借用流程',
    titleAdmin: '借用审批中心',
    titleUser: '我的借用申请',
    descriptionAdmin:
      '管理员工作台聚焦待审核申请、审批决策和归还确认，让借用流程更像一套完整业务流。',
    descriptionUser:
      '普通用户可以在更简洁的借用工作区里提交申请、跟踪状态，不会被后台管理信息打断。',
    refresh: '刷新',
    create: '新增借用申请',
    asideTitleAdmin: '流程角色',
    asideTitleUser: '我的部门',
    asideMetaAdmin: '支持审批通过、拒绝和归还确认。',
    asideMetaUser: '提交时会自动带入你的部门信息。',
    asideAdminValue: 'Admin',
    noDepartment: '未设置',
    pending: '待审核',
    pendingHelp: '等待处理的申请',
    approved: '已通过',
    approvedHelp: '已完成审批',
    rejected: '已拒绝',
    rejectedHelp: '被驳回的申请',
    returned: '已归还',
    returnedHelp: '已闭环流程',
    filters: '筛选器',
    keywordPlaceholder: '搜索资产编码、资产名称、申请人或部门',
    statusPlaceholder: '状态筛选',
    clearFilters: '清空筛选',
    flowTitle: '借用流程',
    recordsCount: '条记录',
    empty: '暂无借用记录',
    createSuccess: '借用申请已提交',
    approveSuccess: '借用申请已通过',
    rejectSuccess: '借用申请已拒绝',
    returnSuccess: '资产已标记归还',
    tableAsset: '资产信息',
    tableApplicant: '申请人',
    tableDepartment: '所属部门',
    tableStatus: '状态',
    tableApplyTime: '申请时间',
    tableOperateTime: '审批 / 归还时间',
    tableRemark: '申请说明',
    tableAction: '操作',
    adminOnly: '仅管理员可审批',
    actionApprove: '通过',
    actionReject: '拒绝',
    actionReturn: '标记归还',
    flowDone: '流程已完成',
    modalTitle: '新增借用申请',
    assetField: '选择资产',
    assetFieldRequired: '请选择要借用的资产',
    noIdleAssets: '当前没有处于闲置状态的可借用资产。',
    assetPlaceholder: '请选择闲置资产',
    applicantField: '申请人',
    applicantFieldRequired: '请输入申请人',
    applicantPlaceholder: '请输入申请人',
    departmentField: '所属部门',
    departmentPlaceholder: '请输入部门',
    remarkField: '申请说明',
    remarkPlaceholder: '填写借用用途、时间或补充说明',
  },
  'zh-TW': {
    eyebrow: '借用流程',
    titleAdmin: '借用審批中心',
    titleUser: '我的借用申請',
    descriptionAdmin:
      '管理員工作台聚焦待審核申請、審批決策與歸還確認，讓借用流程更接近完整業務流。',
    descriptionUser:
      '一般使用者可以在更簡潔的借用工作區中提交申請並追蹤狀態，不會被後台管理資訊干擾。',
    refresh: '重新整理',
    create: '新增借用申請',
    asideTitleAdmin: '流程角色',
    asideTitleUser: '我的部門',
    asideMetaAdmin: '支援審批通過、拒絕與歸還確認。',
    asideMetaUser: '提交時會自動帶入你的部門資訊。',
    asideAdminValue: 'Admin',
    noDepartment: '未設定',
    pending: '待審核',
    pendingHelp: '等待處理的申請',
    approved: '已通過',
    approvedHelp: '已完成審批',
    rejected: '已拒絕',
    rejectedHelp: '被駁回的申請',
    returned: '已歸還',
    returnedHelp: '已閉環流程',
    filters: '篩選器',
    keywordPlaceholder: '搜尋資產編碼、名稱、申請人或部門',
    statusPlaceholder: '狀態篩選',
    clearFilters: '清除篩選',
    flowTitle: '借用流程',
    recordsCount: '筆記錄',
    empty: '暫無借用記錄',
    createSuccess: '借用申請已提交',
    approveSuccess: '借用申請已通過',
    rejectSuccess: '借用申請已拒絕',
    returnSuccess: '資產已標記為歸還',
    tableAsset: '資產資訊',
    tableApplicant: '申請人',
    tableDepartment: '所屬部門',
    tableStatus: '狀態',
    tableApplyTime: '申請時間',
    tableOperateTime: '審批 / 歸還時間',
    tableRemark: '申請說明',
    tableAction: '操作',
    adminOnly: '僅管理員可審批',
    actionApprove: '通過',
    actionReject: '拒絕',
    actionReturn: '標記歸還',
    flowDone: '流程已完成',
    modalTitle: '新增借用申請',
    assetField: '選擇資產',
    assetFieldRequired: '請選擇要借用的資產',
    noIdleAssets: '目前沒有處於閒置狀態的可借用資產。',
    assetPlaceholder: '請選擇閒置資產',
    applicantField: '申請人',
    applicantFieldRequired: '請輸入申請人',
    applicantPlaceholder: '請輸入申請人',
    departmentField: '所屬部門',
    departmentPlaceholder: '請輸入部門',
    remarkField: '申請說明',
    remarkPlaceholder: '填寫借用用途、時間或補充說明',
  },
  'en-US': {
    eyebrow: 'Borrow Flow',
    titleAdmin: 'Borrow Approval Center',
    titleUser: 'My Borrow Requests',
    descriptionAdmin:
      'The admin workspace focuses on pending requests, approval decisions, and return confirmation so the borrowing process feels like a complete workflow.',
    descriptionUser:
      'Users can submit requests and track status in a cleaner borrowing workspace without unrelated admin noise.',
    refresh: 'Refresh',
    create: 'New Borrow Request',
    asideTitleAdmin: 'Workflow Role',
    asideTitleUser: 'My Department',
    asideMetaAdmin: 'Supports approval, rejection, and return confirmation.',
    asideMetaUser: 'Your department is filled automatically when you submit a request.',
    asideAdminValue: 'Admin',
    noDepartment: 'Not Set',
    pending: 'Pending',
    pendingHelp: 'Waiting for review',
    approved: 'Approved',
    approvedHelp: 'Approved requests',
    rejected: 'Rejected',
    rejectedHelp: 'Rejected requests',
    returned: 'Returned',
    returnedHelp: 'Closed workflows',
    filters: 'Filters',
    keywordPlaceholder: 'Search by asset code, asset name, applicant, or department',
    statusPlaceholder: 'Filter by status',
    clearFilters: 'Clear Filters',
    flowTitle: 'Borrow Workflow',
    recordsCount: 'records',
    empty: 'No borrow records',
    createSuccess: 'Borrow request submitted',
    approveSuccess: 'Borrow request approved',
    rejectSuccess: 'Borrow request rejected',
    returnSuccess: 'Asset marked as returned',
    tableAsset: 'Asset',
    tableApplicant: 'Applicant',
    tableDepartment: 'Department',
    tableStatus: 'Status',
    tableApplyTime: 'Applied At',
    tableOperateTime: 'Approved / Returned At',
    tableRemark: 'Remark',
    tableAction: 'Action',
    adminOnly: 'Admin only',
    actionApprove: 'Approve',
    actionReject: 'Reject',
    actionReturn: 'Mark Returned',
    flowDone: 'Completed',
    modalTitle: 'New Borrow Request',
    assetField: 'Select Asset',
    assetFieldRequired: 'Please select the asset to borrow',
    noIdleAssets: 'There are no idle assets available for borrowing.',
    assetPlaceholder: 'Select an idle asset',
    applicantField: 'Applicant',
    applicantFieldRequired: 'Please enter the applicant',
    applicantPlaceholder: 'Enter applicant',
    departmentField: 'Department',
    departmentPlaceholder: 'Enter department',
    remarkField: 'Remark',
    remarkPlaceholder: 'Describe the purpose, timeline, or extra notes',
  },
  'ja-JP': {
    eyebrow: '貸出フロー',
    titleAdmin: '貸出承認センター',
    titleUser: '私の貸出申請',
    descriptionAdmin:
      '管理者向け画面では、審査待ち申請、承認判断、返却確認をまとめて処理でき、貸出フローを一元管理できます。',
    descriptionUser: '一般ユーザーは、より簡潔な画面で申請提出と進捗確認に集中できます。',
    refresh: '更新',
    create: '貸出申請を追加',
    asideTitleAdmin: 'ワークフロー役割',
    asideTitleUser: '所属部署',
    asideMetaAdmin: '承認、却下、返却確認に対応します。',
    asideMetaUser: '申請時に部署情報が自動入力されます。',
    asideAdminValue: 'Admin',
    noDepartment: '未設定',
    pending: '承認待ち',
    pendingHelp: '対応待ちの申請',
    approved: '承認済み',
    approvedHelp: '承認された申請',
    rejected: '却下',
    rejectedHelp: '却下された申請',
    returned: '返却済み',
    returnedHelp: '完了したフロー',
    filters: 'フィルター',
    keywordPlaceholder: '資産コード、名称、申請者、部署で検索',
    statusPlaceholder: '状態で絞り込み',
    clearFilters: 'フィルターをクリア',
    flowTitle: '貸出フロー',
    recordsCount: '件',
    empty: '貸出記録がありません',
    createSuccess: '貸出申請を送信しました',
    approveSuccess: '貸出申請を承認しました',
    rejectSuccess: '貸出申請を却下しました',
    returnSuccess: '資産を返却済みに更新しました',
    tableAsset: '資産情報',
    tableApplicant: '申請者',
    tableDepartment: '部署',
    tableStatus: '状態',
    tableApplyTime: '申請日時',
    tableOperateTime: '承認 / 返却日時',
    tableRemark: '申請内容',
    tableAction: '操作',
    adminOnly: '管理者のみ対応可能',
    actionApprove: '承認',
    actionReject: '却下',
    actionReturn: '返却済みにする',
    flowDone: '完了済み',
    modalTitle: '貸出申請を追加',
    assetField: '資産を選択',
    assetFieldRequired: '貸出する資産を選択してください',
    noIdleAssets: '貸出可能な待機中資産はありません。',
    assetPlaceholder: '待機中の資産を選択',
    applicantField: '申請者',
    applicantFieldRequired: '申請者を入力してください',
    applicantPlaceholder: '申請者を入力',
    departmentField: '部署',
    departmentPlaceholder: '部署を入力',
    remarkField: '申請内容',
    remarkPlaceholder: '用途、期間、補足説明を入力してください',
  },
} as const;

const BorrowWorkspacePro: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const access = useAccess();
  const { initialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isAdmin = access.isAdmin;
  const currentUserName = currentToken?.userName || '';
  const currentDepartment = currentToken?.department || '';

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<BorrowStatus | undefined>();

  const loadData = async () => {
    setLoading(true);
    try {
      const [assetList, borrowList] = await Promise.all([listAssets(), listBorrowRequests()]);
      setAssets(assetList);
      setRecords(borrowList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleRecords = useMemo(() => {
    const baseList = isAdmin
      ? records
      : records.filter((item) => item.applicant.toLowerCase() === currentUserName.toLowerCase());

    const normalizedKeyword = keyword.trim().toLowerCase();
    return baseList.filter((record) => {
      const matchesKeyword =
        !normalizedKeyword ||
        [record.assetCode, record.assetName, record.applicant, record.department]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchesStatus = !status || record.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [currentUserName, isAdmin, keyword, records, status]);

  const stats = useMemo(() => {
    return visibleRecords.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      {
        pending: 0,
        approved: 0,
        rejected: 0,
        returned: 0,
      } as Record<BorrowStatus, number>,
    );
  }, [visibleRecords]);

  const availableAssets = useMemo(() => {
    return assets.filter((item) => item.status === 'idle');
  }, [assets]);

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      applicant: currentUserName,
      department: currentDepartment,
    });
    setModalOpen(true);
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    await addBorrowRequest({
      ...values,
      applicant: isAdmin ? values.applicant : currentUserName,
      department: isAdmin ? values.department : currentDepartment,
    });
    message.success(copy.createSuccess);
    setModalOpen(false);
    form.resetFields();
    loadData();
  };

  const handleAction = async (action: 'approve' | 'reject' | 'return', record: BorrowRecord) => {
    if (action === 'approve') {
      await approveBorrowRequest(record.id);
      message.success(copy.approveSuccess);
    }
    if (action === 'reject') {
      await rejectBorrowRequest(record.id);
      message.success(copy.rejectSuccess);
    }
    if (action === 'return') {
      await markBorrowReturned(record.id);
      message.success(copy.returnSuccess);
    }
    loadData();
  };

  const columns: ColumnsType<BorrowRecord> = [
    {
      title: copy.tableAsset,
      key: 'asset',
      width: 280,
      render: (_, record) => {
        const matchedAsset = assets.find((item) => item.id === record.assetId);
        return (
          <div>
            <Typography.Text strong>{record.assetName}</Typography.Text>
            <div style={{ marginTop: 4, color: 'rgba(15, 23, 42, 0.55)' }}>{record.assetCode}</div>
            {matchedAsset ? (
              <Tag style={{ marginTop: 8 }} color="blue">
                {getAssetStatusLabel(matchedAsset.status, locale)}
              </Tag>
            ) : null}
          </div>
        );
      },
    },
    {
      title: copy.tableApplicant,
      dataIndex: 'applicant',
      width: 120,
    },
    {
      title: copy.tableDepartment,
      dataIndex: 'department',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 120,
      render: (value: BorrowStatus) => (
        <Tag color={statusColorMap[value]}>{getBorrowStatusLabel(value, locale)}</Tag>
      ),
    },
    {
      title: copy.tableApplyTime,
      dataIndex: 'applyTime',
      width: 170,
    },
    {
      title: copy.tableOperateTime,
      key: 'operateTime',
      width: 180,
      render: (_, record) => record.returnTime || record.approveTime || '-',
    },
    {
      title: copy.tableRemark,
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: copy.tableAction,
      key: 'action',
      width: 220,
      render: (_, record) => {
        if (!isAdmin) {
          return <Typography.Text type="secondary">{copy.adminOnly}</Typography.Text>;
        }

        return (
          <Space wrap size={4}>
            {record.status === 'pending' ? (
              <>
                <Button
                  type="link"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleAction('approve', record)}
                >
                  {copy.actionApprove}
                </Button>
                <Button
                  type="link"
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleAction('reject', record)}
                >
                  {copy.actionReject}
                </Button>
              </>
            ) : null}
            {record.status === 'approved' ? (
              <Button
                type="link"
                icon={<RollbackOutlined />}
                onClick={() => handleAction('return', record)}
              >
                {copy.actionReturn}
              </Button>
            ) : null}
            {record.status === 'rejected' || record.status === 'returned' ? (
              <Typography.Text type="secondary">{copy.flowDone}</Typography.Text>
            ) : null}
          </Space>
        );
      },
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={isAdmin ? copy.titleAdmin : copy.titleUser}
      description={isAdmin ? copy.descriptionAdmin : copy.descriptionUser}
      actions={
        <>
          <Button icon={<SyncOutlined />} size="large" onClick={loadData}>
            {copy.refresh}
          </Button>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={handleOpenCreate}>
            {copy.create}
          </Button>
        </>
      }
      aside={{
        title: isAdmin ? copy.asideTitleAdmin : copy.asideTitleUser,
        value: isAdmin ? copy.asideAdminValue : currentDepartment || copy.noDepartment,
        meta: isAdmin ? copy.asideMetaAdmin : copy.asideMetaUser,
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.pending}
            value={stats.pending}
            helper={copy.pendingHelp}
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.approved}
            value={stats.approved}
            helper={copy.approvedHelp}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.rejected}
            value={stats.rejected}
            helper={copy.rejectedHelp}
            tone="danger"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.returned}
            value={stats.returned}
            helper={copy.returnedHelp}
          />
        </Col>
      </Row>

      <WorkspacePanel title={copy.filters} className="workspace-filter-panel">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={keyword}
              placeholder={copy.keywordPlaceholder}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder={copy.statusPlaceholder}
              value={status}
              onChange={(value) => setStatus(value)}
              options={(['pending', 'approved', 'rejected', 'returned'] as BorrowStatus[]).map(
                (key) => ({
                  value: key,
                  label: getBorrowStatusLabel(key, locale),
                }),
              )}
            />
          </Col>
          <Col xs={24} md={4}>
            <Button
              block
              onClick={() => {
                setKeyword('');
                setStatus(undefined);
              }}
            >
              {copy.clearFilters}
            </Button>
          </Col>
        </Row>
      </WorkspacePanel>

      <WorkspacePanel
        title={copy.flowTitle}
        extra={
          <Typography.Text type="secondary">
            {visibleRecords.length} {copy.recordsCount}
          </Typography.Text>
        }
        className="workspace-table-panel"
      >
        <Table<BorrowRecord>
          className="workspace-data-table"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={visibleRecords}
          locale={{
            emptyText: <Empty description={copy.empty} />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1250 }}
        />
      </WorkspacePanel>

      <Modal
        open={modalOpen}
        title={copy.modalTitle}
        onOk={handleCreate}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Form.Item
            name="assetId"
            label={copy.assetField}
            rules={[{ required: true, message: copy.assetFieldRequired }]}
            extra={availableAssets.length ? undefined : copy.noIdleAssets}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={copy.assetPlaceholder}
              options={availableAssets.map((asset) => ({
                value: asset.id,
                label: `${asset.name} / ${asset.code}`,
              }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="applicant"
                label={copy.applicantField}
                rules={[{ required: true, message: copy.applicantFieldRequired }]}
              >
                <Input disabled={!isAdmin} placeholder={copy.applicantPlaceholder} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="department" label={copy.departmentField}>
                <Input disabled={!isAdmin} placeholder={copy.departmentPlaceholder} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label={copy.remarkField}>
            <Input.TextArea rows={4} placeholder={copy.remarkPlaceholder} />
          </Form.Item>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default BorrowWorkspacePro;
