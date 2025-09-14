import FileSaver from 'file-saver';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

function useDownloadExcelCSVFileForFlight() {
  const [isFileDownloading, setIsFileDownloading] = useState(false);

  // set file extension
  function getFileExtension(fileExtension) {
    const lowerCaseFileExtension = fileExtension?.toLowerCase();

    switch (lowerCaseFileExtension) {
      case 'excel':
        return '.xlsx';
      case 'csv':
        return '.csv';
      default:
        return `.${lowerCaseFileExtension}`;
    }
  }

  // get file name from api response
  const getFileNameFromApiResponse = (contentDisposition) => {
    if (!contentDisposition) return '';

    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/);
    if (utf8Match) {
      return decodeURIComponent(utf8Match[1]);
    }

    const standardMatch = contentDisposition.match(/filename="(.+?)"/);
    if (standardMatch) {
      return standardMatch[1];
    }

    return '';
  };

  const downloadExcelCSVFile = useCallback(
    async ({
      requestType = 'POST',
      payload = {},
      apiEndpoint,
      fileType = 'excel',
      fileName = ''
    }) => {
      if (!apiEndpoint) {
        notifyError('your API Endpoint is not valid');
      }

      setIsFileDownloading(true);

      try {
        const requestConfig = { responseType: 'blob' };
        const method = requestType?.trim()?.toUpperCase();

        let response;
        if (method === 'POST') {
          response = await fileMutationToaster(
            flightAPI.post(apiEndpoint, payload, requestConfig)
          );
        } else {
          response = await fileMutationToaster(
            flightAPI.get(apiEndpoint, requestConfig)
          );
        }

        const fileExtension = getFileExtension(fileType);
        const fileNameFromAPI = getFileNameFromApiResponse(
          response.headers['content-disposition']
        );
        const _fileName = fileNameFromAPI || fileName + fileExtension;

        const file = new File([response?.data], _fileName, {
          type: response.headers.get('Content-Type')
        });

        FileSaver.saveAs(file);
        return { success: true, error: false };
      } catch (error) {
        let errorMessage = error.message;

        if (error.response?.data) {
          try {
            const textData = await error.response.data.text();
            const parsedError = JSON.parse(textData);
            handleOnErrorValidationMessage({ response: { data: parsedError } });
            notifyError(parsedError);
            errorMessage = parsedError;
          } catch (parseError) {
            console.error('Error parsing error response:', parseError);
            notifyError(parseError);
            errorMessage = parseError.message;
          }
        }

        return { success: false, error: true, message: errorMessage };
      } finally {
        setIsFileDownloading(false);
      }
    },
    []
  );

  return { downloadExcelCSVFile, isFileDownloading };
}

const fileMutationToaster = (promise) =>
  toast.promise(promise, {
    pending: 'File is Downloading...',
    success: 'File Downloaded Successfully'
  });

export default useDownloadExcelCSVFileForFlight;
