import { useMutation, useQuery } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import { useContext } from 'react';
import { ModuleContext } from '../contexts/ModuleContext';
import MutationToaster from './MutationToaster';

const queryDefault = {
  data: undefined,
  dataUpdatedAt: undefined,
  error: undefined,
  errorUpdatedAt: undefined,
  failureCount: undefined,
  failureReason: undefined,
  fetchStatus: undefined,
  isError: false,
  isFetched: false,
  isFetchedAfterMount: false,
  isFetching: false,
  isInitialLoading: false,
  isLoading: false,
  isLoadingError: false,
  isPaused: false,
  isPending: false,
  isPlaceholderData: false,
  isRefetchError: false,
  isRefetching: false,
  isStale: false,
  isSuccess: false,
  refetch: () => {
    throw Error('Query function not created!');
  },
  status: undefined
};
const mutationDefault = {
  data: undefined,
  error: undefined,
  isError: false,
  isIdle: false,
  isPending: false,
  isPaused: false,
  isSuccess: false,
  failureCount: undefined,
  failureReason: undefined,
  mutate: (data) => {
    throw Error('Mutation function not created!');
  },
  mutateAsync: async (data) => {
    throw Error('Mutation function not created!');
  },
  reset: () => {},
  status: undefined,
  submittedAt: undefined,
  variables: undefined
};

export const useGetQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  queryParam = {}
) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return queryDefault;

  return useQuery(
    Array.isArray(queryKey)
      ? [...queryKey, apiEndPoint]
      : [queryKey, apiEndPoint],
    async () => {
      const { data } = await ctx.server.get(apiEndPoint, {
        params: queryParam
      });
      return data;
    },

    {
      ...options
    }
  );
};

export const usePostMutation = (apiEndPoint, options = {}, config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;
  return useMutation(
    (payload) => {
      return options?.isDisableToaster
        ? ctx.server.post(apiEndPoint, payload, config)
        : MutationToaster(ctx.server.post(apiEndPoint, payload, config));
    },
    {
      ...options
    }
  );
};

export const usePutMutation = (apiEndPoint, options, config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;

  return useMutation(
    ({ id, ...rest }) => {
      return options?.isDisableToaster
        ? ctx.server.put(
            id ? `${apiEndPoint}/${id}` : apiEndPoint,
            rest,
            config
          )
        : MutationToaster(
            ctx.server.put(
              id ? `${apiEndPoint}/${id}` : apiEndPoint,
              rest,
              config
            )
          );
    },
    { ...options }
  );
};

export const usePutFormData = ({ apiEndPoint, options, config }) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;

  return useMutation(
    (payload) => {
      return MutationToaster(ctx.server.put(apiEndPoint, payload, config));
    },
    { ...options }
  );
};

export const usePatchMutation = (apiEndPoint, options, ...config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;

  return useMutation(
    ({ id, ...payload }) =>
      MutationToaster(
        ctx.server.patch(
          id ? `${apiEndPoint}/${id}` : apiEndPoint,
          payload,
          config
        )
      ),
    { ...options }
  );
};

export const useDeleteMutation = (apiEndPoint, options, config = {}) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;

  return useMutation(
    (id) => ctx.server.delete(`${apiEndPoint}/${id}`, config),
    {
      ...options
    }
  );
};

export const usePostFileMutation = (apiEndPoint, options = {}, config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL || !ctx.server) return mutationDefault;

  return useMutation(
    (payload) =>
      ctx.server.post(apiEndPoint, payload, {
        ...config,
        responseType: 'blob'
      }),
    {
      ...options,
      onSuccess: async (res) => {
        const { data, headers } = res;
        try {
          FileSaver.saveAs(data);
        } catch (error) {
          console.error('Error saving file:', error);
        }
      }
    }
  );
};
