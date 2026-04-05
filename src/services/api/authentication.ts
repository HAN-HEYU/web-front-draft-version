const AUTH_STORAGE_KEY = 'asset_management_current_user';
const REGISTERED_ACCOUNTS_STORAGE_KEY = 'asset_management_registered_accounts';

export type LoginParams = {
  userId: string;
  password: string;
  autoLogin?: boolean;
  type?: API.UserRole;
};

export type RegisterParams = {
  userId: string;
  password: string;
  nickName?: string;
  department?: string;
  email?: string;
  phone?: string;
};

type RegisteredAccount = {
  userId: string;
  password: string;
  userCode: string;
  nickName?: string;
  department?: string;
  email?: string;
  phone?: string;
};

const ROLE_PRIVILEGES: Record<API.UserRole, string[]> = {
  admin: [
    'welcome.page',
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

function normalizeAvatarUrl(value?: string) {
  return value?.trim() || '';
}

function normalizeToken(user: API.Token): API.Token {
  return {
    ...user,
    nickName: user.nickName || user.userName,
    avatar: normalizeAvatarUrl(user.avatar),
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

function readRegisteredAccounts(): RegisteredAccount[] {
  if (!isBrowser()) {
    return [];
  }

  const raw = window.localStorage.getItem(REGISTERED_ACCOUNTS_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as RegisteredAccount[];
  } catch (error) {
    console.error(error);
    window.localStorage.removeItem(REGISTERED_ACCOUNTS_STORAGE_KEY);
    return [];
  }
}

function saveRegisteredAccounts(accounts: RegisteredAccount[]) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(REGISTERED_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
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

function buildRegisteredUserToken(account: RegisteredAccount): API.Token {
  return normalizeToken({
    userName: account.userId,
    userCode: account.userCode,
    role: 'user',
    nickName: account.nickName || account.userId,
    avatar: '',
    email: account.email || '',
    phone: account.phone || '',
    department: account.department || ROLE_DEMO_ACCOUNT.user.department,
    locale: 'zh-CN',
    privSet: ROLE_PRIVILEGES.user,
  });
}

export function getDemoAccounts() {
  return ROLE_DEMO_ACCOUNT;
}

export async function registerUser(params: RegisterParams) {
  const userId = params.userId.trim();
  const userIdLower = userId.toLowerCase();
  const registeredAccounts = readRegisteredAccounts();
  const demoNameTaken = Object.values(ROLE_DEMO_ACCOUNT).some(
    (account) => account.userName.toLowerCase() === userIdLower,
  );
  const registeredTaken = registeredAccounts.some(
    (account) => account.userId.toLowerCase() === userIdLower,
  );

  if (!userId) {
    throw new Error('请输入注册账号');
  }

  if (!params.password.trim()) {
    throw new Error('请输入注册密码');
  }

  if (demoNameTaken || registeredTaken) {
    throw new Error('该账号已存在，请更换用户名');
  }

  const nextAccount: RegisteredAccount = {
    userId,
    password: params.password,
    userCode: `user_${Date.now()}`,
    nickName: params.nickName?.trim() || userId,
    department: params.department?.trim() || ROLE_DEMO_ACCOUNT.user.department,
    email: params.email?.trim(),
    phone: params.phone?.trim(),
  };

  registeredAccounts.unshift(nextAccount);
  saveRegisteredAccounts(registeredAccounts);
  return buildRegisteredUserToken(nextAccount);
}

export async function login(params: LoginParams) {
  const role = params.type || 'user';
  let token: API.Token;

  if (role === 'admin') {
    const account = ROLE_DEMO_ACCOUNT.admin;
    if (
      params.userId.trim().toLowerCase() !== account.userName.toLowerCase() ||
      params.password !== account.password
    ) {
      throw new Error('管理员账号请使用 admin / admin123');
    }

    token = buildToken('admin', params.userId);
  } else {
    const demoAccount = ROLE_DEMO_ACCOUNT.user;
    const registeredAccount = readRegisteredAccounts().find(
      (account) => account.userId.toLowerCase() === params.userId.trim().toLowerCase(),
    );

    if (
      params.userId.trim().toLowerCase() === demoAccount.userName.toLowerCase() &&
      params.password === demoAccount.password
    ) {
      token = buildToken('user', params.userId);
    } else if (registeredAccount && registeredAccount.password === params.password) {
      token = buildRegisteredUserToken(registeredAccount);
    } else {
      throw new Error('普通用户请使用 user / user123，或使用已注册账号登录');
    }
  }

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
    avatar: normalizeAvatarUrl(payload.avatar ?? currentUser.avatar),
  };
  const normalizedUser = normalizeToken(nextUser);
  saveCurrentUser(normalizedUser);
  return normalizedUser;
}
