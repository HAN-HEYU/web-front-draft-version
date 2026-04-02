/**
 * @see https://umijs.org/zh-CN/plugins/plugin-access
 * */
export default function access(initialState: { currentToken?: API.Token } | undefined) {
  const { currentToken } = initialState || {};
  const { privSet = [], userCode, role } = currentToken || {};

  const canVisit = (routeName?: string) => {
    if (!routeName) {
      return false;
    }

    return userCode === 'root' || privSet.includes('*') || privSet.includes(`${routeName}.page`);
  };

  return {
    isAdmin: role === 'admin',
    isUser: role === 'user',
    hasPrivilege: (route: any) => {
      return canVisit(route?.name);
    },
    canVisit,
  };
}
