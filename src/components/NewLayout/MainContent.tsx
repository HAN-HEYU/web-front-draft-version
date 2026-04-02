import React from 'react';

type MainContentProps = {
	children: React.ReactNode;
};

const MainContent: React.FC<MainContentProps> = ({ children }) => {
	return (
		<main className="nl-main">
			<section className="nl-main-inner">{children}</section>
		</main>
	);
};

export default MainContent;
