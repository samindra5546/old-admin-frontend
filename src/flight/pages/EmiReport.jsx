import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInput from '../../common/components/CustomInputComponents/ReactSelectInput';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { validateDate } from '../../utilities/validationUtils';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import useFlightReportDownloader from '../hooks/useFlightReportDownloader';

const EmiReport = () => {
  const { page, size, setPage } = useUrlPagination();

  const title = 'EMI Report';
  const [clickedRowIndex, setClickedRowIndex] = useState(null);
  const [payload, setPayload] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  const { data: { data: bankInfoData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankInfo'
  ]);

  const {
    mutate,
    isLoading: allDataLoading,
    data: { data: allData } = {}
  } = useMutation(
    () =>
      flightAPI.post(`/api/Report/GetBankEMIReport`, {
        pageNumber: page,
        pageSize: size,
        ...payload
      }),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    payload && mutate();
  }, [page, size, payload]);

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();
  const reportDownloadHandler = (downloadType, downloadPayload) => {
    reportDownloaderFn({
      payload: downloadPayload,
      apiEndpoint: '/api/Report/GetBankEMIReportExport',
      fallbackFileName: 'BankEMIReport',
      fileType: downloadType
    });
  };

  const filter_schema = yup.object().shape({
    fromDate: validateDate().required('From date is required'),
    toDate: validateDate()
      .required('To date is required')
      .min(yup.ref('fromDate'), 'To date must be greater than from date')
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  const {
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(filter_schema),
    defaultValues: defaultValues
  });

  //onSubmit
  const onSubmit = (data, e) => {
    const { fromDate = '', toDate = '', bankInfoId = '' } = data;

    const payload = {
      fromDate,
      toDate,
      bankInfoId
    };

    if (fromDate && toDate) {
      const submitter = e?.nativeEvent?.submitter;

      if (submitter?.name === 'excel') {
        reportDownloadHandler('excel', payload);
        return;
      }

      if (submitter?.name === 'csv') {
        reportDownloadHandler('csv', payload);
        return;
      }
      setPayload(payload);
      setPage(1);
    }
  };

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allData?.data?.data]);

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">EMI Report Filter</h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      {/* from date  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="fromDate">
                            From Date<span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-12">
                            <DatePickerController
                              name="fromDate"
                              control={control}
                              max={new Date()}
                            />
                          </div>
                        </div>
                      </div>
                      {/* To date  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="toDate ">
                            To Date<span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-12">
                            <DatePickerController
                              name="toDate"
                              control={control}
                              preserveTime={true}
                              min={watch('fromDate')}
                              max={new Date().setHours(23, 59, 59, 999)}
                            />
                          </div>
                        </div>
                      </div>
                      {/* Bank   */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="bankInfoId">
                            Bank
                          </label>
                          <div className="col-lg-12">
                            <Controller
                              control={control}
                              name={'bankInfoId'}
                              defaultValue={null}
                              render={({ field }) => (
                                <ReactSelectInput
                                  inputId={field?.name}
                                  options={bankInfoData}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  classNamePrefix="select"
                                  isClearable
                                  {...field}
                                />
                              )}
                            />
                          </div>
                          {errors?.bankInfoId && (
                            <span className="text-danger">
                              {errors?.bankInfoId?.message}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2 ">
                          <button
                            type="submit"
                            name="view"
                            className="btn btn-primary px-3"
                            disabled={allDataLoading || isDownloadingReport}>
                            <FaEye
                              style={{ fontSize: '17px', marginTop: -3 }}
                            />
                            {allDataLoading ? ' Viewing...' : ' View'}
                          </button>

                          <PermissionWrapper
                            componentCode={FlightComponentCode?.DownloadFile}>
                            <button
                              type="submit"
                              name="excel"
                              disabled={isDownloadingReport}
                              className="btn btn-success px-3">
                              <MdFileDownload
                                style={{ fontSize: '18px', marginTop: -3 }}
                              />{' '}
                              Excel
                            </button>

                            <button
                              type="submit"
                              name="csv"
                              disabled={isDownloadingReport}
                              className="btn btn-success px-3">
                              <MdFileDownload
                                style={{ fontSize: '18px', marginTop: -3 }}
                              />
                              CSV
                            </button>
                          </PermissionWrapper>

                          <button
                            type="button"
                            disabled={isDownloadingReport}
                            className="btn btn-danger px-3"
                            onClick={() => {
                              setPayload('');
                              setPage(1);
                              reset({ ...defaultValues });
                            }}>
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
              {/* new filter end  */}
              {allDataLoading && <CustomLoading fullscreen={false} />}
              {payload && allData?.data?.data && (
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr>
                        <th>SL No.</th>
                        <th>Booking Code</th>
                        <th>Supplier PNR</th>
                        <th>Airline PNR</th>
                        <th>Bank Name</th>
                        <th>Transaction Date</th>
                        <th>Card Number</th>
                        <th>Cardholder Name</th>
                        <th>Tenure</th>
                        <th>Transaction Amount</th>
                        <th>Approval Code</th>
                        <th>Order ID</th>
                        <th>Mobile No</th>
                        <th>EMI Charge to</th>
                        <th>Issuing Bank</th>
                        <th>Merchant Name</th>
                        <th>Merchant Address</th>
                        <th>Remarks (if any)</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {allData?.data?.data?.map((data, i) => (
                            <Fragment key={i + 1}>
                              <tr
                                onClick={() => handleClick(i)}
                                className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                <td>{(page - 1) * size + (i + 1)}</td>
                                <td>{data?.bookingCode || 'N/A'}</td>
                                <td>{data?.supplierPnr || 'N/A'}</td>
                                <td>{data?.airlinePnr || 'N/A'}</td>
                                <td>{data?.bankName || 'N/A'}</td>
                                <td>
                                  {prettyDateTime(data?.transactionDate, true)}
                                </td>
                                <td>{data?.cardNumber}</td>
                                <td>{data?.cardHolderName}</td>
                                <td>{data?.tenure}</td>
                                <td>{data?.transactionAmount}</td>
                                <td>{data?.approvalCode}</td>
                                <td>{data?.orderId}</td>
                                <td>{data?.mobileNumber}</td>
                                <td>{data?.emiChargeTo}</td>
                                <td>{data?.issuingBank}</td>
                                <td>{data?.merchantName}</td>
                                <td>{data?.merchantAddress}</td>
                                <td>{data?.remarks}</td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                      </>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default EmiReport;
