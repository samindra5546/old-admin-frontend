import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const useFlightCreate = ({
  endpoint = '',
  isMultiPart = false,
  useBodyAsParams = false,
  idempotencyKey = null,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  return useMutation(
    (data) => {
      const { apiEndpoint, payload, headers } = buildApiRequest({
        endpoint,
        data,
        isMultiPart,
        useBodyAsParams,
        idempotencyKey
      });

      return mutationToaster(flightAPI.post(apiEndpoint, payload, { headers }));
    },
    { onSuccess, onError, onSettled }
  );
};

const buildApiRequest = ({
  endpoint,
  data,
  isMultiPart,
  useBodyAsParams,
  idempotencyKey
}) => {
  let payload = data;
  let apiEndpoint = endpoint;
  if (useBodyAsParams && !isMultiPart) {
    apiEndpoint += '?' + new URLSearchParams(data).toString();
    payload = undefined;
  }

  const headers = {
    'Content-Type': isMultiPart ? 'multipart/form-data' : 'application/json'
  };

  if (idempotencyKey) {
    headers['X-Idempotency-Key'] = idempotencyKey;
  }

  return { apiEndpoint, payload, headers };
};

export default useFlightCreate;
