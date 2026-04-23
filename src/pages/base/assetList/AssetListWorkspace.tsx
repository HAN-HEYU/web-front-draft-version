import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import { getAssetStatusLabel, getAssetTypeLabel, useAppLocale } from '@/i18n/common';
import { listAssets, type AssetRecord, type AssetStatus } from '@/services/api/assetWorkspace';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Col, Empty, Input, Row, Select, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

type AssetListCopy = {
  eyebrow: string;
  title: string;
  description: string;
  refresh: string;
  asideTitle: string;
  asideMeta: string;
  readOnly: string;
  totalAssets: string;
  totalAssetsHelp: string;
  idleAssets: string;
  idleAssetsHelp: string;
  inUseAssets: string;
  inUseAssetsHelp: string;
  riskAssets: string;
  riskAssetsHelp: string;
  filters: string;
  keywordPlaceholder: string;
  statusPlaceholder: string;
  typePlaceholder: string;
  listTitle: string;
  recordsCount: string;
  empty: string;
  tableName: string;
  tableCode: string;
  tableType: string;
  tablePurchaseDate: string;
  tableStatus: string;
  tableResponsible: string;
  tableLocation: string;
};

const statusColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const copyMap = {
  'zh-CN': {
    eyebrow: '资产总览',
    title: '资产列表',
    description:
      '面向所有登录用户开放，用更清爽的查询界面展示公司全部资产。你可以按状态、类型和关键词快速筛选，不必进入后台管理页才能查看信息。',
    refresh: '刷新数据',
    asideTitle: '查询视角',
    asideMeta: '只读查看，不提供删除与报废等后台操作。',
    readOnly: '只读',
    totalAssets: '资产总数',
    totalAssetsHelp: '当前筛选结果',
    idleAssets: '闲置资产',
    idleAssetsHelp: '可调配库存',
    inUseAssets: '使用中',
    inUseAssetsHelp: '已在业务中使用',
    riskAssets: '维修 / 报废',
    riskAssetsHelp: '风险设备与淘汰资产',
    filters: '筛选器',
    keywordPlaceholder: '搜索资产名称、编号、类型、负责人或位置',
    statusPlaceholder: '按状态筛选',
    typePlaceholder: '按类型筛选',
    listTitle: '资产清单',
    recordsCount: '条结果',
    empty: '暂无资产数据',
    tableName: '资产名称',
    tableCode: '资产编号',
    tableType: '类型',
    tablePurchaseDate: '购置日期',
    tableStatus: '当前状态',
    tableResponsible: '负责人',
    tableLocation: '存放位置',
  },
  'zh-TW': {
    eyebrow: '資產總覽',
    title: '資產列表',
    description:
      '面向所有登入使用者開放，以更清爽的查詢介面展示公司全部資產。你可以依狀態、類型與關鍵字快速篩選，不必進入後台管理頁才能查看資訊。',
    refresh: '重新整理',
    asideTitle: '查詢視角',
    asideMeta: '僅供檢視，不提供刪除與報廢等後台操作。',
    readOnly: '唯讀',
    totalAssets: '資產總數',
    totalAssetsHelp: '目前篩選結果',
    idleAssets: '閒置資產',
    idleAssetsHelp: '可調配庫存',
    inUseAssets: '使用中',
    inUseAssetsHelp: '已在業務中使用',
    riskAssets: '維修 / 報廢',
    riskAssetsHelp: '高風險設備與淘汰資產',
    filters: '篩選器',
    keywordPlaceholder: '搜尋資產名稱、編號、類型、負責人或位置',
    statusPlaceholder: '依狀態篩選',
    typePlaceholder: '依類型篩選',
    listTitle: '資產清單',
    recordsCount: '筆結果',
    empty: '暫無資產資料',
    tableName: '資產名稱',
    tableCode: '資產編號',
    tableType: '類型',
    tablePurchaseDate: '購置日期',
    tableStatus: '目前狀態',
    tableResponsible: '負責人',
    tableLocation: '存放位置',
  },
  'en-US': {
    eyebrow: 'Asset Library',
    title: 'Asset List',
    description:
      'This page is open to all signed-in users and shows the full company asset inventory in a cleaner browse view. You can filter quickly by status, type, and keywords without entering the management console.',
    refresh: 'Refresh',
    asideTitle: 'View Mode',
    asideMeta: 'Read-only access without delete or scrap actions.',
    readOnly: 'Read Only',
    totalAssets: 'Total Assets',
    totalAssetsHelp: 'Current filtered result',
    idleAssets: 'Idle Assets',
    idleAssetsHelp: 'Available inventory',
    inUseAssets: 'In Use',
    inUseAssetsHelp: 'Already assigned',
    riskAssets: 'Repair / Scrap',
    riskAssetsHelp: 'Risk assets and retired devices',
    filters: 'Filters',
    keywordPlaceholder: 'Search by name, code, type, owner, or location',
    statusPlaceholder: 'Filter by status',
    typePlaceholder: 'Filter by type',
    listTitle: 'Asset Inventory',
    recordsCount: 'results',
    empty: 'No asset data',
    tableName: 'Asset Name',
    tableCode: 'Asset Code',
    tableType: 'Type',
    tablePurchaseDate: 'Purchase Date',
    tableStatus: 'Status',
    tableResponsible: 'Responsible',
    tableLocation: 'Location',
  },
  'ja-JP': {
    eyebrow: '資産一覧',
    title: '資産一覧',
    description:
      'このページはすべてのログインユーザーに公開されており、会社全体の資産を見やすく確認できます。状態・種類・キーワードで素早く絞り込めます。',
    refresh: '更新',
    asideTitle: '閲覧モード',
    asideMeta: '削除や廃棄などの管理操作は行えない閲覧専用画面です。',
    readOnly: '閲覧専用',
    totalAssets: '総資産数',
    totalAssetsHelp: '現在の絞り込み結果',
    idleAssets: '待機中資産',
    idleAssetsHelp: '再配分可能な在庫',
    inUseAssets: '使用中',
    inUseAssetsHelp: '現在利用中の設備',
    riskAssets: '修理 / 廃棄',
    riskAssetsHelp: '注意が必要な資産',
    filters: 'フィルター',
    keywordPlaceholder: '名称、コード、種類、担当者、場所で検索',
    statusPlaceholder: '状態で絞り込み',
    typePlaceholder: '種類で絞り込み',
    listTitle: '資産一覧',
    recordsCount: '件',
    empty: '資産データがありません',
    tableName: '資産名',
    tableCode: '資産コード',
    tableType: '種類',
    tablePurchaseDate: '購入日',
    tableStatus: '状態',
    tableResponsible: '担当者',
    tableLocation: '保管場所',
  },
} satisfies Record<ReturnType<typeof useAppLocale>, AssetListCopy>;

const AssetListWorkspace: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<AssetStatus | undefined>();
  const [assetType, setAssetType] = useState<string | undefined>();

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
      const responsiblePerson = asset.owner || asset.manager || '';
      const matchesKeyword =
        !normalizedKeyword ||
        [asset.name, asset.code, asset.type, responsiblePerson, asset.location]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(normalizedKeyword));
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

  const typeOptions = useMemo(() => {
    return Array.from(new Set(assets.map((asset) => asset.type).filter(Boolean))).map((item) => ({
      value: item,
      label: getAssetTypeLabel(item, locale),
    }));
  }, [assets, locale]);

  const columns: ColumnsType<AssetRecord> = [
    {
      title: copy.tableName,
      dataIndex: 'name',
      width: 220,
      render: (value, record) => (
        <div>
          <Typography.Text strong>{value}</Typography.Text>
          {record.department ? (
            <div style={{ marginTop: 4, color: 'rgba(15, 23, 42, 0.55)' }}>{record.department}</div>
          ) : null}
        </div>
      ),
    },
    {
      title: copy.tableCode,
      dataIndex: 'code',
      width: 160,
    },
    {
      title: copy.tableType,
      dataIndex: 'type',
      width: 140,
      render: (value) => getAssetTypeLabel(value, locale),
    },
    {
      title: copy.tablePurchaseDate,
      dataIndex: 'purchaseDate',
      width: 140,
    },
    {
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 120,
      render: (value: AssetStatus) => (
        <Tag color={statusColorMap[value]}>{getAssetStatusLabel(value, locale)}</Tag>
      ),
    },
    {
      title: copy.tableResponsible,
      key: 'responsiblePerson',
      width: 160,
      render: (_, record) => record.owner || record.manager || '-',
    },
    {
      title: copy.tableLocation,
      dataIndex: 'location',
      width: 220,
      render: (value) => value || '-',
    },
  ];

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      actions={
        <Button icon={<ReloadOutlined />} size="large" onClick={loadAssets}>
          {copy.refresh}
        </Button>
      }
      aside={{
        title: copy.asideTitle,
        value: copy.readOnly,
        meta: copy.asideMeta,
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
          <Col xs={24} md={12}>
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
              options={(['idle', 'in_use', 'repairing', 'scrapped'] as AssetStatus[]).map(
                (key) => ({
                  value: key,
                  label: getAssetStatusLabel(key, locale),
                }),
              )}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder={copy.typePlaceholder}
              value={assetType}
              onChange={(value) => setAssetType(value)}
              options={typeOptions}
            />
          </Col>
        </Row>
      </WorkspacePanel>

      <WorkspacePanel
        title={copy.listTitle}
        extra={
          <Typography.Text type="secondary">
            {filteredAssets.length} {copy.recordsCount}
          </Typography.Text>
        }
        className="workspace-table-panel"
      >
        <Table<AssetRecord>
          className="workspace-data-table"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredAssets}
          locale={{
            emptyText: <Empty description={copy.empty} />,
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
          scroll={{ x: 1160 }}
        />
      </WorkspacePanel>
    </WorkspacePage>
  );
};

export default AssetListWorkspace;
