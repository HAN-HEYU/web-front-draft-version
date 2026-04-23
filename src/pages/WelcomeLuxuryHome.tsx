import { WorkspaceMetricCard, WorkspacePage, WorkspacePanel } from '@/components/WorkspaceSurface';
import {
  APP_LOCALE_OPTIONS,
  getLocaleLabel,
  resolveAppLocale,
  type AppLocale,
} from '@/constants/locales';
import {
  getDashboardSummary,
  listBorrowRequests,
  listRepairRequests,
  type BorrowRecord,
  type BorrowStatus,
  type DashboardSummary,
  type RepairRecord,
  type RepairStatus,
} from '@/services/api/assetWorkspace';
import { updateCurrentUserProfile } from '@/services/api/authentication';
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
import { history, setLocale, useAccess, useIntl, useModel } from '@umijs/max';
import {
  Avatar,
  Button,
  Col,
  Form,
  Input,
  message,
  Modal,
  Progress,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';

type QuickEntryKey = 'asset' | 'borrow' | 'repair' | 'charts';

type QuickEntryConfig = {
  key: QuickEntryKey;
  path: string;
  icon: React.ReactNode;
};

type WelcomeCopy = {
  eyebrow: string;
  welcomeBack: string;
  adminDescription: string;
  userDescription: string;
  editProfile: string;
  adminPrimaryAction: string;
  userPrimaryAction: string;
  profileCompletion: string;
  currentRole: string;
  interfaceLanguage: string;
  adminRole: string;
  userRole: string;
  metrics: {
    adminIdleAssets: string;
    adminIdleAssetsHelp: string;
    adminInUseAssets: string;
    adminInUseAssetsHelp: string;
    adminRepairingAssets: string;
    adminRepairingAssetsHelp: string;
    adminRepairCompletion: string;
    adminRepairCompletionHelp: string;
    userBorrowCount: string;
    userBorrowCountHelp: string;
    userBorrowPending: string;
    userBorrowPendingHelp: string;
    userRepairCount: string;
    userRepairCountHelp: string;
    userRepairResolved: string;
    userRepairResolvedHelp: string;
  };
  quickAccess: string;
  profileCard: string;
  openProfileSettings: string;
  notProvidedEmail: string;
  notProvidedPhone: string;
  notProvidedDepartment: string;
  processOverviewAdmin: string;
  processOverviewUser: string;
  pendingRepairs: string;
  resolvedRepairs: string;
  returnedBorrows: string;
  pendingBorrows: string;
  currentLanguage: string;
  recentBorrowsAdmin: string;
  recentBorrowsUser: string;
  recentRepairsAdmin: string;
  recentRepairsUser: string;
  tableAsset: string;
  tableStatus: string;
  modalTitle: string;
  avatarLabel: string;
  avatarPlaceholder: string;
  avatarHelp: string;
  nicknameLabel: string;
  nicknameRequired: string;
  nicknamePlaceholder: string;
  localeLabel: string;
  localeRequired: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  departmentLabel: string;
  departmentPlaceholder: string;
  saveSuccess: string;
  saveError: string;
  fallbackUserName: string;
  quickEntries: Record<QuickEntryKey, { title: string; desc: string }>;
};

const quickEntryConfig: QuickEntryConfig[] = [
  {
    key: 'asset',
    path: '/base/asset',
    icon: <LaptopOutlined />,
  },
  {
    key: 'borrow',
    path: '/base/borrow',
    icon: <ApartmentOutlined />,
  },
  {
    key: 'repair',
    path: '/base/repair',
    icon: <ToolOutlined />,
  },
  {
    key: 'charts',
    path: '/base/charts',
    icon: <FundOutlined />,
  },
];

const localeOptions = APP_LOCALE_OPTIONS;

const borrowStatusText: Record<AppLocale, Record<BorrowStatus, string>> = {
  'zh-CN': {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    returned: '已归还',
  },
  'zh-TW': {
    pending: '待審核',
    approved: '已通過',
    rejected: '已拒絕',
    returned: '已歸還',
  },
  'en-US': {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    returned: 'Returned',
  },
  'ja-JP': {
    pending: '承認待ち',
    approved: '承認済み',
    rejected: '却下',
    returned: '返却済み',
  },
};

const repairStatusText: Record<AppLocale, Record<RepairStatus, string>> = {
  'zh-CN': {
    pending: '待处理',
    resolved: '已修复',
  },
  'zh-TW': {
    pending: '待處理',
    resolved: '已修復',
  },
  'en-US': {
    pending: 'Pending',
    resolved: 'Resolved',
  },
  'ja-JP': {
    pending: '対応待ち',
    resolved: '解決済み',
  },
};

const welcomeCopy: Record<AppLocale, WelcomeCopy> = {
  'zh-CN': {
    eyebrow: '工作台首页',
    welcomeBack: '欢迎回来，',
    adminDescription:
      '这里汇总了今天最值得优先处理的资产信号、借用待办和维修进度，让管理员能更快进入处理状态。',
    userDescription:
      '这里优先展示你的借用与报修进度，并把个人设置收拢在一个更轻量的档案面板里，方便快速操作。',
    editProfile: '编辑个人设置',
    adminPrimaryAction: '进入资产台账',
    userPrimaryAction: '查看借用申请',
    profileCompletion: '档案完整度',
    currentRole: '当前角色',
    interfaceLanguage: '界面语言',
    adminRole: '管理员',
    userRole: '普通用户',
    metrics: {
      adminIdleAssets: '维修中资产',
      adminIdleAssetsHelp: '当前处于维修流程中的设备',
      adminInUseAssets: '使用中资产',
      adminInUseAssetsHelp: '已分配到业务部门',
      adminRepairingAssets: '闲置资产',
      adminRepairingAssetsHelp: '当前可调配库存',
      adminRepairCompletion: '维修完成率',
      adminRepairCompletionHelp: '当前工单闭环情况',
      userBorrowCount: '我的借用申请',
      userBorrowCountHelp: '包含待审与已完成记录',
      userBorrowPending: '借用待审核',
      userBorrowPendingHelp: '等待管理员处理',
      userRepairCount: '我的维修申请',
      userRepairCountHelp: '全部维修工单',
      userRepairResolved: '已修复',
      userRepairResolvedHelp: '已完成的维修记录',
    },
    quickAccess: '快捷入口',
    profileCard: '个人档案',
    openProfileSettings: '打开资料设置',
    notProvidedEmail: '未填写邮箱',
    notProvidedPhone: '未填写手机号',
    notProvidedDepartment: '未填写部门',
    processOverviewAdmin: '流程总览',
    processOverviewUser: '我的流程状态',
    pendingRepairs: '待处理工单',
    resolvedRepairs: '已修复工单',
    returnedBorrows: '已归还借用',
    pendingBorrows: '借用待审核',
    currentLanguage: '当前语言',
    recentBorrowsAdmin: '最近借用申请',
    recentBorrowsUser: '我的借用记录',
    recentRepairsAdmin: '最近维修记录',
    recentRepairsUser: '我的维修记录',
    tableAsset: '资产',
    tableStatus: '状态',
    modalTitle: '个人设置',
    avatarLabel: '头像链接',
    avatarPlaceholder: '请输入头像图片 URL',
    avatarHelp: '支持使用图片链接作为头像，留空则显示默认头像。',
    nicknameLabel: '个人昵称',
    nicknameRequired: '请输入个人昵称',
    nicknamePlaceholder: '请输入昵称',
    localeLabel: '界面语言',
    localeRequired: '请选择语言',
    emailLabel: '邮箱',
    emailPlaceholder: '请输入邮箱',
    phoneLabel: '手机号',
    phonePlaceholder: '请输入手机号',
    departmentLabel: '部门',
    departmentPlaceholder: '请输入部门信息',
    saveSuccess: '个人设置已保存',
    saveError: '当前登录信息不存在，请重新登录',
    fallbackUserName: '用户',
    quickEntries: {
      asset: {
        title: '资产台账',
        desc: '登记、维护和筛选全部资产信息',
      },
      borrow: {
        title: '借用申请',
        desc: '提交借用并查看审批进度',
      },
      repair: {
        title: '维修申请',
        desc: '提交报修并跟踪处理结果',
      },
      charts: {
        title: '统计分析',
        desc: '查看资产结构和趋势',
      },
    },
  },
  'zh-TW': {
    eyebrow: '工作台首頁',
    welcomeBack: '歡迎回來，',
    adminDescription:
      '這裡彙總了今天最值得優先處理的資產訊號、借用待辦與維修進度，讓管理員能更快進入處理狀態。',
    userDescription:
      '這裡優先展示你的借用與報修進度，並把個人設定收攏在更輕量的檔案面板中，方便快速操作。',
    editProfile: '編輯個人設定',
    adminPrimaryAction: '進入資產台帳',
    userPrimaryAction: '查看借用申請',
    profileCompletion: '檔案完整度',
    currentRole: '目前角色',
    interfaceLanguage: '介面語言',
    adminRole: '管理員',
    userRole: '一般使用者',
    metrics: {
      adminIdleAssets: '維修中資產',
      adminIdleAssetsHelp: '目前處於維修流程中的設備',
      adminInUseAssets: '使用中資產',
      adminInUseAssetsHelp: '已分配到業務部門',
      adminRepairingAssets: '閒置資產',
      adminRepairingAssetsHelp: '目前可調配庫存',
      adminRepairCompletion: '維修完成率',
      adminRepairCompletionHelp: '目前工單閉環情況',
      userBorrowCount: '我的借用申請',
      userBorrowCountHelp: '包含待審與已完成紀錄',
      userBorrowPending: '借用待審核',
      userBorrowPendingHelp: '等待管理員處理',
      userRepairCount: '我的維修申請',
      userRepairCountHelp: '全部維修工單',
      userRepairResolved: '已修復',
      userRepairResolvedHelp: '已完成的維修紀錄',
    },
    quickAccess: '快捷入口',
    profileCard: '個人檔案',
    openProfileSettings: '打開資料設定',
    notProvidedEmail: '未填寫信箱',
    notProvidedPhone: '未填寫手機號',
    notProvidedDepartment: '未填寫部門',
    processOverviewAdmin: '流程總覽',
    processOverviewUser: '我的流程狀態',
    pendingRepairs: '待處理工單',
    resolvedRepairs: '已修復工單',
    returnedBorrows: '已歸還借用',
    pendingBorrows: '借用待審核',
    currentLanguage: '目前語言',
    recentBorrowsAdmin: '最近借用申請',
    recentBorrowsUser: '我的借用紀錄',
    recentRepairsAdmin: '最近維修紀錄',
    recentRepairsUser: '我的維修紀錄',
    tableAsset: '資產',
    tableStatus: '狀態',
    modalTitle: '個人設定',
    avatarLabel: '頭像連結',
    avatarPlaceholder: '請輸入頭像圖片 URL',
    avatarHelp: '支援使用圖片連結作為頭像，留空則顯示預設頭像。',
    nicknameLabel: '個人暱稱',
    nicknameRequired: '請輸入個人暱稱',
    nicknamePlaceholder: '請輸入暱稱',
    localeLabel: '介面語言',
    localeRequired: '請選擇語言',
    emailLabel: '信箱',
    emailPlaceholder: '請輸入信箱',
    phoneLabel: '手機號',
    phonePlaceholder: '請輸入手機號',
    departmentLabel: '部門',
    departmentPlaceholder: '請輸入部門資訊',
    saveSuccess: '個人設定已儲存',
    saveError: '目前登入資訊不存在，請重新登入',
    fallbackUserName: '使用者',
    quickEntries: {
      asset: {
        title: '資產台帳',
        desc: '登記、維護與篩選全部資產資訊',
      },
      borrow: {
        title: '借用申請',
        desc: '提交借用並查看審批進度',
      },
      repair: {
        title: '維修申請',
        desc: '提交報修並追蹤處理結果',
      },
      charts: {
        title: '統計分析',
        desc: '查看資產結構與趨勢',
      },
    },
  },
  'en-US': {
    eyebrow: 'Workspace Home',
    welcomeBack: 'Welcome back, ',
    adminDescription:
      'This dashboard brings today’s most important asset signals, borrowing tasks, and repair progress into one place so admins can act faster.',
    userDescription:
      'This page highlights your borrow and repair progress first, while keeping profile settings in a lighter card for quicker updates.',
    editProfile: 'Edit Profile',
    adminPrimaryAction: 'Open Asset Ledger',
    userPrimaryAction: 'View Borrow Requests',
    profileCompletion: 'Profile Completion',
    currentRole: 'Current Role',
    interfaceLanguage: 'Interface Language',
    adminRole: 'Administrator',
    userRole: 'User',
    metrics: {
      adminIdleAssets: 'Assets in Repair',
      adminIdleAssetsHelp: 'Devices currently in repair flow',
      adminInUseAssets: 'Assets in Use',
      adminInUseAssetsHelp: 'Already assigned to departments',
      adminRepairingAssets: 'Idle Assets',
      adminRepairingAssetsHelp: 'Currently available inventory',
      adminRepairCompletion: 'Repair Completion',
      adminRepairCompletionHelp: 'Closed-loop work order progress',
      userBorrowCount: 'My Borrow Requests',
      userBorrowCountHelp: 'Includes pending and completed records',
      userBorrowPending: 'Borrows Pending Review',
      userBorrowPendingHelp: 'Waiting for administrator approval',
      userRepairCount: 'My Repair Requests',
      userRepairCountHelp: 'All repair tickets',
      userRepairResolved: 'Resolved Repairs',
      userRepairResolvedHelp: 'Completed repair records',
    },
    quickAccess: 'Quick Access',
    profileCard: 'Profile',
    openProfileSettings: 'Open Profile Settings',
    notProvidedEmail: 'No email provided',
    notProvidedPhone: 'No phone provided',
    notProvidedDepartment: 'No department provided',
    processOverviewAdmin: 'Process Overview',
    processOverviewUser: 'My Workflow Status',
    pendingRepairs: 'Pending Repair Orders',
    resolvedRepairs: 'Resolved Repair Orders',
    returnedBorrows: 'Returned Borrowings',
    pendingBorrows: 'Borrows Pending Review',
    currentLanguage: 'Current Language',
    recentBorrowsAdmin: 'Recent Borrow Requests',
    recentBorrowsUser: 'My Borrow Records',
    recentRepairsAdmin: 'Recent Repair Records',
    recentRepairsUser: 'My Repair Records',
    tableAsset: 'Asset',
    tableStatus: 'Status',
    modalTitle: 'Profile Settings',
    avatarLabel: 'Avatar URL',
    avatarPlaceholder: 'Enter avatar image URL',
    avatarHelp:
      'You can use an image URL as your avatar. Leave it empty to use the default avatar.',
    nicknameLabel: 'Display Name',
    nicknameRequired: 'Please enter a display name',
    nicknamePlaceholder: 'Enter display name',
    localeLabel: 'Language',
    localeRequired: 'Please select a language',
    emailLabel: 'Email',
    emailPlaceholder: 'Enter email',
    phoneLabel: 'Phone',
    phonePlaceholder: 'Enter phone number',
    departmentLabel: 'Department',
    departmentPlaceholder: 'Enter department',
    saveSuccess: 'Profile settings saved',
    saveError: 'Current login information is missing. Please sign in again.',
    fallbackUserName: 'User',
    quickEntries: {
      asset: {
        title: 'Asset Ledger',
        desc: 'Register, maintain, and filter all asset records',
      },
      borrow: {
        title: 'Borrow Request',
        desc: 'Submit borrow requests and track approvals',
      },
      repair: {
        title: 'Repair Request',
        desc: 'Report issues and follow repair progress',
      },
      charts: {
        title: 'Analytics',
        desc: 'Review asset structure and trends',
      },
    },
  },
  'ja-JP': {
    eyebrow: 'ワークスペース',
    welcomeBack: 'お帰りなさい、',
    adminDescription:
      '今日優先して確認したい資産状況、貸出対応、修理進捗をここに集約し、管理者がすぐに判断できるようにします。',
    userDescription:
      'このページでは、あなたの貸出・修理の進捗を優先表示し、プロフィール設定も軽量なカードにまとめて素早く更新できます。',
    editProfile: '個人設定を編集',
    adminPrimaryAction: '資産台帳へ進む',
    userPrimaryAction: '貸出申請を見る',
    profileCompletion: 'プロフィール完成度',
    currentRole: '現在の役割',
    interfaceLanguage: '表示言語',
    adminRole: '管理者',
    userRole: '一般ユーザー',
    metrics: {
      adminIdleAssets: '修理中の資産',
      adminIdleAssetsHelp: '現在修理フローにある設備',
      adminInUseAssets: '使用中の資産',
      adminInUseAssetsHelp: 'すでに部門へ配備済み',
      adminRepairingAssets: '待機中の資産',
      adminRepairingAssetsHelp: '現在再配分できる在庫',
      adminRepairCompletion: '修理完了率',
      adminRepairCompletionHelp: '作業完了の進捗状況',
      userBorrowCount: '私の貸出申請',
      userBorrowCountHelp: '審査待ちと完了済みを含む',
      userBorrowPending: '貸出審査待ち',
      userBorrowPendingHelp: '管理者の対応待ち',
      userRepairCount: '私の修理申請',
      userRepairCountHelp: 'すべての修理チケット',
      userRepairResolved: '修理完了',
      userRepairResolvedHelp: '完了した修理記録',
    },
    quickAccess: 'クイックアクセス',
    profileCard: 'プロフィール',
    openProfileSettings: 'プロフィール設定を開く',
    notProvidedEmail: 'メール未設定',
    notProvidedPhone: '電話番号未設定',
    notProvidedDepartment: '部署未設定',
    processOverviewAdmin: '業務概要',
    processOverviewUser: '私の進捗状況',
    pendingRepairs: '未対応の修理',
    resolvedRepairs: '完了した修理',
    returnedBorrows: '返却済み貸出',
    pendingBorrows: '貸出審査待ち',
    currentLanguage: '現在の言語',
    recentBorrowsAdmin: '最近の貸出申請',
    recentBorrowsUser: '私の貸出履歴',
    recentRepairsAdmin: '最近の修理記録',
    recentRepairsUser: '私の修理履歴',
    tableAsset: '資産',
    tableStatus: '状態',
    modalTitle: '個人設定',
    avatarLabel: 'アバター URL',
    avatarPlaceholder: 'アバター画像の URL を入力',
    avatarHelp: '画像 URL をアバターとして使えます。空欄の場合は既定のアバターを表示します。',
    nicknameLabel: '表示名',
    nicknameRequired: '表示名を入力してください',
    nicknamePlaceholder: '表示名を入力',
    localeLabel: '表示言語',
    localeRequired: '言語を選択してください',
    emailLabel: 'メール',
    emailPlaceholder: 'メールアドレスを入力',
    phoneLabel: '電話番号',
    phonePlaceholder: '電話番号を入力',
    departmentLabel: '部署',
    departmentPlaceholder: '部署を入力',
    saveSuccess: '個人設定を保存しました',
    saveError: '現在のログイン情報が見つかりません。再度ログインしてください。',
    fallbackUserName: 'ユーザー',
    quickEntries: {
      asset: {
        title: '資産台帳',
        desc: 'すべての資産情報を登録・保守・検索します',
      },
      borrow: {
        title: '貸出申請',
        desc: '貸出申請を提出し、承認状況を確認します',
      },
      repair: {
        title: '修理申請',
        desc: '修理依頼を提出し、対応結果を追跡します',
      },
      charts: {
        title: '分析',
        desc: '資産構成と推移を確認します',
      },
    },
  },
};

const WelcomeLuxuryHome: React.FC = () => {
  const access = useAccess();
  const intl = useIntl();
  const locale = resolveAppLocale(intl.locale);
  const copy = welcomeCopy[locale];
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

  const displayName = currentToken?.nickName || currentToken?.userName || copy.fallbackUserName;
  const currentLocaleLabel = getLocaleLabel(currentToken?.locale || locale);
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
      title: copy.tableAsset,
      dataIndex: 'assetName',
    },
    {
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 120,
      render: (value: BorrowStatus) => (
        <Tag color={value === 'pending' ? 'processing' : 'success'}>
          {borrowStatusText[locale][value]}
        </Tag>
      ),
    },
  ];

  const repairColumns: ColumnsType<RepairRecord> = [
    {
      title: copy.tableAsset,
      dataIndex: 'assetName',
    },
    {
      title: copy.tableStatus,
      dataIndex: 'status',
      width: 120,
      render: (value: RepairStatus) => (
        <Tag color={value === 'pending' ? 'warning' : 'success'}>
          {repairStatusText[locale][value]}
        </Tag>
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
      message.error(copy.saveError);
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
    message.success(copy.saveSuccess);
  };

  return (
    <WorkspacePage
      eyebrow={copy.eyebrow}
      title={`${copy.welcomeBack}${displayName}`}
      description={isAdmin ? copy.adminDescription : copy.userDescription}
      actions={
        <>
          <Button type="primary" size="large" onClick={openSettings}>
            {copy.editProfile}
          </Button>
          <Button
            size="large"
            onClick={() => history.push(isAdmin ? '/base/asset' : '/base/borrow')}
          >
            {isAdmin ? copy.adminPrimaryAction : copy.userPrimaryAction}
          </Button>
        </>
      }
      aside={{
        title: copy.profileCompletion,
        value: `${profileCompletion}%`,
        meta: (
          <>
            {copy.currentRole}:{currentToken?.role === 'admin' ? copy.adminRole : copy.userRole}
            <br />
            {copy.interfaceLanguage}:{currentLocaleLabel}
          </>
        ),
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? copy.metrics.adminRepairingAssets : copy.metrics.userBorrowCount}
            value={isAdmin ? dashboard?.idleAssets || 0 : myBorrows.length}
            helper={
              isAdmin ? copy.metrics.adminRepairingAssetsHelp : copy.metrics.userBorrowCountHelp
            }
            tone="accent"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? copy.metrics.adminInUseAssets : copy.metrics.userBorrowPending}
            value={isAdmin ? dashboard?.inUseAssets || 0 : myBorrowPending}
            helper={
              isAdmin ? copy.metrics.adminInUseAssetsHelp : copy.metrics.userBorrowPendingHelp
            }
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? copy.metrics.adminIdleAssets : copy.metrics.userRepairCount}
            value={isAdmin ? dashboard?.repairingAssets || 0 : myRepairs.length}
            helper={isAdmin ? copy.metrics.adminIdleAssetsHelp : copy.metrics.userRepairCountHelp}
            tone="warm"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <WorkspaceMetricCard
            label={isAdmin ? copy.metrics.adminRepairCompletion : copy.metrics.userRepairResolved}
            value={isAdmin ? `${repairCompletion}%` : myRepairResolved}
            helper={
              isAdmin ? copy.metrics.adminRepairCompletionHelp : copy.metrics.userRepairResolvedHelp
            }
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <WorkspacePanel title={copy.quickAccess} loading={loading}>
            <div className="workspace-quick-grid">
              {quickEntries.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="workspace-quick-card"
                  onClick={() => history.push(item.path)}
                >
                  <div className="workspace-quick-card-icon">{item.icon}</div>
                  <div className="workspace-quick-card-title">
                    {copy.quickEntries[item.key].title}
                  </div>
                  <div className="workspace-quick-card-desc">
                    {copy.quickEntries[item.key].desc}
                  </div>
                </button>
              ))}
            </div>
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={9}>
          <WorkspacePanel title={copy.profileCard} loading={loading}>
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
                    {currentToken?.role === 'admin' ? copy.adminRole : copy.userRole}
                  </Typography.Paragraph>
                  <Tag style={{ marginTop: 10 }} color="blue">
                    {currentLocaleLabel}
                  </Tag>
                </div>
              </Space>

              <div className="workspace-profile-meta">
                <div className="workspace-profile-meta-item">
                  <MailOutlined />
                  <span>{currentToken?.email || copy.notProvidedEmail}</span>
                </div>
                <div className="workspace-profile-meta-item">
                  <PhoneOutlined />
                  <span>{currentToken?.phone || copy.notProvidedPhone}</span>
                </div>
                <div className="workspace-profile-meta-item">
                  <GlobalOutlined />
                  <span>{currentToken?.department || copy.notProvidedDepartment}</span>
                </div>
              </div>

              <Button type="primary" icon={<EditOutlined />} onClick={openSettings}>
                {copy.openProfileSettings}
              </Button>
            </div>
          </WorkspacePanel>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <WorkspacePanel
            title={isAdmin ? copy.processOverviewAdmin : copy.processOverviewUser}
            loading={loading}
          >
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
                    <span>{copy.pendingRepairs}</span>
                    <strong>{dashboard?.repairPending || 0}</strong>
                  </div>
                  <div className="workspace-status-row">
                    <span>{copy.resolvedRepairs}</span>
                    <strong>{dashboard?.repairResolved || 0}</strong>
                  </div>
                  <div className="workspace-status-row">
                    <span>{copy.returnedBorrows}</span>
                    <strong>{dashboard?.borrowReturned || 0}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="workspace-status-list">
                <div className="workspace-status-row">
                  <span>{copy.pendingBorrows}</span>
                  <strong>{myBorrowPending}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>{copy.pendingRepairs}</span>
                  <strong>{myRepairPending}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>{copy.resolvedRepairs}</span>
                  <strong>{myRepairResolved}</strong>
                </div>
                <div className="workspace-status-row">
                  <span>{copy.currentLanguage}</span>
                  <strong>{currentLocaleLabel}</strong>
                </div>
              </div>
            )}
          </WorkspacePanel>
        </Col>
        <Col xs={24} xl={8}>
          <WorkspacePanel
            title={isAdmin ? copy.recentBorrowsAdmin : copy.recentBorrowsUser}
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
            title={isAdmin ? copy.recentRepairsAdmin : copy.recentRepairsUser}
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
        title={copy.modalTitle}
        open={settingsOpen}
        onOk={handleSaveSettings}
        onCancel={() => setSettingsOpen(false)}
        width={720}
        destroyOnClose
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="avatar" label={copy.avatarLabel}>
                <Input placeholder={copy.avatarPlaceholder} />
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
                <Typography.Text type="secondary">{copy.avatarHelp}</Typography.Text>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="nickName"
                label={copy.nicknameLabel}
                rules={[{ required: true, message: copy.nicknameRequired }]}
              >
                <Input placeholder={copy.nicknamePlaceholder} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="locale"
                label={copy.localeLabel}
                rules={[{ required: true, message: copy.localeRequired }]}
              >
                <Select options={localeOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="email" label={copy.emailLabel}>
                <Input placeholder={copy.emailPlaceholder} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="phone" label={copy.phoneLabel}>
                <Input placeholder={copy.phonePlaceholder} />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="department" label={copy.departmentLabel}>
                <Input placeholder={copy.departmentPlaceholder} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </WorkspacePage>
  );
};

export default WelcomeLuxuryHome;
