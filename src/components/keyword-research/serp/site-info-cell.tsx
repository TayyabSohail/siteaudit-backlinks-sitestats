import { CellContext } from '@tanstack/react-table';
import Link from 'next/link';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import Favicon from '@/components/common/favicon';

import { cn } from '@/lib/utils';

type SiteInfoCellProps = {
  cell: CellContext<SerpAnalysis, unknown>;
  className?: string;
  // todo: add a prop to specify colors depending on the cell value
};
export function SiteInfoCell({ cell, className }: SiteInfoCellProps) {
  const data = cell.row.original;
  return (
    <div className={cn('group flex items-center gap-2')}>
      <Favicon
        src={data.favicon}
        title={data.title}
        className='scale-100 transition-all group-hover:scale-150'
      />
      <Link
        href={data.url}
        className={cn('flex max-w-72 flex-col', className)}
        target='_blank'
      >
        <span className='truncate text-sm font-semibold'>{data.title}</span>
        <span className='truncate text-xs text-muted-foreground group-hover:underline'>
          {data.url}
        </span>
      </Link>
    </div>
  );
}
