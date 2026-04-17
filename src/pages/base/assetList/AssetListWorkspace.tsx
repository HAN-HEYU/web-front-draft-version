import {
  assetStatusLabels,
  listAssets,
  type AssetRecord,
  type AssetStatus,
} from '@/services/api/assetWorkspace';
import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Col, Empty, Input, Row, Select, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const statusColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const AssetListWorkspace: React.FC = () => {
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
        [asset.name, asset.code, asset.type, responsiblePerson]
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
      label: item,
    }));
  }, [assets]);

  const columns: ColumnsType<AssetRecord> = [
    {
      title: '资产名称',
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
      title: '资产编号',
      dataIndex: 'code',
      width: 160,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 140,
    },
    {
      title: '购买日期',
      dataIndex: 'purchaseDate',
      width: 140,
    },
    {
      title: '当前状态',
      dataIndex: 'status',
      width: 120,
      render: (value: AssetStatus) => (
        <Tag color={statusColorMap[value]}>{assetStatusLabels[value]}</Tag>
      ),
    },
    {
      title: '负责人',
      key: 'responsiblePerson',
      width: 160,
      render: (_, record) => record.owner || record.manager || '-',
    },
  ];

  return (
    <WorkspacePage
      eyebrow="Asset Library"
      title="资产列表"
      description="面向所有登录用户开放，用更清爽的查询界面展示公司全部资产。你可以按状态、类型和关键词快速筛选，不必进入后台管理页才能查信息。"
      actions={
        <Button icon={<ReloadOutlined />} size="large" onClick={loadAssets}>
          刷新数据
        </Button>
      }
      aside={{
        title: '查询视角',
        value: 'Read Only',
        meta: '只读查看，不提供删除与报废等后台操作。',
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="资产总数" value={filteredAssets.length} helper="当前筛选结果" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="闲置" value={stats.idle} helper="可调配库存" tone="accent" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="使用中" value={stats.in_use} helper="已在业务中使用" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label="维修 / 报废"
            value={stats.repairing + stats.scrapped}
            helper="风险设备与淘汰资产"
            tone="warm"
          />
        </Col>
      </Row>

      <WorkspacePanel title="筛选器" className="workspace-filter-panel">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={keyword}
              placeholder="搜索资产名称、编号、类型或负责人"
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按状态筛选"
              value={status}
              onChange={(value) => setStatus(value)}
              options={(Object.keys(assetStatusLabels) as AssetStatus[]).map((key) => ({
                value: key,
                label: assetStatusLabels[key],
              }))}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按类型筛选"
              value={assetType}
              onChange={(value) => setAssetType(value)}
              options={typeOptions}
            />
          </Col>
        </Row>
      </WorkspacePanel>

      <WorkspacePanel
        title="资产清单"
        extra={<Typography.Text type="secondary">共 {filteredAssets.length} 条结果</Typography.Text>}
        className="workspace-table-panel"
      >
        <Table<AssetRecord>
          className="workspace-data-table"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredAssets}
          locale={{
            emptyText: <Empty description="暂无资产数据" />,
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
          scroll={{ x: 940 }}
        />
      </WorkspacePanel>
    </WorkspacePage>
  );
};

export default AssetListWorkspace;
