import {
  addBorrowRequest,
  approveBorrowRequest,
  assetStatusLabels,
  borrowStatusLabels,
  listAssets,
  listBorrowRequests,
  markBorrowReturned,
  rejectBorrowRequest,
  type AssetRecord,
  type BorrowRecord,
  type BorrowStatus,
} from '@/services/api/assetWorkspace';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlusOutlined,
  RollbackOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { useAccess, useModel } from '@umijs/max';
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

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const statusColorMap: Record<BorrowStatus, string> = {
  pending: 'processing',
  approved: 'success',
  rejected: 'error',
  returned: 'default',
};

const BorrowWorkspace: React.FC = () => {
  const access = useAccess();
  const { initialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isAdmin = access.isAdmin;
  const currentUserName = currentToken?.userName || '';
  const currentDepartment = currentToken?.department || '';

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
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

  const visibleRecords = useMemo(() => {
    const baseList = isAdmin
      ? records
      : records.filter((item) => item.applicant.toLowerCase() === currentUserName.toLowerCase());

    const normalizedKeyword = keyword.trim().toLowerCase();
    return baseList.filter((record) => {
      const matchesKeyword =
        !normalizedKeyword ||
        [record.assetCode, record.assetName, record.applicant, record.department]
          .filter(Boolean)
          .some((item) => item!.toLowerCase().includes(normalizedKeyword));
      const matchesStatus = !status || record.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [currentUserName, isAdmin, keyword, records, status]);

  const stats = useMemo(() => {
    return visibleRecords.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      {
        pending: 0,
        approved: 0,
        rejected: 0,
        returned: 0,
      } as Record<BorrowStatus, number>,
    );
  }, [visibleRecords]);

  const availableAssets = useMemo(() => {
    return assets.filter((item) => item.status === 'idle');
  }, [assets]);

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      applicant: currentUserName,
      department: currentDepartment,
    });
    setModalOpen(true);
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    await addBorrowRequest({
      ...values,
      applicant: isAdmin ? values.applicant : currentUserName,
      department: isAdmin ? values.department : currentDepartment,
    });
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
      message.success('资产已标记归还');
    }
    loadData();
  };

  const columns: ColumnsType<BorrowRecord> = [
    {
      title: '资产信息',
      key: 'asset',
      width: 280,
      render: (_, record) => {
        const matchedAsset = assets.find((item) => item.id === record.assetId);
        return (
          <div>
            <Typography.Text strong>{record.assetName}</Typography.Text>
            <div style={{ marginTop: 4, color: 'rgba(15, 23, 42, 0.55)' }}>{record.assetCode}</div>
            {matchedAsset ? (
              <Tag style={{ marginTop: 8 }} color="blue">
                {assetStatusLabels[matchedAsset.status]}
              </Tag>
            ) : null}
          </div>
        );
      },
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
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (value: BorrowStatus) => (
        <Tag color={statusColorMap[value]}>{borrowStatusLabels[value]}</Tag>
      ),
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      width: 170,
    },
    {
      title: '审批 / 归还时间',
      key: 'operateTime',
      width: 180,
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
      render: (_, record) => {
        if (!isAdmin) {
          return <Typography.Text type="secondary">仅管理员可审批</Typography.Text>;
        }

        return (
          <Space wrap size={4}>
            {record.status === 'pending' ? (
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
            {record.status === 'approved' ? (
              <Button
                type="link"
                icon={<RollbackOutlined />}
                onClick={() => handleAction('return', record)}
              >
                标记归还
              </Button>
            ) : null}
            {record.status === 'rejected' || record.status === 'returned' ? (
              <Typography.Text type="secondary">流程已完成</Typography.Text>
            ) : null}
          </Space>
        );
      },
    },
  ];

  return (
    <PageContainer
      content={
        <Card style={cardStyle} bodyStyle={{ padding: 28 }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} lg={14}>
              <Typography.Title level={2} style={{ margin: 0 }}>
                {isAdmin ? '借用审批中心' : '我的借用申请'}
              </Typography.Title>
              <Typography.Paragraph
                style={{ marginTop: 12, marginBottom: 0, color: 'rgba(15, 23, 42, 0.66)' }}
              >
                {isAdmin
                  ? '管理员可处理借用审批、拒绝和归还确认。'
                  : '普通用户可提交借用申请，并查看自己名下的审批流转状态。'}
              </Typography.Paragraph>
            </Col>
            <Col xs={24} lg={10}>
              <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button icon={<SyncOutlined />} onClick={loadData}>
                  刷新
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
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
            <Statistic title="待审核" value={stats.pending} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已通过" value={stats.approved} valueStyle={{ color: '#13a37f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已拒绝" value={stats.rejected} valueStyle={{ color: '#f5222d' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle}>
            <Statistic title="已归还" value={stats.returned} />
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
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
              options={(Object.keys(borrowStatusLabels) as BorrowStatus[]).map((key) => ({
                value: key,
                label: borrowStatusLabels[key],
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
      </Card>

      <Card style={cardStyle} bodyStyle={{ padding: 0 }}>
        <Table<BorrowRecord>
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={visibleRecords}
          locale={{
            emptyText: <Empty description="暂无借用记录" />,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
          }}
          scroll={{ x: 1250 }}
        />
      </Card>

      <Modal
        open={modalOpen}
        title="新增借用申请"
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
            rules={[{ required: true, message: '请选择要借用的资产' }]}
            extra={availableAssets.length ? undefined : '当前没有处于闲置状态的可借用资产。'}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="请选择闲置资产"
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
                <Input disabled={!isAdmin} placeholder="请输入申请人" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="department" label="所属部门">
                <Input disabled={!isAdmin} placeholder="请输入部门" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="申请说明">
            <Input.TextArea rows={4} placeholder="填写借用用途、时间或补充说明" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default BorrowWorkspace;
