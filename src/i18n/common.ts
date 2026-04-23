import { DEFAULT_APP_LOCALE, resolveAppLocale, type AppLocale } from '@/constants/locales';
import {
  assetTypeOptions,
  type AssetStatus,
  type BorrowStatus,
  type RepairStatus,
} from '@/services/api/assetWorkspace';
import { useIntl } from '@umijs/max';

type LocaleMap<T> = Record<AppLocale, T>;

const assetTypeLabelKeys = {
  laptop: assetTypeOptions[0],
  desktop: assetTypeOptions[1],
  printer: assetTypeOptions[2],
  office: assetTypeOptions[3],
  meeting: assetTypeOptions[4],
  network: assetTypeOptions[5],
  mobile: assetTypeOptions[6],
};

const assetTypeLabels: LocaleMap<Record<string, string>> = {
  'zh-CN': {
    [assetTypeLabelKeys.laptop]: '笔记本电脑',
    [assetTypeLabelKeys.desktop]: '台式电脑',
    [assetTypeLabelKeys.printer]: '打印机',
    [assetTypeLabelKeys.office]: '办公设备',
    [assetTypeLabelKeys.meeting]: '会议设备',
    [assetTypeLabelKeys.network]: '网络设备',
    [assetTypeLabelKeys.mobile]: '移动设备',
  },
  'zh-TW': {
    [assetTypeLabelKeys.laptop]: '筆記型電腦',
    [assetTypeLabelKeys.desktop]: '桌上型電腦',
    [assetTypeLabelKeys.printer]: '印表機',
    [assetTypeLabelKeys.office]: '辦公設備',
    [assetTypeLabelKeys.meeting]: '會議設備',
    [assetTypeLabelKeys.network]: '網路設備',
    [assetTypeLabelKeys.mobile]: '行動設備',
  },
  'en-US': {
    [assetTypeLabelKeys.laptop]: 'Laptop',
    [assetTypeLabelKeys.desktop]: 'Desktop',
    [assetTypeLabelKeys.printer]: 'Printer',
    [assetTypeLabelKeys.office]: 'Office Equipment',
    [assetTypeLabelKeys.meeting]: 'Meeting Equipment',
    [assetTypeLabelKeys.network]: 'Network Equipment',
    [assetTypeLabelKeys.mobile]: 'Mobile Device',
  },
  'ja-JP': {
    [assetTypeLabelKeys.laptop]: 'ノートPC',
    [assetTypeLabelKeys.desktop]: 'デスクトップPC',
    [assetTypeLabelKeys.printer]: 'プリンター',
    [assetTypeLabelKeys.office]: 'オフィス設備',
    [assetTypeLabelKeys.meeting]: '会議設備',
    [assetTypeLabelKeys.network]: 'ネットワーク機器',
    [assetTypeLabelKeys.mobile]: 'モバイル端末',
  },
};

const assetStatusLabels: LocaleMap<Record<AssetStatus, string>> = {
  'zh-CN': {
    idle: '闲置',
    in_use: '使用中',
    repairing: '维修中',
    scrapped: '报废',
  },
  'zh-TW': {
    idle: '閒置',
    in_use: '使用中',
    repairing: '維修中',
    scrapped: '報廢',
  },
  'en-US': {
    idle: 'Idle',
    in_use: 'In Use',
    repairing: 'Under Repair',
    scrapped: 'Scrapped',
  },
  'ja-JP': {
    idle: '待機中',
    in_use: '使用中',
    repairing: '修理中',
    scrapped: '廃棄',
  },
};

const borrowStatusLabels: LocaleMap<Record<BorrowStatus, string>> = {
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

const repairStatusLabels: LocaleMap<Record<RepairStatus, string>> = {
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

const genderLabels: LocaleMap<Record<'male' | 'female', string>> = {
  'zh-CN': { male: '男', female: '女' },
  'zh-TW': { male: '男', female: '女' },
  'en-US': { male: 'Male', female: 'Female' },
  'ja-JP': { male: '男性', female: '女性' },
};

const enabledLabels: LocaleMap<Record<'enabled' | 'disabled', string>> = {
  'zh-CN': { enabled: '启用', disabled: '禁用' },
  'zh-TW': { enabled: '啟用', disabled: '停用' },
  'en-US': { enabled: 'Enabled', disabled: 'Disabled' },
  'ja-JP': { enabled: '有効', disabled: '無効' },
};

export function useAppLocale(): AppLocale {
  const intl = useIntl();
  return resolveAppLocale(intl.locale);
}

export function pickByLocale<T>(locale: AppLocale | undefined, map: LocaleMap<T>): T {
  return map[resolveAppLocale(locale)] || map[DEFAULT_APP_LOCALE];
}

export function getAssetTypeLabel(value?: string, locale: AppLocale = DEFAULT_APP_LOCALE): string {
  if (!value) {
    return '-';
  }
  return pickByLocale(locale, assetTypeLabels)[value] || value;
}

export function getAssetTypeOptions(locale: AppLocale) {
  return assetTypeOptions.map((value) => ({
    value,
    label: getAssetTypeLabel(value, locale),
  }));
}

export function getAssetStatusLabel(value: AssetStatus, locale: AppLocale): string {
  return pickByLocale(locale, assetStatusLabels)[value];
}

export function getBorrowStatusLabel(value: BorrowStatus, locale: AppLocale): string {
  return pickByLocale(locale, borrowStatusLabels)[value];
}

export function getRepairStatusLabel(value: RepairStatus, locale: AppLocale): string {
  return pickByLocale(locale, repairStatusLabels)[value];
}

export function getGenderLabel(value: boolean | undefined, locale: AppLocale): string {
  return value
    ? pickByLocale(locale, genderLabels).male
    : pickByLocale(locale, genderLabels).female;
}

export function getEnabledLabel(value: boolean | undefined, locale: AppLocale): string {
  return value
    ? pickByLocale(locale, enabledLabels).enabled
    : pickByLocale(locale, enabledLabels).disabled;
}
