import { ColumnDef } from '@tanstack/react-table';

// Define the columns for the is_https issue type
export const isHttpsColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'url', // Assuming the data has a URL field
    header: 'URL',
    cell: ({ row }) => (
      <a href={row.original.url} target='_blank' rel='noopener noreferrer'>
        {row.original.url}
      </a>
    ),
  },
  {
    accessorKey: 'status', // Assuming the data has a status field
    header: 'Status',
    cell: ({ row }) => (
      <span>{row.original.status ? 'HTTPS' : 'Not HTTPS'}</span>
    ),
  },
  // Add more columns as needed
];
