import React from 'react';

export interface LoadingProps {
  label?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  label = 'Loading...',
  fullScreen = false,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={fullScreen ? 'loading loading-fullscreen' : 'loading'}
    >
      <span className="spinner" aria-hidden="true" />
      <span className="loading-label">{label}</span>
    </div>
  );
};

export interface SkeletonProps {
  variant?: 'text' | 'title' | 'avatar' | 'block';
  className?: string;
}

/** A single grey placeholder bar, circle or block with a shimmer. */
export const Skeleton: React.FC<SkeletonProps> = ({ variant = 'text', className }) => (
  <span
    className={['skeleton', `skeleton-${variant}`, className].filter(Boolean).join(' ')}
    aria-hidden="true"
  />
);

export interface SkeletonListProps {
  /** Number of placeholder cards */
  count?: number;
  label?: string;
}

/** Placeholder cards shaped like the app's list cards, for use while a list loads. */
export const SkeletonList: React.FC<SkeletonListProps> = ({ count = 3, label = 'Loading...' }) => (
  <div className="skeleton-list" role="status" aria-live="polite">
    <span className="sr-only">{label}</span>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="skeleton-card">
        <Skeleton variant="avatar" />
        <div className="skeleton-card-body">
          <Skeleton variant="title" />
          <Skeleton />
          <Skeleton className="skeleton-short" />
        </div>
      </div>
    ))}
  </div>
);

export interface PageSkeletonProps {
  title: string;
  subtitle?: string;
  /** dashboard: stat cards + two panels, grid: two-column cards, list: stacked cards */
  layout?: 'dashboard' | 'grid' | 'list';
  count?: number;
  label?: string;
  /** Narrow pages (requests, notifications) keep the same width while loading */
  narrow?: boolean;
}

/** The page header plus grey placeholder content shaped like the page that is loading. */
export const PageSkeleton: React.FC<PageSkeletonProps> = ({
  title,
  subtitle,
  layout = 'list',
  count = 3,
  label = 'Loading...',
  narrow = false,
}) => {
  const cards = Array.from({ length: count }, (_, i) => (
    <div key={i} className="skeleton-card">
      <Skeleton variant="avatar" />
      <div className="skeleton-card-body">
        <Skeleton variant="title" />
        <Skeleton />
        <Skeleton className="skeleton-short" />
      </div>
    </div>
  ));

  return (
    <section className={narrow ? 'page page-narrow' : 'page'} aria-busy="true">
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div role="status" aria-live="polite">
        <span className="sr-only">{label}</span>

        {layout === 'dashboard' && (
          <>
            <div className="stats-grid">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="skeleton-card skeleton-stat">
                  <Skeleton variant="avatar" />
                  <div className="skeleton-card-body">
                    <Skeleton variant="title" className="skeleton-short" />
                    <Skeleton />
                  </div>
                </div>
              ))}
            </div>
            <div className="dashboard-grid">
              <div className="skeleton-list">{cards.slice(0, 2)}</div>
              <div className="skeleton-list">{cards.slice(0, 2)}</div>
            </div>
          </>
        )}

        {layout === 'grid' && <div className="match-grid">{cards}</div>}

        {layout === 'list' && <div className="skeleton-list">{cards}</div>}
      </div>
    </section>
  );
};

export default Loading;
