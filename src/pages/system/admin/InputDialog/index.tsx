import { useAppLocale } from '@/i18n/common';
import { addAdmin, getAdmin, updateAdmin } from '@/services/api/admin';
import { waitTime } from '@/utils/request';
import {
  ProForm,
  ProFormInstance,
  ProFormSelect,
  ProFormText,
  StepsForm,
} from '@ant-design/pro-components';
import { Button, Form, message, Modal } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import PrivTable, { PrivTableRef } from './PrivTable';

interface InputDialogProps {
  visible: boolean;
  id?: number;
  onClose: (result: boolean) => void;
}

const copyMap = {
  'zh-CN': {
    saveSuccess: '保存成功',
    editTitle: '修改操作员',
    createTitle: '新建操作员',
    next: '下一步',
    prev: '上一步',
    selectAll: '全选',
    clearAll: '清除全选',
    submit: '提交',
    basicInfo: '基本信息',
    permissions: '权限',
    userCode: '登录名称',
    userCodeRequired: '请输入登录名称！',
    name: '姓名',
    nameRequired: '请输入姓名！',
    sex: '性别',
    female: '女',
    male: '男',
    password: '密码',
    passwordPlaceholderEdit: '为空则不修改密码',
    passwordPlaceholderCreate: '请输入密码',
    passwordRequired: '请输入密码！',
    department: '部门',
    email: '电子邮箱',
    phone: '手机号',
    status: '状态',
    disabled: '禁用',
    enabled: '启用',
  },
  'zh-TW': {
    saveSuccess: '儲存成功',
    editTitle: '修改操作員',
    createTitle: '新增操作員',
    next: '下一步',
    prev: '上一步',
    selectAll: '全選',
    clearAll: '清除全選',
    submit: '提交',
    basicInfo: '基本資訊',
    permissions: '權限',
    userCode: '登入名稱',
    userCodeRequired: '請輸入登入名稱！',
    name: '姓名',
    nameRequired: '請輸入姓名！',
    sex: '性別',
    female: '女',
    male: '男',
    password: '密碼',
    passwordPlaceholderEdit: '留空則不修改密碼',
    passwordPlaceholderCreate: '請輸入密碼',
    passwordRequired: '請輸入密碼！',
    department: '部門',
    email: '電子郵件',
    phone: '手機號',
    status: '狀態',
    disabled: '停用',
    enabled: '啟用',
  },
  'en-US': {
    saveSuccess: 'Saved successfully',
    editTitle: 'Edit Operator',
    createTitle: 'Create Operator',
    next: 'Next',
    prev: 'Previous',
    selectAll: 'Select All',
    clearAll: 'Clear All',
    submit: 'Submit',
    basicInfo: 'Basic Info',
    permissions: 'Permissions',
    userCode: 'Login Name',
    userCodeRequired: 'Please enter the login name.',
    name: 'Name',
    nameRequired: 'Please enter the name.',
    sex: 'Gender',
    female: 'Female',
    male: 'Male',
    password: 'Password',
    passwordPlaceholderEdit: 'Leave empty to keep current password',
    passwordPlaceholderCreate: 'Please enter a password',
    passwordRequired: 'Please enter the password.',
    department: 'Department',
    email: 'Email',
    phone: 'Phone',
    status: 'Status',
    disabled: 'Disabled',
    enabled: 'Enabled',
  },
  'ja-JP': {
    saveSuccess: '保存しました',
    editTitle: '担当者を編集',
    createTitle: '担当者を作成',
    next: '次へ',
    prev: '戻る',
    selectAll: 'すべて選択',
    clearAll: '選択を解除',
    submit: '送信',
    basicInfo: '基本情報',
    permissions: '権限',
    userCode: 'ログイン名',
    userCodeRequired: 'ログイン名を入力してください。',
    name: '氏名',
    nameRequired: '氏名を入力してください。',
    sex: '性別',
    female: '女性',
    male: '男性',
    password: 'パスワード',
    passwordPlaceholderEdit: '空欄の場合は変更しません',
    passwordPlaceholderCreate: 'パスワードを入力してください',
    passwordRequired: 'パスワードを入力してください。',
    department: '部署',
    email: 'メール',
    phone: '電話番号',
    status: '状態',
    disabled: '無効',
    enabled: '有効',
  },
} as const;

export default function InputDialog(props: InputDialogProps) {
  const locale = useAppLocale();
  const copy = copyMap[locale];
  const formMapRef = useRef<React.MutableRefObject<ProFormInstance<any> | undefined>[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const refPrivTable = useRef<PrivTableRef>(null);
  const [disablePrivSelect, setDisableSelect] = useState(false);

  const initData = useCallback(async (id?: number) => {
    if (id) {
      const result = await getAdmin({ id });
      if (result) {
        formMapRef?.current?.forEach((formInstanceRef) => {
          formInstanceRef?.current?.setFieldsValue({
            ...result,
            sex: !result.sex ? '0' : '1',
            enabled: `${result.enabled}`,
          });
        });
        setDisableSelect(result.userCode === 'root');
      }
    } else {
      setDisableSelect(false);
      await waitTime();
      formMapRef?.current?.forEach((formInstanceRef) => {
        formInstanceRef?.current?.setFieldsValue({ sex: '1', enabled: 'true' });
      });
    }
  }, []);

  useEffect(() => {
    setCurrentStep(0);
    initData(props.id);
  }, [props.id, props.visible, initData]);

  const onSubmit = async (values: any) => {
    if (props.id) {
      await updateAdmin({ ...values, id: props.id });
    } else {
      await addAdmin(values);
    }
    message.success(copy.saveSuccess);
    props.onClose(true);
    return true;
  };

  return (
    <StepsForm
      formMapRef={formMapRef}
      current={currentStep}
      onCurrentChange={setCurrentStep}
      stepsProps={{
        size: 'small',
      }}
      stepsFormRender={(dom, submitter) => {
        return (
          <Modal
            width={800}
            bodyStyle={{ padding: '32px 40px 48px' }}
            destroyOnClose
            title={props.id ? copy.editTitle : copy.createTitle}
            open={props.visible}
            footer={submitter}
            onCancel={() => {
              props.onClose(false);
            }}
          >
            {dom}
          </Modal>
        );
      }}
      submitter={{
        render: (submitterProps) => {
          if (submitterProps.step === 0) {
            return (
              <Button type="primary" onClick={() => submitterProps.onSubmit?.()}>
                {copy.next}
              </Button>
            );
          }

          return [
            <Button key="gotoOne" onClick={() => submitterProps.onPre?.()}>
              {copy.prev}
            </Button>,
            <Button key="selectAll" onClick={() => refPrivTable.current?.selectAll()}>
              {copy.selectAll}
            </Button>,
            <Button key="clearSel" onClick={() => refPrivTable.current?.clearSelections()}>
              {copy.clearAll}
            </Button>,
            <Button key="submit" type="primary" onClick={() => submitterProps.onSubmit?.()}>
              {copy.submit}
            </Button>,
          ];
        },
      }}
      onFinish={onSubmit}
    >
      <StepsForm.StepForm title={copy.basicInfo}>
        <ProForm.Group>
          <ProFormText
            name="userCode"
            label={copy.userCode}
            disabled={!!props.id}
            rules={[
              {
                required: true,
                message: copy.userCodeRequired,
              },
            ]}
          />
          <ProFormText
            name="name"
            label={copy.name}
            rules={[
              {
                required: true,
                message: copy.nameRequired,
              },
            ]}
          />
          <ProFormSelect<number>
            name="sex"
            width="xs"
            label={copy.sex}
            valueEnum={{
              0: copy.female,
              1: copy.male,
            }}
          />
          <ProFormText.Password
            name="password"
            placeholder={props.id ? copy.passwordPlaceholderEdit : copy.passwordPlaceholderCreate}
            fieldProps={{ defaultValue: '', autoComplete: 'new-password' }}
            label={copy.password}
            rules={[
              {
                required: !props.id,
                message: copy.passwordRequired,
              },
            ]}
          />
          <ProFormText name="department" label={copy.department} />
          <ProFormText name="email" label={copy.email} />
          <ProFormText name="phone" label={copy.phone} />
          <ProFormSelect
            name="enabled"
            width="xs"
            label={copy.status}
            valueEnum={{
              false: copy.disabled,
              true: copy.enabled,
            }}
          />
        </ProForm.Group>
      </StepsForm.StepForm>
      <StepsForm.StepForm title={copy.permissions}>
        <Form.Item name="modList">
          <PrivTable ref={refPrivTable} disabled={disablePrivSelect} />
        </Form.Item>
      </StepsForm.StepForm>
    </StepsForm>
  );
}
