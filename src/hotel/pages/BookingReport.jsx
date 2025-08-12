import moment from 'moment';
import { Fragment, useEffect, useMemo, useState, useCallback } from 'react';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import { CustomDatePicker } from '../../shared/hook-form-components';
import useTableColumn from '../../shared/hooks/useTableColumn';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import ReportFilter from './ReportFilter';
import { createColumnHelper } from '@tanstack/react-table';
import { maxTwoDigitsAfterDecimal } from '../../tour/tour-utils/helperUtils';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useHookForm from '../../shared/hooks/useHookForm';

const BookingReport = () => {
  // Hooks
  const { setPage } = useUrlPagination();

  // States
  const [apiUrl, setApiUrl] = useState('');
  const [filters, setFilters] = useState([]);
  const { page, size, setPagination } = useUrlPagination();

  // Mutations
  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/report/booking/download',
    {}
  );

  // format number values in the table
  const formatTableNumber = (value) => {
    if (value === null || value === undefined) return value;

    return (
      <div className="text-end">
        {maxTwoDigitsAfterDecimal({ number: value })}
      </div>
    );
  };

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate({
      ...searchQuery,
      ...(searchQuery.email == '' ? { email: null } : {}),
      reportFormat: downloadType.toUpperCase()
    });
  };

  // report date type list
  const { data: dateTypeList } = useGetQuery(
    ['date-type-list'],
    '/report/booking/dateTypes'
  );

  const {
    mutate: postBookingReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/report/booking/view`, {
    onSuccess: (res) => {
      setPagination({
        pageNumber: res?.data?.number,
        pageSize: res?.data?.size,
        totalElements: res?.data?.totalElements
      });
    },
    isDisableToaster: page != 1
  });

  // Forms
  const defaultValues = {
    dateType: '',
    fromDate: '',
    toDate: '',
    bookingNumber: '',
    hotelName: '',
    email: '',
    contactNo: ''
  };

  const schema = yup.object({
    dateType: yup.string().required('Date Type is required'),
    fromDate: yup
      .string()
      .required('From Date is required')
      .test('minToday', 'From date cannot be greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To Date is required')
      .test(
        'minFromDate',
        'To date cannot be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      ),
    email: yup.string().trim().optional()
  });

  const { control, handleSubmit, reset, watch } = useHookForm({
    defaultValues,
    schema
  });

  const watchDateType = watch('dateType');

  // handle form reset
  const onFormReset = useCallback(() => {
    reset(defaultValues);
    setApiUrl('');
  }, [reset]);

  // formatting date type list for select input
  const formattedDateTypeList = useMemo(
    () =>
      dateTypeList?.map((item) => ({
        id: item.value,
        name: item.name
      })) || [],
    [dateTypeList]
  );

  const searchFields = [
    {
      name: 'dateType',
      controller: SelectInputController,
      required: true,
      inputProps: {
        options: formattedDateTypeList
      }
    },
    {
      name: 'fromDate',
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date(),
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType
      }
    },
    {
      name: 'toDate',
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType
      }
    },
    {
      name: 'bookingNumber'
    },
    {
      name: 'hotelName'
    },
    {
      name: 'email'
    },
    {
      name: 'contactNo'
    }
  ];

  const onSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...data,
      fromDate: data?.fromDate
        ? moment(data?.fromDate).format('YYYY-MM-DD')
        : '',
      toDate: data?.toDate ? moment(data?.toDate).format('YYYY-MM-DD') : '',
      email: data?.email ? data.email.trim() : null,
      contactNo: data?.contactNo ? data.contactNo.trim() : null
    };

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    if (submitter?.name === 'pdf') {
      reportDownloadHandler('pdf', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    handlePostReport(newData);
  };

  //  function for rendering number array values in cells
  const renderArrayAsParagraphs = (arrayValue) => {
    if (Array.isArray(arrayValue) && arrayValue.length > 0) {
      return (
        <div className="text-end">
          {arrayValue.map((item, index) => (
            <span className="d-block" key={index}>
              {maxTwoDigitsAfterDecimal({ number: item })}
            </span>
          ))}
        </div>
      );
    }
    return formatTableNumber(arrayValue);
  };

  // render string arrays as separate lines
  const renderArrayAsLines = (value) => {
    if (Array.isArray(value) && value.length > 0) {
      return (
        <div>
          {value.map((item, index) => (
            <span className="d-block" key={index}>
              {item}
            </span>
          ))}
        </div>
      );
    }
    return value;
  };

  // column helper instance for react table grouping
  const columnHelper = createColumnHelper();

  // grouped columns
  const columnsData = useMemo(
    () => [
      { key: 'bookingNumber', header: () => <span>Booking Number</span> },
      columnHelper.group({
        header: 'Hotel Information',
        columns: [
          columnHelper.accessor('hotelName', {
            header: 'Hotel Name'
          }),
          columnHelper.accessor('destinationName', {
            header: 'Hotel City'
          })
        ]
      }),
      columnHelper.group({
        header: 'Customer Information',
        columns: [
          columnHelper.accessor('userName', {
            header: 'User Name (Customer Name)'
          }),
          columnHelper.accessor('email', {
            header: 'Email'
          }),
          columnHelper.accessor('contactNumber', {
            header: 'Contact No.'
          })
        ]
      }),
      columnHelper.group({
        header: 'Booking Information',
        columns: [
          columnHelper.accessor('formattedBookingDate', {
            header: 'Booking Date'
          }),
          columnHelper.accessor('formattedCheckInDate', {
            header: 'Check In Date'
          }),
          columnHelper.accessor('formattedCheckOutDate', {
            header: 'Check Out Date'
          }),
          columnHelper.accessor('noOfRoomList', {
            header: 'No of Rooms',
            cell: (props) => {
              const roomList = props.getValue();
              if (Array.isArray(roomList) && roomList.length > 0) {
                return (
                  <div className="text-end">
                    {/* return sum of roomList */}
                    {roomList.reduce((acc, item) => {
                      return acc + item;
                    }, 0)}
                  </div>
                );
              } else {
                return roomList;
              }
            }
          }),
          columnHelper.accessor('roomNameList', {
            header: 'Room Name (Room Type)',
            cell: (props) => renderArrayAsLines(props.getValue())
          }),
          columnHelper.accessor('ratePlanNameList', {
            header: 'Rate Plan Name',
            cell: (props) => renderArrayAsLines(props.getValue())
          }),
          columnHelper.accessor('nights', {
            header: 'Nights',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          }),
          columnHelper.accessor('paxAdults', {
            header: 'Adult',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          }),
          columnHelper.accessor('paxChild', {
            header: 'Child',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          })
        ]
      }),
      columnHelper.group({
        header: 'Selling Price Information',
        columns: [
          columnHelper.accessor('baseRackRateList', {
            header: 'Base Rack Rate',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('hotelDiscountList', {
            header: 'Hotel Offer',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('markupPercentageList', {
            header: 'Markup %',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('markupAmountList', {
            header: 'Markup Amount',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('totalMarkupAmount', {
            header: 'Total Markup Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('baseBarRateList', {
            header: 'Base Bar Rate After Markup',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('totalBaseBarAfterMarkup', {
            header: 'Total Base Bar After Markup',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('taxAndFeesList', {
            header: 'Tax & Fees After Markup',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('totalTaxAndFees', {
            header: 'Total Tax & Fees After Markup',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalBarAfterMarkup', {
            header: 'Total Bar After Markup',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('subTotal', {
            header: 'Sub Total',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('couponCode', {
            header: 'Coupon Code'
          }),
          columnHelper.accessor('couponPercentage', {
            header: 'Coupon %',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('maxCouponAmount', {
            header: 'Max Coupon Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('couponAmount', {
            header: 'Coupon Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('appliedCouponAmount', {
            header: 'Applied Coupon Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('convenienceFeePercentage', {
            header: 'Convenience Fee %',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('convenienceFeeAmount', {
            header: 'Convenience Fee Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('emiCustomerChargeAmount', {
            header: 'EMI Charge',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalSalesPrice', {
            header: 'Sales Price',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Hotel Purchase Price Information',
        columns: [
          // columnHelper.accessor('baseBarRateList', {
          //   header: 'Bar Rate',
          //   cell: (props) => renderArrayAsParagraphs(props.getValue())
          // }),
          columnHelper.accessor('purchaseTotalBar', {
            header: 'Total Bar',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'Supplier Commission %',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierCommissionAmount', {
            header: 'Supplier Commission Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('purchaseAmount', {
            header: 'Hotel Purchase Price',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Additional Purchase Price Information',
        columns: [
          columnHelper.accessor('gatewayCharge', {
            header: 'Gateway Charge',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('emiBankChargeAmount', {
            header: 'EMI Charge',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalPurchasePrice', {
            header: 'Total Purchase Price',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Profit/Loss',
        columns: [
          columnHelper.accessor('netProfitOrLoss', {
            header: 'Net Profit/Loss',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Received Details',
        columns: [
          columnHelper.accessor('transactionId', {
            header: 'Transaction ID'
          }),
          columnHelper.accessor('formattedTransactionDate', {
            header: 'Transaction Date'
          }),
          columnHelper.accessor('gateway', {
            header: 'Gateway'
          }),
          columnHelper.accessor('cardOrMobileNo', {
            header: 'Card/Mobile No'
          }),
          columnHelper.accessor('transactionAmount', {
            header: 'Transaction Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      })
    ],
    [columnHelper]
  );

  const handlePostReport = (data) => {
    let newData = {
      ...data,
      ...(data.email == '' ? { email: null } : {})
    };
    setFilters(newData);
    postBookingReport({ ...newData, page: 1, size: size });
  };

  useEffect(() => {
    if (page && size && allData) {
      postBookingReport({ ...filters, page: page, size: size });
    }
  }, [page, size]);

  const { columnData } = useTableColumn({ columnsData });

  const downloadOption = ['excel'];

  return (
    <Fragment>
      <PageTitle activeMenu={'Booking-Report'} motherMenu="Booking-Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Booking Report Filter</h4>
            </div>
            <div className="card-body">
              <ReportFilter
                searchFields={searchFields}
                schema={schema}
                onSubmit={onSubmit}
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={handlePostReport}
                downloadOption={downloadOption}
                control={control}
                handleSubmit={handleSubmit}
                onFormReset={onFormReset}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && apiUrl && (
              <CustomTable
                serverPagination
                isLoading={allDataLoading}
                columns={columnData}
                data={allData?.data?.content || []}
                title="Booking Report List"
                isNoSticky={true}
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default BookingReport;

