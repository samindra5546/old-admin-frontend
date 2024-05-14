import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const useFlightCreate = ({
  endpoint = '',
  isMultiPart = false,
  isBodyAsParam = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) => {
      let payload = data;
      let apiEndpoint = endpoint;
      if (isBodyAsParam && !isMultiPart) {
        apiEndpoint += '?' + new URLSearchParams(data).toString();
        payload = undefined;
      }

      return mutationToaster(
        flightAPI.post(apiEndpoint, payload, {
          headers: {
            'Content-Type': isMultiPart
              ? 'multipart/form-data'
              : 'application/json'
          }
        })
      );
    },
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default useFlightCreate;
