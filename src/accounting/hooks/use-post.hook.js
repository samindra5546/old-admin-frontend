import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

const usePost = (apiEndpoint, onSuccessCallback, errorMessageHandler) => {
  const { mutate, isLoading } = useMutation(
    (payload) => accountingAxiosInstance.post(apiEndpoint, payload),
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        errorMessageHandler
          ? errorMessageHandler(errors)
          : notifyError(errors.response.data.message);
        // console.log(errors.response.data.message);
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};
export default usePost;

