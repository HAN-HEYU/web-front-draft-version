import {
  addBorrowRequest,
  approveBorrowRequest,
  borrowStatusOptions,
  listAssets,
  listBorrowRequests,
  markBorrowReturned,
  rejectBorrowRequest,
  type AssetRecord,
  type BorrowRecord,
  type BorrowStatus,
} from '@/services/api/assetManagement';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlusOutlined,
  RollbackOutlined,
  SyncOutlined,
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

const borrowStatusColorMap: Record<BorrowStatus, string> = {
  待审核: 'processing',
  已通过: 'success',
  已拒绝: 'error',
  已归还: 'default',
};

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const BorrowManagementPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<BorrowStatus | undefined>();

  const loadData = async () => {
    setLoading(true);
    try {
      const [assetList, borrowList] = await Promise.all([listAssets(), listBorrowRequests()]);
      setAssets(assetList);
      setRecords(borrowList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableAssets = useMemo(() => {
    return assets.filter((asset) => asset.status === '闲置');
  }, [assets]);

  const filteredRecords = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return records.filter((record) => {
      const matchKeyword =
        !normalizedKeyword ||
        [record.assetCode, record.assetName, record.applicant, record.department]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchStatus = !status || record.status === status;
      return matchKeyword && matchStatus;
    });
  }, [keyword, records, status]);

  const stats = useMemo(() => {
    return borrowStatusOptions.reduce<Record<BorrowStatus, number>>(
      (accumulator, item) => ({
        ...accumulator,
        [item]: filteredRecords.filter((record) => record.status === item).length,
      }),
      {
        待审核: 0,
        已通过: 0,
        已拒绝: 0,
        已归还: 0,
      },
    );
  }, [filteredRecords]);

  const handleAdd = async () => {
    const values = await form.validateFields();
    await addBorrowRequest(values);
    message.success('借用申请已提交');
    setModalOpen(false);
    form.resetFields();
    loadData();
  };

  const handleAction = async (action: 'approve' | 'reject' | 'return', record: BorrowRecord) => {
    if (action === 'approve') {
      await approveBorrowRequest(record.id);
      message.success('借用申请已通过');
    }
    if (action === 'reject') {
      await rejectBorrowRequest(record.id);
      message.success('借用申请已拒绝');
    }
    if (action === 'return') {
      await markBorrowReturned(record.id);
      message.success('资产已标记为归还');
    }
    loadData();
  };

  const columns: ColumnsType<BorrowRecord> = [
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
      title: '申请人',
      dataIndex: 'applicant',
      width: 120,
    },
    {
      title: '所属部门',
      dataIndex: 'department',
      width: 120,
      render: (value) => value || '-',
    },
    {
      title: '申请状态',
      dataIndex: 'status',
      width: 120,
      render: (value: BorrowStatus) => <Tag color={borrowStatusColorMap[value]}>{value}</Tag>,
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      width: 170,
    },
    {
      title: '审批 / 归还时间',
      key: 'time',
      width: 170,
      render: (_, record) => record.returnTime || record.approveTime || '-',
    },
    {
      title: '申请说明',
      dataIndex: 'remark',
      render: (value) => value || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space wrap size={4}>
          {record.status === '待审核' ? (
            <>
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => handleAction('approve', record)}
              >
                通过
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => handleAction('reject', record)}
              >
                拒绝
              </Button>
            </>
          ) : null}
          {record.status === '已通过' ? (
            <Button
              type="link"
              icon={<RollbackOutlined />}
              onClick={() => handleAction('return', record)}
            >
              标记归还
            </Button>
          ) : null}
          {record.status === '已拒绝' || record.status === '已归还' ? (
            <Typography.Text type="secondary">流程已完成</Typography.Text>
          ) : null}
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
                资产借用管理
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
                覆盖“申请、审批、归还”完整流程，支持借用状态跟踪与统计分析。
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={9}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<SyncOutlined />} onClick={loadData}>
                  刷新
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                  新增借用申请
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
            <Statistic title="待审核申请" value={stats.待审核} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已通过" value={stats.已通过} valueStyle={{ color: '#13a37f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已拒绝" value={stats.已拒绝} valueStyle={{ color: '#f5222d' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已归还" value={stats.已归还} />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Input
              allowClear
              value={keyword}
              placeholder="搜索资产编码、资产名称、申请人或部门"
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
              options={borrowStatusOptions.map((item) => ({ value: item, label: item }))}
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
        <Table<BorrowRecord>
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredRecords}
          locale={{
            emptyText: <Empty description="暂无借用申请" />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title="新增借用申请"
        open={modalOpen}
        onOk={handleAdd}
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
            rules={[{ required: true, message: '请选择要借用的资产' }]}
            extra={availableAssets.length ? undefined : '当前没有处于闲置状态的可借用资产。'}
          >
            <Select
              showSearch
              placeholder="请选择闲置资产"
              optionFilterProp="label"
              options={availableAssets.map((asset) => ({
                value: asset.id,
                label: `${asset.name} / ${asset.code}`,
              }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="applicant"
                label="申请人"
                rules={[{ required: true, message: '请输入申请人' }]}
              >
                <Input placeholder="请输入申请人姓名" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="department" label="所属部门">
                <Input placeholder="请输入所属部门" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="申请说明">
            <Input.TextArea rows={4} placeholder="填写借用用途、时长或审批备注" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default BorrowManagementPage;
