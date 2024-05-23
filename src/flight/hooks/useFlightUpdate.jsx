import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const useFlightUpdate = ({
  endpoint = '',
  isMultiPart = false,
  idempotencyKey = null,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const headers = {
    'Content-Type': isMultiPart ? 'multipart/form-data' : 'application/json'
  };

  if (idempotencyKey) {
    headers['X-Idempotency-Key'] = idempotencyKey;
  }

  return useMutation(
    (data) =>
      mutationToaster(
        flightAPI.put(endpoint, data, {
          headers
        })
      ),
    {
      onSuccess,
      onError,
      onSettled
    }
  );
};

export default useFlightUpdate;
