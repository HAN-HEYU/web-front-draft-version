import {
  addAsset,
  assetStatusLabels,
  assetTypeOptions,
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
import { PageContainer } from '@ant-design/pro-components';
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

const tagColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const AssetWorkspace: React.FC = () => {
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
        [asset.code, asset.name, asset.owner, asset.manager, asset.department]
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

  const canScrapAsset = (asset: AssetRecord) => asset.status !== 'in_use' && asset.status !== 'scrapped';

  const selectedScrapableIds = useMemo(() => {
    const selectedSet = new Set(selectedRowKeys.map((item) => Number(item)));
    return filteredAssets.filter((asset) => selectedSet.has(asset.id) && canScrapAsset(asset)).map((asset) => asset.id);
  }, [filteredAssets, selectedRowKeys]);

  const openCreateModal = () => {
    setEditingAsset(null);
    form.resetFields();
    form.setFieldsValue({
      type: assetTypeOptions[0],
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
      message.success('资产信息已更新');
    } else {
      await addAsset(values);
      message.success('资产已录入');
    }

    setModalOpen(false);
    setEditingAsset(null);
    form.resetFields();
    loadAssets();
  };

  const handleDelete = async (ids: number[]) => {
    await deleteAssets(ids);
    setSelectedRowKeys([]);
    message.success(`已删除 ${ids.length} 条资产记录`);
    loadAssets();
  };

  const handleScrap = async (ids: number[]) => {
    const changedCount = await scrapAssets(ids);
    setSelectedRowKeys([]);
    if (!changedCount) {
      message.warning('所选资产中没有可报废的记录');
      return;
    }

    message.success(`已标记 ${changedCount} 条资产为报废`);
    loadAssets();
  };

  const columns: ColumnsType<AssetRecord> = [
    {
      title: '资产编号',
      dataIndex: 'code',
      width: 150,
      fixed: 'left',
    },
    {
      title: '资产名称',
      dataIndex: 'name',
      width: 220,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 140,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 110,
      render: (value: AssetStatus) => <Tag color={tagColorMap[value]}>{assetStatusLabels[value]}</Tag>,
    },
    {
      title: '领用人',
      dataIndex: 'owner',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: '管理员',
      dataIndex: 'manager',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: '所属部门',
      dataIndex: 'department',
      width: 140,
      render: (value) => value || '-',
    },
    {
      title: '购置日期',
      dataIndex: 'purchaseDate',
      width: 130,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right',
      render: (_, record) => (
        <Space size={4} wrap>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确认将该资产标记为报废吗？"
            onConfirm={() => handleScrap([record.id])}
            disabled={!canScrapAsset(record)}
          >
            <Button type="link" danger disabled={!canScrapAsset(record)} icon={<StopOutlined />}>
              标记报废
            </Button>
          </Popconfirm>
          <Popconfirm title="确认删除该资产吗？" onConfirm={() => handleDelete([record.id])}>
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      content={
        <Card style={cardStyle} bodyStyle={{ padding: 28 }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} lg={14}>
              <Typography.Title level={2} style={{ margin: 0 }}>
                资产台账管理
              </Typography.Title>
              <Typography.Paragraph
                style={{ marginTop: 12, marginBottom: 0, color: 'rgba(15, 23, 42, 0.66)' }}
              >
                当前页面仅管理员可访问，支持资产录入、编辑、报废标记、状态筛选和演示数据重置。
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={10}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<ReloadOutlined />} onClick={loadAssets}>
                  刷新
                </Button>
                <Button
                  onClick={() => {
                    resetWorkspaceData(true);
                    loadAssets();
                    message.success('演示数据已重置');
                  }}
                >
                  重置演示数据
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
                  资产录入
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
            <Statistic title="闲置资产" value={stats.idle} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="使用中" value={stats.in_use} valueStyle={{ color: '#13a37f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="维修 / 报废" value={stats.repairing + stats.scrapped} valueStyle={{ color: '#fa8c16' }} />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={keyword}
              placeholder="搜索编码、名称、领用人、管理员或部门"
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={5}>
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
          <Col xs={24} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按类型筛选"
              value={assetType}
              onChange={(value) => setAssetType(value)}
              options={assetTypeOptions.map((item) => ({
                value: item,
                label: item,
              }))}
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
              清空筛选
            </Button>
          </Col>
        </Row>
      </Card>

      <Card style={cardStyle} bodyStyle={{ padding: 0 }}>
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid rgba(15, 23, 42, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <Typography.Text strong>资产列表</Typography.Text>
          <Space wrap>
            <Typography.Text type="secondary">已选 {selectedRowKeys.length} 项</Typography.Text>
            <Popconfirm
              title="确认将所选可操作资产标记为报废吗？"
              onConfirm={() => handleScrap(selectedScrapableIds)}
              disabled={!selectedScrapableIds.length}
            >
              <Button
                danger
                disabled={!selectedScrapableIds.length}
                icon={<StopOutlined />}
              >
                批量报废
              </Button>
            </Popconfirm>
            <Button
              danger
              disabled={!selectedRowKeys.length}
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(selectedRowKeys as number[])}
            >
              批量删除
            </Button>
          </Space>
        </div>
        <Table<AssetRecord>
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredAssets}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          locale={{
            emptyText: <Empty description="暂无资产数据" />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1320 }}
        />
      </Card>

      <Modal
        open={modalOpen}
        title={editingAsset ? '编辑资产' : '资产录入'}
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
                label="资产编码"
                rules={[{ required: true, message: '请输入资产编码' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label="资产名称"
                rules={[{ required: true, message: '请输入资产名称' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="type"
                label="资产类型"
                rules={[{ required: true, message: '请选择资产类型' }]}
              >
                <Select options={assetTypeOptions.map((item) => ({ value: item, label: item }))} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="status"
                label="资产状态"
                rules={[{ required: true, message: '请选择资产状态' }]}
              >
                <Select
                  options={(Object.keys(assetStatusLabels) as AssetStatus[]).map((key) => ({
                    value: key,
                    label: assetStatusLabels[key],
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="purchaseDate"
                label="购置日期"
                rules={[{ required: true, message: '请选择购置日期' }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="owner" label="领用人">
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="manager" label="管理员">
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="department" label="所属部门">
                <Input />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="remark" label="备注">
                <Input.TextArea rows={4} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default AssetWorkspace;
