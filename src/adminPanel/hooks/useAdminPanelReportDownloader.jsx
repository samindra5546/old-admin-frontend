import { useMutation } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import { toast } from 'react-toastify';
import { notifyError, notifySuccess } from '../../flight/components/SharedLayouts/Toaster';
import adminPanelAPI from '../helpers/adminPanelAPI';

const fileDownloadMutationFn = async ({
  apiEndpoint = '',
  requestType = 'POST',
  fallbackFileName = 'download',
  fileType = 'excel',
  payload = {}
} = {}) => {
  if (!apiEndpoint) throw new Error('Invalid API endpoint');

  const method = requestType.trim().toLowerCase();
  const type = fileType.trim().toLowerCase();
  
  const ext = type === 'excel' ? '.xlsx' : type === 'csv' ? '.csv' : `.${type}`;

  const response = await toast.promise(
    adminPanelAPI({
      method,
      url: apiEndpoint,
      data: { ...payload, type: fileType },
      responseType: 'blob'
    }),
    { pending: 'File is Downloading...' }
  );

  const disposition = response.headers['content-disposition'] || '';
  const matchUTF8 = disposition.match(/filename\*=UTF-8''([^;]+)/);
  const matchStd = disposition.match(/filename="(.+?)"/);
  const fileName = matchUTF8
    ? decodeURIComponent(matchUTF8[1])
    : matchStd
      ? matchStd[1]
      : fallbackFileName;

  const contentType =
    response.headers.get?.('Content-Type') ||
    response.headers['content-type'] ||
    'application/octet-stream';

  return new File([response.data], `${fileName}${ext}`, {
    type: contentType
  });
};

export default function useAdminPanelReportDownloader() {
  const { mutate, mutateAsync, isLoading } = useMutation({
    mutationFn: fileDownloadMutationFn,
    onSuccess: (file) => {
      FileSaver.saveAs(file);
      notifySuccess('File Downloaded Successfully');
    },
    onError: async (error) => {
      try {
        if (error.response?.data) {
          const raw = await error.response.data.text();
          const parsed = JSON.parse(raw);
          notifyError(parsed);
        } else {
          notifyError(error.message || 'An error occurred');
        }
      } catch (e) {
        notifyError(e.message || "We're unable to process your request because we didn't receive a response from backend service. Please contact the help desk.");
      }
    }
  });

  return {
    reportDownloaderFn: mutate,
    reportDownloaderFnAsync: mutateAsync,
    isDownloadingReport: isLoading
  };
}
