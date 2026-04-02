import React from 'react';
import { Drawer } from 'antd';

export type NewLayoutMenuItem = {
	key: string;
	label: string;
	path: string;
};

type SidebarProps = {
	items: NewLayoutMenuItem[];
	activePath?: string;
	isMobile: boolean;
	mobileOpen: boolean;
	onCloseMobile: () => void;
	onNavigate: (path: string) => void;
};

const SidebarInner: React.FC<{
	items: NewLayoutMenuItem[];
	activePath?: string;
	onNavigate: (path: string) => void;
}> = ({ items, activePath, onNavigate }) => {
	return (
		<nav className="nl-sidebar-nav">
			<div className="nl-sidebar-title">导航菜单</div>
			<ul className="nl-sidebar-list">
				{items.map((item) => (
					<li key={item.key}>
						<button
							type="button"
							className={`nl-sidebar-item ${activePath === item.path ? 'is-active' : ''}`}
							onClick={() => onNavigate(item.path)}
						>
							{item.label}
						</button>
					</li>
				))}
			</ul>
		</nav>
	);
};

const Sidebar: React.FC<SidebarProps> = ({
	items,
	activePath,
	isMobile,
	mobileOpen,
	onCloseMobile,
	onNavigate,
}) => {
	if (isMobile) {
		return (
			<Drawer
				placement="left"
				open={mobileOpen}
				onClose={onCloseMobile}
				bodyStyle={{ padding: 0 }}
				width={260}
			>
				<SidebarInner items={items} activePath={activePath} onNavigate={onNavigate} />
			</Drawer>
		);
	}

	return (
		<aside className="nl-sidebar">
			<SidebarInner items={items} activePath={activePath} onNavigate={onNavigate} />
		</aside>
	);
};

export default Sidebar;
