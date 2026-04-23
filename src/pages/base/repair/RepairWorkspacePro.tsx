import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import { getAssetStatusLabel, getRepairStatusLabel, useAppLocale } from '@/i18n/common';
import {
  addRepairRequest,
  deleteRepairRequest,
  listAssets,
  listRepairRequests,
  lockAssetForRepair,
  resolveRepairRequest,
  type AssetRecord,
  type RepairRecord,
  type RepairStatus,
} from '@/services/api/assetWorkspace';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  LockOutlined,
  PlusOutlined,
  SearchOutlined,
  SyncOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { useAccess, useModel } from '@umijs/max';
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const tagColorMap: Record<RepairStatus, string> = {
  pending: 'warning',
  resolved: 'success',
};

const copyMap = {
  'zh-CN': {
    eyebrow: '维修流程',
    titleAdmin: '维修处理中枢',
    titleUser: '我的维修申请',
    descriptionAdmin:
      '这个页面强调维修流程的状态切换与资产联动，管理员可以直接锁定故障设备、推进修复并清理记录。',
    descriptionUser: '普通用户只看到和自己相关的维修记录，界面信息更纯净，方便快速提交故障说明。',
    refresh: '刷新',
    create: '新增维修申请',
    repairableAssets: '可报修资产',
    repairableMeta: '已报废或已锁定维修中的资产不会再出现在可选列表。',
    total: '报修总数',
    totalHelp: '当前可见维修记录',
    pending: '待处理',
    pendingHelp: '等待处理工单',
    resolved: '已修复',
    resolvedHelp: '已完成工单',
    completionRate: '完成率',
    completionRateHelp: '整体闭环效率',
    filters: '筛选器',
    keywordPlaceholder: '搜索资产编码、资产名称或报修人',
    statusPlaceholder: '状态筛选',
    clearFilters: '清空筛选',
    workOrders: '维修工单',
    recordsCount: '条记录',
    empty: '暂无维修记录',
    createSuccess: '报修申请已提交',
    resolveSuccess: '维修记录已标记为已修复',
    lockSuccess: '资产已锁定，后续借用申请将无法再选择该资产',
    deleteSuccess: '维修记录已删除',
    tableAsset: '资产信息',
    tableApplicant: '报修人',
    tableStatus: '处理状态',
    tableApplyTime: '报修时间',
    tableHandleTime: '完成时间',
    tableRemark: '故障描述',
    tableAction: '操作',
    assetStatusPrefix: '当前资产状态：',
    locked: '已锁定',
    adminOnly: '仅管理员可处理工单',
    actionLock: '锁定资产',
    actionResolve: '标记修复',
    actionDelete: '删除',
    actionDone: '已完成',
    deleteConfirm: '确认删除这条记录吗？',
    modalTitle: '新增维修申请',
    assetField: '选择资产',
    assetFieldRequired: '请选择需要报修的资产',
    noRepairableAssets: '当前没有可报修的资产。',
    assetPlaceholder: '请选择资产',
    applicantField: '报修人',
    applicantFieldRequired: '请输入报修人',
    helpCard: '提交报修后会生成维修工单，管理员可按需锁定资产，锁定后该资产将不可再借用。',
    remarkField: '故障描述',
    remarkRequired: '请填写故障描述',
    remarkPlaceholder: '描述故障现象、影响范围或处理诉求',
  },
  'zh-TW': {
    eyebrow: '維修流程',
    titleAdmin: '維修處理中心',
    titleUser: '我的維修申請',
    descriptionAdmin:
      '這個頁面強調維修流程的狀態切換與資產聯動，管理員可以直接鎖定故障設備、推進修復並清理記錄。',
    descriptionUser: '一般使用者只看到與自己相關的維修記錄，介面更單純，方便快速提交故障說明。',
    refresh: '重新整理',
    create: '新增維修申請',
    repairableAssets: '可報修資產',
    repairableMeta: '已報廢或已鎖定維修中的資產不會再出現在可選列表。',
    total: '報修總數',
    totalHelp: '目前可見維修記錄',
    pending: '待處理',
    pendingHelp: '等待處理工單',
    resolved: '已修復',
    resolvedHelp: '已完成工單',
    completionRate: '完成率',
    completionRateHelp: '整體閉環效率',
    filters: '篩選器',
    keywordPlaceholder: '搜尋資產編碼、名稱或報修人',
    statusPlaceholder: '狀態篩選',
    clearFilters: '清除篩選',
    workOrders: '維修工單',
    recordsCount: '筆記錄',
    empty: '暫無維修記錄',
    createSuccess: '報修申請已提交',
    resolveSuccess: '維修記錄已標記為已修復',
    lockSuccess: '資產已鎖定，後續借用申請將無法再選擇該資產',
    deleteSuccess: '維修記錄已刪除',
    tableAsset: '資產資訊',
    tableApplicant: '報修人',
    tableStatus: '處理狀態',
    tableApplyTime: '報修時間',
    tableHandleTime: '完成時間',
    tableRemark: '故障描述',
    tableAction: '操作',
    assetStatusPrefix: '目前資產狀態：',
    locked: '已鎖定',
    adminOnly: '僅管理員可處理工單',
    actionLock: '鎖定資產',
    actionResolve: '標記修復',
    actionDelete: '刪除',
    actionDone: '已完成',
    deleteConfirm: '確認刪除這筆記錄嗎？',
    modalTitle: '新增維修申請',
    assetField: '選擇資產',
    assetFieldRequired: '請選擇需要報修的資產',
    noRepairableAssets: '目前沒有可報修的資產。',
    assetPlaceholder: '請選擇資產',
    applicantField: '報修人',
    applicantFieldRequired: '請輸入報修人',
    helpCard: '提交報修後會生成維修工單，管理員可依需要鎖定資產，鎖定後該資產將不可再借用。',
    remarkField: '故障描述',
    remarkRequired: '請填寫故障描述',
    remarkPlaceholder: '描述故障現象、影響範圍或處理訴求',
  },
  'en-US': {
    eyebrow: 'Repair Workflow',
    titleAdmin: 'Repair Operations',
    titleUser: 'My Repair Requests',
    descriptionAdmin:
      'This page focuses on repair status transitions and asset linkage so administrators can lock faulty devices, resolve tickets, and clean up records directly.',
    descriptionUser:
      'Users only see repair records related to themselves, keeping the page clean and focused on submitting issue details.',
    refresh: 'Refresh',
    create: 'New Repair Request',
    repairableAssets: 'Repairable Assets',
    repairableMeta:
      'Scrapped assets or assets already locked for repair will not appear in the selection list.',
    total: 'Total Repairs',
    totalHelp: 'Currently visible repair records',
    pending: 'Pending',
    pendingHelp: 'Waiting for handling',
    resolved: 'Resolved',
    resolvedHelp: 'Completed work orders',
    completionRate: 'Completion Rate',
    completionRateHelp: 'Overall close-loop efficiency',
    filters: 'Filters',
    keywordPlaceholder: 'Search by asset code, name, or applicant',
    statusPlaceholder: 'Filter by status',
    clearFilters: 'Clear Filters',
    workOrders: 'Repair Tickets',
    recordsCount: 'records',
    empty: 'No repair records',
    createSuccess: 'Repair request submitted',
    resolveSuccess: 'Repair record marked as resolved',
    lockSuccess: 'Asset locked. It can no longer be selected for borrowing.',
    deleteSuccess: 'Repair record deleted',
    tableAsset: 'Asset',
    tableApplicant: 'Applicant',
    tableStatus: 'Status',
    tableApplyTime: 'Reported At',
    tableHandleTime: 'Handled At',
    tableRemark: 'Issue Description',
    tableAction: 'Action',
    assetStatusPrefix: 'Current asset status: ',
    locked: 'Locked',
    adminOnly: 'Admin only',
    actionLock: 'Lock Asset',
    actionResolve: 'Mark Resolved',
    actionDelete: 'Delete',
    actionDone: 'Completed',
    deleteConfirm: 'Delete this record?',
    modalTitle: 'New Repair Request',
    assetField: 'Select Asset',
    assetFieldRequired: 'Please select the asset that needs repair',
    noRepairableAssets: 'There are no repairable assets at the moment.',
    assetPlaceholder: 'Select an asset',
    applicantField: 'Applicant',
    applicantFieldRequired: 'Please enter the applicant',
    helpCard:
      'Submitting a repair request creates a repair ticket. Administrators can lock the asset if needed, and locked assets can no longer be borrowed.',
    remarkField: 'Issue Description',
    remarkRequired: 'Please enter the issue description',
    remarkPlaceholder: 'Describe the issue, its impact, or your expected handling',
  },
  'ja-JP': {
    eyebrow: '修理フロー',
    titleAdmin: '修理処理センター',
    titleUser: '私の修理申請',
    descriptionAdmin:
      'このページでは、修理状態の切替と資産連動をまとめて扱えます。管理者は故障設備のロック、修復完了、記録削除を直接行えます。',
    descriptionUser:
      '一般ユーザーには自分に関係する修理記録のみを表示し、故障内容の登録に集中できる画面にしています。',
    refresh: '更新',
    create: '修理申請を追加',
    repairableAssets: '修理申請可能な資産',
    repairableMeta: '廃棄済み資産または修理中でロックされた資産は選択肢に表示されません。',
    total: '修理件数',
    totalHelp: '現在表示中の修理記録',
    pending: '対応待ち',
    pendingHelp: '未処理の工票',
    resolved: '解決済み',
    resolvedHelp: '完了した工票',
    completionRate: '完了率',
    completionRateHelp: '全体の完了効率',
    filters: 'フィルター',
    keywordPlaceholder: '資産コード、名称、申請者で検索',
    statusPlaceholder: '状態で絞り込み',
    clearFilters: 'フィルターをクリア',
    workOrders: '修理チケット',
    recordsCount: '件',
    empty: '修理記録がありません',
    createSuccess: '修理申請を送信しました',
    resolveSuccess: '修理記録を解決済みに更新しました',
    lockSuccess: '資産をロックしました。以後この資産は貸出対象として選択できません。',
    deleteSuccess: '修理記録を削除しました',
    tableAsset: '資産情報',
    tableApplicant: '申請者',
    tableStatus: '処理状態',
    tableApplyTime: '申請日時',
    tableHandleTime: '完了日時',
    tableRemark: '故障内容',
    tableAction: '操作',
    assetStatusPrefix: '現在の資産状態: ',
    locked: 'ロック済み',
    adminOnly: '管理者のみ対応可能',
    actionLock: '資産をロック',
    actionResolve: '修復完了にする',
    actionDelete: '削除',
    actionDone: '完了済み',
    deleteConfirm: 'この記録を削除しますか？',
    modalTitle: '修理申請を追加',
    assetField: '資産を選択',
    assetFieldRequired: '修理が必要な資産を選択してください',
    noRepairableAssets: '現在、修理申請可能な資産はありません。',
    assetPlaceholder: '資産を選択',
    applicantField: '申請者',
    applicantFieldRequired: '申請者を入力してください',
    helpCard:
      '修理申請を送信すると修理チケットが作成されます。必要に応じて管理者が資産をロックし、ロック後は貸出対象にできません。',
    remarkField: '故障内容',
    remarkRequired: '故障内容を入力してください',
    remarkPlaceholder: '症状、影響範囲、対応希望を入力してください',
  },
} as const;

const RepairWorkspacePro: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const access = useAccess();
  const { initialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isAdmin = access.isAdmin;
  const currentUserName = currentToken?.userName || '';

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [records, setRecords] = useState<RepairRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<RepairStatus | undefined>();

  const loadData = async () => {
    setLoading(true);
    try {
      const [assetList, repairList] = await Promise.all([listAssets(), listRepairRequests()]);
      setAssets(assetList);
      setRecords(repairList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const repairableAssets = useMemo(() => {
    return assets.filter((item) => item.status !== 'scrapped' && item.status !== 'repairing');
  }, [assets]);

  const visibleRecords = useMemo(() => {
    const baseList = isAdmin
      ? records
      : records.filter((item) => item.applicant.toLowerCase() === currentUserName.toLowerCase());
    const normalizedKeyword = keyword.trim().toLowerCase();

    return baseList.filter((record) => {
      const matchesKeyword =
        !normalizedKeyword ||
        [record.assetCode, record.assetName, record.applicant]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchesStatus = !status || record.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [currentUserName, isAdmin, keyword, records, status]);

  const stats = useMemo(() => {
    const pending = visibleRecords.filter((item) => item.status === 'pending').length;
    const resolved = visibleRecords.filter((item) => item.status === 'resolved').length;
    const total = visibleRecords.length;
    return {
      total,
      pending,
      resolved,
      completionRate: total ? Math.round((resolved / total) * 100) : 0,
    };
  }, [visibleRecords]);

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      applicant: currentUserName,
    });
    setModalOpen(true);
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    await addRepairRequest({
      ...values,
      applicant: isAdmin ? values.applicant : currentUserName,
    });
    message.success(copy.createSuccess);
    setModalOpen(false);
    form.resetFields();
    loadData();
  };

  const handleResolve = async (record: RepairRecord) => {
    await resolveRepairRequest(record.id);
    message.success(copy.resolveSuccess);
    loadData();
  };

  const handleLockAsset = async (record: RepairRecord) => {
    await lockAssetForRepair(record.assetId);
    message.success(copy.lockSuccess);
    loadData();
  };

  const handleDelete = async (record: RepairRecord) => {
    await deleteRepairRequest([record.id]);
    message.success(copy.deleteSuccess);
    loadData();
  };

  const columns: ColumnsType<RepairRecord> = [
    {
      title: copy.tableAsset,
      key: 'asset',
      width: 280,
      render: (_, record) => {
        const matchedAsset = assets.find((item) => item.id === record.assetId);
        const isLocked = matchedAsset?.status === 'repairing';

        return (
          <div>
            <Typography.Text strong>{record.assetName}</Typography.Text>
            <div style={{ marginTop: 4, color: 'rgba(15, 23, 42, 0.55)' }}>{record.assetCode}</div>
            {matchedAsset ? (
              <Space size={8} wrap style={{ marginTop: 8 }}>
                <Tag color="blue">
                  {copy.assetStatusPrefix}
                  {getAssetStatusLabel(matchedAsset.status, locale)}
                </Tag>
                {isLocked ? <Tag color="warning">{copy.locked}</Tag> : null}
              </Space>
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
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 120,
      render: (value: RepairStatus) => (
        <Tag color={tagColorMap[value]}>{getRepairStatusLabel(value, locale)}</Tag>
      ),
    },
    {
      title: copy.tableApplyTime,
      dataIndex: 'applyTime',
      width: 170,
    },
    {
      title: copy.tableHandleTime,
      dataIndex: 'handleTime',
      width: 170,
      render: (value) => value || '-',
    },
    {
      title: copy.tableRemark,
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: copy.tableAction,
      key: 'action',
      width: 260,
      render: (_, record) => {
        const matchedAsset = assets.find((item) => item.id === record.assetId);

        if (!isAdmin) {
          return <Typography.Text type="secondary">{copy.adminOnly}</Typography.Text>;
        }

        return (
          <Space wrap size={4}>
            {record.status === 'pending' && matchedAsset?.status !== 'repairing' ? (
              <Button type="link" icon={<LockOutlined />} onClick={() => handleLockAsset(record)}>
                {copy.actionLock}
              </Button>
            ) : null}
            {record.status === 'pending' ? (
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => handleResolve(record)}
              >
                {copy.actionResolve}
              </Button>
            ) : (
              <Typography.Text type="secondary">{copy.actionDone}</Typography.Text>
            )}
            <Popconfirm title={copy.deleteConfirm} onConfirm={() => handleDelete(record)}>
              <Button type="link" danger icon={<DeleteOutlined />}>
                {copy.actionDelete}
              </Button>
            </Popconfirm>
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
        title: copy.repairableAssets,
        value: repairableAssets.length,
        meta: copy.repairableMeta,
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label={copy.total} value={stats.total} helper={copy.totalHelp} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.pending}
            value={stats.pending}
            helper={copy.pendingHelp}
            tone="warm"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.resolved}
            value={stats.resolved}
            helper={copy.resolvedHelp}
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.completionRate}
            value={`${stats.completionRate}%`}
            helper={copy.completionRateHelp}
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
              options={(['pending', 'resolved'] as RepairStatus[]).map((key) => ({
                value: key,
                label: getRepairStatusLabel(key, locale),
              }))}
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
        title={copy.workOrders}
        extra={
          <Typography.Text type="secondary">
            {visibleRecords.length} {copy.recordsCount}
          </Typography.Text>
        }
        className="workspace-table-panel"
      >
        <Table<RepairRecord>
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
            extra={repairableAssets.length ? undefined : copy.noRepairableAssets}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={copy.assetPlaceholder}
              options={repairableAssets.map((asset) => ({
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
                <Input disabled={!isAdmin} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Card
                size="small"
                bordered={false}
                style={{ background: '#f8fafc', borderRadius: 16, marginTop: 30 }}
              >
                <Space>
                  <ToolOutlined style={{ color: '#1677ff' }} />
                  <Typography.Text type="secondary">{copy.helpCard}</Typography.Text>
                </Space>
              </Card>
            </Col>
          </Row>
          <Form.Item
            name="remark"
            label={copy.remarkField}
            rules={[{ required: true, message: copy.remarkRequired }]}
          >
            <Input.TextArea rows={4} placeholder={copy.remarkPlaceholder} />
          </Form.Item>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default RepairWorkspacePro;
