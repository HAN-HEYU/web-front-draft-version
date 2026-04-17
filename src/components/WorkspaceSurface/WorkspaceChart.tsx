import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import React, { useEffect, useRef } from 'react';

type WorkspaceChartProps = {
  option: EChartsOption;
  height?: number;
  className?: string;
};

const WorkspaceChart: React.FC<WorkspaceChartProps> = ({
  option,
  height = 320,
  className = 'workspace-chart',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const chart = echarts.init(containerRef.current);
    chart.setOption(option, true);

    const handleResize = () => {
      chart.resize();
    };

    window.addEventListener('resize', handleResize);
    setTimeout(handleResize, 0);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
    };
  }, [option]);

  return <div ref={containerRef} className={className} style={{ height }} />;
};

export default WorkspaceChart;
