import Footer from '@/components/Footer';
import { getDemoAccounts, login, registerUser } from '@/services/api/authentication';
import { LockOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormCheckbox, ProFormText } from '@ant-design/pro-components';
import { useEmotionCss } from '@ant-design/use-emotion-css';
import { FormattedMessage, Helmet, history, SelectLang, useIntl, useModel } from '@umijs/max';
import { Button, Divider, Form, Input, Modal, Segmented, Space, Tag, Typography, message, theme } from 'antd';
import React, { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import Settings from '../../../../config/defaultSettings';

const Lang = () => {
  const langClassName = useEmotionCss(({ token }) => ({
    width: 42,
    height: 42,
    lineHeight: '42px',
    position: 'fixed',
    right: 16,
    borderRadius: token.borderRadius,
    ':hover': {
      backgroundColor: token.colorBgTextHover,
    },
  }));

  return (
    <div className={langClassName} data-lang>
      {SelectLang && <SelectLang />}
    </div>
  );
};

const RoleLogin: React.FC = () => {
  const intl = useIntl();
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
    background:
      'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,251,249,0.96) 100%)',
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
                defaultMessage: '登录失败，请重试',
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

    message.success('注册成功，已为你填入新账号');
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
            defaultMessage: '登录页',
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
              <img alt="logo" src="/logo.svg" style={{ width: 56, height: 56 }} />
              <div style={{ textAlign: 'left' }}>
                <Typography.Title level={1} style={{ margin: 0, fontSize: 46, lineHeight: 1.08 }}>
                  资产管理平台
                </Typography.Title>
                <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.64)', fontSize: 17 }}>
                  请选择登录模式并使用对应演示账号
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
                登录
              </Tag>
              <Typography.Title level={3} style={{ marginTop: 16, marginBottom: 8, fontSize: 30 }}>
                选择身份并登录系统
              </Typography.Title>
              <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.62)', fontSize: 15 }}>
                管理员使用演示账号登录，普通用户可使用演示账号或自己注册的新账号。
              </Typography.Text>
            </div>

            <div style={{ marginBottom: 22 }}>
              <Typography.Text style={{ display: 'block', marginBottom: 12, fontWeight: 600, fontSize: 16 }}>
                登录模式
              </Typography.Text>
              <Segmented
                block
                size="large"
                value={loginMode}
                onChange={(value) => setLoginMode(value as API.UserRole)}
                options={[
                  {
                    label: '普通用户',
                    value: 'user',
                  },
                  {
                    label: '管理员',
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
                  当前演示账号：{demoAccounts[loginMode].userName} / {demoAccounts[loginMode].password}
                </Typography.Text>
                <Typography.Text type="secondary">
                  {loginMode === 'admin'
                    ? '管理员登录后可进入完整后台模块。'
                    : '普通用户登录后可使用演示账号，或登录新注册账号。'}
                </Typography.Text>
                <Typography.Text type="secondary">
                  <SafetyCertificateOutlined style={{ marginRight: 6 }} />
                  切换模式后会自动带入对应账号。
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
              placeholder={loginMode === 'admin' ? '请输入管理员账号' : '请输入普通用户账号'}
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
              placeholder="请输入密码"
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
                演示环境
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
              登录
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
                管理员可使用 `admin / admin123`，普通用户可使用 `user / user123`
              </Typography.Paragraph>
              <Typography.Text style={{ color: 'rgba(15, 23, 42, 0.62)' }}>还没有账号？</Typography.Text>
              <Button
                type="link"
                style={{ paddingInline: 6 }}
                onClick={() => {
                  setRegisterOpen(true);
                  registerForm.setFieldsValue({
                    department: '项目部',
                  });
                }}
              >
                立即注册
              </Button>
            </div>
          </LoginForm>
        </div>
      </div>

      <Modal
        open={registerOpen}
        title="注册普通用户"
        okText="注册"
        cancelText="取消"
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
            label="登录账号"
            rules={[
              { required: true, message: '请输入登录账号' },
              { min: 3, message: '账号长度至少 3 位' },
            ]}
          >
            <Input placeholder="请输入新账号" />
          </Form.Item>
          <Form.Item name="nickName" label="昵称" rules={[{ required: true, message: '请输入昵称' }]}>
            <Input placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item name="department" label="部门">
            <Input placeholder="请输入所在部门" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码长度至少 6 位' },
            ]}
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请再次输入密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item>
        </Form>
      </Modal>

      <Footer />
    </div>
  );
};

export default RoleLogin;
