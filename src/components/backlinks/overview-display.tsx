'use client';

import {
  CategoryScale,
  Chart as ChartJS,
  ChartOptions,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Title,
  Tooltip,
  TooltipItem,
} from 'chart.js';
import { format, isValid, parse } from 'date-fns';
import { Terminal } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Line } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';

import Favicon from '@/components/common/favicon';
import Loader from '@/components/common/loader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Register Chart.js components (still needed for types)
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
);

// Define the expected data structure from the server action
interface TimeseriesItem {
  date: string;
  rank?: number | null;
  backlinks?: number | null;
  referring_pages?: number | null;
  referring_domains?: number | null;
  referring_main_domains?: number | null;
}

interface DomainPageItem {
  page?: string;
  meta?: {
    title?: string;
  };
  page_summary?: {
    referring_domains?: number;
    backlinks?: number;
  };
}

interface OverviewData {
  timeseries?: TimeseriesItem[];
  domainPages?: DomainPageItem[];
}

interface OverviewDisplayProps {
  decodedDomain: string;
  data: OverviewData | null;
  isLoading: boolean;
  error: string | null;
}

// Helper to format large numbers
const formatNumber = (num?: number | null): string => {
  if (num === undefined || num === null) return '-';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return num.toString();
};

export default function OverviewDisplay({
  decodedDomain,
  data,
  isLoading,
  error,
}: OverviewDisplayProps) {
  // --- Log Raw Data Prop ---
  console.log('OverviewDisplay received data prop:', data);
  // --- End Log ---

  // Data processing for display
  const latestTimeseries = data?.timeseries?.[data.timeseries.length - 1];
  const topPages = data?.domainPages?.slice(0, 5) ?? [];

  // Prepare chart data as {x, y} objects for time scale
  const mapToXY = (key: keyof TimeseriesItem) =>
    (data?.timeseries
      ?.map((item) => {
        // Removed index as it wasn't used in final version
        const yValue = item[key];
        const numericY =
          typeof yValue === 'number'
            ? yValue
            : yValue
              ? parseFloat(String(yValue))
              : null;

        let dateValue: number | null = null;
        try {
          // Try multiple date formats
          let parsedDate;
          
          // Try ISO date format first (yyyy-MM-dd)
          if (item.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
            parsedDate = parse(item.date, 'yyyy-MM-dd', new Date());
          }
          // Try datetime format (yyyy-MM-dd HH:mm:ss XXX)
          else if (item.date.includes(' ')) {
            parsedDate = parse(
              item.date,
              'yyyy-MM-dd HH:mm:ss XXX',
              new Date(),
            );
          }
          // Try ISO 8601 format
          else {
            parsedDate = new Date(item.date);
          }
          
          if (isValid(parsedDate)) {
            dateValue = parsedDate.valueOf();
          } else {
            // console.warn(`Invalid date object for: ${item.date}`);
          }

          if (dateValue === null) {
            // console.warn(`Invalid date format resulted in null timestamp: ${item.date}`);
            return null;
          }
          return {
            x: dateValue,
            y: numericY !== null && !isNaN(numericY) ? numericY : null,
          };
        } catch (e) {
          // console.error(`Error parsing date string: ${item.date}`, e);
          return null;
        }
      })
      .filter((item) => item !== null) as { x: number; y: number | null }[]) ??
    [];

  const domainPowerData = mapToXY('rank');
  const refDomainsData = mapToXY('referring_domains');
  const backlinksData = mapToXY('backlinks');

  // Log the final arrays passed to charts
  console.log('Processed Domain Power Chart Data:', domainPowerData);
  console.log('Processed Referring Domains Chart Data:', refDomainsData);
  console.log('Processed Backlinks Chart Data:', backlinksData);

  // --- Chart Configuration ---
  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'month',
          tooltipFormat: 'MMM yyyy', // Format for tooltip
          displayFormats: {
            month: 'MMM yy', // Format for axis labels
          },
        },
        title: {
          display: false,
        },
        grid: {
          display: false, // Hide vertical grid lines
        },
        ticks: {
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6, // Limit number of x-axis labels
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: false,
        },
        grid: {
          color: 'rgba(200, 200, 200, 0.2)', // Lighter grid lines
        },
        ticks: {
          callback: function (value) {
            const numValue = Number(value);
            if (numValue >= 1_000_000)
              return `${(numValue / 1_000_000).toFixed(0)}M`;
            if (numValue >= 1_000) return `${(numValue / 1_000).toFixed(0)}K`;
            return numValue;
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false, // Hide legend
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          title: function (tooltipItems: TooltipItem<'line'>[]) {
            const date = new Date(tooltipItems[0].parsed.x);
            return isValid(date) ? format(date, 'MMMM yyyy') : '';
          },
          label: function (context: TooltipItem<'line'>) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += formatNumber(context.parsed.y);
            }
            return label;
          },
        },
      },
    },
    elements: {
      line: {
        tension: 0.1, // Slight curve to lines
        borderColor: 'hsl(var(--primary))',
        borderWidth: 2,
      },
      point: {
        radius: 0, // Hide points by default
        hoverRadius: 4,
        backgroundColor: 'hsl(var(--primary))',
      },
    },
  };

  const domainPowerChartData = {
    datasets: [
      {
        label: 'Domain Power',
        data: domainPowerData,
        borderColor: 'rgb(75, 192, 192)', // Example color
      },
    ],
  };

  const refDomainsChartData = {
    datasets: [
      {
        label: 'Referring Domains',
        data: refDomainsData,
        borderColor: 'rgb(255, 99, 132)', // Example color
      },
    ],
  };

  const backlinksChartData = {
    datasets: [
      {
        label: 'Backlinks',
        data: backlinksData,
        borderColor: 'rgb(54, 162, 235)', // Example color
      },
    ],
  };

  // --- Rendering Logic ---

  if (isLoading) {
    return (
      <div className='flex justify-center py-10'>
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant='destructive' className='mb-4'>
        <Terminal className='size-4' />
        <AlertTitle>Error Loading Overview Data</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!data || (!data.timeseries?.length && !data.domainPages?.length)) {
    return (
      <p className='text-muted-foreground'>
        Overview data is processing or not available for {decodedDomain}.
      </p>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Summary Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        <div className='rounded-lg border bg-card p-4 text-card-foreground shadow-sm'>
          <div className='text-sm font-medium text-muted-foreground'>
            Domain Power
          </div>
          <div className='text-2xl font-bold'>
            {latestTimeseries?.rank ?? '-'}
          </div>
        </div>
        <div className='rounded-lg border bg-card p-4 text-card-foreground shadow-sm'>
          <div className='text-sm font-medium text-muted-foreground'>
            Ref Domains
          </div>
          <div className='text-2xl font-bold'>
            {formatNumber(latestTimeseries?.referring_domains)}
          </div>
        </div>
        <div className='rounded-lg border bg-card p-4 text-card-foreground shadow-sm'>
          <div className='text-sm font-medium text-muted-foreground'>
            Backlinks
          </div>
          <div className='text-2xl font-bold'>
            {formatNumber(latestTimeseries?.backlinks)}
          </div>
        </div>
      </div>

      {/* Charts Grid - Displaying Processed Data Directly */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Domain Power Data */}
        <div className='rounded-lg border p-4 lg:col-span-1'>
          <h3 className='mb-2 text-lg font-medium'>Domain Power</h3>
          <div className='h-60'>
            {domainPowerData.length > 0 ? (
              <Line options={chartOptions} data={domainPowerChartData} />
            ) : (
              <p className='flex h-full items-center justify-center text-sm text-muted-foreground'>
                No data available
              </p>
            )}
          </div>
        </div>

        {/* Referring Domains Data */}
        <div className='rounded-lg border p-4 lg:col-span-1'>
          <h3 className='mb-2 text-lg font-medium'>Referring Domains</h3>
          <div className='h-60'>
            {refDomainsData.length > 0 ? (
              <Line options={chartOptions} data={refDomainsChartData} />
            ) : (
              <p className='flex h-full items-center justify-center text-sm text-muted-foreground'>
                No data available
              </p>
            )}
          </div>
        </div>

        {/* Backlinks Data */}
        <div className='rounded-lg border p-4 lg:col-span-1'>
          <h3 className='mb-2 text-lg font-medium'>Backlinks</h3>
          <div className='h-60'>
            {backlinksData.length > 0 ? (
              <Line options={chartOptions} data={backlinksChartData} />
            ) : (
              <p className='flex h-full items-center justify-center text-sm text-muted-foreground'>
                No data available
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Top Pages Summary Table */}
      <div className='rounded-lg border p-4'>
        <div className='mb-2 flex items-center justify-between'>
          <h3 className='text-lg font-medium'>Top Pages</h3>
          <Link
            href={`/backlinks/${encodeURIComponent(decodedDomain)}/top-pages`}
            className='text-sm text-blue-600 hover:underline'
          >
            See All
          </Link>
        </div>
        {topPages.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page & Title</TableHead>
                <TableHead className='text-right'>Ref Domains</TableHead>
                <TableHead className='text-right'>Backlinks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topPages.map((item) => (
                <TableRow key={item.page}>
                  <TableCell className='max-w-[300px]'>
                    <div className='flex items-center space-x-2'>
                      <Favicon
                        src={`https://www.google.com/s2/favicons?domain=${item.page ? new URL(item.page).hostname : ''}&sz=16`}
                        title={item.page ? new URL(item.page).hostname : ''}
                        className='size-4 flex-shrink-0'
                      />
                      <div className='flex flex-col'>
                        <a
                          href={item.page}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='truncate text-sm font-medium text-blue-600 hover:underline'
                          title={item.page}
                        >
                          {item.page || '(No URL)'}
                        </a>
                        <span
                          className='truncate text-xs text-muted-foreground'
                          title={item.meta?.title ?? undefined}
                        >
                          {item.meta?.title || '(No title)'}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='text-right'>
                    {item.page_summary?.referring_domains?.toLocaleString() ??
                      '-'}
                  </TableCell>
                  <TableCell className='text-right'>
                    {item.page_summary?.backlinks?.toLocaleString() ?? '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className='text-sm text-muted-foreground'>
            No top pages data available.
          </p>
        )}
      </div>
    </div>
  );
}
