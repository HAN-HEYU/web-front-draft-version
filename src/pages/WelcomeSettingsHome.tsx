import { APP_LOCALE_OPTIONS } from '@/constants/locales';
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
import {
  ApartmentOutlined,
  ArrowRightOutlined,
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
  Card,
  Col,
  Form,
  Input,
  List,
  message,
  Modal,
  Progress,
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

localeOptions.splice(0, localeOptions.length, ...APP_LOCALE_OPTIONS);

const WelcomeSettingsHome: React.FC = () => {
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
                首页工作台
              </Tag>
              <div>
                <Typography.Title level={1} style={{ margin: 0, fontSize: 34, lineHeight: 1.2 }}>
                  欢迎回来，{displayName}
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
                  首页现在支持直接维护个人昵称、头像、联系方式和语言设置。保存后顶部信息会同步更新。
                </Typography.Paragraph>
              </div>
              <Space wrap>
                <Button
                  type="primary"
                  style={{ borderRadius: 999, height: 42, paddingInline: 18 }}
                  onClick={openSettings}
                >
                  打开个人设置
                </Button>
                <Button
                  style={{ borderRadius: 999, height: 42, paddingInline: 18 }}
                  onClick={() => history.push(isAdmin ? '/base/asset' : '/base/borrow')}
                >
                  {isAdmin ? '进入资产台账' : '查看借用申请'}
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
          <Card loading={loading} title="个人设置" style={cardStyle}>
            <div style={{ display: 'grid', gap: 18 }}>
              <Space size={16} align="start">
                <Avatar
                  size={72}
                  src={currentToken?.avatar?.trim() || undefined}
                  icon={!currentToken?.avatar?.trim() ? <UserOutlined /> : undefined}
                />
                <div style={{ minWidth: 0 }}>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {displayName}
                  </Typography.Title>
                  <Typography.Paragraph
                    style={{ marginTop: 8, marginBottom: 0, color: 'rgba(15, 23, 42, 0.66)' }}
                  >
                    {currentToken?.role === 'admin' ? '管理员' : '普通用户'}
                  </Typography.Paragraph>
                  <Tag style={{ marginTop: 10 }} color="blue">
                    {localeOptions.find((item) => item.value === (currentToken?.locale || 'zh-CN'))
                      ?.label || '简体中文'}
                  </Tag>
                </div>
              </Space>

              <div style={{ display: 'grid', gap: 10, color: 'rgba(15, 23, 42, 0.72)' }}>
                <Space>
                  <MailOutlined />
                  <span>{currentToken?.email || '未填写邮箱'}</span>
                </Space>
                <Space>
                  <PhoneOutlined />
                  <span>{currentToken?.phone || '未填写手机号'}</span>
                </Space>
                <Space>
                  <GlobalOutlined />
                  <span>
                    {localeOptions.find((item) => item.value === (currentToken?.locale || 'zh-CN'))
                      ?.label || '简体中文'}
                  </span>
                </Space>
              </div>

              <Button type="primary" icon={<EditOutlined />} onClick={openSettings}>
                编辑个人设置
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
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
                <div>当前语言：{currentToken?.locale || 'zh-CN'}</div>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} xl={8}>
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
        <Col xs={24} xl={8}>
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
    </div>
  );
};

export default WelcomeSettingsHome;
