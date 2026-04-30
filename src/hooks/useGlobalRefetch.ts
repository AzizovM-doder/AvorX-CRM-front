import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { apiSlice } from '@/store/api/apiSlice';

type TagType = 'Product' | 'Transaction' | 'Customer' | 'Promo' | 'Subscription' | 'AuditLog' | 'User' | 'Procurement' | 'Inventory' | 'Defective';

export function useGlobalRefetch() {
  const dispatch = useDispatch();

  const refetchAll = useCallback((tags: TagType[]) => {
    // Invalidate all queries with these tags - forces global refetch across all pages
    dispatch(
      apiSlice.util.invalidateTags(
        tags.map(tag => ({ type: tag, id: 'LIST' }))
      )
    );
    
    // Also invalidate without ID to catch all
    dispatch(
      apiSlice.util.invalidateTags(tags)
    );
  }, [dispatch]);

  const refetchProducts = useCallback(() => {
    refetchAll(['Product']);
  }, [refetchAll]);

  const refetchTransactions = useCallback(() => {
    refetchAll(['Transaction']);
  }, [refetchAll]);

  const refetchCustomers = useCallback(() => {
    refetchAll(['Customer']);
  }, [refetchAll]);

  const refetchAllData = useCallback(() => {
    refetchAll(['Product', 'Transaction', 'Customer', 'Promo', 'Inventory', 'Defective']);
  }, [refetchAll]);

  return {
    refetchAll,
    refetchProducts,
    refetchTransactions,
    refetchCustomers,
    refetchAllData,
  };
}
