import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase, formatNum } from '../../utilities/helperUtils';
import adminPanelAPI from '../helpers/adminPanelAPI';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

const ToBeRefund = () => {
  const [searchQueryFilter, setSearchQueryFilter] = useState('');
  const { page, size } = useUrlPagination();
  const navigate = useNavigate();

  const {
    mutate,
    isLoading: isAllToBeRefundLoading,
    data: { data: { data: allToBeRefund = {} } = {} } = {}
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/ManualRefund/GetAllToBeRefund?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}`
      ),
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    !!searchQueryFilter && mutate();
  }, [page, size, mutate]);

  const { data: { data: serviceOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/GetDropdownForService'
  ]);

  const { data: { data: paymentDateSelectionOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/DropdownForPaymentDateSelection'
  ]);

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

    reportDownloaderFn({
      payload: resultObject,
      apiEndpoint: '/api/Report/GetPaymentToBeRefundReportNExport',
      fallbackFileName: 'ToBeRefundReport',
      fileType: downloadType
    });
  };

  const toBeRefundSearchSchema = yup.object().shape({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not greter than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      ),
    PaymentDateSelection: yup
      .number()
      .typeError('This field is required')
      .required('This field is required')
  });

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(toBeRefundSearchSchema)
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    PaymentDateSelection: 1
  };

  const searchFields = [
    {
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'Date Range For',
      name: 'PaymentDateSelection',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentDateSelectionOptions
      }
    },
    {
      label: 'Service Type',
      name: 'ServiceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceOptions,
        isClearable: true
      }
    },
    {
      name: 'BookingOrRequestID'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestcode',
      headerName: 'Booking/Request ID'
    },
    {
      field: 'bookingdate',
      headerName: 'Booking Date/Invoice Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'requestdate',
      headerName: 'Request Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'servicename',
      headerName: 'Service Name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'serviceshortdescription',
      headerName: 'Service Short Description'
    },
    {
      field: 'bookingcanceldate',
      headerName: 'Booking Cancel Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'numberoftravelars',
      headerName: 'Traverlers Number',
      bodyClasses: 'text-center'
    },
    {
      field: 'customername',
      headerName: 'Booking Customer Name'
    },
    {
      field: 'phone',
      headerName: 'Contact Info'
    },
    {
      field: 'totalserviceamount',
      headerName: 'Total Service Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'totalpaidamount',
      headerName: 'Total Paid Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'totaldueamount',
      headerName: 'Total Due Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Refund"
              onClick={() =>
                navigate(
                  `/manual-refund?requestId=${row?.requestcode}&serviceId=${row?.serviceid}`
                )
              }>
              <i className="fas fa-money-bill-wave"></i>
            </button>
          </div>
        );
      }
    }
  ];

  const submitActionButtons = [
    {
      id: 1,
      title: ' View',
      name: 'view',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-primary px-3',
      permissionCode: AdminComponentCode.View
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: AdminComponentCode.DownloadReport
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: AdminComponentCode.DownloadReport
    }
  ];

  return (
    <>
      <PageTitle activeMenu="To Be Refund" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block border-0">
          <h4 className="card-title">To be Refund List</h4>
          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={reset}
            show
            defaultValues={defaultValues}
            setQueryFilters={setSearchQueryFilter}
            searchFields={searchFields}
            filterButtonText="Search"
            submitActionButtons={submitActionButtons}
            reportDownloadHandler={reportDownloadHandler}
            mutate={mutate}
            disableButtons={isDownloadingReport}
          />
        </div>
      </div>

      {!!searchQueryFilter && (
        <div className="card">
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allToBeRefund?.data}
              tableLoading={!!searchQueryFilter && isAllToBeRefundLoading}
            />

            <TablePagination
              totalPages={allToBeRefund?.totalPages}
              totalRecords={allToBeRefund?.totalRecords}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ToBeRefund;
