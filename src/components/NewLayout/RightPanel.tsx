import React from 'react';

const RightPanel: React.FC = () => {
	return (
		<aside className="nl-right-panel">
			<section className="nl-panel-block">
				<h4>快捷操作</h4>
				<p>把常用入口集中到这里，减少菜单层级跳转。</p>
			</section>
			<section className="nl-panel-block">
				<h4>统计概览</h4>
				<p>可放置今日借还、待报修、在线用户等关键指标。</p>
			</section>
			<section className="nl-panel-block">
				<h4>通知提醒</h4>
				<p>可接入系统公告、审批提醒与异常告警。</p>
			</section>
		</aside>
	);
};

export default RightPanel;
