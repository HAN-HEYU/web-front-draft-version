import { getDashboardSummary } from '@/services/api/assetWorkspace';
import { LineChartOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Col, Empty, Progress, Row, Space, Statistic, Table, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const AssetChartsWorkspace: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<Awaited<ReturnType<typeof getDashboardSummary>>>();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        setDashboard(await getDashboardSummary());
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalTypeValue = useMemo(() => {
    return (dashboard?.typeStats || []).reduce((sum, item) => sum + item.value, 0);
  }, [dashboard]);

  const totalStatusValue = useMemo(() => {
    return (dashboard?.statusStats || []).reduce((sum, item) => sum + item.value, 0);
  }, [dashboard]);

  return (
    <PageContainer
      content={
        <Card style={cardStyle} bodyStyle={{ padding: 28 }}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            资产统计分析
          </Typography.Title>
          <Typography.Paragraph
            style={{ marginTop: 12, marginBottom: 0, color: 'rgba(15, 23, 42, 0.66)' }}
          >
            管理员可从资产类型、状态结构与采购趋势三个维度查看系统统计结果。
          </Typography.Paragraph>
        </Card>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card style={cardStyle} loading={loading}>
            <Statistic title="资产总量" value={dashboard?.totalAssets || 0} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={cardStyle} loading={loading}>
            <Statistic
              title="借用流程量"
              value={(dashboard?.borrowApproved || 0) + (dashboard?.borrowPending || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={cardStyle} loading={loading}>
            <Statistic
              title="维修工单量"
              value={(dashboard?.repairPending || 0) + (dashboard?.repairResolved || 0)}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card style={cardStyle} loading={loading} title="资产类型分布">
            {dashboard?.typeStats?.length ? (
              <div style={{ display: 'grid', gap: 18 }}>
                {dashboard.typeStats.map((item) => (
                  <div key={item.name}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 8,
                        color: 'rgba(15, 23, 42, 0.72)',
                      }}
                    >
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                    <Progress
                      percent={totalTypeValue ? Math.round((item.value / totalTypeValue) * 100) : 0}
                      strokeColor="#1677ff"
                      showInfo
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card style={cardStyle} loading={loading} title="资产状态结构">
            {dashboard?.statusStats?.length ? (
              <div style={{ display: 'grid', gap: 18 }}>
                {dashboard.statusStats.map((item) => (
                  <div key={item.name}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 8,
                        color: 'rgba(15, 23, 42, 0.72)',
                      }}
                    >
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                    <Progress
                      percent={
                        totalStatusValue ? Math.round((item.value / totalStatusValue) * 100) : 0
                      }
                      strokeColor="#13a37f"
                      showInfo
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={14}>
          <Card
            style={cardStyle}
            loading={loading}
            title="最近 6 个月采购趋势"
            extra={
              <Space size={8} style={{ color: 'rgba(15, 23, 42, 0.55)' }}>
                <LineChartOutlined />
                <span>按月统计</span>
              </Space>
            }
          >
            <Table
              rowKey="name"
              pagination={false}
              dataSource={dashboard?.monthlyPurchaseStats || []}
              locale={{ emptyText: <Empty description="暂无趋势数据" /> }}
              columns={[
                { title: '月份', dataIndex: 'name' },
                { title: '采购数量', dataIndex: 'value', width: 120 },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card style={cardStyle} loading={loading} title="统计明细">
            <Table
              rowKey="name"
              pagination={false}
              columns={[
                { title: '分类', dataIndex: 'name' },
                { title: '数量', dataIndex: 'value', width: 100 },
              ]}
              dataSource={dashboard?.typeStats || []}
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default AssetChartsWorkspace;
