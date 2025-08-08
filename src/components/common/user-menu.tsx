'use client';
import {
  LayoutDashboard,
  LogOut,
  Logs,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';

import { useSignOut, useUser } from '@/hooks/use-auth';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { getVercelAvatar } from '@/utils/image-functions';
import { paths } from '@/constants/paths';

export function UserMenu() {
  const router = useRouter();
  const { mutate: signOut } = useSignOut();
  const { user, loading, error } = useUser(); // Destructure error state
  const { setTheme, theme } = useTheme();

  const handleSignOut = async () => {
    signOut();
    router.push(paths.auth.login);
  };

  // Handle loading state
  if (loading) {
    // Optional: Render a skeleton loader here instead of null
    return null;
  }

  // Handle error state - prompt user to log in again
  if (error) {
    console.error('UserMenu encountered auth error:', error); // Log for debugging
    return (
      <Button variant='outline' size='sm' asChild>
        <Link href={paths.auth.login}>Login</Link>
      </Button>
    );
  }

  // Handle case where user is not logged in (and no error occurred)
  if (!user) {
    return (
      <Button variant='outline' size='sm' asChild>
        <Link href={paths.auth.login}>Login</Link>
      </Button>
    );
  }

  // If loading is false, no error, and user exists, render the menu
  const userData = user.user_metadata;
  const fullName = `${userData.firstName} ${userData.lastName}`.trim();
  const initials =
    `${userData.firstName[0]}${userData.lastName[0]}`.toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='relative h-8 w-8 rounded-full'
        >
          {initials && (
            <Avatar className='h-8 w-8'>
              <AvatarImage
                src={getVercelAvatar(user.id, initials)}
                alt={fullName}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56' align='end' forceMount>
        <DropdownMenuLabel className='font-normal'>
          <div className='flex flex-col space-y-1'>
            <p className='text-sm font-semibold leading-none'>{fullName}</p>
            <p className='text-xs leading-none text-muted-foreground'>
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={paths.dashboard.index}>
            <LayoutDashboard />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={paths.dashboard.logs}>
            <Logs />
            Logs
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={paths.dashboard.settings}>
            <Settings />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          asChild
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <div>
            {theme === 'dark' ? (
              <>
                <Sun className='size-4' />
                Light Mode
              </>
            ) : (
              <>
                <Moon className='size-4' />
                Dark Mode
              </>
            )}
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
