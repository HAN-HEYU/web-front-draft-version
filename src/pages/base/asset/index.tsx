import { PageContainer } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import React from 'react';

import {
  listAssets,
  initDefaultAssets,
} from '@/services/api/asset';

const AssetPage = () => {
  const handleInitialize = async () => {
    try {
      initDefaultAssets();
      const assets = await listAssets();
      message.success(`已初始化 ${assets.length} 条资产数据`);
    } catch (error) {
      message.error('初始化失败');
    }
  };

  return (
    <PageContainer title="资产管理">
      <Button type="primary" onClick={handleInitialize}>
        初始化示例数据
      </Button>
      <p style={{ marginTop: 16 }}>资产管理系统开发中，请稍候...</p>
    </PageContainer>
  );
};

export default AssetPage;