import classNames from 'classnames';
import { Card, Typography } from 'antd';
import type { CardProps } from 'antd';
import React from 'react';
import './index.less';

type WorkspaceHighlightTone = 'default' | 'accent' | 'warm' | 'danger';

type WorkspaceHighlight = {
  label: string;
  value: React.ReactNode;
  tone?: WorkspaceHighlightTone;
};

type WorkspaceAside = {
  title: string;
  value: React.ReactNode;
  meta?: React.ReactNode;
};

type WorkspacePageProps = {
  eyebrow?: string;
  title: string;
  description: React.ReactNode;
  highlights?: WorkspaceHighlight[];
  actions?: React.ReactNode;
  aside?: WorkspaceAside;
  className?: string;
  children: React.ReactNode;
};

type WorkspaceMetricCardProps = {
  label: string;
  value: React.ReactNode;
  helper?: React.ReactNode;
  tone?: WorkspaceHighlightTone;
  className?: string;
};

type WorkspacePanelProps = CardProps & {
  className?: string;
};

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  eyebrow = 'Workspace',
  title,
  description,
  highlights,
  actions,
  aside,
  className,
  children,
}) => {
  return (
    <div className={classNames('workspace-page', className)}>
      <section className="workspace-page-hero">
        <div className="workspace-page-copy">
          <div className="workspace-page-eyebrow">{eyebrow}</div>
          <Typography.Title level={1} className="workspace-page-title">
            {title}
          </Typography.Title>
          <Typography.Paragraph className="workspace-page-description">
            {description}
          </Typography.Paragraph>

          {highlights?.length ? (
            <div className="workspace-page-highlights">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className={classNames(
                    'workspace-page-highlight',
                    item.tone ? `tone-${item.tone}` : undefined,
                  )}
                >
                  <div className="workspace-page-highlight-label">{item.label}</div>
                  <div className="workspace-page-highlight-value">{item.value}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="workspace-page-actions">
          {actions ? <div className="workspace-page-actions-inner">{actions}</div> : <div />}
          {aside ? (
            <div className="workspace-page-aside">
              <div className="workspace-page-aside-title">{aside.title}</div>
              <div className="workspace-page-aside-value">{aside.value}</div>
              {aside.meta ? <div className="workspace-page-aside-meta">{aside.meta}</div> : null}
            </div>
          ) : null}
        </div>
      </section>

      {children}
    </div>
  );
};

export const WorkspaceMetricCard: React.FC<WorkspaceMetricCardProps> = ({
  label,
  value,
  helper,
  tone = 'default',
  className,
}) => {
  return (
    <Card className={classNames('workspace-metric-card', `tone-${tone}`, className)} bordered={false}>
      <div className="workspace-metric-label">{label}</div>
      <div className="workspace-metric-value">{value}</div>
      {helper ? <div className="workspace-metric-helper">{helper}</div> : null}
    </Card>
  );
};

export const WorkspacePanel: React.FC<WorkspacePanelProps> = ({ className, ...props }) => {
  return <Card bordered={false} className={classNames('workspace-panel', className)} {...props} />;
};
