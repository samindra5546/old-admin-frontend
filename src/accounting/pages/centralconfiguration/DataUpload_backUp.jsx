import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useState } from 'react';
import { Spinner, ProgressBar } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { BsFileEarmarkExcel } from 'react-icons/bs';
import Select from 'react-select';
import * as XLSX from 'xlsx';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
// import errorMessageHandler from '../../hooks/errorMessageHandler';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
// import usePost from '../../hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import customFetch from '../../utilities/customFetch';
import Swal from 'sweetalert2';
import { ACCOUNTING_BASE_URL } from '../../utils/accountingAxiosInstance';

export default function DataUpload() {
  const [fileError, setFileError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dataUploadLoading, setDataUploadLoading] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      yup.object().shape({
        excelTypeId: yup.number().required('Excel File Id required.'),
        files: yup.mixed().required('File is required.')
      })
    ),
    defaultValues: {
      excelTypeId: null,
      files: null
    }
  });

  const selectedExcelTypeId = useWatch({
    control: control,
    name: 'excelTypeId'
  });

  const { data: { data: apiExcelTypes = [] } = {} } = useGET(
    'api/DataUpload/GetDropdownForExcel'
  );

  const excelTypes = [
    ...apiExcelTypes,
    ...[
      {
        name: 'Any',
        id: 99999
      }
    ]
  ];

  const { data: { data: selectedExcelColumnHeader } = {} } = useGET(
    'api/DataUpload/GetColumnHeader',
    { fileId: selectedExcelTypeId },
    !!selectedExcelTypeId && parseInt(selectedExcelTypeId) !== 99999
  );

  const checkColumns = (header) => {
    if (!Array.isArray(selectedExcelColumnHeader) || !Array.isArray(header)) {
      return false;
    }

    if (selectedExcelColumnHeader.length !== header.length) {
      return false;
    }

    const isValid = selectedExcelColumnHeader?.every((col, index) => {
      return col?.name?.toLowerCase() === header?.[index]?.toLowerCase();
    });
    return isValid;
  };

  function onSuccess(message) {
    // notifySuccess(message || 'Operation Successfully Done!');
    reset();
  }

  const { downloadExcel, isLoading: excelDownloading } = useExcelDownload();

  const downloadUrl = `api/DataUpload/ExcelFormatDownload?fileId=${selectedExcelTypeId}`;

  const fileName = excelTypes?.find(
    (type) => type?.id === selectedExcelTypeId
  )?.name;

  const handleDownloadExcel = () =>
    downloadExcel(downloadUrl, {}, `${fileName}-file-format`);

  // const { mutate: dataUploadMutation, isLoading: dataUploadLoading } = usePost(
  //   `api/DataUpload/UploadExcelFile?fieldType=${selectedExcelTypeId}`,
  //   onSuccess,
  //   errorMessageHandler,
  //   true
  // );

  function onSubmit(data) {
    const file = data?.files?.[0];
    if (!file) return;
    setIsPreparing(true);

    // Read File
    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      // Match Heading
      const headerRow = sheetData[0];
      const isValid =
        checkColumns(headerRow) || parseInt(selectedExcelTypeId) === 99999;

      if (isValid) {
        setFileError(null);
        // dataUploadMutation({ formFile: file });
        setUploadProgress(0);

        const formData = new FormData();
        formData.append('formFile', file);
        // formData.append('excelTypeId', data.excelTypeId);

        // try {
        //   const resp = await accountingAxiosInstance.post(
        //     `api/DataUpload/UploadExcelFile?fieldType=${selectedExcelTypeId}`,
        //     formData,
        //     {
        //       headers: {
        //         'Content-Type': 'multipart/form-data'
        //       },
        //       onUploadProgress: (progressEvent) => {
        //         const progress = Math.round(
        //           (progressEvent.loaded / progressEvent.total) * 100
        //         );
        //         setUploadProgress(progress);
        //       }
        //     }
        //   );

        //   console.log('Response:', resp);

        //   onSuccess(resp?.data?.message || null);
        //   setDataUploadLoading(false);
        // } catch (error) {
        //   setDataUploadLoading(false);
        //   errorMessageHandler(error || 'Error occurred');
        // }

        try {
          const response = await customFetch(
            `${ACCOUNTING_BASE_URL}/api/DataUpload/UploadExcelFile?fieldType=${parseInt(selectedExcelTypeId) === 99999 ? 8 : selectedExcelTypeId}`,
            {
              method: 'POST',
              body: formData,
              headers: {
                Accept: 'text/event-stream',
                Connection: 'keep-alive'
              }
            }
          );
          // console.log(response.status);

          // Ensure the response is valid
          if (!response.ok) {
            setIsPreparing(false);

            try {
              const errorData = await response.json();
              Swal.fire({
                text:
                  errorData.message ||
                  'An error occurred while uploading. Please try again.',
                icon: 'error'
              });
            } catch (jsonError) {
              setFileError('Unknown Error! Please try again later.');
              // console.log('Error parsing JSON response:', jsonError);
            }

            // setFileError('Unknown Error! Please try again later.');
            // console.log(response?.body);
            // throw new Error(`HTTP error! status: ${response.status}`);
          }

          // Check if the response body is a readable stream
          if (!response.body) {
            setIsPreparing(false);
            setFileError('Unknown Error! Please try again later.');
            throw new Error('Response body is null or not a stream.');
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder('utf-8');

          let completed = false;

          while (!completed) {
            const { value, done } = await reader.read();
            // actually done
            if (done) {
              completed = true;
              console.log('Streaming complete');
              break;
            }

            const chunk = decoder.decode(value);
            // console.log(JSON.parse(chunk));
            // const jsonMatch = chunk.match(/^data:\s*(\{.*\})/);

            // console.log(chunk); // Log the progress updates from the server

            // if (jsonMatch) {
            if (chunk) {
              try {
                const jsonData = JSON.parse(chunk);
                // const jsonData = JSON.parse(jsonMatch[1]);
                // console.log(jsonData);

                if (jsonData?.data > 0) {
                  setIsPreparing(false);
                  setDataUploadLoading(true);
                }

                setUploadProgress(jsonData?.data || 0);

                // forcefully handling error
                if (!jsonData?.data) {
                  completed = true;
                  setDataUploadLoading(false);
                  setIsPreparing(false);
                  Swal.fire({
                    text:
                      jsonData?.message ||
                      'An error occurred while uploading. Please try again.',
                    icon: 'error'
                  });
                  break;
                }

                // forcefully done
                if (jsonData?.isCompleted === true && response.status === 200) {
                  completed = true;
                  // console.log('Streaming forced complete');
                  setDataUploadLoading(false);
                  Swal.fire({
                    text: 'File upload successful!',
                    icon: 'success'
                  });
                  onSuccess();
                  break;
                }
              } catch (error) {
                console.error('Error parsing JSON:', error);
              }
            } else {
              setIsPreparing(false);
              setFileError('Unexpected error');
            }
          }
          // setDataUploadLoading(false);
        } catch (error) {
          setIsPreparing(false);
          setDataUploadLoading(false);
          setFileError('Network error, please try again later');
          console.error('Error uploading file:', error);
        }
      } else {
        setIsPreparing(false);
        setFileError(
          'Invalid column structure. please check your local file column header with provided one.'
        );
      }
    };
    reader.readAsArrayBuffer(file);
  }

  //--------------------2nd solution--------------------
  // async function onSubmit(data) {
  //   const file = data?.files?.[0];
  //   if (!file) return;

  //   setIsPreparing(true);

  //   // Read File
  //   const reader = new FileReader();
  //   reader.onload = async (e) => {
  //     const data = new Uint8Array(e.target.result);
  //     const workbook = XLSX.read(data, { type: 'array' });
  //     const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  //     const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

  //     setIsPreparing(false);

  //     // Validate headers
  //     const isValid = checkColumns(sheetData[0]);
  //     if (!isValid) {
  //       setFileError('Invalid column structure. Please check the headers.');
  //       return;
  //     }

  //     setFileError(null);
  //     setDataUploadLoading(true);
  //     setUploadProgress(0);

  //     // Prepare form data
  //     const formData = new FormData();
  //     formData.append('formFile', file);

  //     try {
  //       const response = await customFetch(
  //         `${PROD_ACCOUNTING_BASE_URL}/api/DataUpload/UploadExcelFileProgress?fieldType=${selectedExcelTypeId}`,
  //         {
  //           method: 'POST',
  //           body: formData,
  //           headers: {
  //             Accept: 'text/event-stream',
  //             'Cache-Control': 'no-cache',
  //             Pragma: 'no-cache',
  //             Connection: 'keep-alive', // Enforce long-lived connection
  //             'Upgrade-Insecure-Requests': '1' // Sometimes helps enforce HTTP/1.1
  //           }
  //         }
  //       );

  //       if (!response.ok) {
  //         throw new Error(`HTTP error! Status: ${response.status}`);
  //       }

  //       if (!response.body) {
  //         throw new Error('Response body is null or not a stream.');
  //       }

  //       const reader = response.body.getReader();
  //       const decoder = new TextDecoder('utf-8');
  //       let buffer = '';

  //       while (true) {
  //         const { value, done } = await reader.read();
  //         if (done) {
  //           console.log('Streaming complete');
  //           break;
  //         }

  //         buffer += decoder.decode(value, { stream: true });

  //         // Process each complete event line
  //         let lines = buffer.split('\n');
  //         buffer = lines.pop(); // Keep incomplete chunk for next iteration

  //         for (let line of lines) {
  //           if (line.startsWith('data:')) {
  //             try {
  //               const jsonData = JSON.parse(line.replace(/^data:\s*/, ''));
  //               setUploadProgress(jsonData?.data || 0);
  //               console.log('Progress:', jsonData);
  //             } catch (error) {
  //               console.error('Error parsing JSON:', error);
  //             }
  //           }
  //         }
  //       }
  //     } catch (error) {
  //       setDataUploadLoading(false);
  //       console.error('Error uploading file:', error);
  //       // setFileError('An error occurred while uploading. Please try again.');
  //     }
  //   };

  //   reader.readAsArrayBuffer(file);
  // }
  //--------------------2nd solution--------------------

  //--------------------recommended solution--------------------
  // const response = await fetch(`${PROD_ACCOUNTING_BASE_URL}/api/DataUpload/UploadExcelFileProgress?fieldType=${selectedExcelTypeId}`, {
  //   method: 'POST',
  //   body: formData,
  //   headers: {
  //     'Accept': 'text/event-stream',
  //     'Cache-Control': 'no-cache',
  //     'Connection': 'keep-alive'
  //   }
  // });

  // const reader = response.body.getReader();
  // const decoder = new TextDecoder();

  // while (true) {
  //   const { done, value } = await reader.read();
  //   if (done) break;
  //   console.log("Received chunk:", decoder.decode(value));
  // }
  //--------------------recommended solution--------------------

  //--------------------microsoft library solution--------------------

  // const uploadWithSSE = async (
  //   selectedExcelTypeId = null,
  //   formData = {},
  //   setUploadProgress = 0,
  //   setDataUploadLoading = false,
  //   setFileError = ''
  // ) => {
  //   let accessToken = getAccessToken();
  //   const url = `${PROD_ACCOUNTING_BASE_URL}/api/DataUpload/UploadExcelFileProgress?fieldType=${selectedExcelTypeId}`;

  //   let retryCount = 0;
  //   const MAX_RETRIES = 3; // Limit retries to avoid infinite loop

  //   const connectToSSE = async () => {
  //     await fetchEventSource(url, {
  //       method: 'POST',
  //       body: formData,
  //       headers: {
  //         Authorization: `Bearer ${accessToken}`,
  //         Accept: 'text/event-stream',
  //         'Cache-Control': 'no-cache',
  //         Connection: 'keep-alive'
  //       },
  //       async onopen(response) {
  //         if (response.status === 401) {
  //           console.warn('Unauthorized, refreshing token...');
  //           accessToken = await getRefreshToken();
  //           if (!accessToken) {
  //             setFileError('Session expired. Please log in again.');
  //             throw new Error('Token refresh failed.');
  //           }
  //           return connectToSSE(); // Retry with new token
  //         }
  //       },
  //       onmessage(event) {
  //         try {
  //           const jsonData = JSON.parse(event.data);
  //           console.log('Progress:', jsonData);

  //           if (jsonData?.data) {
  //             setUploadProgress(jsonData.Data); // Update UI progress
  //           }
  //         } catch (error) {
  //           console.error('Error parsing JSON:', error);
  //         }
  //       },
  //       onerror(err) {
  //         console.error('SSE error:', err);
  //         retryCount++;

  //         if (retryCount < MAX_RETRIES) {
  //           console.log(
  //             `Retrying SSE connection (${retryCount}/${MAX_RETRIES})...`
  //           );
  //           setTimeout(connectToSSE, 3000); // Retry after 3 seconds
  //         } else {
  //           setFileError('Failed to establish connection. Please try again.');
  //           setDataUploadLoading(false);
  //         }
  //       },
  //       onclose() {
  //         console.log('SSE connection closed.');
  //         setDataUploadLoading(false);
  //       }
  //     });
  //   };

  //   setDataUploadLoading(true);
  //   await connectToSSE(); // Start the SSE connection
  // };

  // async function onSubmit(data) {
  //   const file = data?.files?.[0];
  //   if (!file) return;

  //   setIsPreparing(true);

  //   const reader = new FileReader();
  //   reader.onload = async (e) => {
  //     const data = new Uint8Array(e.target.result);
  //     const workbook = XLSX.read(data, { type: 'array' });
  //     const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  //     const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

  //     setIsPreparing(false);

  //     // Validate headers
  //     if (!checkColumns(sheetData[0])) {
  //       setFileError('Invalid column structure. Please check the headers.');
  //       return;
  //     }

  //     setFileError(null);
  //     setDataUploadLoading(true);
  //     setUploadProgress(0);

  //     // Prepare form data
  //     const formData = new FormData();
  //     formData.append('formFile', file);

  //     // Upload with SSE & update UI progress
  //     uploadWithSSE(
  //       selectedExcelTypeId,
  //       formData,
  //       setUploadProgress,
  //       setDataUploadLoading,
  //       setFileError
  //     );
  //   };

  //   reader.readAsArrayBuffer(file);
  // }
  //--------------------microsoft library solution--------------------

  const handleReset = () => {
    reset();
    setFileError(null);
    setIsPreparing(false);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Data Upload'}
        motherMenu={BREADCRUMB_TEXT?.config?.CONFIG_TITLE_TXT}
        pageContent={'Data Upload'}
      />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AccountingComponentCode?.Add}
          isUpdating={false}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Data Upload</h4>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  {isPreparing && (
                    <div className="d-flex justify-content-center align-items-center gap-3">
                      <Spinner
                        animation="border"
                        className="text-primary"
                        role="output">
                        <span className="visually-hidden">Preparing...</span>
                      </Spinner>
                      <h5 className="mb-0">Preparing to upload...</h5>
                    </div>
                  )}

                  {dataUploadLoading && (
                    <ProgressBar
                      striped
                      animated
                      variant="primary"
                      now={uploadProgress}
                      label={`${uploadProgress > 20 ? `Uploading ${uploadProgress}%` : `${uploadProgress}%`}`}
                      style={{
                        fontSize: '1rem',
                        padding: '2px',
                        height: '1.75rem'
                      }}
                    />
                  )}
                </div>

                <div className="form-validation">
                  <form
                    encType="multipart/form-data"
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row" style={{ height: '270px' }}>
                      <div className="col-6">
                        <div className="row flex-column align-items-end justify-content-between">
                          <div className="form-group mb-2 col-12">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-excelTypeId">
                              Select Excel Type
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="excelTypeId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedDataType = excelTypes?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      isDisabled={dataUploadLoading}
                                      inputId="val-excelTypeId"
                                      options={excelTypes}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedDataType ?? null}
                                      classNamePrefix="select"
                                      placeholder="-- Select a excel type --"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.excelTypeId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="col-12 mt-3">
                            {!!selectedExcelTypeId &&
                              parseInt(selectedExcelTypeId) !== 99999 && (
                                <button
                                  type="button"
                                  disabled={excelDownloading}
                                  onClick={handleDownloadExcel}
                                  className="text-decoration-underline text-primary px-3 py-2 rounded">
                                  <BsFileEarmarkExcel /> Download this [
                                  {fileName}] excel file to get the correct file
                                  format
                                </button>
                              )}
                          </div>
                        </div>
                      </div>

                      <div className="col-6 h-75">
                        <CustomAttachment
                          customStyle={{ maxHeight: '100%' }}
                          multiple={false}
                          fileType={{
                            'application/vnd.ms-excel': [
                              '.xls',
                              '.xlsx',
                              '.xlt',
                              '.xlm',
                              '.xla',
                              '.xlc',
                              '.xlw'
                            ],
                            'text/csv': ['.csv', '.tsv']
                          }}
                          componentTextLabel="Excel File"
                          control={control}
                          aspectRatioInfo={'100/100'}
                          registerName={'files'}
                          disableClearAddBtn={dataUploadLoading}
                          isClearDisabled
                        />
                      </div>
                    </div>

                    <div className="row">
                      <p className="mt-3 mb-0 fs-4 text-center text-danger">
                        {fileError}
                      </p>

                      <div className="col-xl-12">
                        <hr />
                        <div className="d-flex justify-content-end gap-3">
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleReset}
                            disabled={!isDirty || dataUploadLoading}>
                            Reset
                          </button>

                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!isDirty || dataUploadLoading}>
                            {dataUploadLoading ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
      </div>
    </Fragment>
  );
}

