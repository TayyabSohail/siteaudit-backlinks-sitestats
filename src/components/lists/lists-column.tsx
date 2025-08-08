import { ColumnDef } from '@tanstack/react-table';

import { Checkbox } from '../ui/checkbox';

import { ListView } from '@/types/dao';

export const useListsColumn = () => {
  const columns: ColumnDef<ListView>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Select all'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Select row'
          onClick={(e) => e.stopPropagation()}
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 80,
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ getValue }) => {
        const name = getValue<string>();
        return <div>{name}</div>;
      },
      size: 200,
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ getValue }) => {
        const description = getValue<string>();
        return <div>{description}</div>;
      },
      size: 200,
    },
    {
      accessorKey: 'keywords_count',
      header: 'Keywords',
      cell: ({ getValue }) => {
        const keywordsCount = getValue<number>();
        return <div>{keywordsCount}</div>;
      },
      size: 100,
    },
  ];
  return columns;
};
