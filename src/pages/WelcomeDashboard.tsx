import {
  getAssetDashboard,
  type AssetDashboard,
  type BorrowRecord,
  type RepairRecord,
} from '@/services/api/assetManagement';
import {
  ApartmentOutlined,
  ArrowRightOutlined,
  FundOutlined,
  LaptopOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { history } from '@umijs/max';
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
import React, { useEffect, useState } from 'react';

const surfaceStyle: React.CSSProperties = {
  borderRadius: 28,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 24px 48px rgba(15, 23, 42, 0.06)',
  overflow: 'hidden',
};

const heroButtonStyle: React.CSSProperties = {
  borderRadius: 999,
  height: 42,
  paddingInline: 18,
};

const quickEntries = [
  {
    title: '资产台账',
    desc: '登记、维护和筛选全部资产信息',
    path: '/base/asset',
    icon: <LaptopOutlined />,
  },
  {
    title: '借用审批',
    desc: '处理借用申请和归还流程',
    path: '/base/borrow',
    icon: <ApartmentOutlined />,
  },
  {
    title: '维修工单',
    desc: '跟踪报修进度和完成情况',
    path: '/base/repair',
    icon: <ToolOutlined />,
  },
  {
    title: '统计图表',
    desc: '查看资产结构和趋势概览',
    path: '/base/charts',
    icon: <FundOutlined />,
  },
];

const borrowColumns: ColumnsType<BorrowRecord> = [
  {
    title: '资产',
    dataIndex: 'assetName',
  },
  {
    title: '申请人',
    dataIndex: 'applicant',
    width: 120,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 120,
    render: (value) => <Tag color={value === '待审核' ? 'processing' : 'success'}>{value}</Tag>,
  },
];

const repairColumns: ColumnsType<RepairRecord> = [
  {
    title: '资产',
    dataIndex: 'assetName',
  },
  {
    title: '报修人',
    dataIndex: 'applicant',
    width: 120,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 120,
    render: (value) => <Tag color={value === '待处理' ? 'warning' : 'success'}>{value}</Tag>,
  },
];

const WelcomeDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<AssetDashboard>();

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const nextDashboard = await getAssetDashboard();
      setDashboard(nextDashboard);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const repairCompletion = dashboard
    ? dashboard.repairResolved + dashboard.repairPending
      ? Math.round(
          (dashboard.repairResolved / (dashboard.repairResolved + dashboard.repairPending)) * 100,
        )
      : 0
    : 0;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <Card
        loading={loading}
        style={surfaceStyle}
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
                固定资产管理系统
              </Tag>
              <div>
                <Typography.Title level={1} style={{ margin: 0, fontSize: 34, lineHeight: 1.2 }}>
                  简洁、清晰、可落地的资产管理工作台
                </Typography.Title>
                <Typography.Paragraph
                  style={{
                    marginTop: 16,
                    marginBottom: 0,
                    color: 'rgba(15, 23, 42, 0.66)',
                    fontSize: 16,
                    lineHeight: 1.9,
                    maxWidth: 720,
                  }}
                >
                  首页聚合资产、借用和维修的关键指标，帮助我们快速掌握台账状态、审批压力与维修进度。
                </Typography.Paragraph>
              </div>
              <Space wrap>
                <Button
                  type="primary"
                  style={heroButtonStyle}
                  onClick={() => history.push('/base/asset')}
                >
                  进入资产台账
                </Button>
                <Button style={heroButtonStyle} onClick={() => history.push('/base/borrow')}>
                  处理借用审批
                </Button>
              </Space>
            </Space>
          </Col>
          <Col xs={24} xl={10}>
            <Row gutter={[16, 16]}>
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
            </Row>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Card
            loading={loading}
            title="快捷入口"
            style={surfaceStyle}
            bodyStyle={{ paddingTop: 8, paddingBottom: 8 }}
          >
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
                          fontSize: 18,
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
          <Card loading={loading} title="维修完成率" style={surfaceStyle}>
            <div style={{ display: 'grid', gap: 18 }}>
              <Progress
                type="dashboard"
                percent={repairCompletion}
                strokeColor="#0f766e"
                trailColor="#e7f3ef"
              />
              <div
                style={{
                  display: 'grid',
                  gap: 10,
                  color: 'rgba(15, 23, 42, 0.66)',
                }}
              >
                <div>待处理工单：{dashboard?.repairPending || 0}</div>
                <div>已修复工单：{dashboard?.repairResolved || 0}</div>
                <div>借用已归还：{dashboard?.borrowReturned || 0}</div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card loading={loading} title="最近借用申请" style={surfaceStyle}>
            <Table
              rowKey="id"
              columns={borrowColumns}
              dataSource={dashboard?.latestBorrows || []}
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card loading={loading} title="最近维修记录" style={surfaceStyle}>
            <Table
              rowKey="id"
              columns={repairColumns}
              dataSource={dashboard?.latestRepairs || []}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default WelcomeDashboard;
