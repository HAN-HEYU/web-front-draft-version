import { PageContainer } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import React from 'react';

import {
  listBorrowRequests,
} from '@/services/api/asset';

const BorrowPage = () => {
  const handleLoadData = async () => {
    try {
      const data = await listBorrowRequests();
      message.success(`已加载 ${data.length} 条借用申请`);
    } catch (error) {
      message.error('加载失败');
    }
  };

  return (
    <PageContainer title="资产借用">
      <Button type="primary" onClick={handleLoadData}>
        加载数据
      </Button>
      <p style={{ marginTop: 16 }}>资产借用系统开发中，请稍候...</p>
    </PageContainer>
  );
};

export default BorrowPage;
