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
import { updateCurrentUserProfile } from '@/services/api/authentication';
import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import {
  ApartmentOutlined,
  EditOutlined,
  FundOutlined,
  GlobalOutlined,
  LaptopOutlined,
  MailOutlined,
  PhoneOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { history, setLocale, useAccess, useModel } from '@umijs/max';
import {
  Avatar,
  Button,
  Col,
  Form,
  Input,
  Modal,
  Progress,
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
    desc: '提交报修并跟踪处理结果',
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

const localeOptions = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' },
];

const WelcomeLuxuryHome: React.FC = () => {
  const access = useAccess();
  const { initialState, setInitialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const isAdmin = access.isAdmin;

  const [form] = Form.useForm();
  const avatarPreview = Form.useWatch('avatar', form);
  const normalizedAvatarPreview = avatarPreview?.trim();
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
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

        const normalizedUserName = (currentToken?.userName || '').toLowerCase();
        setMyBorrows(
          borrowList.filter((item) => item.applicant.toLowerCase() === normalizedUserName),
        );
        setMyRepairs(
          repairList.filter((item) => item.applicant.toLowerCase() === normalizedUserName),
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentToken?.userName]);

  const displayName = currentToken?.nickName || currentToken?.userName || '用户';
  const currentLocaleLabel =
    localeOptions.find((item) => item.value === (currentToken?.locale || 'zh-CN'))?.label ||
    '简体中文';
  const myBorrowPending = myBorrows.filter((item) => item.status === 'pending').length;
  const myRepairPending = myRepairs.filter((item) => item.status === 'pending').length;
  const myRepairResolved = myRepairs.filter((item) => item.status === 'resolved').length;
  const repairCompletion = dashboard
    ? dashboard.repairPending + dashboard.repairResolved
      ? Math.round(
          (dashboard.repairResolved / (dashboard.repairPending + dashboard.repairResolved)) * 100,
        )
      : 0
    : 0;
  const profileCompletion = Math.round(
    ([
      currentToken?.nickName,
      currentToken?.avatar,
      currentToken?.email,
      currentToken?.phone,
      currentToken?.department,
    ].filter((item) => item && `${item}`.trim()).length /
      5) *
      100,
  );

  const quickEntries = useMemo(() => {
    return quickEntryConfig.filter((item) => {
      if (item.key === 'asset' || item.key === 'charts') {
        return isAdmin;
      }
      return true;
    });
  }, [isAdmin]);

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

  const openSettings = () => {
    form.setFieldsValue({
      nickName: currentToken?.nickName || currentToken?.userName || '',
      avatar: currentToken?.avatar?.trim() || '',
      email: currentToken?.email || '',
      phone: currentToken?.phone || '',
      department: currentToken?.department || '',
      locale: currentToken?.locale || 'zh-CN',
    });
    setSettingsOpen(true);
  };

  const handleSaveSettings = async () => {
    const values = await form.validateFields();
    const nextToken = await updateCurrentUserProfile(values);
    if (!nextToken) {
      message.error('当前登录信息不存在，请重新登录');
      return;
    }

    setInitialState((state) => ({
      ...state,
      currentToken: nextToken,
    }));

    if (values.locale && values.locale !== currentToken?.locale) {
      setLocale(values.locale, false);
    }

    setSettingsOpen(false);
    message.success('个人设置已保存');
  };

  return (
    <WorkspacePage
      eyebrow="Signature Console"
      title={`欢迎回来，${displayName}`}
      description={
        isAdmin
          ? '这里聚合了今天最值得优先处理的资产信号、借用待办和维修进度。整体视觉采用轻奢化工作台风格，让信息更集中、操作更克制。'
          : '这里优先展示你的借用与报修进度，再把个人设置收拢成一个更轻量的档案面板，减少页面干扰，让常用操作更快直达。'
      }
      actions={
        <>
          <Button type="primary" size="large" onClick={openSettings}>
            编辑个人设置
          </Button>
          <Button
            size="large"
            onClick={() => history.push(isAdmin ? '/base/asset' : '/base/borrow')}
          >
            {isAdmin ? '进入资产台账' : '查看借用申请'}
          </Button>
        </>
      }
      aside={{
        title: '档案完整度',
        value: `${profileCompletion}%`,
        meta: (
          <>
            当前角色：{currentToken?.role === 'admin' ? '管理员' : '普通用户'}
            <br />
            界面语言：{currentLocaleLabel}
          </>
        ),
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? '闲置资产' : '我的借用申请'}
            value={isAdmin ? dashboard?.idleAssets || 0 : myBorrows.length}
            helper={isAdmin ? '当前可调配库存' : '含待审与已完成记录'}
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? '使用中资产' : '借用待审核'}
            value={isAdmin ? dashboard?.inUseAssets || 0 : myBorrowPending}
            helper={isAdmin ? '已分配到业务部门' : '等待管理员处理'}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? '维修中资产' : '我的维修申请'}
            value={isAdmin ? dashboard?.repairingAssets || 0 : myRepairs.length}
            helper={isAdmin ? '已被锁定的故障设备' : '全部维修工单'}
            tone="warm"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? '维修完成率' : '已修复'}
            value={isAdmin ? `${repairCompletion}%` : myRepairResolved}
            helper={isAdmin ? '当前工单闭环情况' : '已完成的维修记录'}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <WorkspacePanel title="快捷入口" loading={loading}>
            <div className="workspace-quick-grid">
              {quickEntries.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="workspace-quick-card"
                  onClick={() => history.push(item.path)}
                >
                  <div className="workspace-quick-card-icon">{item.icon}</div>
                  <div className="workspace-quick-card-title">{item.title}</div>
                  <div className="workspace-quick-card-desc">{item.desc}</div>
                </button>
              ))}
            </div>
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={9}>
          <WorkspacePanel title="个人档案" loading={loading}>
            <div style={{ display: 'grid', gap: 20 }}>
              <Space size={16} align="start">
                <Avatar
                  size={76}
                  src={currentToken?.avatar?.trim() || undefined}
                  icon={!currentToken?.avatar?.trim() ? <UserOutlined /> : undefined}
                />
                <div style={{ minWidth: 0 }}>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {displayName}
                  </Typography.Title>
                  <Typography.Paragraph
                    style={{ marginTop: 8, marginBottom: 0, color: 'rgba(15, 23, 42, 0.64)' }}
                  >
                    {currentToken?.role === 'admin' ? '管理员' : '普通用户'}
                  </Typography.Paragraph>
                  <Tag style={{ marginTop: 10 }} color="blue">
                    {currentLocaleLabel}
                  </Tag>
                </div>
              </Space>

              <div className="workspace-profile-meta">
                <div className="workspace-profile-meta-item">
                  <MailOutlined />
                  <span>{currentToken?.email || '未填写邮箱'}</span>
                </div>
                <div className="workspace-profile-meta-item">
                  <PhoneOutlined />
                  <span>{currentToken?.phone || '未填写手机号'}</span>
                </div>
                <div className="workspace-profile-meta-item">
                  <GlobalOutlined />
                  <span>{currentToken?.department || '未填写部门'}</span>
                </div>
              </div>

              <Button type="primary" icon={<EditOutlined />} onClick={openSettings}>
                打开资料设置
              </Button>
            </div>
          </WorkspacePanel>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <WorkspacePanel title={isAdmin ? '流程总览' : '我的流程状态'} loading={loading}>
            {isAdmin ? (
              <div style={{ display: 'grid', gap: 18 }}>
                <Progress
                  type="dashboard"
                  percent={repairCompletion}
                  strokeColor="#0f766e"
                  trailColor="#e7efe9"
                />
                <div className="workspace-status-list">
                  <div className="workspace-status-row">
                    <span>待处理工单</span>
                    <strong>{dashboard?.repairPending || 0}</strong>
                  </div>
                  <div className="workspace-status-row">
                    <span>已修复工单</span>
                    <strong>{dashboard?.repairResolved || 0}</strong>
                  </div>
                  <div className="workspace-status-row">
                    <span>已归还借用</span>
                    <strong>{dashboard?.borrowReturned || 0}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="workspace-status-list">
                <div className="workspace-status-row">
                  <span>借用待审核</span>
                  <strong>{myBorrowPending}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>维修待处理</span>
                  <strong>{myRepairPending}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>维修已修复</span>
                  <strong>{myRepairResolved}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>当前语言</span>
                  <strong>{currentLocaleLabel}</strong>
                </div>
              </div>
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={8}>
          <WorkspacePanel
            title={isAdmin ? '最近借用申请' : '我的借用记录'}
            loading={loading}
            className="workspace-table-panel"
          >
            <Table
              className="workspace-mini-table"
              rowKey="id"
              columns={borrowColumns}
              dataSource={isAdmin ? dashboard?.latestBorrows || [] : myBorrows.slice(0, 5)}
              pagination={false}
            />
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={8}>
          <WorkspacePanel
            title={isAdmin ? '最近维修记录' : '我的维修记录'}
            loading={loading}
            className="workspace-table-panel"
          >
            <Table
              className="workspace-mini-table"
              rowKey="id"
              columns={repairColumns}
              dataSource={isAdmin ? dashboard?.latestRepairs || [] : myRepairs.slice(0, 5)}
              pagination={false}
            />
          </WorkspacePanel>
        </Col>
      </Row>

      <Modal
        title="个人设置"
        open={settingsOpen}
        onOk={handleSaveSettings}
        onCancel={() => setSettingsOpen(false)}
        width={720}
        destroyOnClose
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="avatar" label="头像链接">
                <Input placeholder="请输入头像图片 URL" />
              </Form.Item>
            </Col>
            <Col xs={24} md={16}>
              <div
                style={{
                  height: '100%',
                  minHeight: 96,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 16px',
                  borderRadius: 18,
                  background: '#f8fafc',
                  marginTop: 29,
                }}
              >
                <Avatar
                  size={64}
                  src={normalizedAvatarPreview || undefined}
                  icon={!normalizedAvatarPreview ? <UserOutlined /> : undefined}
                />
                <Typography.Text type="secondary">
                  支持使用图片链接作为头像，留空则显示默认头像。
                </Typography.Text>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="nickName"
                label="个人昵称"
                rules={[{ required: true, message: '请输入个人昵称' }]}
              >
                <Input placeholder="请输入昵称" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="locale"
                label="界面语言"
                rules={[{ required: true, message: '请选择语言' }]}
              >
                <Select options={localeOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="邮箱">
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="phone" label="手机号">
                <Input placeholder="请输入手机号" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="department" label="部门">
                <Input placeholder="请输入部门信息" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default WelcomeLuxuryHome;
