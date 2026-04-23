import { APP_LOCALE_OPTIONS, resolveAppLocale, type AppLocale } from '@/constants/locales';
import { updateCurrentUserProfile } from '@/services/api/authentication';
import { CheckOutlined, GlobalOutlined } from '@ant-design/icons';
import { setLocale, useIntl, useModel } from '@umijs/max';
import type { ButtonProps, MenuProps } from 'antd';
import { Button, Dropdown, message, Space } from 'antd';
import React, { useMemo, useState } from 'react';

type LocaleSwitcherProps = {
  className?: string;
  size?: ButtonProps['size'];
  style?: React.CSSProperties;
  type?: ButtonProps['type'];
};

const LocaleSwitcher: React.FC<LocaleSwitcherProps> = ({
  className,
  size = 'middle',
  style,
  type = 'default',
}) => {
  const intl = useIntl();
  const { initialState, setInitialState } = useModel('@@initialState');
  const currentToken = initialState?.currentToken;
  const currentLocale = resolveAppLocale(currentToken?.locale || intl.locale);
  const [switching, setSwitching] = useState(false);

  const items = useMemo<MenuProps['items']>(
    () =>
      APP_LOCALE_OPTIONS.map((item) => ({
        key: item.value,
        label: (
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>{item.label}</span>
            {item.value === currentLocale ? <CheckOutlined /> : null}
          </Space>
        ),
      })),
    [currentLocale],
  );

  const handleChange = async (nextLocale: AppLocale) => {
    if (nextLocale === currentLocale) {
      return;
    }

    setSwitching(true);
    try {
      setLocale(nextLocale, false);

      if (currentToken) {
        const nextToken = await updateCurrentUserProfile({ locale: nextLocale });
        if (nextToken) {
          setInitialState((state) => ({
            ...state,
            currentToken: nextToken,
          }));
        }
      }
    } catch (error) {
      message.error('语言切换失败，请稍后重试');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items,
        onClick: ({ key }) => handleChange(key as AppLocale),
      }}
    >
      <Button
        className={className}
        size={size}
        style={style}
        type={type}
        icon={<GlobalOutlined />}
        loading={switching}
      >
        {APP_LOCALE_OPTIONS.find((item) => item.value === currentLocale)?.label}
      </Button>
    </Dropdown>
  );
};

export default LocaleSwitcher;
