import { QueryClient } from '@tanstack/react-query';
import cmsAPI from './cmsAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await cmsAPI(`${queryKey[0]}`, { signal });
  return data;
};

const cmsQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      cacheTime: 0,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn
    }
  }
});

export default cmsQueryClient;
