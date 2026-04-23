import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import {
  getAssetStatusLabel,
  getAssetTypeLabel,
  getAssetTypeOptions,
  useAppLocale,
} from '@/i18n/common';
import {
  addAsset,
  deleteAssets,
  listAssets,
  resetWorkspaceData,
  scrapAssets,
  updateAsset,
  type AssetRecord,
  type AssetStatus,
} from '@/services/api/assetWorkspace';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  StopOutlined,
} from '@ant-design/icons';
import {
  Button,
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

const tagColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const copyMap = {
  'zh-CN': {
    eyebrow: '资产工作台',
    title: '资产台账管理',
    description:
      '这个版本把资产维护页收敛成更利落的后台工作台，筛选、录入、批量报废和演示数据重置都集中在同一套视觉节奏里。',
    refresh: '刷新',
    resetDemo: '重置演示数据',
    demoResetSuccess: '演示数据已重置',
    createAsset: '资产录入',
    selectedRecords: '选中记录',
    selectedMeta: '支持批量删除与批量报废，便于展示资产生命周期操作。',
    totalAssets: '资产总数',
    totalAssetsHelp: '当前筛选结果',
    idleAssets: '闲置资产',
    idleAssetsHelp: '待分配设备',
    inUseAssets: '使用中',
    inUseAssetsHelp: '已领用设备',
    riskAssets: '维修 / 报废',
    riskAssetsHelp: '需关注的异常资产',
    filters: '筛选器',
    keywordPlaceholder: '搜索编码、名称、领用人、管理员、部门或位置',
    statusPlaceholder: '按状态筛选',
    typePlaceholder: '按类型筛选',
    clearFilters: '清空筛选',
    listTitle: '资产清单',
    selectedCount: '已选',
    batchScrap: '批量报废',
    batchDelete: '批量删除',
    batchScrapConfirm: '确认将所选可操作资产标记为报废吗？',
    batchDeleteConfirm: '确认删除所选资产吗？',
    empty: '暂无资产数据',
    editAsset: '编辑资产',
    createAssetModal: '资产录入',
    assetUpdated: '资产信息已更新',
    assetCreated: '资产已录入',
    assetDeleted: '条资产记录已删除',
    noScrapableAssets: '所选资产中没有可报废的记录',
    assetScrapped: '条资产已标记为报废',
    tableCode: '资产编码',
    tableName: '资产名称',
    tableType: '类型',
    tableStatus: '状态',
    tableOwner: '领用人',
    tableManager: '管理员',
    tableDepartment: '所属部门',
    tableLocation: '存放位置',
    tablePurchaseDate: '购置日期',
    tableRemark: '备注',
    tableAction: '操作',
    actionEdit: '编辑',
    actionScrap: '标记报废',
    actionDelete: '删除',
    actionScrapConfirm: '确认将该资产标记为报废吗？',
    formCode: '资产编码',
    formCodeRequired: '请输入资产编码',
    formName: '资产名称',
    formNameRequired: '请输入资产名称',
    formType: '资产类型',
    formTypeRequired: '请选择资产类型',
    formStatus: '资产状态',
    formStatusRequired: '请选择资产状态',
    formPurchaseDate: '购置日期',
    formPurchaseDateRequired: '请选择购置日期',
    formOwner: '领用人',
    formManager: '管理员',
    formDepartment: '所属部门',
    formLocation: '存放位置',
    formLocationPlaceholder: '例如 A座 3层 工位区 A12',
    formRemark: '备注',
  },
  'zh-TW': {
    eyebrow: '資產工作台',
    title: '資產台帳管理',
    description:
      '這個版本將資產維護頁整合成更俐落的後台工作台，篩選、錄入、批次報廢與示範資料重置都集中在同一套操作節奏中。',
    refresh: '重新整理',
    resetDemo: '重置示範資料',
    demoResetSuccess: '示範資料已重置',
    createAsset: '新增資產',
    selectedRecords: '選取記錄',
    selectedMeta: '支援批次刪除與批次報廢，便於展示資產生命週期操作。',
    totalAssets: '資產總數',
    totalAssetsHelp: '目前篩選結果',
    idleAssets: '閒置資產',
    idleAssetsHelp: '待分配設備',
    inUseAssets: '使用中',
    inUseAssetsHelp: '已領用設備',
    riskAssets: '維修 / 報廢',
    riskAssetsHelp: '需要關注的異常資產',
    filters: '篩選器',
    keywordPlaceholder: '搜尋編碼、名稱、領用人、管理員、部門或位置',
    statusPlaceholder: '依狀態篩選',
    typePlaceholder: '依類型篩選',
    clearFilters: '清除篩選',
    listTitle: '資產清單',
    selectedCount: '已選',
    batchScrap: '批次報廢',
    batchDelete: '批次刪除',
    batchScrapConfirm: '確認將所選可操作資產標記為報廢嗎？',
    batchDeleteConfirm: '確認刪除所選資產嗎？',
    empty: '暫無資產資料',
    editAsset: '編輯資產',
    createAssetModal: '新增資產',
    assetUpdated: '資產資訊已更新',
    assetCreated: '資產已新增',
    assetDeleted: '筆資產記錄已刪除',
    noScrapableAssets: '所選資產中沒有可報廢的記錄',
    assetScrapped: '筆資產已標記為報廢',
    tableCode: '資產編碼',
    tableName: '資產名稱',
    tableType: '類型',
    tableStatus: '狀態',
    tableOwner: '領用人',
    tableManager: '管理員',
    tableDepartment: '所屬部門',
    tableLocation: '存放位置',
    tablePurchaseDate: '購置日期',
    tableRemark: '備註',
    tableAction: '操作',
    actionEdit: '編輯',
    actionScrap: '標記報廢',
    actionDelete: '刪除',
    actionScrapConfirm: '確認將此資產標記為報廢嗎？',
    formCode: '資產編碼',
    formCodeRequired: '請輸入資產編碼',
    formName: '資產名稱',
    formNameRequired: '請輸入資產名稱',
    formType: '資產類型',
    formTypeRequired: '請選擇資產類型',
    formStatus: '資產狀態',
    formStatusRequired: '請選擇資產狀態',
    formPurchaseDate: '購置日期',
    formPurchaseDateRequired: '請選擇購置日期',
    formOwner: '領用人',
    formManager: '管理員',
    formDepartment: '所屬部門',
    formLocation: '存放位置',
    formLocationPlaceholder: '例如 A棟 3樓 工位區 A12',
    formRemark: '備註',
  },
  'en-US': {
    eyebrow: 'Asset Studio',
    title: 'Asset Ledger Management',
    description:
      'This version turns the asset maintenance page into a cleaner back-office workspace. Filtering, data entry, bulk scrapping, and demo reset actions now live in one consistent flow.',
    refresh: 'Refresh',
    resetDemo: 'Reset Demo Data',
    demoResetSuccess: 'Demo data has been reset',
    createAsset: 'Add Asset',
    selectedRecords: 'Selected Records',
    selectedMeta:
      'Supports bulk delete and bulk scrap operations to demonstrate the asset lifecycle.',
    totalAssets: 'Total Assets',
    totalAssetsHelp: 'Current filtered result',
    idleAssets: 'Idle Assets',
    idleAssetsHelp: 'Pending allocation',
    inUseAssets: 'In Use',
    inUseAssetsHelp: 'Already assigned',
    riskAssets: 'Repair / Scrap',
    riskAssetsHelp: 'Assets needing attention',
    filters: 'Filters',
    keywordPlaceholder: 'Search by code, name, owner, manager, department, or location',
    statusPlaceholder: 'Filter by status',
    typePlaceholder: 'Filter by type',
    clearFilters: 'Clear Filters',
    listTitle: 'Asset Inventory',
    selectedCount: 'Selected',
    batchScrap: 'Bulk Scrap',
    batchDelete: 'Bulk Delete',
    batchScrapConfirm: 'Mark all selected actionable assets as scrapped?',
    batchDeleteConfirm: 'Delete the selected assets?',
    empty: 'No asset data',
    editAsset: 'Edit Asset',
    createAssetModal: 'Add Asset',
    assetUpdated: 'Asset updated',
    assetCreated: 'Asset created',
    assetDeleted: 'asset records deleted',
    noScrapableAssets: 'No selected assets can be scrapped',
    assetScrapped: 'assets marked as scrapped',
    tableCode: 'Asset Code',
    tableName: 'Asset Name',
    tableType: 'Type',
    tableStatus: 'Status',
    tableOwner: 'Owner',
    tableManager: 'Manager',
    tableDepartment: 'Department',
    tableLocation: 'Location',
    tablePurchaseDate: 'Purchase Date',
    tableRemark: 'Remark',
    tableAction: 'Action',
    actionEdit: 'Edit',
    actionScrap: 'Mark Scrapped',
    actionDelete: 'Delete',
    actionScrapConfirm: 'Mark this asset as scrapped?',
    formCode: 'Asset Code',
    formCodeRequired: 'Please enter the asset code',
    formName: 'Asset Name',
    formNameRequired: 'Please enter the asset name',
    formType: 'Asset Type',
    formTypeRequired: 'Please select an asset type',
    formStatus: 'Asset Status',
    formStatusRequired: 'Please select an asset status',
    formPurchaseDate: 'Purchase Date',
    formPurchaseDateRequired: 'Please select a purchase date',
    formOwner: 'Owner',
    formManager: 'Manager',
    formDepartment: 'Department',
    formLocation: 'Location',
    formLocationPlaceholder: 'Example: Building A, Floor 3, Area A12',
    formRemark: 'Remark',
  },
  'ja-JP': {
    eyebrow: '資産ワークスペース',
    title: '資産台帳管理',
    description:
      'このページでは、資産の検索、登録、一括廃棄、デモデータのリセットまでを一つの管理画面でまとめて扱えます。',
    refresh: '更新',
    resetDemo: 'デモデータをリセット',
    demoResetSuccess: 'デモデータをリセットしました',
    createAsset: '資産を登録',
    selectedRecords: '選択中の件数',
    selectedMeta: '一括削除と一括廃棄に対応し、資産ライフサイクル操作をまとめて確認できます。',
    totalAssets: '総資産数',
    totalAssetsHelp: '現在の絞り込み結果',
    idleAssets: '待機中資産',
    idleAssetsHelp: '未割当の設備',
    inUseAssets: '使用中',
    inUseAssetsHelp: '配備済み設備',
    riskAssets: '修理 / 廃棄',
    riskAssetsHelp: '注意が必要な資産',
    filters: 'フィルター',
    keywordPlaceholder: 'コード、名称、利用者、管理者、部署、場所で検索',
    statusPlaceholder: '状態で絞り込み',
    typePlaceholder: '種類で絞り込み',
    clearFilters: 'フィルターをクリア',
    listTitle: '資産一覧',
    selectedCount: '選択済み',
    batchScrap: '一括廃棄',
    batchDelete: '一括削除',
    batchScrapConfirm: '選択した資産のうち、廃棄可能なものを廃棄にしますか？',
    batchDeleteConfirm: '選択した資産を削除しますか？',
    empty: '資産データがありません',
    editAsset: '資産を編集',
    createAssetModal: '資産を登録',
    assetUpdated: '資産情報を更新しました',
    assetCreated: '資産を登録しました',
    assetDeleted: '件の資産を削除しました',
    noScrapableAssets: '選択した資産の中に廃棄可能なものはありません',
    assetScrapped: '件の資産を廃棄に更新しました',
    tableCode: '資産コード',
    tableName: '資産名',
    tableType: '種類',
    tableStatus: '状態',
    tableOwner: '利用者',
    tableManager: '管理者',
    tableDepartment: '部署',
    tableLocation: '保管場所',
    tablePurchaseDate: '購入日',
    tableRemark: '備考',
    tableAction: '操作',
    actionEdit: '編集',
    actionScrap: '廃棄にする',
    actionDelete: '削除',
    actionScrapConfirm: 'この資産を廃棄として登録しますか？',
    formCode: '資産コード',
    formCodeRequired: '資産コードを入力してください',
    formName: '資産名',
    formNameRequired: '資産名を入力してください',
    formType: '資産種類',
    formTypeRequired: '資産種類を選択してください',
    formStatus: '資産状態',
    formStatusRequired: '資産状態を選択してください',
    formPurchaseDate: '購入日',
    formPurchaseDateRequired: '購入日を選択してください',
    formOwner: '利用者',
    formManager: '管理者',
    formDepartment: '部署',
    formLocation: '保管場所',
    formLocationPlaceholder: '例: A棟 3階 エリア A12',
    formRemark: '備考',
  },
} as const;

const AssetWorkspacePro: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const assetTypeOptions = getAssetTypeOptions(locale);
  const [form] = Form.useForm<Partial<AssetRecord>>();
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetRecord | null>(null);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<AssetStatus | undefined>();
  const [assetType, setAssetType] = useState<string | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const loadAssets = async () => {
    setLoading(true);
    try {
      setAssets(await listAssets());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const filteredAssets = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return assets.filter((asset) => {
      const matchesKeyword =
        !normalizedKeyword ||
        [asset.code, asset.name, asset.owner, asset.manager, asset.department, asset.location]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchesStatus = !status || asset.status === status;
      const matchesType = !assetType || asset.type === assetType;
      return matchesKeyword && matchesStatus && matchesType;
    });
  }, [assetType, assets, keyword, status]);

  const stats = useMemo(() => {
    return filteredAssets.reduce(
      (acc, asset) => {
        acc[asset.status] += 1;
        return acc;
      },
      {
        idle: 0,
        in_use: 0,
        repairing: 0,
        scrapped: 0,
      } as Record<AssetStatus, number>,
    );
  }, [filteredAssets]);

  const canScrapAsset = (asset: AssetRecord) =>
    asset.status !== 'in_use' && asset.status !== 'scrapped';

  const selectedScrapableIds = useMemo(() => {
    const selectedSet = new Set(selectedRowKeys.map((item) => Number(item)));
    return filteredAssets
      .filter((asset) => selectedSet.has(asset.id) && canScrapAsset(asset))
      .map((asset) => asset.id);
  }, [filteredAssets, selectedRowKeys]);

  const openCreateModal = () => {
    setEditingAsset(null);
    form.resetFields();
    form.setFieldsValue({
      type: assetTypeOptions[0]?.value,
      status: 'idle',
      purchaseDate: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEditModal = (asset: AssetRecord) => {
    setEditingAsset(asset);
    form.setFieldsValue(asset);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingAsset) {
      await updateAsset({
        ...editingAsset,
        ...values,
      } as AssetRecord);
      message.success(copy.assetUpdated);
    } else {
      await addAsset(values);
      message.success(copy.assetCreated);
    }

    setModalOpen(false);
    setEditingAsset(null);
    form.resetFields();
    loadAssets();
  };

  const handleDelete = async (ids: number[]) => {
    await deleteAssets(ids);
    setSelectedRowKeys([]);
    message.success(`${ids.length} ${copy.assetDeleted}`);
    loadAssets();
  };

  const handleScrap = async (ids: number[]) => {
    const changedCount = await scrapAssets(ids);
    setSelectedRowKeys([]);
    if (!changedCount) {
      message.warning(copy.noScrapableAssets);
      return;
    }

    message.success(`${changedCount} ${copy.assetScrapped}`);
    loadAssets();
  };

  const columns: ColumnsType<AssetRecord> = [
    {
      title: copy.tableCode,
      dataIndex: 'code',
      width: 150,
      fixed: 'left',
    },
    {
      title: copy.tableName,
      dataIndex: 'name',
      width: 220,
    },
    {
      title: copy.tableType,
      dataIndex: 'type',
      width: 140,
      render: (value) => getAssetTypeLabel(value, locale),
    },
    {
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 110,
      render: (value: AssetStatus) => (
        <Tag color={tagColorMap[value]}>{getAssetStatusLabel(value, locale)}</Tag>
      ),
    },
    {
      title: copy.tableOwner,
      dataIndex: 'owner',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: copy.tableManager,
      dataIndex: 'manager',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: copy.tableDepartment,
      dataIndex: 'department',
      width: 140,
      render: (value) => value || '-',
    },
    {
      title: copy.tableLocation,
      dataIndex: 'location',
      width: 180,
      render: (value) => value || '-',
    },
    {
      title: copy.tablePurchaseDate,
      dataIndex: 'purchaseDate',
      width: 130,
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
      fixed: 'right',
      render: (_, record) => (
        <Space size={4} wrap>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            {copy.actionEdit}
          </Button>
          <Popconfirm
            title={copy.actionScrapConfirm}
            onConfirm={() => handleScrap([record.id])}
            disabled={!canScrapAsset(record)}
          >
            <Button type="link" danger disabled={!canScrapAsset(record)} icon={<StopOutlined />}>
              {copy.actionScrap}
            </Button>
          </Popconfirm>
          <Popconfirm title={copy.batchDeleteConfirm} onConfirm={() => handleDelete([record.id])}>
            <Button type="link" danger icon={<DeleteOutlined />}>
              {copy.actionDelete}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      actions={
        <>
          <Button icon={<ReloadOutlined />} size="large" onClick={loadAssets}>
            {copy.refresh}
          </Button>
          <Button
            size="large"
            onClick={() => {
              resetWorkspaceData(true);
              loadAssets();
              message.success(copy.demoResetSuccess);
            }}
          >
            {copy.resetDemo}
          </Button>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={openCreateModal}>
            {copy.createAsset}
          </Button>
        </>
      }
      aside={{
        title: copy.selectedRecords,
        value: selectedRowKeys.length,
        meta: copy.selectedMeta,
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.totalAssets}
            value={filteredAssets.length}
            helper={copy.totalAssetsHelp}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.idleAssets}
            value={stats.idle}
            helper={copy.idleAssetsHelp}
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.inUseAssets}
            value={stats.in_use}
            helper={copy.inUseAssetsHelp}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.riskAssets}
            value={stats.repairing + stats.scrapped}
            helper={copy.riskAssetsHelp}
            tone="warm"
          />
        </Col>
      </Row>

      <WorkspacePanel title={copy.filters} className="workspace-filter-panel">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={keyword}
              placeholder={copy.keywordPlaceholder}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder={copy.statusPlaceholder}
              value={status}
              onChange={(value) => setStatus(value)}
              options={(['idle', 'in_use', 'repairing', 'scrapped'] as AssetStatus[]).map(
                (key) => ({
                  value: key,
                  label: getAssetStatusLabel(key, locale),
                }),
              )}
            />
          </Col>
          <Col xs={24} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder={copy.typePlaceholder}
              value={assetType}
              onChange={(value) => setAssetType(value)}
              options={assetTypeOptions}
            />
          </Col>
          <Col xs={24} md={4}>
            <Button
              block
              onClick={() => {
                setKeyword('');
                setStatus(undefined);
                setAssetType(undefined);
              }}
            >
              {copy.clearFilters}
            </Button>
          </Col>
        </Row>
      </WorkspacePanel>

      <WorkspacePanel
        title={copy.listTitle}
        extra={
          <Space wrap>
            <Typography.Text type="secondary">
              {copy.selectedCount} {selectedRowKeys.length}
            </Typography.Text>
            <Popconfirm
              title={copy.batchScrapConfirm}
              onConfirm={() => handleScrap(selectedScrapableIds)}
              disabled={!selectedScrapableIds.length}
            >
              <Button danger disabled={!selectedScrapableIds.length} icon={<StopOutlined />}>
                {copy.batchScrap}
              </Button>
            </Popconfirm>
            <Popconfirm
              title={copy.batchDeleteConfirm}
              onConfirm={() => handleDelete(selectedRowKeys as number[])}
              disabled={!selectedRowKeys.length}
            >
              <Button danger disabled={!selectedRowKeys.length} icon={<DeleteOutlined />}>
                {copy.batchDelete}
              </Button>
            </Popconfirm>
          </Space>
        }
        className="workspace-table-panel"
      >
        <Table<AssetRecord>
          className="workspace-data-table"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredAssets}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          locale={{
            emptyText: <Empty description={copy.empty} />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1500 }}
        />
      </WorkspacePanel>

      <Modal
        open={modalOpen}
        title={editingAsset ? copy.editAsset : copy.createAssetModal}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false);
          setEditingAsset(null);
          form.resetFields();
        }}
        width={760}
        destroyOnClose
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="code"
                label={copy.formCode}
                rules={[{ required: true, message: copy.formCodeRequired }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label={copy.formName}
                rules={[{ required: true, message: copy.formNameRequired }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="type"
                label={copy.formType}
                rules={[{ required: true, message: copy.formTypeRequired }]}
              >
                <Select options={assetTypeOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="status"
                label={copy.formStatus}
                rules={[{ required: true, message: copy.formStatusRequired }]}
              >
                <Select
                  options={(['idle', 'in_use', 'repairing', 'scrapped'] as AssetStatus[]).map(
                    (key) => ({
                      value: key,
                      label: getAssetStatusLabel(key, locale),
                    }),
                  )}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="purchaseDate"
                label={copy.formPurchaseDate}
                rules={[{ required: true, message: copy.formPurchaseDateRequired }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="owner" label={copy.formOwner}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="manager" label={copy.formManager}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="department" label={copy.formDepartment}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="location" label={copy.formLocation}>
                <Input placeholder={copy.formLocationPlaceholder} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="remark" label={copy.formRemark}>
                <Input.TextArea rows={4} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default AssetWorkspacePro;
