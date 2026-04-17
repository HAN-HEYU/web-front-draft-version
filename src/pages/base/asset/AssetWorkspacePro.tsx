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
import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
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
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const tagColorMap: Record<AssetStatus, string> = {
  idle: 'default',
  in_use: 'processing',
  repairing: 'warning',
  scrapped: 'error',
};

const AssetWorkspacePro: React.FC = () => {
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
    <WorkspacePage
      eyebrow="Asset Studio"
      title="资产台账管理"
      description="这个版本把资产维护页收敛成更利落的后台工作台，筛选、录入、批量报废和演示数据重置都集中在同一套视觉节奏里。"
      actions={
        <>
          <Button icon={<ReloadOutlined />} size="large" onClick={loadAssets}>
            刷新
          </Button>
          <Button
            size="large"
            onClick={() => {
              resetWorkspaceData(true);
              loadAssets();
              message.success('演示数据已重置');
            }}
          >
            重置演示数据
          </Button>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={openCreateModal}>
            资产录入
          </Button>
        </>
      }
      aside={{
        title: '选中记录',
        value: selectedRowKeys.length,
        meta: '支持批量删除与批量报废，便于演示资产生命周期操作。',
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="资产总数" value={filteredAssets.length} helper="当前筛选结果" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="闲置资产" value={stats.idle} helper="待分配设备" tone="accent" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="使用中" value={stats.in_use} helper="已领用设备" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label="维修 / 报废"
            value={stats.repairing + stats.scrapped}
            helper="需关注的异常资产"
            tone="warm"
          />
        </Col>
      </Row>

      <WorkspacePanel title="筛选器" className="workspace-filter-panel">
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
      </WorkspacePanel>

      <WorkspacePanel
        title="资产清单"
        extra={
          <Space wrap>
            <Typography.Text type="secondary">已选 {selectedRowKeys.length} 项</Typography.Text>
            <Popconfirm
              title="确认将所选可操作资产标记为报废吗？"
              onConfirm={() => handleScrap(selectedScrapableIds)}
              disabled={!selectedScrapableIds.length}
            >
              <Button danger disabled={!selectedScrapableIds.length} icon={<StopOutlined />}>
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
            emptyText: <Empty description="暂无资产数据" />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1320 }}
        />
      </WorkspacePanel>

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
    </WorkspacePage>
  );
};

export default AssetWorkspacePro;
