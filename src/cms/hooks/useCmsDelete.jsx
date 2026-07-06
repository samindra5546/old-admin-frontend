import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import cmsAPI from '../helpers/cmsAPI';

const useCmsDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(cmsAPI.delete(`${endpoint}/${deleteId}`), {
        pending: 'Deleting entry...'
      }),
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default useCmsDelete;
