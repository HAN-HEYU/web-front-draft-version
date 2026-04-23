import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import WorkspaceChart from '@/components/WorkspaceSurface/WorkspaceChart';
import { getBorrowStatusLabel, useAppLocale } from '@/i18n/common';
import { getDashboardSummary } from '@/services/api/assetWorkspace';
import { Col, Empty, Row, Table } from 'antd';
import type { EChartsOption } from 'echarts';
import React, { useEffect, useMemo, useState } from 'react';

const copyMap = {
  'zh-CN': {
    eyebrow: '分析看板',
    title: '资产统计分析',
    description:
      '这一版统计页从轻量展示升级成更完整的可视化看板，用更克制但更有质感的图表风格来承接答辩和展示场景。',
    asideTitle: '核心洞察',
    asideMeta: '当前占比最高的资产类型',
    noData: '暂无统计数据',
    totalAssets: '资产总量',
    totalAssetsHelp: '全量资产记录',
    idleAssets: '闲置资产',
    idleAssetsHelp: '可再次调配',
    repairingAssets: '维修中',
    repairingAssetsHelp: '处于锁定状态',
    scrappedAssets: '已报废',
    scrappedAssetsHelp: '退出使用资产',
    typeDistribution: '资产类型分布',
    statusStructure: '资产状态结构',
    purchaseTrend: '最近 6 个月采购趋势',
    borrowFlow: '借用流程结构',
    details: '统计明细',
    detailCategory: '分类',
    detailCount: '数量',
    noTrend: '暂无趋势数据',
  },
  'zh-TW': {
    eyebrow: '分析看板',
    title: '資產統計分析',
    description:
      '這一版統計頁將原本的輕量展示升級成更完整的視覺化看板，以更克制但更有質感的圖表風格承接展示場景。',
    asideTitle: '核心洞察',
    asideMeta: '目前占比最高的資產類型',
    noData: '暫無統計資料',
    totalAssets: '資產總量',
    totalAssetsHelp: '全量資產記錄',
    idleAssets: '閒置資產',
    idleAssetsHelp: '可再次調配',
    repairingAssets: '維修中',
    repairingAssetsHelp: '處於鎖定狀態',
    scrappedAssets: '已報廢',
    scrappedAssetsHelp: '退出使用資產',
    typeDistribution: '資產類型分布',
    statusStructure: '資產狀態結構',
    purchaseTrend: '最近 6 個月採購趨勢',
    borrowFlow: '借用流程結構',
    details: '統計明細',
    detailCategory: '分類',
    detailCount: '數量',
    noTrend: '暫無趨勢資料',
  },
  'en-US': {
    eyebrow: 'Analytics Studio',
    title: 'Asset Analytics',
    description:
      'This version upgrades the analytics page from a lightweight summary into a fuller visual dashboard with cleaner charts for demos and reviews.',
    asideTitle: 'Key Insight',
    asideMeta: 'Top asset type by current share',
    noData: 'No analytics data',
    totalAssets: 'Total Assets',
    totalAssetsHelp: 'All asset records',
    idleAssets: 'Idle Assets',
    idleAssetsHelp: 'Available for reassignment',
    repairingAssets: 'Under Repair',
    repairingAssetsHelp: 'Currently locked',
    scrappedAssets: 'Scrapped',
    scrappedAssetsHelp: 'Retired assets',
    typeDistribution: 'Asset Type Distribution',
    statusStructure: 'Asset Status Structure',
    purchaseTrend: 'Purchase Trend in the Last 6 Months',
    borrowFlow: 'Borrow Workflow Breakdown',
    details: 'Detailed Statistics',
    detailCategory: 'Category',
    detailCount: 'Count',
    noTrend: 'No trend data',
  },
  'ja-JP': {
    eyebrow: '分析ダッシュボード',
    title: '資産分析',
    description:
      'この分析ページでは、軽量な統計表示をより完成度の高い可視化ダッシュボードへ拡張し、発表やレビューで見せやすい構成にしています。',
    asideTitle: '主要インサイト',
    asideMeta: '現在最も構成比が高い資産タイプ',
    noData: '統計データがありません',
    totalAssets: '総資産数',
    totalAssetsHelp: '全資産レコード',
    idleAssets: '待機中資産',
    idleAssetsHelp: '再配分可能',
    repairingAssets: '修理中',
    repairingAssetsHelp: '現在ロック中',
    scrappedAssets: '廃棄済み',
    scrappedAssetsHelp: '使用終了資産',
    typeDistribution: '資産タイプ分布',
    statusStructure: '資産状態構成',
    purchaseTrend: '直近 6 か月の購入推移',
    borrowFlow: '貸出フロー構成',
    details: '統計明細',
    detailCategory: '分類',
    detailCount: '数量',
    noTrend: '推移データがありません',
  },
} as const;

const AssetChartsStudio: React.FC = () => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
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
    { name: getBorrowStatusLabel('pending', locale), value: dashboard?.borrowPending || 0 },
    { name: getBorrowStatusLabel('approved', locale), value: dashboard?.borrowApproved || 0 },
    { name: getBorrowStatusLabel('rejected', locale), value: dashboard?.borrowRejected || 0 },
    { name: getBorrowStatusLabel('returned', locale), value: dashboard?.borrowReturned || 0 },
  ];

  const typeChartOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#0f766e', '#c9984b', '#1f2937', '#76a99c', '#d5b57b', '#7c8c87'],
      tooltip: { trigger: 'item' },
      legend: {
        bottom: 0,
        textStyle: { color: '#55606f' },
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
      tooltip: { trigger: 'axis' },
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
        axisLine: { lineStyle: { color: '#d8ded8' } },
        axisLabel: { color: '#55606f' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#ecefea' } },
        axisLabel: { color: '#55606f' },
      },
      series: [
        {
          type: 'bar',
          barWidth: 36,
          data: dashboard?.statusStats?.map((item) => item.value) || [],
          itemStyle: { borderRadius: [12, 12, 0, 0] },
        },
      ],
    };
  }, [dashboard?.statusStats]);

  const trendChartOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#c9984b'],
      tooltip: { trigger: 'axis' },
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
        axisLine: { lineStyle: { color: '#d8ded8' } },
        axisLabel: { color: '#55606f' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#ecefea' } },
        axisLabel: { color: '#55606f' },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: dashboard?.monthlyPurchaseStats?.map((item) => item.value) || [],
          symbolSize: 10,
          lineStyle: { width: 4 },
          areaStyle: { color: 'rgba(201, 152, 75, 0.16)' },
        },
      ],
    };
  }, [dashboard?.monthlyPurchaseStats]);

  const borrowFlowOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#0f766e', '#1f2937', '#c9984b', '#7c8c87'],
      tooltip: { trigger: 'axis' },
      grid: {
        left: 24,
        right: 12,
        top: 24,
        bottom: 18,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#ecefea' } },
        axisLabel: { color: '#55606f' },
      },
      yAxis: {
        type: 'category',
        data: borrowFlowStats.map((item) => item.name),
        axisLabel: { color: '#55606f' },
      },
      series: [
        {
          type: 'bar',
          data: borrowFlowStats.map((item) => item.value),
          barWidth: 22,
          itemStyle: { borderRadius: 999 },
        },
      ],
    };
  }, [borrowFlowStats]);

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      aside={{
        title: copy.asideTitle,
        value: topAssetType?.name || copy.noData,
        meta: topAssetType ? `${copy.asideMeta}: ${topAssetType.value}` : copy.noData,
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.totalAssets}
            value={dashboard?.totalAssets || 0}
            helper={copy.totalAssetsHelp}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.idleAssets}
            value={dashboard?.idleAssets || 0}
            helper={copy.idleAssetsHelp}
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.repairingAssets}
            value={dashboard?.repairingAssets || 0}
            helper={copy.repairingAssetsHelp}
            tone="warm"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={copy.scrappedAssets}
            value={dashboard?.scrappedAssets || 0}
            helper={copy.scrappedAssetsHelp}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <WorkspacePanel title={copy.typeDistribution} loading={loading}>
            {dashboard?.typeStats?.length ? (
              <WorkspaceChart option={typeChartOption} />
            ) : (
              <Empty description={copy.noData} />
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={12}>
          <WorkspacePanel title={copy.statusStructure} loading={loading}>
            {dashboard?.statusStats?.length ? (
              <WorkspaceChart option={statusChartOption} />
            ) : (
              <Empty description={copy.noData} />
            )}
          </WorkspacePanel>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <WorkspacePanel title={copy.purchaseTrend} loading={loading}>
            {dashboard?.monthlyPurchaseStats?.length ? (
              <WorkspaceChart option={trendChartOption} />
            ) : (
              <Empty description={copy.noTrend} />
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={10}>
          <WorkspacePanel title={copy.borrowFlow} loading={loading}>
            <WorkspaceChart option={borrowFlowOption} />
          </WorkspacePanel>
        </Col>
      </Row>

      <WorkspacePanel title={copy.details} className="workspace-table-panel" loading={loading}>
        <Table
          className="workspace-data-table"
          rowKey="name"
          pagination={false}
          columns={[
            { title: copy.detailCategory, dataIndex: 'name' },
            { title: copy.detailCount, dataIndex: 'value', width: 100 },
          ]}
          dataSource={dashboard?.typeStats || []}
          locale={{ emptyText: <Empty description={copy.noData} /> }}
        />
      </WorkspacePanel>
    </WorkspacePage>
  );
};

export default AssetChartsStudio;
