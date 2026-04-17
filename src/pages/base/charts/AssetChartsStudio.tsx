import { getDashboardSummary } from '@/services/api/assetWorkspace';
import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import WorkspaceChart from '@/components/WorkspaceSurface/WorkspaceChart';
import { Col, Empty, Row, Table } from 'antd';
import type { EChartsOption } from 'echarts';
import React, { useEffect, useMemo, useState } from 'react';

const AssetChartsStudio: React.FC = () => {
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

  const topAssetType = dashboard?.typeStats?.[0];
  const borrowFlowStats = [
    { name: '待审核', value: dashboard?.borrowPending || 0 },
    { name: '已通过', value: dashboard?.borrowApproved || 0 },
    { name: '已拒绝', value: dashboard?.borrowRejected || 0 },
    { name: '已归还', value: dashboard?.borrowReturned || 0 },
  ];

  const typeChartOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#0f766e', '#c9984b', '#1f2937', '#76a99c', '#d5b57b', '#7c8c87'],
      tooltip: {
        trigger: 'item',
      },
      legend: {
        bottom: 0,
        textStyle: {
          color: '#55606f',
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['48%', '76%'],
          center: ['50%', '44%'],
          label: {
            color: '#55606f',
            formatter: '{b}',
          },
          itemStyle: {
            borderRadius: 12,
            borderColor: '#fff',
            borderWidth: 3,
          },
          data: dashboard?.typeStats || [],
        },
      ],
    };
  }, [dashboard?.typeStats]);

  const statusChartOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#134e4a'],
      tooltip: {
        trigger: 'axis',
      },
      grid: {
        left: 24,
        right: 12,
        top: 24,
        bottom: 18,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dashboard?.statusStats?.map((item) => item.name) || [],
        axisLine: {
          lineStyle: {
            color: '#d8ded8',
          },
        },
        axisLabel: {
          color: '#55606f',
        },
      },
      yAxis: {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#ecefea',
          },
        },
        axisLabel: {
          color: '#55606f',
        },
      },
      series: [
        {
          type: 'bar',
          barWidth: 36,
          data: dashboard?.statusStats?.map((item) => item.value) || [],
          itemStyle: {
            borderRadius: [12, 12, 0, 0],
          },
        },
      ],
    };
  }, [dashboard?.statusStats]);

  const trendChartOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#c9984b'],
      tooltip: {
        trigger: 'axis',
      },
      grid: {
        left: 24,
        right: 20,
        top: 24,
        bottom: 24,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dashboard?.monthlyPurchaseStats?.map((item) => item.name) || [],
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: '#d8ded8',
          },
        },
        axisLabel: {
          color: '#55606f',
        },
      },
      yAxis: {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#ecefea',
          },
        },
        axisLabel: {
          color: '#55606f',
        },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: dashboard?.monthlyPurchaseStats?.map((item) => item.value) || [],
          symbolSize: 10,
          lineStyle: {
            width: 4,
          },
          areaStyle: {
            color: 'rgba(201, 152, 75, 0.16)',
          },
        },
      ],
    };
  }, [dashboard?.monthlyPurchaseStats]);

  const borrowFlowOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#0f766e', '#1f2937', '#c9984b', '#7c8c87'],
      tooltip: {
        trigger: 'axis',
      },
      grid: {
        left: 24,
        right: 12,
        top: 24,
        bottom: 18,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#ecefea',
          },
        },
        axisLabel: {
          color: '#55606f',
        },
      },
      yAxis: {
        type: 'category',
        data: borrowFlowStats.map((item) => item.name),
        axisLabel: {
          color: '#55606f',
        },
      },
      series: [
        {
          type: 'bar',
          data: borrowFlowStats.map((item) => item.value),
          barWidth: 22,
          itemStyle: {
            borderRadius: 999,
          },
        },
      ],
    };
  }, [borrowFlowStats]);

  return (
    <WorkspacePage
      eyebrow="Analytics Studio"
      title="资产统计分析"
      description="这一版统计页从轻量展示升级成更完整的可视化看板，用更克制但更有质感的图表风格来承接答辩和展示场景。"
      aside={{
        title: '核心洞察',
        value: topAssetType?.name || '暂无数据',
        meta: topAssetType ? `当前占比最高的资产类型，共 ${topAssetType.value} 台。` : '等待系统生成图表数据。',
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="资产总量" value={dashboard?.totalAssets || 0} helper="全量资产记录" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="闲置资产" value={dashboard?.idleAssets || 0} helper="可再次调配" tone="accent" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="维修中" value={dashboard?.repairingAssets || 0} helper="处于锁定状态" tone="warm" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard label="已报废" value={dashboard?.scrappedAssets || 0} helper="退出使用资产" />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <WorkspacePanel title="资产类型分布" loading={loading}>
            {dashboard?.typeStats?.length ? (
              <WorkspaceChart option={typeChartOption} />
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={12}>
          <WorkspacePanel title="资产状态结构" loading={loading}>
            {dashboard?.statusStats?.length ? (
              <WorkspaceChart option={statusChartOption} />
            ) : (
              <Empty description="暂无统计数据" />
            )}
          </WorkspacePanel>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <WorkspacePanel title="最近 6 个月采购趋势" loading={loading}>
            {dashboard?.monthlyPurchaseStats?.length ? (
              <WorkspaceChart option={trendChartOption} />
            ) : (
              <Empty description="暂无趋势数据" />
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={10}>
          <WorkspacePanel title="借用流程结构" loading={loading}>
            <WorkspaceChart option={borrowFlowOption} />
          </WorkspacePanel>
        </Col>
      </Row>

      <WorkspacePanel title="统计明细" className="workspace-table-panel" loading={loading}>
        <Table
          className="workspace-data-table"
          rowKey="name"
          pagination={false}
          columns={[
            { title: '分类', dataIndex: 'name' },
            { title: '数量', dataIndex: 'value', width: 100 },
          ]}
          dataSource={dashboard?.typeStats || []}
          locale={{ emptyText: <Empty description="暂无统计明细" /> }}
        />
      </WorkspacePanel>
    </WorkspacePage>
  );
};

export default AssetChartsStudio;
