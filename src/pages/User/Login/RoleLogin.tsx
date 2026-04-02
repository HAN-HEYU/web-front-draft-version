import Footer from '@/components/Footer';
import { getDemoAccounts, login } from '@/services/api/authentication';
import { LockOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormCheckbox, ProFormText } from '@ant-design/pro-components';
import { useEmotionCss } from '@ant-design/use-emotion-css';
import { FormattedMessage, Helmet, history, SelectLang, useIntl, useModel } from '@umijs/max';
import { Button, message, Segmented, Space, Tag, Typography } from 'antd';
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
  const { setInitialState } = useModel('@@initialState');
  const [loginMode, setLoginMode] = useState<API.UserRole>('user');
  const demoAccounts = useMemo(() => getDemoAccounts(), []);

  const containerClassName = useEmotionCss(() => ({
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top left, rgba(15,118,110,0.16), transparent 28%), radial-gradient(circle at top right, rgba(201,152,75,0.18), transparent 24%), linear-gradient(180deg, #f4faf7, #ebf3f0)',
  }));

  const handleSubmit = async (values: { username?: string; password?: string }) => {
    try {
      const token = await login({
        userId: values.username || '',
        password: values.password || '',
        type: loginMode,
      });

      message.success(
        intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: '登录成功',
        }),
      );

      flushSync(() => {
        setInitialState((state) => ({
          ...state,
          currentToken: token,
        }));
      });

      const urlParams = new URL(window.location.href).searchParams;
      const redirect = urlParams.get('redirect');
      const nextPath =
        token.role === 'admin'
          ? redirect || '/'
          : redirect && !redirect.startsWith('/base/asset') && !redirect.startsWith('/system')
          ? redirect
          : '/welcome';
      history.push(nextPath);
    } catch (error: any) {
      message.error(
        error?.message ||
          intl.formatMessage({
            id: 'pages.login.failure',
            defaultMessage: '登录失败，请重试',
          }),
      );
    }
  };

  return (
    <div className={containerClassName}>
      <Helmet>
        <title>
          {intl.formatMessage({
            id: 'menu.login',
            defaultMessage: '登录页',
          })}
          - {Settings.title}
        </title>
      </Helmet>
      <Lang />
      <div
        style={{
          flex: 1,
          padding: '32px 16px',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 1080,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.1fr) minmax(360px, 420px)',
            gap: 24,
            alignItems: 'stretch',
          }}
        >
          <div
            style={{
              padding: 36,
              borderRadius: 32,
              border: '1px solid rgba(15, 23, 42, 0.08)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.96), rgba(245,250,248,0.92))',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.08)',
            }}
          >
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
              角色化登录
            </Tag>
            <Typography.Title level={1} style={{ marginTop: 18, marginBottom: 16, fontSize: 36 }}>
              同一套系统，区分管理员与普通用户两种工作模式
            </Typography.Title>
            <Typography.Paragraph
              style={{ color: 'rgba(15,23,42,0.68)', fontSize: 16, lineHeight: 1.9 }}
            >
              管理员可维护资产台账、审批借用、处理维修与进入系统管理模块；普通用户仅保留申请与查看本人流程记录。
            </Typography.Paragraph>
            <Space direction="vertical" size={18} style={{ width: '100%', marginTop: 24 }}>
              <div
                style={{
                  padding: 20,
                  borderRadius: 24,
                  background: '#f8fbfa',
                  border: '1px solid rgba(15, 23, 42, 0.06)',
                }}
              >
                <Typography.Title level={4} style={{ marginTop: 0 }}>
                  管理员模式
                </Typography.Title>
                <Typography.Paragraph style={{ marginBottom: 0, color: 'rgba(15,23,42,0.66)' }}>
                  资产台账、部门管理、统计图表、在线用户、登录日志等后台模块全部开放。
                </Typography.Paragraph>
              </div>
              <div
                style={{
                  padding: 20,
                  borderRadius: 24,
                  background: '#f8fbfa',
                  border: '1px solid rgba(15, 23, 42, 0.06)',
                }}
              >
                <Typography.Title level={4} style={{ marginTop: 0 }}>
                  普通用户模式
                </Typography.Title>
                <Typography.Paragraph style={{ marginBottom: 0, color: 'rgba(15,23,42,0.66)' }}>
                  仅可发起借用申请和维修申请，并查看自己名下的流程，不可审批或进入系统后台。
                </Typography.Paragraph>
              </div>
            </Space>
          </div>

          <LoginForm
            key={loginMode}
            contentStyle={{
              minWidth: 320,
              maxWidth: '100%',
            }}
            style={{
              borderRadius: 32,
              border: '1px solid rgba(15, 23, 42, 0.08)',
              background: 'rgba(255,255,255,0.96)',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.08)',
              paddingTop: 12,
            }}
            logo={<img alt="logo" src="/logo.svg" />}
            title="资产管理平台"
            subTitle="请选择登录模式并使用对应演示账号"
            initialValues={{
              autoLogin: true,
              username: demoAccounts[loginMode].userName,
              password: demoAccounts[loginMode].password,
            }}
            onFinish={handleSubmit}
          >
            <div style={{ marginBottom: 20 }}>
              <Typography.Text style={{ display: 'block', marginBottom: 10, fontWeight: 600 }}>
                登录模式
              </Typography.Text>
              <Segmented
                block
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
                marginBottom: 20,
                padding: 14,
                borderRadius: 18,
                background: '#f7faf8',
                border: '1px solid rgba(15, 23, 42, 0.06)',
              }}
            >
              <Space direction="vertical" size={6}>
                <Typography.Text strong>
                  当前演示账号：{demoAccounts[loginMode].userName} /{' '}
                  {demoAccounts[loginMode].password}
                </Typography.Text>
                <Typography.Text type="secondary">
                  {loginMode === 'admin'
                    ? '管理员登录后可进入全部后台模块。'
                    : '普通用户登录后仅显示个人申请相关功能。'}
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

            <div style={{ marginBottom: 24 }}>
              <ProFormCheckbox noStyle name="autoLogin">
                <FormattedMessage id="pages.login.rememberMe" defaultMessage="自动登录" />
              </ProFormCheckbox>
              <Button type="link" size="small" style={{ float: 'right', paddingInline: 0 }}>
                演示环境
              </Button>
            </div>
          </LoginForm>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RoleLogin;
