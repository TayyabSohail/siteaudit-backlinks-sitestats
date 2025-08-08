import KeywordsSearchbar from './keyword-searchbar';

function KeywordSearchHeader() {
  return (
    <div className='w-full border-b px-6'>
      <div className='flex w-full flex-col items-center gap-3 bg-background py-3 xl:h-16 xl:flex-row xl:justify-between xl:py-0'>
        <div className='w-full xl:w-3/5'>
          <KeywordsSearchbar />
        </div>
        <div className='w-full xl:w-2/5' id='filters-root' />
      </div>
    </div>
  );
}
export default KeywordSearchHeader;
