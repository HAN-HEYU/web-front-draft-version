import CardChart, { type ChartType } from '@/components/CardChart';
import { getAssetDashboard } from '@/services/api/assetManagement';
import { BarChartOutlined, LineChartOutlined, PieChartOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Col, Empty, Row, Segmented, Space, Statistic, Table, Typography } from 'antd';
import React, { useEffect, useState } from 'react';

const cardStyle: React.CSSProperties = {
  borderRadius: 24,
  border: '1px solid rgba(15, 23, 42, 0.08)',
  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
};

const AssetAnalyticsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [statusType, setStatusType] = useState<ChartType>('pie');
  const [dashboard, setDashboard] = useState<Awaited<ReturnType<typeof getAssetDashboard>>>();

  const loadData = async () => {
    setLoading(true);
    try {
      const nextDashboard = await getAssetDashboard();
      setDashboard(nextDashboard);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <PageContainer
      content={
        <Card style={cardStyle} bodyStyle={{ padding: 28 }}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            资产统计分析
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
            从资产类型、状态结构和采购趋势三个维度查看系统数据，便于形成更完整的项目展示效果。
          </Typography.Paragraph>
        </Card>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card loading={loading} style={cardStyle}>
            <Statistic title="资产总量" value={dashboard?.totalAssets || 0} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card loading={loading} style={cardStyle}>
            <Statistic
              title="借用流程量"
              value={(dashboard?.borrowApproved || 0) + (dashboard?.borrowPending || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card loading={loading} style={cardStyle}>
            <Statistic
              title="维修工单量"
              value={(dashboard?.repairPending || 0) + (dashboard?.repairResolved || 0)}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card
            loading={loading}
            style={cardStyle}
            title="资产类型分布"
            extra={
              <Segmented
                size="small"
                value={chartType}
                onChange={(value) => setChartType(value as ChartType)}
                options={[
                  {
                    value: 'bar',
                    icon: <BarChartOutlined />,
                  },
                  {
                    value: 'pie',
                    icon: <PieChartOutlined />,
                  },
                ]}
              />
            }
          >
            {dashboard?.typeStats?.length ? (
              <CardChart
                id="asset-type-chart"
                chartType={chartType}
                data={dashboard.typeStats}
                height={360}
              />
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card
            loading={loading}
            style={cardStyle}
            title="资产状态结构"
            extra={
              <Segmented
                size="small"
                value={statusType}
                onChange={(value) => setStatusType(value as ChartType)}
                options={[
                  {
                    value: 'pie',
                    icon: <PieChartOutlined />,
                  },
                  {
                    value: 'bar',
                    icon: <BarChartOutlined />,
                  },
                ]}
              />
            }
          >
            {dashboard?.statusStats?.length ? (
              <CardChart
                id="asset-status-chart"
                chartType={statusType}
                data={dashboard.statusStats}
                height={360}
              />
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={14}>
          <Card
            loading={loading}
            style={cardStyle}
            title="最近 6 个月采购趋势"
            extra={
              <Space size={8} style={{ color: 'rgba(15, 23, 42, 0.55)' }}>
                <LineChartOutlined />
                <span>按月统计</span>
              </Space>
            }
          >
            {dashboard?.monthlyPurchaseStats?.length ? (
              <CardChart
                id="asset-monthly-chart"
                chartType="line"
                data={dashboard.monthlyPurchaseStats}
                height={320}
              />
            ) : (
              <Empty description="暂无趋势数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card loading={loading} style={cardStyle} title="统计明细">
            <Table
              rowKey="name"
              pagination={false}
              columns={[
                {
                  title: '分类',
                  dataIndex: 'name',
                },
                {
                  title: '数量',
                  dataIndex: 'value',
                  width: 100,
                },
              ]}
              dataSource={dashboard?.typeStats || []}
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default AssetAnalyticsPage;
