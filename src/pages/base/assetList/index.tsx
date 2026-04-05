import {
  assetStatusLabels,
  listAssets,
  type AssetRecord,
  type AssetStatus,
} from '@/services/api/assetWorkspace';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const statusColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const AssetListPage: React.FC = () => {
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
    <PageContainer
      content={
        <Card style={cardStyle} bodyStyle={{ padding: 28 }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} lg={16}>
              <Typography.Title level={2} style={{ margin: 0 }}>
                资产列表
              </Typography.Title>
              <Typography.Paragraph
                style={{ marginTop: 12, marginBottom: 0, color: 'rgba(15, 23, 42, 0.66)' }}
              >
                面向所有用户开放，可查看公司全部资产的名称、编号、类型、购买日期、当前状态和负责人。
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={8}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<ReloadOutlined />} onClick={loadAssets}>
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="资产总数" value={filteredAssets.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="闲置" value={stats.idle} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="使用中" value={stats.in_use} valueStyle={{ color: '#13a37f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic
              title="维修 / 报废"
              value={stats.repairing + stats.scrapped}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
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
      </Card>

      <Card style={cardStyle} bodyStyle={{ padding: 0 }}>
        <Table<AssetRecord>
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
      </Card>
    </PageContainer>
  );
};

export default AssetListPage;
