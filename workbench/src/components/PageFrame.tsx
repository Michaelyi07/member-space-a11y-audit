import CheckZone from './CheckZone';

export default function PageFrame({ page, children }: { page: string; children: React.ReactNode }) {
  return (
    <div className="page" data-t="page">
      <h2 className="page-title" data-t="page-title">{page}</h2>
      <div className="content-grid" data-t="content-grid">{children}</div>
      <CheckZone page={page} />
    </div>
  );
}
