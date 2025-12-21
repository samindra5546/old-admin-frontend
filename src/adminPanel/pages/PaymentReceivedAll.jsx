import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useEffect, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import PaymentAdvanceFilter from '../components/AdminPanel/PaymentReceivedAll/PaymentAdvanceFilter';
import PaymentEmailModal from '../components/AdminPanel/PaymentReceivedAll/PaymentEmailModal';
import PaymentReceivedAllTable from '../components/AdminPanel/PaymentReceivedAll/PaymentReceivedAllTable';
import adminPanelAPI from '../helpers/adminPanelAPI';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

const PaymentReceivedAll = () => {
  const { page, size, setPage, setSize } = useUrlPagination();

  const [queryFilters, setQueryFilters] = useState('');
  const [paymentModalShow, setPaymentModalShow] = useState(false);
  const [bookingRequestId, setBookingRequestId] = useState('');

  const paymentModalCloseHandler = () => setPaymentModalShow(false);
  const paymentModalShowHandler = () => setPaymentModalShow(true);

  //.........getting payment Date Option Data.........//
  const { data: { data: paymentDateOptionData = [] } = {} } = useQuery([
    '/api/PaymentReceive/DropdownForPaymentDateSelection'
  ]);

  //.........getting payment Received service Data.........//
  const { data: { data: serviceData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);

  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  //.........getting users Data.........//
  const { data: { data: usersData = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetUserList'
  ]);

  const searchFields = [
    {
      label: 'From Date',
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'To Date',
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'Payment Date Time Selection',
      name: 'paymentDateSelection',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentDateOptionData,
        isClearable: false,
        defaultValue: 2
      }
    },
    {
      label: 'Service',
      name: 'serviceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceData,
        isClearable: true
      }
    },
    {
      label: 'Payment Mode',
      name: 'paymentMethodId',
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodData,
        isClearable: true
      }
    },
    {
      label: 'Payment Receive By',
      name: 'createBy',
      controller: ReactSelectInputController,
      inputProps: {
        options: usersData,
        isClearable: true,
        isMulti: true
      }
    },
    {
      name: 'BookingOrRequestID',
      label: 'Booking/Request ID'
    }
  ];

  const {
    mutate,
    isLoading: paymentReceivedAllLoading,
    data: { data: { data: paymentReceivedAllData = {} } = {} } = {},
    refetch: refetchPaymentReceivedAll
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/PaymentReceive/GetPaymentDetails?PageNumber=${page}&PageSize=${size}&${queryFilters}`
      ),
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    !!queryFilters && mutate();
  }, [page, size, mutate]);

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useAdminPanelReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    const finalObject = {
      ...resultObject,
      fromDate: moment(resultObject.fromDate, 'YYYY-MM-DD HH:mm').format(
        'YYYY-MM-DDTHH:mm:ss.SSS'
      ),
      toDate: moment(resultObject.toDate, 'YYYY-MM-DD HH:mm').format(
        'YYYY-MM-DDTHH:mm:ss.SSS'
      )
    };

    reportDownloaderFn({
      payload: finalObject,
      apiEndpoint: '/api/Report/GetPaymentReceiveDetailsReportNExport',
      fallbackFileName: 'PaymentReceivedAllReport',
      fileType: downloadType
    });
  };

  return (
    <>
      <PageTitle activeMenu="Payment Received All" motherMenu="Payment" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header flex-wrap">
              <h4 className="card-title">Payment Received All</h4>
            </div>
            <div className="card-body">
              <PaymentAdvanceFilter
                searchFields={searchFields}
                setQueryFilters={setQueryFilters}
                reportDownloadHandler={reportDownloadHandler}
                mutate={mutate}
                isButtonDisabled={isDownloadingReport}
              />
            </div>

            {queryFilters && (
              <div className="card-body">
                <PaymentReceivedAllTable
                  data={paymentReceivedAllData}
                  dataLoading={paymentReceivedAllLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetchPaymentReceivedAll}
                  modalShowHandler={paymentModalShowHandler}
                  setId={setBookingRequestId}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal  */}
      {!!bookingRequestId && paymentModalShow && (
        <PaymentEmailModal
          open={paymentModalShow}
          handleClose={paymentModalCloseHandler}
          id={bookingRequestId}
        />
      )}
    </>
  );
};

export default PaymentReceivedAll;
