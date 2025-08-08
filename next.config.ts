import type { NextConfig } from 'next';

import { paths } from '@/constants/paths';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: paths.dashboard.index,
        permanent: false,
      },
    ];
  },
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(
          'https://',
          '',
        ) as string,
        pathname: '**',
      },
      ...['www.google.com'].map((domain) => ({
        protocol: 'https' as const,
        hostname: domain,
        pathname: '**',
      })),
    ],
  },
};

export default nextConfig;
