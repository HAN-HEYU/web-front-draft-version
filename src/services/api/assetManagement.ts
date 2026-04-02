import { waitTime } from '@/utils/request';

const ASSET_KEY = 'fixed_asset_management_assets';
const BORROW_KEY = 'fixed_asset_management_borrows';
const REPAIR_KEY = 'fixed_asset_management_repairs';

export type AssetStatus = '闲置' | '使用中' | '维修中' | '报废';
export type BorrowStatus = '待审核' | '已通过' | '已拒绝' | '已归还';
export type RepairStatus = '待处理' | '已修复';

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

export type AssetDashboard = {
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
};

export const assetTypeOptions = [
  '笔记本电脑',
  '台式电脑',
  '打印机',
  '办公设备',
  '会议设备',
  '网络设备',
  '移动设备',
];

export const assetStatusOptions: AssetStatus[] = ['闲置', '使用中', '维修中', '报废'];
export const borrowStatusOptions: BorrowStatus[] = ['待审核', '已通过', '已拒绝', '已归还'];
export const repairStatusOptions: RepairStatus[] = ['待处理', '已修复'];

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser) {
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
  if (!isBrowser) {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(error);
  }
}

function getDateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatDateTime(date: Date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function nextId<T extends { id: number }>(list: T[]) {
  return list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1;
}

function getDefaultAssets(): AssetRecord[] {
  return [
    {
      id: 1,
      code: 'ASS-2026-001',
      name: 'ThinkBook 14 办公笔记本',
      type: '笔记本电脑',
      purchaseDate: formatDate(getDateOffset(-160)),
      status: '闲置',
      manager: '王敏',
      department: '综合办公室',
      remark: '适合日常移动办公。',
    },
    {
      id: 2,
      code: 'ASS-2026-002',
      name: '联想启天台式机',
      type: '台式电脑',
      purchaseDate: formatDate(getDateOffset(-260)),
      status: '使用中',
      owner: '刘晨',
      manager: '王敏',
      department: '财务部',
      remark: '固定资产台账专用终端。',
    },
    {
      id: 3,
      code: 'ASS-2026-003',
      name: '惠普 LaserJet 打印机',
      type: '打印机',
      purchaseDate: formatDate(getDateOffset(-320)),
      status: '维修中',
      owner: '行政部',
      manager: '赵凯',
      department: '行政部',
      remark: '近期出现卡纸问题。',
    },
    {
      id: 4,
      code: 'ASS-2026-004',
      name: '投影会议一体机',
      type: '会议设备',
      purchaseDate: formatDate(getDateOffset(-420)),
      status: '使用中',
      owner: '市场部',
      manager: '赵凯',
      department: '市场部',
    },
    {
      id: 5,
      code: 'ASS-2026-005',
      name: '华为平板终端',
      type: '移动设备',
      purchaseDate: formatDate(getDateOffset(-95)),
      status: '闲置',
      manager: '王敏',
      department: '运营部',
    },
    {
      id: 6,
      code: 'ASS-2026-006',
      name: '会议室路由器',
      type: '网络设备',
      purchaseDate: formatDate(getDateOffset(-520)),
      status: '报废',
      manager: '赵凯',
      department: '信息中心',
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
      status: '已通过',
      applyTime: formatDateTime(getDateOffset(-12)),
      approveTime: formatDateTime(getDateOffset(-11)),
      remark: '用于季度结算。',
    },
    {
      id: 2,
      assetId: 1,
      assetCode: 'ASS-2026-001',
      assetName: 'ThinkBook 14 办公笔记本',
      applicant: '周璇',
      department: '项目部',
      status: '待审核',
      applyTime: formatDateTime(getDateOffset(-1)),
      remark: '用于客户现场演示。',
    },
    {
      id: 3,
      assetId: 5,
      assetCode: 'ASS-2026-005',
      assetName: '华为平板终端',
      applicant: '陈诺',
      department: '运营部',
      status: '已归还',
      applyTime: formatDateTime(getDateOffset(-35)),
      approveTime: formatDateTime(getDateOffset(-34)),
      returnTime: formatDateTime(getDateOffset(-29)),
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
      status: '待处理',
      applyTime: formatDateTime(getDateOffset(-2)),
      remark: '双面打印时频繁卡纸。',
    },
    {
      id: 2,
      assetId: 4,
      assetCode: 'ASS-2026-004',
      assetName: '投影会议一体机',
      applicant: '孙倩',
      status: '已修复',
      applyTime: formatDateTime(getDateOffset(-30)),
      handleTime: formatDateTime(getDateOffset(-26)),
      remark: '已更换 HDMI 模块。',
    },
  ];
}

function ensureSeedData(force = false) {
  const assets = readStorage<AssetRecord[]>(ASSET_KEY, []);
  const borrows = readStorage<BorrowRecord[]>(BORROW_KEY, []);
  const repairs = readStorage<RepairRecord[]>(REPAIR_KEY, []);

  if (force || !assets.length) {
    writeStorage(ASSET_KEY, getDefaultAssets());
  }

  if (force || !borrows.length) {
    writeStorage(BORROW_KEY, getDefaultBorrows());
  }

  if (force || !repairs.length) {
    writeStorage(REPAIR_KEY, getDefaultRepairs());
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

function saveAssets(assets: AssetRecord[]) {
  writeStorage(ASSET_KEY, assets);
}

function saveBorrows(borrows: BorrowRecord[]) {
  writeStorage(BORROW_KEY, borrows);
}

function saveRepairs(repairs: RepairRecord[]) {
  writeStorage(REPAIR_KEY, repairs);
}

function updateAssetPatch(assetId: number, patch: Partial<AssetRecord>) {
  const assets = getAssetsSnapshot();
  const nextAssets = assets.map((asset) => (asset.id === assetId ? { ...asset, ...patch } : asset));
  saveAssets(nextAssets);
}

export function initDefaultAssets(force = false) {
  ensureSeedData(force);
  return getAssetsSnapshot();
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
    type: asset.type?.trim() || '办公设备',
    purchaseDate: asset.purchaseDate || formatDate(new Date()),
    status: asset.status || '闲置',
    owner: asset.owner?.trim(),
    manager: asset.manager?.trim(),
    department: asset.department?.trim(),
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
    name: asset.name?.trim(),
    type: asset.type?.trim(),
    owner: asset.owner?.trim(),
    manager: asset.manager?.trim(),
    department: asset.department?.trim(),
    remark: asset.remark?.trim(),
  };
  saveAssets(assets);
  await waitTime(80);
  return assets[index];
}

export async function deleteAssets(ids: number[]) {
  const idSet = new Set(ids);
  const assets = getAssetsSnapshot().filter((asset) => !idSet.has(asset.id));
  const borrows = getBorrowsSnapshot().filter((item) => !idSet.has(item.assetId));
  const repairs = getRepairsSnapshot().filter((item) => !idSet.has(item.assetId));

  saveAssets(assets);
  saveBorrows(borrows);
  saveRepairs(repairs);
  await waitTime(80);
  return ids.length;
}

export async function listBorrowRequests() {
  await waitTime(120);
  return getBorrowsSnapshot();
}

export async function addBorrowRequest(request: Partial<BorrowRecord>) {
  const assets = getAssetsSnapshot();
  const asset = assets.find((item) => item.id === request.assetId);
  if (!asset) {
    throw new Error('未找到对应资产');
  }

  const borrows = getBorrowsSnapshot();
  const item: BorrowRecord = {
    id: nextId(borrows),
    assetId: asset.id,
    assetCode: asset.code,
    assetName: asset.name,
    applicant: request.applicant?.trim() || '匿名申请人',
    department: request.department?.trim(),
    status: '待审核',
    applyTime: formatDateTime(new Date()),
    remark: request.remark?.trim(),
  };

  borrows.unshift(item);
  saveBorrows(borrows);
  await waitTime(80);
  return item;
}

export async function approveBorrowRequest(id: number) {
  const borrows = getBorrowsSnapshot();
  const item = borrows.find((borrow) => borrow.id === id);
  if (!item) {
    return null;
  }

  item.status = '已通过';
  item.approveTime = formatDateTime(new Date());
  item.returnTime = undefined;
  saveBorrows(borrows);
  updateAssetPatch(item.assetId, {
    status: '使用中',
    owner: item.applicant,
    department: item.department,
  });
  await waitTime(80);
  return item;
}

export async function rejectBorrowRequest(id: number) {
  const borrows = getBorrowsSnapshot();
  const item = borrows.find((borrow) => borrow.id === id);
  if (!item) {
    return null;
  }

  item.status = '已拒绝';
  item.approveTime = formatDateTime(new Date());
  item.returnTime = undefined;
  saveBorrows(borrows);
  await waitTime(80);
  return item;
}

export async function markBorrowReturned(id: number) {
  const borrows = getBorrowsSnapshot();
  const item = borrows.find((borrow) => borrow.id === id);
  if (!item) {
    return null;
  }

  item.status = '已归还';
  item.returnTime = formatDateTime(new Date());
  saveBorrows(borrows);
  updateAssetPatch(item.assetId, {
    status: '闲置',
    owner: undefined,
  });
  await waitTime(80);
  return item;
}

export async function listRepairRequests() {
  await waitTime(120);
  return getRepairsSnapshot();
}

export async function addRepairRequest(request: Partial<RepairRecord>) {
  const assets = getAssetsSnapshot();
  const asset = assets.find((item) => item.id === request.assetId);
  if (!asset) {
    throw new Error('未找到对应资产');
  }

  const repairs = getRepairsSnapshot();
  const item: RepairRecord = {
    id: nextId(repairs),
    assetId: asset.id,
    assetCode: asset.code,
    assetName: asset.name,
    applicant: request.applicant?.trim() || '匿名报修人',
    status: '待处理',
    applyTime: formatDateTime(new Date()),
    remark: request.remark?.trim(),
  };

  repairs.unshift(item);
  saveRepairs(repairs);
  updateAssetPatch(asset.id, {
    status: '维修中',
  });
  await waitTime(80);
  return item;
}

export async function resolveRepairRequest(id: number) {
  const repairs = getRepairsSnapshot();
  const item = repairs.find((repair) => repair.id === id);
  if (!item) {
    return null;
  }

  item.status = '已修复';
  item.handleTime = formatDateTime(new Date());
  saveRepairs(repairs);
  updateAssetPatch(item.assetId, {
    status: '闲置',
    owner: undefined,
  });
  await waitTime(80);
  return item;
}

export async function deleteRepairRequest(ids: number[]) {
  const idSet = new Set(ids);
  const repairs = getRepairsSnapshot().filter((item) => !idSet.has(item.id));
  saveRepairs(repairs);
  await waitTime(80);
  return ids.length;
}

export async function getAssetDashboard(): Promise<AssetDashboard> {
  await waitTime(60);
  const assets = getAssetsSnapshot();
  const borrows = getBorrowsSnapshot();
  const repairs = getRepairsSnapshot();

  const statusCountMap: Record<AssetStatus, number> = {
    闲置: 0,
    使用中: 0,
    维修中: 0,
    报废: 0,
  };
  const typeCountMap: Record<string, number> = {};
  const monthCountMap: Record<string, number> = {};

  assets.forEach((asset) => {
    statusCountMap[asset.status] += 1;
    typeCountMap[asset.type] = (typeCountMap[asset.type] || 0) + 1;
    const monthKey = asset.purchaseDate.slice(0, 7);
    monthCountMap[monthKey] = (monthCountMap[monthKey] || 0) + 1;
  });

  const sortByTimeDesc = <T extends { applyTime: string }>(list: T[]) =>
    [...list].sort((a, b) => new Date(b.applyTime).getTime() - new Date(a.applyTime).getTime());

  return {
    totalAssets: assets.length,
    idleAssets: statusCountMap.闲置,
    inUseAssets: statusCountMap.使用中,
    repairingAssets: statusCountMap.维修中,
    scrappedAssets: statusCountMap.报废,
    borrowPending: borrows.filter((item) => item.status === '待审核').length,
    borrowApproved: borrows.filter((item) => item.status === '已通过').length,
    borrowRejected: borrows.filter((item) => item.status === '已拒绝').length,
    borrowReturned: borrows.filter((item) => item.status === '已归还').length,
    repairPending: repairs.filter((item) => item.status === '待处理').length,
    repairResolved: repairs.filter((item) => item.status === '已修复').length,
    typeStats: Object.entries(typeCountMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
    statusStats: assetStatusOptions.map((name) => ({ name, value: statusCountMap[name] })),
    monthlyPurchaseStats: Object.entries(monthCountMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-6),
    latestBorrows: sortByTimeDesc(borrows).slice(0, 5),
    latestRepairs: sortByTimeDesc(repairs).slice(0, 5),
  };
}
