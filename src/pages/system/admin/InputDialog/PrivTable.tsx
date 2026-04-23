import { useAppLocale } from '@/i18n/common';
import { listModules } from '@/services/api/admin';
import WindowsFilled from '@ant-design/icons/WindowsFilled';
import { useIntl } from '@umijs/max';
import { Checkbox, Table, type CheckboxOptionType } from 'antd';
import React, { useCallback, useEffect, useImperativeHandle, useState } from 'react';
import routes from '../../../../../config/routes';

interface MenuModel {
  resourceKey: string;
  description: string;
  folder: string;
}

interface PrivTableProps {
  disabled: boolean;
  value?: API.AdminModDTO[];
  onChange?: (value: API.AdminModDTO[]) => void;
}

export interface PrivTableRef {
  selectAll: () => void;
  clearSelections: () => void;
}

const copyMap = {
  'zh-CN': {
    folder: '菜单目录',
    module: '模块名称',
    privilege: '权限',
  },
  'zh-TW': {
    folder: '選單目錄',
    module: '模組名稱',
    privilege: '權限',
  },
  'en-US': {
    folder: 'Menu Group',
    module: 'Module Name',
    privilege: 'Privileges',
  },
  'ja-JP': {
    folder: 'メニュー分類',
    module: 'モジュール名',
    privilege: '権限',
  },
} as const;

export default React.forwardRef<PrivTableRef, PrivTableProps>((props: PrivTableProps, ref) => {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const intl = useIntl();
  const [menuList, setMenuList] = useState<MenuModel[]>([]);
  const [allModList, setAllModList] = useState<API.ModuleVO[]>([]);

  const selectAll = useCallback(() => {
    const list: API.AdminModDTO[] = [];
    allModList.forEach((item) => {
      const privList: string[] = [];
      item.privilegeList?.forEach((priv) => privList.push(priv.id!));
      list.push({
        id: item.id,
        privList,
      });
    });
    props.onChange?.(list);
  }, [allModList, props]);

  const clearSelections = useCallback(() => {
    props.onChange?.([]);
  }, [props]);

  const clearModPrivs = (modId: string) => {
    const privs = props.value?.filter((o) => o.id !== modId) || [];
    props.onChange?.(privs);
  };

  const selectAllModPrivs = (modId: string) => {
    const privs = props.value?.filter((o) => o.id !== modId) || [];
    const mod = allModList.find((item) => item.id === modId);
    if (!mod) {
      return;
    }
    const vals: string[] = [];
    mod.privilegeList?.forEach((item) => vals.push(item.id!));
    privs.push({ id: modId, privList: vals });
    props.onChange?.(privs);
  };

  useImperativeHandle(ref, () => ({
    selectAll,
    clearSelections,
  }));

  useEffect(() => {
    listModules().then((result) => setAllModList(result || []));
    const nextMenuList: MenuModel[] = [];
    routes.forEach((item) => {
      if (!item.name || item.name === 'welcome') {
        return;
      }
      if (!item.routes || item.routes.length === 0) {
        return;
      }
      item.routes.forEach((mod) => {
        if (!mod.name || mod.hideInMenu) {
          return;
        }
        nextMenuList.push({
          resourceKey: mod.name,
          description: intl.formatMessage({ id: `menu.${item.name}.${mod.name}` }),
          folder: intl.formatMessage({ id: `menu.${item.name}` }),
        });
      });
    });
    setMenuList(nextMenuList);
  }, [intl]);

  const handlePrivChange = (privList: string[], key: string) => {
    const modList = [...(props.value || [])];
    const privMod = modList.find((item) => item.id === key);
    if (privMod) {
      privMod.privList = privList;
    } else {
      modList.push({
        id: key,
        privList,
      });
    }

    props.onChange?.(modList);
  };

  const columns = [
    {
      title: copy.folder,
      width: 120,
      dataIndex: 'folder',
      render: (v: string) => (
        <span>
          <WindowsFilled style={{ marginRight: 2, color: 'green' }} />
          {v}
        </span>
      ),
    },
    {
      title: copy.module,
      width: 120,
      dataIndex: 'description',
      render: (v: string, record: MenuModel) => {
        const mod = allModList.find((item) => item.id === record.resourceKey);
        if (!mod?.privilegeList?.length) {
          return v;
        }
        const privMod = props.value?.find((item) => item.id === record.resourceKey);
        const checked =
          !!mod.privilegeList.length && mod.privilegeList.length === privMod?.privList?.length;

        return (
          <Checkbox
            onClick={() => {
              if (checked) {
                clearModPrivs(record.resourceKey);
              } else {
                selectAllModPrivs(record.resourceKey);
              }
            }}
            checked={checked}
            indeterminate={
              !!privMod?.privList?.length && mod.privilegeList.length !== privMod?.privList?.length
            }
          >
            {v}
          </Checkbox>
        );
      },
    },
    {
      title: copy.privilege,
      dataIndex: 'resourceKey',
      render: (key: string) => {
        const mod = allModList.find((item) => item.id === key);
        const options: CheckboxOptionType[] = [];
        if (mod) {
          mod.privilegeList?.forEach((item) =>
            options.push({ label: item.description!, value: item.id! }),
          );
        }
        let privs: string[] = [];
        const privMod = props.value?.find((item) => item.id === key);
        if (privMod) {
          privs = [...privMod.privList!];
        }
        return (
          <Checkbox.Group
            disabled={props.disabled}
            value={privs}
            options={options}
            onChange={(value) => handlePrivChange(value as string[], key)}
          />
        );
      },
    },
  ];

  return (
    <Table
      size="small"
      scroll={{ y: 300 }}
      rowKey={(item) => `row${item.resourceKey}`}
      columns={columns}
      dataSource={menuList || []}
      pagination={false}
      loading={false}
    />
  );
});
