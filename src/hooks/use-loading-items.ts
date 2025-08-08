import { useState } from 'react';

const useLoadingItems = () => {
  const [loadingItems, setLoadingItems] = useState<string[]>([]);

  const addLoadingItems = (items: string[]) => {
    setLoadingItems((prev) => [...prev, ...items]);
  };

  const removeLoadingItems = (item: string[]) => {
    setLoadingItems((prev) => prev.filter((i) => !item.includes(i)));
  };

  return { loadingItems, addLoadingItems, removeLoadingItems };
};

export default useLoadingItems;
