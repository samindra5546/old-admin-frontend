// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { mutate, isLoading } = useMutation(
    (id) => accountingAxiosInstance.delete(`${apiEndpoint}/${id}`),

    {
      onSuccess: (response) => {
        onSuccessCallback(response.data.message);
      },
      onError: (errors) => {
        notifyError(errors.response?.data?.message);
        onErrorCallback(errors.response.data.message);
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};

export default useDelete;
