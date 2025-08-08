import { Check, LucideIcon } from 'lucide-react';
import React from 'react';
import { IconType } from 'react-icons/lib';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type BulkCheckButton = {
  label: string;
  onClick: () => void;
  Icon: IconType | LucideIcon;
};

type Props = {
  buttons: BulkCheckButton[];
};

const BulkSearchDropdown = ({ buttons }: Props) => {
  if (buttons.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='w-full bg-input font-semibold sm:w-fit'
        >
          <Check className='h-4 w-4' />
          Bulk Check
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Bulk Check Options</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {buttons.map(({ label, onClick, Icon }) => (
          <DropdownMenuItem key={label} onClick={onClick}>
            <Icon className='mr-2 h-4 w-4' />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BulkSearchDropdown;
