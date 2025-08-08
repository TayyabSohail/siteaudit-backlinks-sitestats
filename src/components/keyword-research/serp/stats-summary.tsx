// TODO: delete this as it is not used
export function StatsSummary() {
  return (
    <div className='mt-4 rounded-md border bg-background p-4'>
      <table className='w-full'>
        <thead>
          <tr className='text-sm font-semibold text-muted-foreground'>
            <th className='text-left'>Summed Stats</th>
            <th className='text-center'>PA</th>
            <th className='text-center'>DA</th>
            <th className='text-center'>Doms</th>
            <th className='text-center'>DomsD</th>
            <th className='text-center'>Auth</th>
            <th className='text-center'>Links</th>
            <th className='text-right'>🔗 Links Score</th>
          </tr>
        </thead>
        <tbody>
          <tr className='text-sm'>
            <td className='py-2'>Lowest</td>
            <td className='text-center'>48</td>
            <td className='text-center'>86</td>
            <td className='text-center'>0</td>
            <td className='text-center'>85,741</td>
            <td className='text-center'>0</td>
            <td className='text-center'>0</td>
            <td className='text-right'>92</td>
          </tr>
          <tr className='text-sm'>
            <td className='py-2'>Average</td>
            <td className='text-center'>68</td>
            <td className='text-center'>90</td>
            <td className='text-center'>12,477</td>
            <td className='text-center'>1,810,919</td>
            <td className='text-center'>4,802,556</td>
            <td className='text-center'>13,437,235</td>
            <td className='text-right text-xs text-muted-foreground'>
              You may need 8444 linking domains to rank on 1st page
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
