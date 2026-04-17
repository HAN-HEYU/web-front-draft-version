import {
  addRepairRequest,
  assetStatusLabels,
  deleteRepairRequest,
  listAssets,
  listRepairRequests,
  lockAssetForRepair,
  repairStatusLabels,
  resolveRepairRequest,
  type AssetRecord,
  type RepairRecord,
  type RepairStatus,
} from '@/services/api/assetWorkspace';
import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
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

const tagColorMap: Record<RepairStatus, string> = {
  pending: 'warning',
  resolved: 'success',
};

const RepairWorkspacePro: React.FC = () => {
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
    message.success('报修申请已提交');
    setModalOpen(false);
    form.resetFields();
    loadData();
  };

  const handleResolve = async (record: RepairRecord) => {
    await resolveRepairRequest(record.id);
    message.success('维修记录已标记为已修复');
    loadData();
  };

  const handleLockAsset = async (record: RepairRecord) => {
    await lockAssetForRepair(record.assetId);
    message.success('资产已锁定，后续借用申请将无法再选择该资产');
    loadData();
  };

  const handleDelete = async (record: RepairRecord) => {
    await deleteRepairRequest([record.id]);
    message.success('维修记录已删除');
    loadData();
  };

  const columns: ColumnsType<RepairRecord> = [
    {
      title: '资产信息',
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
                <Tag color="blue">当前资产状态：{assetStatusLabels[matchedAsset.status]}</Tag>
                {isLocked ? <Tag color="warning">已锁定</Tag> : null}
              </Space>
            ) : null}
          </div>
        );
      },
    },
    {
      title: '报修人',
      dataIndex: 'applicant',
      width: 120,
    },
    {
      title: '处理状态',
      dataIndex: 'status',
      width: 120,
      render: (value: RepairStatus) => (
        <Tag color={tagColorMap[value]}>{repairStatusLabels[value]}</Tag>
      ),
    },
    {
      title: '报修时间',
      dataIndex: 'applyTime',
      width: 170,
    },
    {
      title: '完成时间',
      dataIndex: 'handleTime',
      width: 170,
      render: (value) => value || '-',
    },
    {
      title: '故障描述',
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 260,
      render: (_, record) => {
        const matchedAsset = assets.find((item) => item.id === record.assetId);

        if (!isAdmin) {
          return <Typography.Text type="secondary">仅管理员可处理工单</Typography.Text>;
        }

        return (
          <Space wrap size={4}>
            {record.status === 'pending' && matchedAsset?.status !== 'repairing' ? (
              <Button type="link" icon={<LockOutlined />} onClick={() => handleLockAsset(record)}>
                锁定资产
              </Button>
            ) : null}
            {record.status === 'pending' ? (
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => handleResolve(record)}
              >
                标记修复
              </Button>
            ) : (
              <Typography.Text type="secondary">已完成</Typography.Text>
            )}
            <Popconfirm title="确认删除这条记录吗？" onConfirm={() => handleDelete(record)}>
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <WorkspacePage
      eyebrow="Repair Workflow"
      title={isAdmin ? '维修处理中枢' : '我的维修申请'}
      description={
        isAdmin
          ? '这个页面强调维修流程的状态切换与资产联动，管理员可以更直接地锁定故障设备、推进修复并清理记录。'
          : '普通用户只看到和自己相关的维修记录，界面信息更纯粹，方便快速提交故障说明。'
      }
      actions={
        <>
          <Button icon={<SyncOutlined />} size="large" onClick={loadData}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={handleOpenCreate}>
            新增维修申请
          </Button>
        </>
      }
      aside={{
        title: '可报修资产',
        value: repairableAssets.length,
        meta: '已报废或已锁定维修中的资产不会再出现在可选列表。',
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="报修总数" value={stats.total} helper="当前可见维修记录" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="待处理" value={stats.pending} helper="等待处理工单" tone="warm" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="已修复" value={stats.resolved} helper="已完成工单" tone="accent" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="完成率" value={`${stats.completionRate}%`} helper="整体闭环效率" />
        </Col>
      </Row>

      <WorkspacePanel title="筛选器" className="workspace-filter-panel">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={keyword}
              placeholder="搜索资产编码、资产名称或报修人"
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="状态筛选"
              value={status}
              onChange={(value) => setStatus(value)}
              options={(Object.keys(repairStatusLabels) as RepairStatus[]).map((key) => ({
                value: key,
                label: repairStatusLabels[key],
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
              清空筛选
            </Button>
          </Col>
        </Row>
      </WorkspacePanel>

      <WorkspacePanel
        title="维修工单"
        extra={<Typography.Text type="secondary">共 {visibleRecords.length} 条记录</Typography.Text>}
        className="workspace-table-panel"
      >
        <Table<RepairRecord>
          className="workspace-data-table"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={visibleRecords}
          locale={{
            emptyText: <Empty description="暂无维修记录" />,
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
        title="新增维修申请"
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
            label="选择资产"
            rules={[{ required: true, message: '请选择需要报修的资产' }]}
            extra={repairableAssets.length ? undefined : '当前没有可报修的资产。'}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="请选择资产"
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
                label="报修人"
                rules={[{ required: true, message: '请输入报修人' }]}
              >
                <Input disabled={!isAdmin} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Card size="small" bordered={false} style={{ background: '#f8fafc', borderRadius: 16, marginTop: 30 }}>
                <Space>
                  <ToolOutlined style={{ color: '#1677ff' }} />
                  <Typography.Text type="secondary">
                    提交报修后会生成维修工单，管理员可按需锁定资产，锁定后该资产将不可再借用。
                  </Typography.Text>
                </Space>
              </Card>
            </Col>
          </Row>
          <Form.Item
            name="remark"
            label="故障描述"
            rules={[{ required: true, message: '请填写故障描述' }]}
          >
            <Input.TextArea rows={4} placeholder="描述故障现象、影响范围或处理诉求" />
          </Form.Item>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default RepairWorkspacePro;
