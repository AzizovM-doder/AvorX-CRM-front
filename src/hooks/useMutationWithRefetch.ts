import { useCallback } from 'react';
import { useGlobalRefetch } from './useGlobalRefetch';
import { toast } from 'sonner';

type TagType = 'Product' | 'Transaction' | 'Customer' | 'Promo' | 'Subscription' | 'AuditLog' | 'User' | 'Procurement' | 'Inventory' | 'Defective';

interface UseMutationWithRefetchOptions<TData, TError> {
  successMessage?: string;
  errorMessage?: string;
  refetchTags?: TagType[];
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
}

export function useMutationWithRefetch<TData = any, TError = any>(
  mutateFn: (args: any) => Promise<any>,
  options: UseMutationWithRefetchOptions<TData, TError> = {}
) {
  const { refetchAll } = useGlobalRefetch();
  const {
    successMessage,
    errorMessage,
    refetchTags = [],
    onSuccess,
    onError,
  } = options;

  const execute = useCallback(async (args: any) => {
    try {
      const result = await mutateFn(args);
      
      // Global refetch - invalidates all cached pages
      if (refetchTags.length > 0) {
        refetchAll(refetchTags);
      }
      
      if (successMessage) {
        toast.success(successMessage);
      }
      
      onSuccess?.(result);
      return result;
    } catch (error: any) {
      if (errorMessage) {
        toast.error(errorMessage);
      }
      
      onError?.(error);
      throw error;
    }
  }, [mutateFn, refetchAll, refetchTags, successMessage, errorMessage, onSuccess, onError]);

  return { execute };
}

// Pre-configured hooks for common mutations
export function useProductMutation(mutateFn: (args: any) => Promise<any>) {
  return useMutationWithRefetch(mutateFn, {
    refetchTags: ['Product', 'Inventory'],
    successMessage: 'Product saved successfully',
    errorMessage: 'Failed to save product',
  });
}

export function useTransactionMutation(mutateFn: (args: any) => Promise<any>) {
  return useMutationWithRefetch(mutateFn, {
    refetchTags: ['Transaction', 'Product', 'Customer'],
    successMessage: 'Transaction completed',
    errorMessage: 'Transaction failed',
  });
}

export function useCustomerMutation(mutateFn: (args: any) => Promise<any>) {
  return useMutationWithRefetch(mutateFn, {
    refetchTags: ['Customer'],
    successMessage: 'Customer saved',
    errorMessage: 'Failed to save customer',
  });
}
