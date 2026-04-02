import { PageContainer } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import React from 'react';

import {
  listRepairRequests,
} from '@/services/api/asset';

const RepairPage = () => {
  const handleLoadData = async () => {
    try {
      const data = await listRepairRequests();
      message.success(`已加载 ${data.length} 条维修申请`);
    } catch (error) {
      message.error('加载失败');
    }
  };

  return (
    <PageContainer title="维修申请">
      <Button type="primary" onClick={handleLoadData}>
        加载数据
      </Button>
      <p style={{ marginTop: 16 }}>维修管理系统开发中，请稍候...</p>
    </PageContainer>
  );
};

export default RepairPage;
