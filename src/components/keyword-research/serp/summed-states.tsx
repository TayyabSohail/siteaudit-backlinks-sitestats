'use client';

import { Info } from 'lucide-react';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { SerpStats } from '@/types/serp';

type SummedStatsProps = {
  stats: SerpStats;
};
export function SummedStats({ stats }: SummedStatsProps) {
  const { average, lowest } = stats;
  return (
    <div className='mt-4 rounded-lg border bg-background'>
      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b'>
              <th className='py-3 pl-4 text-left text-sm font-semibold text-muted-foreground'>
                Summed Stats
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                PA
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                DA
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                Doms
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                DomsD
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                Auth
              </th>
              <th className='px-4 py-3 text-center text-sm font-semibold text-muted-foreground'>
                Links
              </th>
              <th className='flex items-center justify-center gap-1 py-3 pr-4 text-sm font-bold text-muted-foreground'>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className='flex items-center gap-1'>
                        Links Score
                        <Info className='h-4 w-4' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Score based on linking domains</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className='border-b'>
              <td className='py-3 pl-4 text-sm font-semibold text-muted-foreground'>
                Lowest
              </td>
              <td className='px-4 py-3 text-center text-sm'>{lowest.pa}</td>
              <td className='px-4 py-3 text-center text-sm'>{lowest.da}</td>
              <td className='px-4 py-3 text-center text-sm'>
                {lowest.doms.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {lowest.domsD.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {lowest.auth.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {lowest.links.toLocaleString()}
              </td>
              <td
                className='text-bold border py-3 pr-4 text-center text-xs'
                rowSpan={2}
              >
                <span className='text-2xl font-semibold text-muted-foreground'>
                  {lowest.linksScore}
                </span>{' '}
                <br /> You may need{' '}
                {average.requiredLinkingDomains.toLocaleString()} linking
                domains to rank on 1st page
              </td>
            </tr>
            <tr>
              <td className='py-3 pl-4 text-sm font-semibold text-muted-foreground'>
                Average
              </td>
              <td className='px-4 py-3 text-center text-sm'>{average.pa}</td>
              <td className='px-4 py-3 text-center text-sm'>{average.da}</td>
              <td className='px-4 py-3 text-center text-sm'>
                {average.doms.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {average.domsD.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {average.auth.toLocaleString()}
              </td>
              <td className='px-4 py-3 text-center text-sm'>
                {average.links.toLocaleString()}
              </td>
              {/* <td className="py-3 pr-4 text-right text-sm text-muted-foreground">
             </td> */}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
