import { waitTime } from '@/utils/request';

const STORAGE_KEY = 'fixed_asset_management_assets';
const BORROW_KEY = 'fixed_asset_management_borrows';
const REPAIR_KEY = 'fixed_asset_management_repairs';

export type AssetStatus = '闲置' | '使用中' | '维修中' | '报废';

export interface AssetVO {
  id: number;
  code: string;
  name: string;
  type: string;
  purchaseDate: string;
  status: AssetStatus;
  owner?: string;
  manager?: string;
}

export interface BorrowRequestVO {
  id: number;
  assetId: number;
  assetName: string;
  applicant: string;
  status: '待审核' | '已通过' | '已拒绝' | '已归还';
  applyTime: string;
  approveTime?: string;
  remark?: string;
}

export interface RepairRequestVO {
  id: number;
  assetId: number;
  assetName: string;
  applicant: string;
  status: '待处理' | '已修复';
  applyTime: string;
  handleTime?: string;
  remark?: string;
}

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function readStorage<T>(key: string, initial: T): T {
  if (!isBrowser) return initial;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return initial;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.error(e);
    return initial;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value || []));
  } catch (e) {
    console.error(e);
  }
}

export function initDefaultAssets() {
  const list = readStorage<AssetVO[]>(STORAGE_KEY, []);
  if (list.length === 0) {
    const now = new Date();
    const toStr = (d: Date) => d.toISOString().slice(0, 10);
    const defaultData: AssetVO[] = [
      {
        id: 1,
        code: 'ASS-0001',
        name: '笔记本电脑',
        type: '电脑',
        purchaseDate: toStr(new Date(now.getFullYear(), now.getMonth() - 3, 8)),
        status: '闲置',
        manager: '张三',
      },
      {
        id: 2,
        code: 'ASS-0002',
        name: '打印机',
        type: '办公设备',
        purchaseDate: toStr(new Date(now.getFullYear(), now.getMonth() - 6, 12)),
        status: '使用中',
        owner: '李四',
        manager: '张三',
      },
      {
        id: 3,
        code: 'ASS-0003',
        name: '投影仪',
        type: '会议设备',
        purchaseDate: toStr(new Date(now.getFullYear(), now.getMonth() - 10, 3)),
        status: '维修中',
        owner: '王五',
        manager: '张三',
      },
    ];
    writeStorage(STORAGE_KEY, defaultData);
    return defaultData;
  }
  return list;
}

export async function listAssets() {
  await waitTime(100);
  const list = readStorage<AssetVO[]>(STORAGE_KEY, []);
  if (!list || list.length === 0) {
    return initDefaultAssets();
  }
  return list;
}

export async function addAsset(asset: Partial<AssetVO>) {
  const list = readStorage<AssetVO[]>(STORAGE_KEY, []);
  const nextId = list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1;
  const nextAsset: AssetVO = {
    id: nextId,
    code: asset.code || `ASS-${String(nextId).padStart(4, '0')}`,
    name: asset.name || '',
    type: asset.type || '',
    purchaseDate: asset.purchaseDate || new Date().toISOString().slice(0, 10),
    status: asset.status || '闲置',
    owner: asset.owner,
    manager: asset.manager,
  };
  list.unshift(nextAsset);
  writeStorage(STORAGE_KEY, list);
  return nextAsset;
}

export async function updateAsset(asset: AssetVO) {
  const list = readStorage<AssetVO[]>(STORAGE_KEY, []);
  const idx = list.findIndex((item) => item.id === asset.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...asset };
    writeStorage(STORAGE_KEY, list);
    return list[idx];
  }
  return null;
}

export async function deleteAssets(ids: number[]) {
  const list = readStorage<AssetVO[]>(STORAGE_KEY, []);
  const newList = list.filter((item) => !ids.includes(item.id));
  writeStorage(STORAGE_KEY, newList);
  return newList.length;
}

export async function listBorrowRequests() {
  await waitTime(80);
  return readStorage<BorrowRequestVO[]>(BORROW_KEY, []);
}

export async function addBorrowRequest(request: Partial<BorrowRequestVO>) {
  const list = readStorage<BorrowRequestVO[]>(BORROW_KEY, []);
  const nextId = list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1;
  const now = new Date().toISOString();
  const item: BorrowRequestVO = {
    id: nextId,
    assetId: request.assetId!,
    assetName: request.assetName || '',
    applicant: request.applicant || '未知用户',
    status: '待审核',
    applyTime: now,
    remark: request.remark,
  };
  list.unshift(item);
  writeStorage(BORROW_KEY, list);
  return item;
}

export async function updateBorrowRequest(request: BorrowRequestVO) {
  const list = readStorage<BorrowRequestVO[]>(BORROW_KEY, []);
  const idx = list.findIndex((item) => item.id === request.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...request };
    writeStorage(BORROW_KEY, list);
    return list[idx];
  }
  return null;
}

export async function listRepairRequests() {
  await waitTime(80);
  return readStorage<RepairRequestVO[]>(REPAIR_KEY, []);
}

export async function addRepairRequest(request: Partial<RepairRequestVO>) {
  const list = readStorage<RepairRequestVO[]>(REPAIR_KEY, []);
  const nextId = list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1;
  const now = new Date().toISOString();
  const item: RepairRequestVO = {
    id: nextId,
    assetId: request.assetId!,
    assetName: request.assetName || '',
    applicant: request.applicant || '未知用户',
    status: '待处理',
    applyTime: now,
    remark: request.remark,
  };
  list.unshift(item);
  writeStorage(REPAIR_KEY, list);
  return item;
}

export async function updateRepairRequest(request: RepairRequestVO) {
  const list = readStorage<RepairRequestVO[]>(REPAIR_KEY, []);
  const idx = list.findIndex((item) => item.id === request.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...request };
    writeStorage(REPAIR_KEY, list);
    return list[idx];
  }
  return null;
}
