'use client';

import { MagnifyingGlassIcon } from '@radix-ui/react-icons';
import { BarChart3, LinkIcon, ScanLine, Search } from 'lucide-react'; // Import icons
import type React from 'react';
import { BsReverseListColumnsReverse } from 'react-icons/bs';
import { FaList, FaSearchengin } from 'react-icons/fa';
import { GiBrain } from 'react-icons/gi';

import { paths } from '@/constants/paths';

import { MobileNav } from './mobile-nav';
import { NavMenu } from './nav-menu';

// Base type for common properties
export type BaseNavItem = {
  label: string;
  icon: React.ReactNode;
};

// Type for top-level items with submenus
export type TopLevelNavItem = BaseNavItem & {
  items: SubNavItem[];
  href?: never;
};

// Type for submenu items with links
export type SubNavItem = BaseNavItem & {
  href: string;
  items?: never;
};

// Union type for all nav items
export type NavItem = TopLevelNavItem | SubNavItem;
export const isTopLevelItem = (item: NavItem): item is TopLevelNavItem => {
  return 'items' in item && Array.isArray(item.items);
};

export function NavWrapper() {
  return (
    <div className='z-50'>
      <div className='hidden md:block'>
        <NavMenu navItems={navItems} />
      </div>
      <div className='md:hidden'>
        <MobileNav navItems={navItems} />
      </div>
    </div>
  );
}

const navItems: NavItem[] = [
  {
    label: 'Keyword Research',
    icon: <MagnifyingGlassIcon className='mr-2 h-4 w-4' />,
    items: [
      {
        label: 'Keyword Research',
        icon: <Search className='mr-2 h-4 w-4' />,
        href: paths.dashboard.keySearch,
      },
      {
        label: 'Deep Dive',
        icon: <BsReverseListColumnsReverse className='mr-2 h-4 w-4' />,
        href: paths.dashboard.deepDive,
      },
      {
        label: 'Quick Difficulty',
        icon: <FaSearchengin className='mr-2 h-4 w-4' />,
        href: paths.dashboard.quickDifficulty,
      },
      {
        label: 'My Lists',
        icon: <FaList className='mr-2 h-4 w-4' />,
        href: paths.dashboard.myLists,
      },
      {
        label: 'Brainstorm',
        icon: <GiBrain className='mr-2 h-4 w-4' />,
        href: paths.dashboard.brainstorm,
      },
    ],
  },
  // Backlinks navigation item
  {
    label: 'Backlinks',
    icon: <LinkIcon className='mr-2 h-4 w-4' />,
    href: '/backlink-analysis', // Separate backlinks landing page
  },
  // Site Stats navigation item
  {
    label: 'Site Stats',
    icon: <BarChart3 className='mr-2 h-4 w-4' />,
    href: '/site-stats-analysis', // Separate site stats landing page
  },
  // Add Site Audit navigation item
  {
    label: 'Site Audit',
    icon: <ScanLine className='mr-2 h-4 w-4' />,
    href: paths.siteAudit,
  },
];
