const AUTH_STORAGE_KEY = 'asset_management_current_user';

export type LoginParams = {
  userId: string;
  password: string;
  autoLogin?: boolean;
  type?: API.UserRole;
};

const ROLE_PRIVILEGES: Record<API.UserRole, string[]> = {
  admin: [
    'welcome.page',
    'department.page',
    'departmentDetail.page',
    'asset.page',
    'borrow.page',
    'repair.page',
    'charts.page',
    'admin.page',
    'loginLog.page',
    'onlineUser.page',
  ],
  user: ['welcome.page', 'borrow.page', 'repair.page'],
};

const ROLE_DEMO_ACCOUNT: Record<
  API.UserRole,
  { userName: string; password: string; userCode: string; department: string }
> = {
  admin: {
    userName: 'admin',
    password: 'admin123',
    userCode: 'root',
    department: '信息中心',
  },
  user: {
    userName: 'user',
    password: 'user123',
    userCode: 'user001',
    department: '项目部',
  },
};

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function saveCurrentUser(user: API.Token) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

function normalizeToken(user: API.Token): API.Token {
  return {
    ...user,
    nickName: user.nickName || user.userName,
    avatar: user.avatar || '',
    email: user.email || '',
    phone: user.phone || '',
    locale: user.locale || 'zh-CN',
  };
}

function readCurrentUser(): API.Token | undefined {
  if (!isBrowser()) {
    return undefined;
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return undefined;
  }

  try {
    return normalizeToken(JSON.parse(raw) as API.Token);
  } catch (error) {
    console.error(error);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return undefined;
  }
}

function buildToken(role: API.UserRole, userName?: string): API.Token {
  const account = ROLE_DEMO_ACCOUNT[role];

  return {
    userName: userName?.trim() || account.userName,
    userCode: role === 'admin' ? 'root' : account.userCode,
    role,
    nickName: role === 'admin' ? '系统管理员' : '普通用户',
    avatar: '',
    email: role === 'admin' ? 'admin@example.com' : 'user@example.com',
    phone: role === 'admin' ? '13800000000' : '13900000000',
    department: account.department,
    locale: 'zh-CN',
    privSet: ROLE_PRIVILEGES[role],
  };
}

export function getDemoAccounts() {
  return ROLE_DEMO_ACCOUNT;
}

export async function login(params: LoginParams) {
  const role = params.type || 'user';
  const account = ROLE_DEMO_ACCOUNT[role];
  const expectedUserName = account.userName;
  const expectedPassword = account.password;

  if (
    params.userId.trim().toLowerCase() !== expectedUserName.toLowerCase() ||
    params.password !== expectedPassword
  ) {
    throw new Error(
      role === 'admin' ? '管理员账号请使用 admin / admin123' : '普通用户账号请使用 user / user123',
    );
  }

  const token = buildToken(role, params.userId);
  saveCurrentUser(token);
  return normalizeToken(token);
}

export async function logout() {
  if (isBrowser()) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export async function getCurrentUser() {
  return readCurrentUser();
}

export async function updateCurrentUserProfile(
  payload: Partial<
    Pick<API.Token, 'nickName' | 'avatar' | 'email' | 'phone' | 'department' | 'locale'>
  >,
) {
  const currentUser = readCurrentUser();
  if (!currentUser) {
    return undefined;
  }

  const nextUser: API.Token = {
    ...currentUser,
    ...payload,
  };
  const normalizedUser = normalizeToken(nextUser);
  saveCurrentUser(normalizedUser);
  return normalizedUser;
}
