import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const buildApiRequest = ({ endpoint, data, isMultiPart, useBodyAsParams }) => {
  let payload = data;
  let apiEndpoint = endpoint;
  if (useBodyAsParams && !isMultiPart) {
    apiEndpoint += '?' + new URLSearchParams(data).toString();
    payload = undefined;
  }
  const headers = {
    'Content-Type': isMultiPart ? 'multipart/form-data' : 'application/json'
  };
  return { apiEndpoint, payload, headers };
};

const useFlightCreate = ({
  endpoint = '',
  isMultiPart = false,
  useBodyAsParams = false,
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
        useBodyAsParams
      });
      return mutationToaster(flightAPI.post(apiEndpoint, payload, { headers }));
    },
    { onSuccess, onError, onSettled }
  );
};

export default useFlightCreate;
