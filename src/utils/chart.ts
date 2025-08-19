import { Chart } from 'chart.js/auto';
import { type ChartConfiguration, type ChartData } from 'chart.js/auto';
import { format } from 'date-fns';
import { RefObject } from 'react';

import { KeywordMonthlySearches } from '@/schemas/keyword-search/base-keyword';

type ProcessedData = {
  labels: string[];
  searchVolumes: number[];
  yAxisMax: number;
};

const processMonthlyData = (data: KeywordMonthlySearches[]): ProcessedData => {
  // Sort by latest month if not already sorted
  const sortedData = [...data].sort((a, b) => {
    if (a.year !== b.year) return b.year! - a.year!;
    return b.month! - a.month!;
  });

  // Take the last 12 months or all available if less than 12
  const last12Months = sortedData.slice(0, 12);

  // Reverse to show oldest to newest (left to right on chart)
  const chronologicalData = [...last12Months].reverse();

  const labels = chronologicalData.map((item) => {
    // Create a date object for the month (using 1 as the day)
    const date = new Date(item.year!, item.month! - 1, 1);
    // Format to short month name (Jan, Feb, etc.)
    return format(date, 'MMM');
  });

  const searchVolumes = chronologicalData.map(
    (item) => item.search_volume || 0,
  );

  // Find max value for y-axis scaling with 20% padding
  const maxSearchVolume = Math.max(...searchVolumes, 1);
  const yAxisMax = Math.ceil(maxSearchVolume * 1.2);

  return {
    labels,
    searchVolumes,
    yAxisMax,
  };
};
const createChartConfig = (
  data: ChartData,
  yAxisMax: number,
  mutedColor: string,
  foregroundColor: string,
): ChartConfiguration => {
  return {
    type: 'line',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          color: foregroundColor,
          display: true,
          text: 'Search Trends Past 12 months',
          align: 'start',
          padding: {
            bottom: 20,
            top: 5,
          },
          font: {
            size: 18,
            weight: 500,
          },
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: '#000',
          padding: 8,
          cornerRadius: 4,
          titleFont: {
            size: 12,
          },
          bodyFont: {
            size: 12,
          },
        },
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: {
            display: true,
            color: mutedColor,
          },
          ticks: {
            font: {
              size: 14,
            },
          },
        },
        y: {
          beginAtZero: true,
          max: yAxisMax,
          grid: {
            display: true,
            color: mutedColor,
          },
          ticks: {
            font: {
              size: 14,
            },
          },
        },
      },
    },
  };
};

const createChartData = (
  labels: string[],
  searchVolumes: number[],
): ChartData => {
  return {
    labels,
    datasets: [
      {
        label: 'Search Volume',
        data: searchVolumes,
        fill: true,
        backgroundColor: 'rgba(147, 51, 234, 0.2)',
        borderColor: 'rgba(147, 51, 234, 0.8)',
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(147, 51, 234, 0.8)',
        pointHoverBorderWidth: 2,
      },
    ],
  };
};

// Initialize or update chart
export const initializeChart = (
  chartRef: RefObject<HTMLCanvasElement | null>,
  chartInstance: RefObject<Chart | null>,
  monthlySearches: KeywordMonthlySearches[],
  theme: string,
) => {
  const mutedColor =
    theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const foregroundColor = theme === 'dark' ? '#fff' : '#000';
  if (!chartRef.current || monthlySearches.length === 0) return;

  // Clean up existing chart instance
  if (chartInstance.current) {
    chartInstance.current.destroy();
  }

  const ctx = chartRef.current.getContext('2d');
  if (!ctx) return;

  // Process the data
  const { labels, searchVolumes, yAxisMax } =
    processMonthlyData(monthlySearches);

  // Create chart data and config
  const chartData = createChartData(labels, searchVolumes);
  const chartConfig = createChartConfig(
    chartData,
    yAxisMax,
    mutedColor,
    foregroundColor,
  );

  // Initialize new chart
  chartInstance.current = new Chart(ctx, chartConfig);
};
