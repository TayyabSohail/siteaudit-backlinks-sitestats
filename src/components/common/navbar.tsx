import Logo from './logo';
import { NavWrapper } from './nav-menu/nav-wrapper';
import { UserMenu } from './user-menu';

export function Navbar() {
  return (
    <header className='w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
      <div className='flex h-14 items-center px-6'>
        <Logo />
        <div className='ml-4 flex-1'>
          <NavWrapper />
        </div>
        <div className='flex items-center space-x-4'>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
