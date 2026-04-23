import { waitTime } from '@/utils/request';

const ASSET_KEY = 'fixed_asset_management_assets';
const BORROW_KEY = 'fixed_asset_management_borrows';
const REPAIR_KEY = 'fixed_asset_management_repairs';

export type AssetStatus = 'idle' | 'in_use' | 'repairing' | 'scrapped';
export type BorrowStatus = 'pending' | 'approved' | 'rejected' | 'returned';
export type RepairStatus = 'pending' | 'resolved';

export interface AssetRecord {
  id: number;
  code: string;
  name: string;
  type: string;
  purchaseDate: string;
  status: AssetStatus;
  owner?: string;
  manager?: string;
  department?: string;
  location?: string;
  remark?: string;
}

export interface BorrowRecord {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  applicant: string;
  department?: string;
  status: BorrowStatus;
  applyTime: string;
  approveTime?: string;
  returnTime?: string;
  remark?: string;
}

export interface RepairRecord {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  applicant: string;
  status: RepairStatus;
  applyTime: string;
  handleTime?: string;
  remark?: string;
}

export interface DashboardSummary {
  totalAssets: number;
  idleAssets: number;
  inUseAssets: number;
  repairingAssets: number;
  scrappedAssets: number;
  borrowPending: number;
  borrowApproved: number;
  borrowRejected: number;
  borrowReturned: number;
  repairPending: number;
  repairResolved: number;
  typeStats: { name: string; value: number }[];
  statusStats: { name: string; value: number }[];
  monthlyPurchaseStats: { name: string; value: number }[];
  latestBorrows: BorrowRecord[];
  latestRepairs: RepairRecord[];
}

export const assetTypeOptions = [
  '笔记本电脑',
  '台式电脑',
  '打印机',
  '办公设备',
  '会议设备',
  '网络设备',
  '移动设备',
];

export const assetStatusLabels: Record<AssetStatus, string> = {
  idle: '闲置',
  in_use: '使用中',
  repairing: '维修中',
  scrapped: '报废',
};

export const borrowStatusLabels: Record<BorrowStatus, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  returned: '已归还',
};

export const repairStatusLabels: Record<RepairStatus, string> = {
  pending: '待处理',
  resolved: '已修复',
};

const legacyAssetStatusMap: Record<string, AssetStatus> = {
  idle: 'idle',
  闲置: 'idle',
  闂茬疆: 'idle',
  in_use: 'in_use',
  使用中: 'in_use',
  '浣跨敤涓?': 'in_use',
  repairing: 'repairing',
  维修中: 'repairing',
  '缁翠慨涓?': 'repairing',
  scrapped: 'scrapped',
  报废: 'scrapped',
  鎶ュ簾: 'scrapped',
};

const legacyBorrowStatusMap: Record<string, BorrowStatus> = {
  pending: 'pending',
  待审核: 'pending',
  '寰呭鏍?': 'pending',
  approved: 'approved',
  已通过: 'approved',
  '宸查€氳繃': 'approved',
  rejected: 'rejected',
  已拒绝: 'rejected',
  '宸叉嫆缁?': 'rejected',
  returned: 'returned',
  已归还: 'returned',
  '宸插綊杩?': 'returned',
};

const legacyRepairStatusMap: Record<string, RepairStatus> = {
  pending: 'pending',
  待处理: 'pending',
  '寰呭鐞?': 'pending',
  resolved: 'resolved',
  已修复: 'resolved',
  '宸蹭慨澶?': 'resolved',
};

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (error) {
    console.error(error);
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(error);
  }
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatDateTime(date: Date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function offsetDate(days: number) {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value;
}

function nextId<T extends { id: number }>(list: T[]) {
  return list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1;
}

function normalizeAssetStatus(value?: string): AssetStatus {
  return legacyAssetStatusMap[value || ''] || 'idle';
}

function normalizeBorrowStatus(value?: string): BorrowStatus {
  return legacyBorrowStatusMap[value || ''] || 'pending';
}

function normalizeRepairStatus(value?: string): RepairStatus {
  return legacyRepairStatusMap[value || ''] || 'pending';
}

function normalizeAsset(asset: any): AssetRecord {
  return {
    id: Number(asset.id),
    code: asset.code || '',
    name: asset.name || '',
    type: asset.type || '办公设备',
    purchaseDate: asset.purchaseDate || formatDate(new Date()),
    status: normalizeAssetStatus(asset.status),
    owner: asset.owner || undefined,
    manager: asset.manager || undefined,
    department: asset.department || undefined,
    location: asset.location || undefined,
    remark: asset.remark || undefined,
  };
}

function normalizeBorrow(record: any): BorrowRecord {
  return {
    id: Number(record.id),
    assetId: Number(record.assetId),
    assetCode: record.assetCode || '',
    assetName: record.assetName || '',
    applicant: record.applicant || '',
    department: record.department || undefined,
    status: normalizeBorrowStatus(record.status),
    applyTime: record.applyTime || formatDateTime(new Date()),
    approveTime: record.approveTime || undefined,
    returnTime: record.returnTime || undefined,
    remark: record.remark || undefined,
  };
}

function normalizeRepair(record: any): RepairRecord {
  return {
    id: Number(record.id),
    assetId: Number(record.assetId),
    assetCode: record.assetCode || '',
    assetName: record.assetName || '',
    applicant: record.applicant || '',
    status: normalizeRepairStatus(record.status),
    applyTime: record.applyTime || formatDateTime(new Date()),
    handleTime: record.handleTime || undefined,
    remark: record.remark || undefined,
  };
}

function getDefaultAssets(): AssetRecord[] {
  return [
    {
      id: 1,
      code: 'ASS-2026-001',
      name: 'ThinkBook 14 办公笔记本',
      type: '笔记本电脑',
      purchaseDate: formatDate(offsetDate(-160)),
      status: 'idle',
      manager: '王敏',
      department: '综合办公室',
      location: 'A座 3层 工位区 A12',
      remark: '适合日常移动办公。',
    },
    {
      id: 2,
      code: 'ASS-2026-002',
      name: '联想启天台式机',
      type: '台式电脑',
      purchaseDate: formatDate(offsetDate(-260)),
      status: 'in_use',
      owner: '刘晨',
      manager: '王敏',
      department: '财务部',
      location: 'B座 2层 财务办公室',
      remark: '固定资产台账专用终端。',
    },
    {
      id: 3,
      code: 'ASS-2026-003',
      name: '惠普 LaserJet 打印机',
      type: '打印机',
      purchaseDate: formatDate(offsetDate(-320)),
      status: 'repairing',
      owner: '行政部',
      manager: '赵凯',
      department: '行政部',
      location: 'A座 1层 打印区',
      remark: '近期出现卡纸问题。',
    },
    {
      id: 4,
      code: 'ASS-2026-004',
      name: '投影会议一体机',
      type: '会议设备',
      purchaseDate: formatDate(offsetDate(-420)),
      status: 'in_use',
      owner: '市场部',
      manager: '赵凯',
      department: '市场部',
      location: 'B座 5层 第一会议室',
    },
    {
      id: 5,
      code: 'ASS-2026-005',
      name: '华为平板终端',
      type: '移动设备',
      purchaseDate: formatDate(offsetDate(-95)),
      status: 'idle',
      manager: '王敏',
      department: '运营部',
      location: '移动设备柜 02',
    },
    {
      id: 6,
      code: 'ASS-2026-006',
      name: '会议室路由器',
      type: '网络设备',
      purchaseDate: formatDate(offsetDate(-520)),
      status: 'scrapped',
      manager: '赵凯',
      department: '信息中心',
      location: '旧设备仓库',
      remark: '已完成替换。',
    },
  ];
}

function getDefaultBorrows(): BorrowRecord[] {
  return [
    {
      id: 1,
      assetId: 2,
      assetCode: 'ASS-2026-002',
      assetName: '联想启天台式机',
      applicant: '刘晨',
      department: '财务部',
      status: 'approved',
      applyTime: formatDateTime(offsetDate(-12)),
      approveTime: formatDateTime(offsetDate(-11)),
      remark: '用于季度结算。',
    },
    {
      id: 2,
      assetId: 1,
      assetCode: 'ASS-2026-001',
      assetName: 'ThinkBook 14 办公笔记本',
      applicant: 'user',
      department: '项目部',
      status: 'pending',
      applyTime: formatDateTime(offsetDate(-1)),
      remark: '用于客户现场演示。',
    },
    {
      id: 3,
      assetId: 5,
      assetCode: 'ASS-2026-005',
      assetName: '华为平板终端',
      applicant: '陈诺',
      department: '运营部',
      status: 'returned',
      applyTime: formatDateTime(offsetDate(-35)),
      approveTime: formatDateTime(offsetDate(-34)),
      returnTime: formatDateTime(offsetDate(-29)),
      remark: '门店巡检使用。',
    },
  ];
}

function getDefaultRepairs(): RepairRecord[] {
  return [
    {
      id: 1,
      assetId: 3,
      assetCode: 'ASS-2026-003',
      assetName: '惠普 LaserJet 打印机',
      applicant: '赵凯',
      status: 'pending',
      applyTime: formatDateTime(offsetDate(-2)),
      remark: '双面打印时频繁卡纸。',
    },
    {
      id: 2,
      assetId: 4,
      assetCode: 'ASS-2026-004',
      assetName: '投影会议一体机',
      applicant: 'user',
      status: 'resolved',
      applyTime: formatDateTime(offsetDate(-30)),
      handleTime: formatDateTime(offsetDate(-26)),
      remark: '已更换 HDMI 模块。',
    },
  ];
}

function ensureSeedData(force = false) {
  const assets = readStorage<any[]>(ASSET_KEY, []);
  const borrows = readStorage<any[]>(BORROW_KEY, []);
  const repairs = readStorage<any[]>(REPAIR_KEY, []);

  if (force || !assets.length) {
    writeStorage(ASSET_KEY, getDefaultAssets());
  } else {
    writeStorage(ASSET_KEY, assets.map(normalizeAsset));
  }

  if (force || !borrows.length) {
    writeStorage(BORROW_KEY, getDefaultBorrows());
  } else {
    writeStorage(BORROW_KEY, borrows.map(normalizeBorrow));
  }

  if (force || !repairs.length) {
    writeStorage(REPAIR_KEY, getDefaultRepairs());
  } else {
    writeStorage(REPAIR_KEY, repairs.map(normalizeRepair));
  }
}

function getAssetsSnapshot() {
  ensureSeedData();
  return readStorage<AssetRecord[]>(ASSET_KEY, []);
}

function getBorrowsSnapshot() {
  ensureSeedData();
  return readStorage<BorrowRecord[]>(BORROW_KEY, []);
}

function getRepairsSnapshot() {
  ensureSeedData();
  return readStorage<RepairRecord[]>(REPAIR_KEY, []);
}

function saveAssets(list: AssetRecord[]) {
  writeStorage(ASSET_KEY, list);
}

function saveBorrows(list: BorrowRecord[]) {
  writeStorage(BORROW_KEY, list);
}

function saveRepairs(list: RepairRecord[]) {
  writeStorage(REPAIR_KEY, list);
}

function updateAssetPatch(assetId: number, patch: Partial<AssetRecord>) {
  const assets = getAssetsSnapshot().map((item) =>
    item.id === assetId ? { ...item, ...patch } : item,
  );
  saveAssets(assets);
}

export function resetWorkspaceData(force = false) {
  ensureSeedData(force);
}

export async function listAssets() {
  await waitTime(120);
  return getAssetsSnapshot();
}

export async function addAsset(asset: Partial<AssetRecord>) {
  const assets = getAssetsSnapshot();
  const id = nextId(assets);
  const nextAsset: AssetRecord = {
    id,
    code: asset.code?.trim() || `ASS-${new Date().getFullYear()}-${String(id).padStart(3, '0')}`,
    name: asset.name?.trim() || '',
    type: asset.type?.trim() || assetTypeOptions[0],
    purchaseDate: asset.purchaseDate || formatDate(new Date()),
    status: asset.status || 'idle',
    owner: asset.owner?.trim(),
    manager: asset.manager?.trim(),
    department: asset.department?.trim(),
    location: asset.location?.trim(),
    remark: asset.remark?.trim(),
  };

  assets.unshift(nextAsset);
  saveAssets(assets);
  await waitTime(80);
  return nextAsset;
}

export async function updateAsset(asset: AssetRecord) {
  const assets = getAssetsSnapshot();
  const index = assets.findIndex((item) => item.id === asset.id);
  if (index === -1) {
    return null;
  }

  assets[index] = {
    ...assets[index],
    ...asset,
  };
  saveAssets(assets);
  await waitTime(80);
  return assets[index];
}

export async function scrapAssets(ids: number[]) {
  const idSet = new Set(ids);
  const assets = getAssetsSnapshot();
  let changedCount = 0;

  const nextAssets = assets.map((item) => {
    if (!idSet.has(item.id) || item.status === 'in_use' || item.status === 'scrapped') {
      return item;
    }

    changedCount += 1;
    return {
      ...item,
      status: 'scrapped' as AssetStatus,
      owner: undefined,
    };
  });

  saveAssets(nextAssets);
  await waitTime(80);
  return changedCount;
}

export async function deleteAssets(ids: number[]) {
  const idSet = new Set(ids);
  const assets = getAssetsSnapshot().filter((item) => !idSet.has(item.id));
  const borrows = getBorrowsSnapshot().filter((item) => !idSet.has(item.assetId));
  const repairs = getRepairsSnapshot().filter((item) => !idSet.has(item.assetId));
  saveAssets(assets);
  saveBorrows(borrows);
  saveRepairs(repairs);
  await waitTime(80);
}

export async function listBorrowRequests() {
  await waitTime(100);
  return getBorrowsSnapshot();
}

export async function addBorrowRequest(payload: Partial<BorrowRecord>) {
  const assets = getAssetsSnapshot();
  const asset = assets.find((item) => item.id === payload.assetId);
  if (!asset) {
    throw new Error('未找到对应资产');
  }

  const borrows = getBorrowsSnapshot();
  const nextRecord: BorrowRecord = {
    id: nextId(borrows),
    assetId: asset.id,
    assetCode: asset.code,
    assetName: asset.name,
    applicant: payload.applicant?.trim() || 'anonymous',
    department: payload.department?.trim(),
    status: 'pending',
    applyTime: formatDateTime(new Date()),
    remark: payload.remark?.trim(),
  };
  borrows.unshift(nextRecord);
  saveBorrows(borrows);
  await waitTime(80);
  return nextRecord;
}

export async function approveBorrowRequest(id: number) {
  const borrows = getBorrowsSnapshot();
  const record = borrows.find((item) => item.id === id);
  if (!record) {
    return null;
  }

  record.status = 'approved';
  record.approveTime = formatDateTime(new Date());
  record.returnTime = undefined;
  saveBorrows(borrows);
  updateAssetPatch(record.assetId, {
    status: 'in_use',
    owner: record.applicant,
    department: record.department,
  });
  await waitTime(80);
  return record;
}

export async function rejectBorrowRequest(id: number) {
  const borrows = getBorrowsSnapshot();
  const record = borrows.find((item) => item.id === id);
  if (!record) {
    return null;
  }

  record.status = 'rejected';
  record.approveTime = formatDateTime(new Date());
  record.returnTime = undefined;
  saveBorrows(borrows);
  await waitTime(80);
  return record;
}

export async function markBorrowReturned(id: number) {
  const borrows = getBorrowsSnapshot();
  const record = borrows.find((item) => item.id === id);
  if (!record) {
    return null;
  }

  record.status = 'returned';
  record.returnTime = formatDateTime(new Date());
  saveBorrows(borrows);
  updateAssetPatch(record.assetId, {
    status: 'idle',
    owner: undefined,
  });
  await waitTime(80);
  return record;
}

export async function listRepairRequests() {
  await waitTime(100);
  return getRepairsSnapshot();
}

export async function addRepairRequest(payload: Partial<RepairRecord>) {
  const assets = getAssetsSnapshot();
  const asset = assets.find((item) => item.id === payload.assetId);
  if (!asset) {
    throw new Error('未找到对应资产');
  }

  const repairs = getRepairsSnapshot();
  const nextRecord: RepairRecord = {
    id: nextId(repairs),
    assetId: asset.id,
    assetCode: asset.code,
    assetName: asset.name,
    applicant: payload.applicant?.trim() || 'anonymous',
    status: 'pending',
    applyTime: formatDateTime(new Date()),
    remark: payload.remark?.trim(),
  };
  repairs.unshift(nextRecord);
  saveRepairs(repairs);
  await waitTime(80);
  return nextRecord;
}

export async function lockAssetForRepair(assetId: number) {
  const assets = getAssetsSnapshot();
  const asset = assets.find((item) => item.id === assetId);
  if (!asset) {
    return null;
  }

  if (asset.status === 'repairing' || asset.status === 'scrapped') {
    await waitTime(40);
    return asset;
  }

  updateAssetPatch(assetId, {
    status: 'repairing',
  });
  await waitTime(80);
  return getAssetsSnapshot().find((item) => item.id === assetId) || null;
}

export async function resolveRepairRequest(id: number) {
  const repairs = getRepairsSnapshot();
  const record = repairs.find((item) => item.id === id);
  if (!record) {
    return null;
  }

  record.status = 'resolved';
  record.handleTime = formatDateTime(new Date());
  saveRepairs(repairs);
  updateAssetPatch(record.assetId, {
    status: 'idle',
    owner: undefined,
  });
  await waitTime(80);
  return record;
}

export async function deleteRepairRequest(ids: number[]) {
  const idSet = new Set(ids);
  const repairs = getRepairsSnapshot().filter((item) => !idSet.has(item.id));
  saveRepairs(repairs);
  await waitTime(80);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  await waitTime(60);
  const assets = getAssetsSnapshot();
  const borrows = getBorrowsSnapshot();
  const repairs = getRepairsSnapshot();

  const assetStatusCount: Record<AssetStatus, number> = {
    idle: 0,
    in_use: 0,
    repairing: 0,
    scrapped: 0,
  };
  const typeStatsMap: Record<string, number> = {};
  const monthlyMap: Record<string, number> = {};

  assets.forEach((item) => {
    assetStatusCount[item.status] += 1;
    typeStatsMap[item.type] = (typeStatsMap[item.type] || 0) + 1;
    const monthKey = item.purchaseDate.slice(0, 7);
    monthlyMap[monthKey] = (monthlyMap[monthKey] || 0) + 1;
  });

  const sortByApplyTime = <T extends { applyTime: string }>(list: T[]) =>
    [...list].sort((a, b) => new Date(b.applyTime).getTime() - new Date(a.applyTime).getTime());

  return {
    totalAssets: assets.length,
    idleAssets: assetStatusCount.idle,
    inUseAssets: assetStatusCount.in_use,
    repairingAssets: assetStatusCount.repairing,
    scrappedAssets: assetStatusCount.scrapped,
    borrowPending: borrows.filter((item) => item.status === 'pending').length,
    borrowApproved: borrows.filter((item) => item.status === 'approved').length,
    borrowRejected: borrows.filter((item) => item.status === 'rejected').length,
    borrowReturned: borrows.filter((item) => item.status === 'returned').length,
    repairPending: repairs.filter((item) => item.status === 'pending').length,
    repairResolved: repairs.filter((item) => item.status === 'resolved').length,
    typeStats: Object.entries(typeStatsMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
    statusStats: (Object.keys(assetStatusLabels) as AssetStatus[]).map((key) => ({
      name: assetStatusLabels[key],
      value: assetStatusCount[key],
    })),
    monthlyPurchaseStats: Object.entries(monthlyMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-6),
    latestBorrows: sortByApplyTime(borrows).slice(0, 5),
    latestRepairs: sortByApplyTime(repairs).slice(0, 5),
  };
}
