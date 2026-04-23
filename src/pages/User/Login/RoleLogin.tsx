import Footer from '@/components/Footer';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import { resolveAppLocale, type AppLocale } from '@/constants/locales';
import { getDemoAccounts, login, registerUser } from '@/services/api/authentication';
import { LockOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormCheckbox, ProFormText } from '@ant-design/pro-components';
import { useEmotionCss } from '@ant-design/use-emotion-css';
import { FormattedMessage, Helmet, history, useIntl, useModel } from '@umijs/max';
import {
  Button,
  Divider,
  Form,
  Input,
  message,
  Modal,
  Segmented,
  Space,
  Tag,
  theme,
  Typography,
} from 'antd';
import React, { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import Settings from '../../../../config/defaultSettings';

type LoginCopy = {
  pageTitle: string;
  heroTitle: string;
  heroSubtitle: string;
  loginTag: string;
  loginTitle: string;
  loginDescription: string;
  modeLabel: string;
  userMode: string;
  adminMode: string;
  demoAccountLabel: string;
  adminAccountHint: string;
  userAccountHint: string;
  modeSwitchHint: string;
  adminUsernamePlaceholder: string;
  userUsernamePlaceholder: string;
  passwordPlaceholder: string;
  demoEnvironment: string;
  submit: string;
  demoFootnote: string;
  noAccount: string;
  registerNow: string;
  registerSuccess: string;
  registerTitle: string;
  registerOk: string;
  registerCancel: string;
  userIdLabel: string;
  userIdRequired: string;
  userIdMin: string;
  userIdPlaceholder: string;
  nickNameLabel: string;
  nickNameRequired: string;
  nickNamePlaceholder: string;
  departmentLabel: string;
  departmentPlaceholder: string;
  passwordLabel: string;
  passwordRequired: string;
  passwordMin: string;
  confirmPasswordLabel: string;
  confirmPasswordRequired: string;
  confirmPasswordPlaceholder: string;
  confirmPasswordMismatch: string;
  loginFailure: string;
  defaultDepartment: string;
};

const loginCopy: Record<AppLocale, LoginCopy> = {
  'zh-CN': {
    pageTitle: '登录页',
    heroTitle: '资产管理平台',
    heroSubtitle: '请选择登录模式并使用对应演示账号',
    loginTag: '登录',
    loginTitle: '选择身份并登录系统',
    loginDescription: '管理员使用演示账号登录，普通用户可使用演示账号或自己注册的新账号。',
    modeLabel: '登录模式',
    userMode: '普通用户',
    adminMode: '管理员',
    demoAccountLabel: '当前演示账号',
    adminAccountHint: '管理员登录后可进入完整后台模块。',
    userAccountHint: '普通用户登录后可使用演示账号，或登录新注册账号。',
    modeSwitchHint: '切换模式后会自动带入对应账号。',
    adminUsernamePlaceholder: '请输入管理员账号',
    userUsernamePlaceholder: '请输入普通用户账号',
    passwordPlaceholder: '请输入密码',
    demoEnvironment: '演示环境',
    submit: '登录',
    demoFootnote: '管理员可使用 `admin / admin123`，普通用户可使用 `user / user123`',
    noAccount: '还没有账号？',
    registerNow: '立即注册',
    registerSuccess: '注册成功，已为你填入新账号',
    registerTitle: '注册普通用户',
    registerOk: '注册',
    registerCancel: '取消',
    userIdLabel: '登录账号',
    userIdRequired: '请输入登录账号',
    userIdMin: '账号长度至少 3 位',
    userIdPlaceholder: '请输入新账号',
    nickNameLabel: '昵称',
    nickNameRequired: '请输入昵称',
    nickNamePlaceholder: '请输入昵称',
    departmentLabel: '部门',
    departmentPlaceholder: '请输入所在部门',
    passwordLabel: '密码',
    passwordRequired: '请输入密码',
    passwordMin: '密码长度至少 6 位',
    confirmPasswordLabel: '确认密码',
    confirmPasswordRequired: '请再次输入密码',
    confirmPasswordPlaceholder: '请再次输入密码',
    confirmPasswordMismatch: '两次输入的密码不一致',
    loginFailure: '登录失败，请重试',
    defaultDepartment: '项目部',
  },
  'zh-TW': {
    pageTitle: '登入頁',
    heroTitle: '資產管理平台',
    heroSubtitle: '請選擇登入模式並使用對應的展示帳號',
    loginTag: '登入',
    loginTitle: '選擇身分並登入系統',
    loginDescription: '管理員可使用展示帳號登入，一般使用者可使用展示帳號或自己註冊的新帳號。',
    modeLabel: '登入模式',
    userMode: '一般使用者',
    adminMode: '管理員',
    demoAccountLabel: '目前展示帳號',
    adminAccountHint: '管理員登入後可進入完整後台模組。',
    userAccountHint: '一般使用者登入後可使用展示帳號，或登入新註冊帳號。',
    modeSwitchHint: '切換模式後會自動帶入對應帳號。',
    adminUsernamePlaceholder: '請輸入管理員帳號',
    userUsernamePlaceholder: '請輸入一般使用者帳號',
    passwordPlaceholder: '請輸入密碼',
    demoEnvironment: '展示環境',
    submit: '登入',
    demoFootnote: '管理員可使用 `admin / admin123`，一般使用者可使用 `user / user123`',
    noAccount: '還沒有帳號？',
    registerNow: '立即註冊',
    registerSuccess: '註冊成功，已為你帶入新帳號',
    registerTitle: '註冊一般使用者',
    registerOk: '註冊',
    registerCancel: '取消',
    userIdLabel: '登入帳號',
    userIdRequired: '請輸入登入帳號',
    userIdMin: '帳號長度至少 3 碼',
    userIdPlaceholder: '請輸入新帳號',
    nickNameLabel: '暱稱',
    nickNameRequired: '請輸入暱稱',
    nickNamePlaceholder: '請輸入暱稱',
    departmentLabel: '部門',
    departmentPlaceholder: '請輸入所屬部門',
    passwordLabel: '密碼',
    passwordRequired: '請輸入密碼',
    passwordMin: '密碼長度至少 6 碼',
    confirmPasswordLabel: '確認密碼',
    confirmPasswordRequired: '請再次輸入密碼',
    confirmPasswordPlaceholder: '請再次輸入密碼',
    confirmPasswordMismatch: '兩次輸入的密碼不一致',
    loginFailure: '登入失敗，請稍後再試',
    defaultDepartment: '專案部',
  },
  'en-US': {
    pageTitle: 'Login',
    heroTitle: 'Asset Management Platform',
    heroSubtitle: 'Choose a sign-in mode and use the matching demo account',
    loginTag: 'Sign In',
    loginTitle: 'Choose your role and enter the system',
    loginDescription:
      'Administrators use the demo account. Standard users can use the demo account or a newly registered account.',
    modeLabel: 'Login Mode',
    userMode: 'User',
    adminMode: 'Admin',
    demoAccountLabel: 'Current demo account',
    adminAccountHint: 'Administrators can access the full back office after sign-in.',
    userAccountHint: 'Standard users can use the demo account or a newly registered account.',
    modeSwitchHint: 'The matching account is filled automatically when you switch modes.',
    adminUsernamePlaceholder: 'Enter the admin account',
    userUsernamePlaceholder: 'Enter the user account',
    passwordPlaceholder: 'Enter password',
    demoEnvironment: 'Demo Environment',
    submit: 'Sign In',
    demoFootnote: 'Admins can use `admin / admin123`, and users can use `user / user123`.',
    noAccount: "Don't have an account yet?",
    registerNow: 'Register now',
    registerSuccess: 'Registration complete. Your new account has been filled in.',
    registerTitle: 'Register a standard user',
    registerOk: 'Register',
    registerCancel: 'Cancel',
    userIdLabel: 'Login ID',
    userIdRequired: 'Please enter a login ID',
    userIdMin: 'The account must be at least 3 characters',
    userIdPlaceholder: 'Enter a new account',
    nickNameLabel: 'Nickname',
    nickNameRequired: 'Please enter a nickname',
    nickNamePlaceholder: 'Enter a nickname',
    departmentLabel: 'Department',
    departmentPlaceholder: 'Enter department',
    passwordLabel: 'Password',
    passwordRequired: 'Please enter a password',
    passwordMin: 'The password must be at least 6 characters',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordRequired: 'Please confirm your password',
    confirmPasswordPlaceholder: 'Enter the password again',
    confirmPasswordMismatch: 'The two passwords do not match',
    loginFailure: 'Login failed. Please try again.',
    defaultDepartment: 'Project Department',
  },
  'ja-JP': {
    pageTitle: 'ログイン',
    heroTitle: '資産管理プラットフォーム',
    heroSubtitle: 'ログインモードを選択し、対応するデモアカウントを利用してください',
    loginTag: 'ログイン',
    loginTitle: '役割を選択してシステムに入る',
    loginDescription:
      '管理者はデモアカウントでログインできます。一般ユーザーはデモアカウントまたは新規登録したアカウントを利用できます。',
    modeLabel: 'ログインモード',
    userMode: '一般ユーザー',
    adminMode: '管理者',
    demoAccountLabel: '現在のデモアカウント',
    adminAccountHint: '管理者はログイン後にすべての管理モジュールへ入れます。',
    userAccountHint: '一般ユーザーはデモアカウント、または新規登録アカウントを利用できます。',
    modeSwitchHint: 'モードを切り替えると対応するアカウントが自動入力されます。',
    adminUsernamePlaceholder: '管理者アカウントを入力',
    userUsernamePlaceholder: '一般ユーザーアカウントを入力',
    passwordPlaceholder: 'パスワードを入力',
    demoEnvironment: 'デモ環境',
    submit: 'ログイン',
    demoFootnote: '管理者は `admin / admin123`、一般ユーザーは `user / user123` を利用できます。',
    noAccount: 'まだアカウントがありませんか？',
    registerNow: '新規登録',
    registerSuccess: '登録が完了し、新しいアカウントを入力しました',
    registerTitle: '一般ユーザー登録',
    registerOk: '登録',
    registerCancel: 'キャンセル',
    userIdLabel: 'ログインID',
    userIdRequired: 'ログインIDを入力してください',
    userIdMin: 'アカウントは3文字以上で入力してください',
    userIdPlaceholder: '新しいアカウントを入力',
    nickNameLabel: '表示名',
    nickNameRequired: '表示名を入力してください',
    nickNamePlaceholder: '表示名を入力',
    departmentLabel: '部署',
    departmentPlaceholder: '部署を入力',
    passwordLabel: 'パスワード',
    passwordRequired: 'パスワードを入力してください',
    passwordMin: 'パスワードは6文字以上で入力してください',
    confirmPasswordLabel: 'パスワード確認',
    confirmPasswordRequired: 'もう一度パスワードを入力してください',
    confirmPasswordPlaceholder: 'パスワードを再入力',
    confirmPasswordMismatch: '入力したパスワードが一致しません',
    loginFailure: 'ログインに失敗しました。もう一度お試しください。',
    defaultDepartment: 'プロジェクト部',
  },
};

const Lang = () => {
  const langClassName = useEmotionCss(({ token }) => ({
    position: 'fixed',
    top: 16,
    right: 16,
    zIndex: 10,
    borderRadius: token.borderRadius,
    ':hover': {
      backgroundColor: token.colorBgTextHover,
    },
  }));

  return (
    <div className={langClassName} data-lang>
      <LocaleSwitcher type="text" />
    </div>
  );
};

const RoleLogin: React.FC = () => {
  const intl = useIntl();
  const locale = resolveAppLocale(intl.locale);
  const copy = loginCopy[locale];
  const { token } = theme.useToken();
  const { setInitialState } = useModel('@@initialState');
  const [registerForm] = Form.useForm();
  const [loginMode, setLoginMode] = useState<API.UserRole>('user');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [formSeed, setFormSeed] = useState(0);
  const [prefilledUser, setPrefilledUser] = useState<{ username: string; password: string }>();
  const demoAccounts = useMemo(() => getDemoAccounts(), []);

  const containerClassName = useEmotionCss(() => ({
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top left, rgba(15,118,110,0.14), transparent 28%), radial-gradient(circle at top right, rgba(201,152,75,0.18), transparent 24%), linear-gradient(180deg, #f6fbf9, #eaf3ef)',
  }));

  const shellClassName = useEmotionCss(() => ({
    width: '100%',
    maxWidth: 680,
    margin: '0 auto',
  }));

  const cardClassName = useEmotionCss(() => ({
    borderRadius: 36,
    border: '1px solid rgba(15, 23, 42, 0.08)',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,251,249,0.96) 100%)',
    boxShadow: '0 28px 70px rgba(15, 23, 42, 0.10)',
    padding: '22px 24px 12px',
    overflow: 'hidden',
  }));

  const handleSubmit = async (values: { username?: string; password?: string }) => {
    try {
      const tokenInfo = await login({
        userId: values.username || '',
        password: values.password || '',
        type: loginMode,
      });

      flushSync(() => {
        setInitialState((state) => ({
          ...state,
          currentToken: tokenInfo,
        }));
      });

      const urlParams = new URL(window.location.href).searchParams;
      const redirect = urlParams.get('redirect');
      const nextPath =
        tokenInfo.role === 'admin'
          ? redirect || '/'
          : redirect && !redirect.startsWith('/base/asset') && !redirect.startsWith('/system')
          ? redirect
          : '/welcome';

      history.push(nextPath);
      return true;
    } catch (error: any) {
      return error?.message
        ? Promise.reject(new Error(error.message))
        : Promise.reject(
            new Error(
              intl.formatMessage({
                id: 'pages.login.failure',
                defaultMessage: copy.loginFailure,
              }),
            ),
          );
    }
  };

  const handleRegister = async () => {
    const values = await registerForm.validateFields();
    await registerUser({
      userId: values.userId,
      password: values.password,
      nickName: values.nickName,
      department: values.department,
    });

    message.success(copy.registerSuccess);
    setLoginMode('user');
    setPrefilledUser({
      username: values.userId,
      password: values.password,
    });
    setFormSeed((value) => value + 1);
    setRegisterOpen(false);
    registerForm.resetFields();
  };

  return (
    <div className={containerClassName}>
      <Helmet>
        <title>
          {intl.formatMessage({
            id: 'menu.login',
            defaultMessage: copy.pageTitle,
          })}
          {' - '}
          {Settings.title}
        </title>
      </Helmet>
      <Lang />

      <div
        style={{
          flex: 1,
          padding: '40px 16px 32px',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div className={shellClassName}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <Space size={14} align="center">
              <img
                alt="山东大学校徽"
                src="/sdu-emblem.jpg"
                style={{ width: 56, height: 56, objectFit: 'contain' }}
              />
              <div style={{ textAlign: 'left' }}>
                <Typography.Title level={1} style={{ margin: 0, fontSize: 46, lineHeight: 1.08 }}>
                  {copy.heroTitle}
                </Typography.Title>
                <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.64)', fontSize: 17 }}>
                  {copy.heroSubtitle}
                </Typography.Text>
              </div>
            </Space>
          </div>

          <LoginForm
            key={`${loginMode}-${formSeed}`}
            className={cardClassName}
            contentStyle={{
              minWidth: 520,
              maxWidth: '100%',
            }}
            submitter={false}
            title={null}
            subTitle={null}
            initialValues={{
              autoLogin: true,
              username:
                loginMode === 'user' && prefilledUser
                  ? prefilledUser.username
                  : demoAccounts[loginMode].userName,
              password:
                loginMode === 'user' && prefilledUser
                  ? prefilledUser.password
                  : demoAccounts[loginMode].password,
            }}
            onFinish={handleSubmit}
          >
            <div style={{ marginBottom: 18 }}>
              <Tag
                style={{
                  margin: 0,
                  paddingInline: 12,
                  borderRadius: 999,
                  color: '#0f766e',
                  borderColor: 'rgba(15,118,110,0.18)',
                  background: 'rgba(15,118,110,0.08)',
                }}
              >
                {copy.loginTag}
              </Tag>
              <Typography.Title level={3} style={{ marginTop: 16, marginBottom: 8, fontSize: 30 }}>
                {copy.loginTitle}
              </Typography.Title>
              <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.62)', fontSize: 15 }}>
                {copy.loginDescription}
              </Typography.Text>
            </div>

            <div style={{ marginBottom: 22 }}>
              <Typography.Text
                style={{ display: 'block', marginBottom: 12, fontWeight: 600, fontSize: 16 }}
              >
                {copy.modeLabel}
              </Typography.Text>
              <Segmented
                block
                size="large"
                value={loginMode}
                onChange={(value) => setLoginMode(value as API.UserRole)}
                options={[
                  {
                    label: copy.userMode,
                    value: 'user',
                  },
                  {
                    label: copy.adminMode,
                    value: 'admin',
                  },
                ]}
              />
            </div>

            <div
              style={{
                marginBottom: 24,
                padding: 18,
                borderRadius: 22,
                background: '#f7faf8',
                border: '1px solid rgba(15, 23, 42, 0.06)',
              }}
            >
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <Typography.Text strong style={{ fontSize: 18 }}>
                  {copy.demoAccountLabel}: {demoAccounts[loginMode].userName} /{' '}
                  {demoAccounts[loginMode].password}
                </Typography.Text>
                <Typography.Text type="secondary">
                  {loginMode === 'admin' ? copy.adminAccountHint : copy.userAccountHint}
                </Typography.Text>
                <Typography.Text type="secondary">
                  <SafetyCertificateOutlined style={{ marginRight: 6 }} />
                  {copy.modeSwitchHint}
                </Typography.Text>
              </Space>
            </div>

            <ProFormText
              name="username"
              fieldProps={{
                size: 'large',
                prefix: <UserOutlined />,
                style: {
                  height: 54,
                  borderRadius: 16,
                },
              }}
              placeholder={
                loginMode === 'admin' ? copy.adminUsernamePlaceholder : copy.userUsernamePlaceholder
              }
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.login.username.required"
                      defaultMessage="请输入用户名"
                    />
                  ),
                },
              ]}
            />

            <ProFormText.Password
              name="password"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined />,
                style: {
                  height: 54,
                  borderRadius: 16,
                },
              }}
              placeholder={copy.passwordPlaceholder}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.login.password.required"
                      defaultMessage="请输入密码"
                    />
                  ),
                },
              ]}
            />

            <div style={{ marginBottom: 8 }}>
              <ProFormCheckbox noStyle name="autoLogin">
                <FormattedMessage id="pages.login.rememberMe" defaultMessage="Remember me" />
              </ProFormCheckbox>
              <Button type="link" size="small" style={{ float: 'right', paddingInline: 0 }}>
                {copy.demoEnvironment}
              </Button>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              style={{
                height: 52,
                marginTop: 18,
                borderRadius: 16,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {copy.submit}
            </Button>

            <Divider style={{ marginBlock: 20, borderColor: token.colorBorderSecondary }} />

            <div style={{ textAlign: 'center' }}>
              <Typography.Paragraph
                style={{
                  marginBottom: 8,
                  color: 'rgba(15, 23, 42, 0.56)',
                  fontSize: 13,
                }}
              >
                {copy.demoFootnote}
              </Typography.Paragraph>
              <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.62)' }}>
                {copy.noAccount}
              </Typography.Text>
              <Button
                type="link"
                style={{ paddingInline: 6 }}
                onClick={() => {
                  setRegisterOpen(true);
                  registerForm.setFieldsValue({
                    department: copy.defaultDepartment,
                  });
                }}
              >
                {copy.registerNow}
              </Button>
            </div>
          </LoginForm>
        </div>
      </div>

      <Modal
        open={registerOpen}
        title={copy.registerTitle}
        okText={copy.registerOk}
        cancelText={copy.registerCancel}
        onOk={handleRegister}
        onCancel={() => {
          setRegisterOpen(false);
          registerForm.resetFields();
        }}
        destroyOnClose
      >
        <Form form={registerForm} layout="vertical" preserve={false}>
          <Form.Item
            name="userId"
            label={copy.userIdLabel}
            rules={[
              { required: true, message: copy.userIdRequired },
              { min: 3, message: copy.userIdMin },
            ]}
          >
            <Input placeholder={copy.userIdPlaceholder} />
          </Form.Item>
          <Form.Item
            name="nickName"
            label={copy.nickNameLabel}
            rules={[{ required: true, message: copy.nickNameRequired }]}
          >
            <Input placeholder={copy.nickNamePlaceholder} />
          </Form.Item>
          <Form.Item name="department" label={copy.departmentLabel}>
            <Input placeholder={copy.departmentPlaceholder} />
          </Form.Item>
          <Form.Item
            name="password"
            label={copy.passwordLabel}
            rules={[
              { required: true, message: copy.passwordRequired },
              { min: 6, message: copy.passwordMin },
            ]}
          >
            <Input.Password placeholder={copy.passwordPlaceholder} />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label={copy.confirmPasswordLabel}
            dependencies={['password']}
            rules={[
              { required: true, message: copy.confirmPasswordRequired },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(copy.confirmPasswordMismatch));
                },
              }),
            ]}
          >
            <Input.Password placeholder={copy.confirmPasswordPlaceholder} />
          </Form.Item>
        </Form>
      </Modal>

      <Footer />
    </div>
  );
};

export default RoleLogin;
