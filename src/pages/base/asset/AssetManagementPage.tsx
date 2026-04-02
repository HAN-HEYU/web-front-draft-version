import {
  addAsset,
  assetStatusOptions,
  assetTypeOptions,
  deleteAssets,
  initDefaultAssets,
  listAssets,
  updateAsset,
  type AssetRecord,
  type AssetStatus,
} from '@/services/api/assetManagement';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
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

const statusColorMap: Record<AssetStatus, string> = {
  闲置: 'default',
  使用中: 'processing',
  维修中: 'warning',
  报废: 'error',
};

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const statCardStyle: React.CSSProperties = {
  ...cardStyle,
  height: '100%',
};

type AssetFilter = {
  keyword: string;
  status?: AssetStatus;
  type?: string;
};

const AssetManagementPage: React.FC = () => {
  const [form] = Form.useForm<Partial<AssetRecord>>();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [editingAsset, setEditingAsset] = useState<AssetRecord | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [filter, setFilter] = useState<AssetFilter>({
    keyword: '',
  });

  const loadAssets = async () => {
    setLoading(true);
    try {
      const data = await listAssets();
      setAssets(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const keyword = filter.keyword.trim().toLowerCase();
      const matchKeyword =
        !keyword ||
        [asset.code, asset.name, asset.owner, asset.manager, asset.department]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(keyword));
      const matchStatus = !filter.status || asset.status === filter.status;
      const matchType = !filter.type || asset.type === filter.type;
      return matchKeyword && matchStatus && matchType;
    });
  }, [assets, filter]);

  const statistics = useMemo(() => {
    const statusCountMap: Record<AssetStatus, number> = {
      闲置: 0,
      使用中: 0,
      维修中: 0,
      报废: 0,
    };

    filteredAssets.forEach((asset) => {
      statusCountMap[asset.status] += 1;
    });

    return statusCountMap;
  }, [filteredAssets]);

  const openCreateModal = () => {
    setEditingAsset(null);
    form.resetFields();
    form.setFieldsValue({
      status: '闲置',
      type: assetTypeOptions[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (asset: AssetRecord) => {
    setEditingAsset(asset);
    form.setFieldsValue(asset);
    setModalOpen(true);
  };

  const handleModalSubmit = async () => {
    const values = await form.validateFields();
    if (editingAsset) {
      await updateAsset({
        ...editingAsset,
        ...values,
      } as AssetRecord);
      message.success('资产信息已更新');
    } else {
      await addAsset(values);
      message.success('资产已新增');
    }

    setModalOpen(false);
    setEditingAsset(null);
    form.resetFields();
    loadAssets();
  };

  const handleDelete = async (ids: number[]) => {
    await deleteAssets(ids);
    message.success(`已删除 ${ids.length} 条资产记录`);
    setSelectedRowKeys([]);
    loadAssets();
  };

  const handleResetDemo = async () => {
    initDefaultAssets(true);
    message.success('演示数据已重置');
    setSelectedRowKeys([]);
    loadAssets();
  };

  const columns: ColumnsType<AssetRecord> = [
    {
      title: '资产编码',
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
      render: (value: AssetStatus) => <Tag color={statusColorMap[value]}>{value}</Tag>,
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
      fixed: 'right',
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            编辑
          </Button>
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
                资产管理台账
              </Typography.Title>
              <Typography.Paragraph
                style={{
                  marginTop: 12,
                  marginBottom: 0,
                  color: 'rgba(15, 23, 42, 0.66)',
                  fontSize: 15,
                  lineHeight: 1.8,
                }}
              >
                支持资产登记、筛选、编辑与统计分析，覆盖文档要求中的资产台账管理场景。
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={10}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<ReloadOutlined />} onClick={loadAssets}>
                  刷新数据
                </Button>
                <Button onClick={handleResetDemo}>重置演示数据</Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
                  新增资产
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} xl={6}>
          <Card style={statCardStyle}>
            <Statistic title="资产总数" value={filteredAssets.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={statCardStyle}>
            <Statistic title="闲置资产" value={statistics.闲置} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={statCardStyle}>
            <Statistic title="使用中" value={statistics.使用中} valueStyle={{ color: '#13a37f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={statCardStyle}>
            <Statistic
              title="维修 / 报废"
              value={statistics.维修中 + statistics.报废}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={10}>
            <Input
              allowClear
              value={filter.keyword}
              prefix={<SearchOutlined />}
              placeholder="搜索编码、名称、领用人、管理员或部门"
              onChange={(event) =>
                setFilter((current) => ({
                  ...current,
                  keyword: event.target.value,
                }))
              }
            />
          </Col>
          <Col xs={24} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按状态筛选"
              value={filter.status}
              onChange={(value) =>
                setFilter((current) => ({
                  ...current,
                  status: value,
                }))
              }
              options={assetStatusOptions.map((item) => ({ value: item, label: item }))}
            />
          </Col>
          <Col xs={24} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按类型筛选"
              value={filter.type}
              onChange={(value) =>
                setFilter((current) => ({
                  ...current,
                  type: value,
                }))
              }
              options={assetTypeOptions.map((item) => ({ value: item, label: item }))}
            />
          </Col>
          <Col xs={24} md={4}>
            <Button
              block
              onClick={() =>
                setFilter({
                  keyword: '',
                })
              }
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
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <Typography.Text strong>资产列表</Typography.Text>
          <Space wrap>
            <Typography.Text type="secondary">已选 {selectedRowKeys.length} 项</Typography.Text>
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
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingAsset ? '编辑资产' : '新增资产'}
        open={modalOpen}
        onOk={handleModalSubmit}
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
                <Input placeholder="例如 ASS-2026-007" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label="资产名称"
                rules={[{ required: true, message: '请输入资产名称' }]}
              >
                <Input placeholder="请输入资产名称" />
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
                  options={assetStatusOptions.map((item) => ({ value: item, label: item }))}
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
                <Input placeholder="未领用可留空" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="manager" label="管理员">
                <Input placeholder="请输入管理员" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="department" label="所属部门">
                <Input placeholder="请输入部门名称" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="remark" label="备注">
                <Input.TextArea rows={4} placeholder="可填写资产用途、配置说明或状态备注" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default AssetManagementPage;
