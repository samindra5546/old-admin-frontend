// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { mutate, isLoading } = useMutation(
    // (id) => accountingAxiosInstance.delete(`${apiEndpoint}/${id}`),

    (input) => {
      // If input is an object with `id` and `params`, handle accordingly
      if (typeof input === 'object' && input?.id) {
        return accountingAxiosInstance.delete(`${apiEndpoint}/${input.id}`, {
          params: input.params || {}
        });
      }

      // Fallback: input is just the id
      return accountingAxiosInstance.delete(`${apiEndpoint}/${input}`);
    },

    {
      onSuccess: (response) => {
        onSuccessCallback(response.data.message);
      },
      onError: (errors) => {
        onErrorCallback
          ? onErrorCallback(errors)
          : notifyError(errors.response?.data?.message || 'Error occurred');
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};

export default useDelete;

