import {
  addRepairRequest,
  deleteRepairRequest,
  listAssets,
  listRepairRequests,
  repairStatusOptions,
  resolveRepairRequest,
  type AssetRecord,
  type RepairRecord,
  type RepairStatus,
} from '@/services/api/assetManagement';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  PlusOutlined,
  SyncOutlined,
  ToolOutlined,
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

const statusColorMap: Record<RepairStatus, string> = {
  待处理: 'warning',
  已修复: 'success',
};

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const RepairManagementPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [records, setRecords] = useState<RepairRecord[]>([]);
  const [status, setStatus] = useState<RepairStatus | undefined>();
  const [keyword, setKeyword] = useState('');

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
    return assets.filter((asset) => asset.status !== '报废' && asset.status !== '维修中');
  }, [assets]);

  const filteredRecords = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return records.filter((record) => {
      const matchKeyword =
        !normalizedKeyword ||
        [record.assetCode, record.assetName, record.applicant]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchStatus = !status || record.status === status;
      return matchKeyword && matchStatus;
    });
  }, [keyword, records, status]);

  const statistics = useMemo(() => {
    const pending = filteredRecords.filter((record) => record.status === '待处理').length;
    const resolved = filteredRecords.filter((record) => record.status === '已修复').length;
    const total = filteredRecords.length;
    return {
      total,
      pending,
      resolved,
      completionRate: total ? Math.round((resolved / total) * 100) : 0,
    };
  }, [filteredRecords]);

  const handleCreate = async () => {
    const values = await form.validateFields();
    await addRepairRequest(values);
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

  const handleDelete = async (record: RepairRecord) => {
    await deleteRepairRequest([record.id]);
    message.success('维修记录已删除');
    loadData();
  };

  const columns: ColumnsType<RepairRecord> = [
    {
      title: '资产信息',
      key: 'asset',
      width: 240,
      render: (_, record) => (
        <div>
          <Typography.Text strong>{record.assetName}</Typography.Text>
          <div style={{ color: 'rgba(15, 23, 42, 0.55)', marginTop: 4 }}>{record.assetCode}</div>
        </div>
      ),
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
      render: (value: RepairStatus) => <Tag color={statusColorMap[value]}>{value}</Tag>,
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
      title: '问题描述',
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space wrap size={4}>
          {record.status === '待处理' ? (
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
          <Popconfirm title="确认删除该记录吗？" onConfirm={() => handleDelete(record)}>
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
            <Col xs={24} lg={15}>
              <Typography.Title level={2} style={{ margin: 0 }}>
                维修申请管理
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
                用于跟踪资产报修、处理与完成情况，支持按状态统计和进度回查。
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={9}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<SyncOutlined />} onClick={loadData}>
                  刷新
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                  新增维修申请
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
            <Statistic title="报修总数" value={statistics.total} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic
              title="待处理"
              value={statistics.pending}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic
              title="已修复"
              value={statistics.resolved}
              valueStyle={{ color: '#13a37f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="完成率" value={statistics.completionRate} suffix="%" />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Input
              allowClear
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
              options={repairStatusOptions.map((item) => ({ value: item, label: item }))}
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
      </Card>

      <Card style={cardStyle} bodyStyle={{ padding: 0 }}>
        <Table<RepairRecord>
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredRecords}
          locale={{
            emptyText: <Empty description="暂无维修记录" />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1100 }}
        />
      </Card>

      <Modal
        title="新增维修申请"
        open={modalOpen}
        onOk={handleCreate}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        width={680}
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
            <Col xs={24} md={10}>
              <Form.Item
                name="applicant"
                label="报修人"
                rules={[{ required: true, message: '请输入报修人' }]}
              >
                <Input placeholder="请输入报修人" />
              </Form.Item>
            </Col>
            <Col xs={24} md={14}>
              <Card
                size="small"
                bordered={false}
                style={{ background: '#f8fafc', borderRadius: 16, marginTop: 30 }}
              >
                <Space>
                  <ToolOutlined style={{ color: '#1677ff' }} />
                  <Typography.Text type="secondary">
                    提交报修后，资产状态会自动切换为“维修中”。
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
            <Input.TextArea rows={4} placeholder="请描述故障现象、影响范围或处理诉求" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default RepairManagementPage;
