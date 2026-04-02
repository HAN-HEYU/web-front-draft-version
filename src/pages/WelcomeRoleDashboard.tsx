import {
  borrowStatusLabels,
  getDashboardSummary,
  listBorrowRequests,
  listRepairRequests,
  repairStatusLabels,
  type BorrowRecord,
  type DashboardSummary,
  type RepairRecord,
} from '@/services/api/assetWorkspace';
import {
  ApartmentOutlined,
  ArrowRightOutlined,
  FundOutlined,
  LaptopOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { history, useAccess, useModel } from '@umijs/max';
import {
  Button,
  Card,
  Col,
  List,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

const cardStyle: React.CSSProperties = {
  borderRadius: 28,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 24px 48px rgba(15, 23, 42, 0.06)',
  overflow: 'hidden',
};

const quickEntryConfig = [
  {
    key: 'asset',
    title: '资产台账',
    desc: '登记、维护和筛选全部资产信息',
    path: '/base/asset',
    icon: <LaptopOutlined />,
  },
  {
    key: 'borrow',
    title: '借用申请',
    desc: '提交借用并查看审批进度',
    path: '/base/borrow',
    icon: <ApartmentOutlined />,
  },
  {
    key: 'repair',
    title: '维修申请',
    desc: '提报故障并跟踪处理结果',
    path: '/base/repair',
    icon: <ToolOutlined />,
  },
  {
    key: 'charts',
    title: '统计分析',
    desc: '查看资产结构和采购趋势',
    path: '/base/charts',
    icon: <FundOutlined />,
  },
];

const WelcomeRoleDashboard: React.FC = () => {
  const access = useAccess();
  const { initialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isAdmin = access.isAdmin;
  const currentUserName = currentToken?.userName || '';

  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardSummary>();
  const [myBorrows, setMyBorrows] = useState<BorrowRecord[]>([]);
  const [myRepairs, setMyRepairs] = useState<RepairRecord[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [summary, borrowList, repairList] = await Promise.all([
          getDashboardSummary(),
          listBorrowRequests(),
          listRepairRequests(),
        ]);
        setDashboard(summary);
        setMyBorrows(
          borrowList.filter(
            (item) => item.applicant.toLowerCase() === currentUserName.toLowerCase(),
          ),
        );
        setMyRepairs(
          repairList.filter(
            (item) => item.applicant.toLowerCase() === currentUserName.toLowerCase(),
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUserName]);

  const quickEntries = useMemo(() => {
    return quickEntryConfig.filter((item) => {
      if (item.key === 'asset' || item.key === 'charts') {
        return isAdmin;
      }
      return true;
    });
  }, [isAdmin]);

  const repairCompletion = dashboard
    ? dashboard.repairPending + dashboard.repairResolved
      ? Math.round(
          (dashboard.repairResolved / (dashboard.repairPending + dashboard.repairResolved)) * 100,
        )
      : 0
    : 0;

  const myBorrowPending = myBorrows.filter((item) => item.status === 'pending').length;
  const myRepairPending = myRepairs.filter((item) => item.status === 'pending').length;
  const myRepairResolved = myRepairs.filter((item) => item.status === 'resolved').length;

  const borrowColumns: ColumnsType<BorrowRecord> = [
    {
      title: '资产',
      dataIndex: 'assetName',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (value) => (
        <Tag color={value === 'pending' ? 'processing' : 'success'}>
          {borrowStatusLabels[value]}
        </Tag>
      ),
    },
  ];

  const repairColumns: ColumnsType<RepairRecord> = [
    {
      title: '资产',
      dataIndex: 'assetName',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (value) => (
        <Tag color={value === 'pending' ? 'warning' : 'success'}>{repairStatusLabels[value]}</Tag>
      ),
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <Card
        loading={loading}
        style={cardStyle}
        bodyStyle={{
          padding: 32,
          background:
            'radial-gradient(circle at top right, rgba(15, 118, 110, 0.18), transparent 34%), linear-gradient(135deg, #ffffff, #f6faf8)',
        }}
      >
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} xl={14}>
            <Space direction="vertical" size={18}>
              <Tag
                style={{
                  borderRadius: 999,
                  paddingInline: 12,
                  width: 'fit-content',
                  margin: 0,
                  borderColor: 'rgba(15, 118, 110, 0.18)',
                  color: '#0f766e',
                  background: 'rgba(15, 118, 110, 0.08)',
                }}
              >
                {isAdmin ? '管理员工作台' : '普通用户工作台'}
              </Tag>
              <div>
                <Typography.Title level={1} style={{ margin: 0, fontSize: 34, lineHeight: 1.2 }}>
                  {isAdmin
                    ? '统一管理资产、审批与维修流程'
                    : `欢迎回来，${currentToken?.userName || '用户'}`}
                </Typography.Title>
                <Typography.Paragraph
                  style={{
                    marginTop: 16,
                    marginBottom: 0,
                    color: 'rgba(15, 23, 42, 0.66)',
                    fontSize: 16,
                    lineHeight: 1.9,
                  }}
                >
                  {isAdmin
                    ? '管理员登录后可查看全局资产概览，并进入资产台账、统计分析和系统管理模块。'
                    : '普通用户登录后仅展示与本人相关的借用和维修流程，并隐藏后台管理入口。'}
                </Typography.Paragraph>
              </div>
              <Space wrap>
                <Button
                  type="primary"
                  style={{ borderRadius: 999, height: 42, paddingInline: 18 }}
                  onClick={() => history.push(isAdmin ? '/base/asset' : '/base/borrow')}
                >
                  {isAdmin ? '进入资产台账' : '查看借用申请'}
                </Button>
                <Button
                  style={{ borderRadius: 999, height: 42, paddingInline: 18 }}
                  onClick={() => history.push('/base/repair')}
                >
                  {isAdmin ? '查看维修中心' : '提交维修申请'}
                </Button>
              </Space>
            </Space>
          </Col>
          <Col xs={24} xl={10}>
            <Row gutter={[16, 16]}>
              {isAdmin ? (
                <>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="资产总数" value={dashboard?.totalAssets || 0} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="闲置资产" value={dashboard?.idleAssets || 0} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="待审核借用" value={dashboard?.borrowPending || 0} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="待处理报修" value={dashboard?.repairPending || 0} />
                    </Card>
                  </Col>
                </>
              ) : (
                <>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="我的借用申请" value={myBorrows.length} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="借用待审核" value={myBorrowPending} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="我的维修申请" value={myRepairs.length} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card bordered={false} style={{ borderRadius: 22, background: '#ffffffd9' }}>
                      <Statistic title="已修复" value={myRepairResolved} />
                    </Card>
                  </Col>
                </>
              )}
            </Row>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Card loading={loading} title="快捷入口" style={cardStyle}>
            <List
              itemLayout="horizontal"
              dataSource={quickEntries}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button type="link" onClick={() => history.push(item.path)} key={item.path}>
                      前往 <ArrowRightOutlined />
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          display: 'grid',
                          placeItems: 'center',
                          color: '#0f766e',
                          background: 'rgba(15, 118, 110, 0.1)',
                        }}
                      >
                        {item.icon}
                      </div>
                    }
                    title={item.title}
                    description={item.desc}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card loading={loading} title={isAdmin ? '维修完成率' : '我的流程状态'} style={cardStyle}>
            {isAdmin ? (
              <div style={{ display: 'grid', gap: 18 }}>
                <Progress
                  type="dashboard"
                  percent={repairCompletion}
                  strokeColor="#0f766e"
                  trailColor="#e7f3ef"
                />
                <div style={{ display: 'grid', gap: 10, color: 'rgba(15, 23, 42, 0.66)' }}>
                  <div>待处理工单：{dashboard?.repairPending || 0}</div>
                  <div>已修复工单：{dashboard?.repairResolved || 0}</div>
                  <div>已归还借用：{dashboard?.borrowReturned || 0}</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10, color: 'rgba(15, 23, 42, 0.72)' }}>
                <div>借用待审核：{myBorrowPending}</div>
                <div>维修待处理：{myRepairPending}</div>
                <div>维修已修复：{myRepairResolved}</div>
                <div>当前角色：普通用户</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card
            loading={loading}
            title={isAdmin ? '最近借用申请' : '我的借用记录'}
            style={cardStyle}
          >
            <Table
              rowKey="id"
              columns={borrowColumns}
              dataSource={isAdmin ? dashboard?.latestBorrows || [] : myBorrows.slice(0, 5)}
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card
            loading={loading}
            title={isAdmin ? '最近维修记录' : '我的维修记录'}
            style={cardStyle}
          >
            <Table
              rowKey="id"
              columns={repairColumns}
              dataSource={isAdmin ? dashboard?.latestRepairs || [] : myRepairs.slice(0, 5)}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default WelcomeRoleDashboard;
