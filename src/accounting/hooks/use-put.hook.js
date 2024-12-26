// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';
import errorMessageHandler from './errorMessageHandler';

const usePut = (
  apiEndpoint,
  onSuccessCallback,
  isMultipart = false,
  mutationOptions = {}
) => {
  const { mutate, isLoading } = useMutation(
    (payload) => {
      if (isMultipart) {
        return accountingAxiosInstance.put(apiEndpoint, payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      return accountingAxiosInstance.put(apiEndpoint, payload);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        errorMessageHandler(errors) ||
          notifyError(errors.response?.data?.message || 'Error occurred');
      },
      ...mutationOptions
    }
  );

  return {
    mutate,
    isLoading
  };
};

export default usePut;
