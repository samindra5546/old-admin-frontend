import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import ReportFilter from '../../flight/pages/ReportFilter';
import { dateFormatter } from '../../utilities/dateFormatter';
import { convertToTitleCase, formatNum } from '../../utilities/helperUtils';
import adminPanelAPI from '../helpers/adminPanelAPI';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

const PaymentSummaryReport = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size } = useUrlPagination();

  const { data: { data: allServices = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);
  const { data: { data: allStatus = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForPaymentStatus'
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
      apiEndpoint: '/api/Report/GetPaymentSummaryReportNExport',
      fallbackFileName: 'PaymentSummaryReport',
      fileType: downloadType
    });
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestcode',
      headerName: 'Booking Id'
    },
    {
      field: 'servicename',
      headerName: 'Service Name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingdate',
      headerName: 'Booking Date',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'suppliername',
      headerName: 'Supplier Name'
    },
    {
      field: 'numberoftravelers',
      headerName: 'No. of Travelers'
    },
    {
      field: 'customername',
      headerName: 'Name of Customer (Booking)'
    },
    {
      field: 'phone',
      headerName: 'Contact Info (Booking)'
    },
    {
      field: 'netinvoiceamount',
      headerName: 'Total Service Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'totalpaidamount',
      headerName: 'Total Paid',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'totaldueamount',
      headerName: 'Total Due',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'totalsuppliercost',
      headerName: 'Supplier Payment',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'grossmargin',
      headerName: 'Gross Margin',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'paymentstatus',
      headerName: 'Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    }
  ];

  const searchFields = [
    {
      name: 'fromDate',
      label: 'From Date (Booking)',
      required: true,
      controller: DatePickerController,
      inputProps: {
        required: true
      }
    },
    {
      name: 'toDate',
      label: 'To Date (Boooking)',
      required: true,
      controller: DatePickerController,
      inputProps: {
        required: true
      }
    },
    {
      label: 'Select Service',
      name: 'serviceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: allServices,
        isClearable: true,
        required: true
      }
    },
    {
      name: 'BookingOrRequestID',
      inputProps: {
        required: true
      }
    },
    {
      name: 'paymentStatus',
      controller: ReactSelectInputController,
      inputProps: {
        options: allStatus,
        isClearable: true
      }
    }
  ];

  const {
    mutate,
    isLoading: allCodPaymentLoading,
    data: { data: { data: allPaymentData = {} } = {} } = {}
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/PaymentReceive/GetPaymentSummaryReport?PageNumber=${page}&PageSize=${size}&${queryFilters}`
      ),
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    !!queryFilters && mutate();
  }, [page, size, mutate]);

  return (
    <div>
      <PageTitle activeMenu="Payment Summary Report" motherMenu="Payment" />

      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">Payment Summary Report</h4>
        </div>
        <div className="card-body">
          <ReportFilter
            searchFields={searchFields}
            reportDownloadHandler={reportDownloadHandler}
            setApiUrl={setQueryFilters}
            mutate={mutate}
            isFileDownloading={isDownloadingReport}
          />
        </div>
        {queryFilters && (
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allPaymentData?.data}
              tableLoading={allCodPaymentLoading}
            />

            <TablePagination
              totalPages={allPaymentData?.totalPages}
              totalRecords={allPaymentData?.totalRecords}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSummaryReport;
