import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import cmsAPI from '../helpers/cmsAPI';

const useCmsCreate = ({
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

      return mutationToaster(
        cmsAPI.post(apiEndpoint, payload, { headers })
      );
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

export default useCmsCreate;
