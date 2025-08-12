import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../../shared/components/Pagetitle';
import { CustomTable } from '../../../../shared/components/table/CustomTable';

import {
  DownloadAction,
  EditAction,
  RefundAction,
  ReTrySalesTransactionAction,
  TableCellLargeText,
  ViewAction,
  VoidAction,
  FetchAction
} from '../../../../shared/components/table/CustomTableActions';

import useTableColumn from '../../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../../shared/hooks/useUrlPagination';
import {
  dateFormatterWithShortMonth,
  formatDateTimeWithShortMonthYear
} from '../../../../shared/utils/dateFormatter';
import { CancelActionComponent } from './CancelActionComponent';
import { EmailActionComponent } from './EmailActionComponent';

import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../../../shared/api/Mutations';
import { formatDateOnly } from '../../../../utilities/dateFormatter';
import { formatAdultCount } from '../../../../utilities/formatAdultCount';
import { formatChildCount } from '../../../../utilities/formatChildCount';
import { ReservationModal } from './ReservationModal';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { HotelBookingDetailsModal } from './HotelBookingDetailsModal';
import { formatAmount } from '../../../../shared/utils/numberFormat';
import {
  HOTEL_BOOKING_STATUS,
  HOTEL_BOOKING_STATUS_CLASSES,
  HOTEL_PAYMENT_STATUS_CLASSES,
  HOTEL_REFUND_ROUTES,
  HOTEL_REFUND_STATUS_CLASSES,
  HOTEL_VOID_ROUTES,
  REFUND_ACTION_BUTTONS_TOOLTIP_LABEL,
  VOID_ACTION_BUTTONS_TOOLTIP_LABEL
} from '../../../constants/constants';
import {
  showHotelBookingEditAction,
  showHotelEmailAction,
  showHotelInvoiceDownloadAction,
  showHotelSalesTransactionAction
} from '../../../utils';
import copyToClipboard from '../../../../flight/helpers/copyToClipboard';
import { toast } from 'react-toastify';

const ReservationListAdmin = () => {
  const [bookingData, setBookingData] = useState(null);
  const { page, size, setPagination } = useUrlPagination();
  const [searchCriteria, setSearchCriteria] = useState(null);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [SearchValues, setSearchValues] = useState(null);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [referenceBookingId, setReferenceBookingId] = useState(null);
  const [singleReservationDetailsForEdit, setSingleReservationDetailsForEdit] =
    useState(null);
  const navigate = useNavigate();

  // Mutations
  const {
    mutate: bookingInvoiceMutate,
    isLoading: bookingInvoiceMutateLoading
  } = usePostFileMutation(`/bookings/invoice`, {});

  // Download invoice handler
  const handleDownloadInvoice = (bookingId) => {
    if (!bookingId) return null;

    bookingInvoiceMutate({
      bookingId: bookingId
    });
  };

  const { data: bookingDetailsData, isFetching: isBookingDetailsDataFetching } =
    useGetQuery(
      ['bookingDetailsData', selectedBookingId],
      `/bookings/${selectedBookingId}`,
      {
        enabled: !!selectedBookingId
      }
    );

  // get hotel reference number by booking id
  const { isFetching: isHotelReferenceFetching } = useGetQuery(
    ['hotelReferenceData', referenceBookingId],
    `/bookings/reference/${referenceBookingId}`,
    {
      enabled: !!referenceBookingId,
      onSuccess: (res) => {
        if (res?.data?.hotelReference) {
          const { hotelReference } = res.data;

          // update the booking data with hotel reference
          setBookingData((prevData) => {
            if (!prevData) return [];

            return prevData.map((booking) =>
              booking.id === referenceBookingId
                ? { ...booking, hotelReference }
                : booking
            );
          });
        } else {
          toast.warn(res?.message || 'Could not fetch hotel reference');
        }
      },
      onError: (error) => {
        toast.error(error?.message || 'Error fetching hotel reference');
        setReferenceBookingId(null);
      }
    }
  );

  // Handler for fetching hotel reference
  const handleFetchHotelReference = (bookingId) => {
    if (!bookingId) return;
    setReferenceBookingId(bookingId);
  };

  const bookingListAction = (row) => {
    const {
      bookingStatus,
      id,
      paymentStatus,
      isAccountingPosted,
      showRefundAction,
      showVoidAction
    } = row.original;

    const showDownloadAction = showHotelInvoiceDownloadAction({
      paymentStatus
    });

    const showEmailAction = showHotelEmailAction({ bookingStatus });

    const showSalesTransactionAction = showHotelSalesTransactionAction({
      paymentStatus,
      isAccountingPosted
    });

    const showEditAction = showHotelBookingEditAction({ bookingStatus });

    return (
      <div className="d-flex gap-1 justify-content-start">
        <ViewAction
          onCLick={() => setSelectedBookingId(row.original.id)}
          disabled={isBookingDetailsDataFetching}
        />

        {showDownloadAction && (
          <DownloadAction
            label="Download invoice"
            onCLick={() => handleDownloadInvoice(row.original.id)}
            disabled={bookingInvoiceMutateLoading}
          />
        )}

        {showEditAction && (
          <EditAction
            onCLick={() => handleEditSingleReservationItem(row.original)}
          />
        )}

        {showRefundAction && (
          <RefundAction
            onCLick={() => navigate(HOTEL_REFUND_ROUTES.reservationToInit(id))}
            label={REFUND_ACTION_BUTTONS_TOOLTIP_LABEL.reservationToInit}
          />
        )}

        {showVoidAction && (
          <VoidAction
            onCLick={() => navigate(HOTEL_VOID_ROUTES.reservationToInit(id))}
            label={VOID_ACTION_BUTTONS_TOOLTIP_LABEL.reservationToInit}
          />
        )}

        {bookingStatus === HOTEL_BOOKING_STATUS.CANCEL_REQUESTED && (
          <CancelActionComponent data={row.original} />
        )}

        {showEmailAction && <EmailActionComponent data={row.original} />}

        {showSalesTransactionAction && (
          <ReTrySalesTransactionAction
            apiEndpoint={`bookings/${id}/accounting/sales`}
            onRefetch={fetchSearchResults}
          />
        )}
      </div>
    );
  };

  const { mutate: SearchMutation, isLoading: searchLoading } = usePostMutation(
    `/bookings/search?pageNumber=${page}&pageSize=${size}`,
    {
      onSuccess: (res) => {
        const { content, ...rest } = res.data;
        setBookingData(content);
        setPagination(rest);
      },
      isDisableToaster: true
    }
  );

  const fetchSearchResults = () => {
    if (searchCriteria) {
      SearchMutation(searchCriteria);
    } else {
      SearchMutation(SearchValues);
    }
  };

  useEffect(() => {
    if (page && size && SearchValues != null) {
      fetchSearchResults();
    }
  }, [page, size, searchCriteria, SearchValues]);

  useEffect(() => {
    setSearchValues({
      bookingNumber: null,
      customerName: null,
      customerPhone: null,
      propertyName: null,
      bookingStatus: [],
      paymentStatus: [],
      refundStatus: [],
      fromDate: null,
      toDate: null,
      dateType: null
    });
  }, []);

  const { data: bookingStatusDropdown } = useGetQuery(
    ['bookingStatusDropdown'],
    '/bookings/statuses',
    {
      enabled: SearchValues == null,
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const { data: paymentStatuses } = useGetQuery(
    ['paymentStatuses'],
    '/payment/status-list',
    {
      enabled: SearchValues == null,
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const { data: refundStatuses } = useGetQuery(
    ['refundStatuses'],
    '/refund/status-list',
    {
      enabled: SearchValues == null,
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const columnsData = [
    {
      key: 'bookingInfo',
      header: () => <span>Booking Date/No</span>,
      cell: (props) => {
        const { bookingDate = null, bookingNumber = null } = props.row.original;

        return (
          <div>
            {bookingDate && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip placement="top">Booking Date</Tooltip>}>
                <time className="lh-base" dateTime={bookingDate}>
                  {formatDateTimeWithShortMonthYear(bookingDate)}
                </time>
              </OverlayTrigger>
            )}

            {bookingNumber && (
              <div className="d-flex gap-1 align-items-center">
                <OverlayTrigger
                  placement="top"
                  overlay={<Tooltip placement="top">Booking Number</Tooltip>}>
                  <p className="m-0 lh-base">{bookingNumber}</p>
                </OverlayTrigger>
                <button
                  title="Click to copy"
                  onClick={() => copyToClipboard(bookingNumber)}
                  className="btn btn-primary shadow btn-xs sharp me-1">
                  <i className="fa-solid fa-copy"></i>
                </button>
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'hotelReference',
      header: () => <span>Hotel Reference</span>,
      cell: (props) => {
        const { hotelReference = null, id } = props.row.original;

        return (
          <>
            {hotelReference ? (
              <div className="d-flex gap-1 align-items-center">
                <TableCellLargeText cellValue={hotelReference} />
                <button
                  title="Click to copy"
                  onClick={() => copyToClipboard(hotelReference)}
                  className="btn btn-primary shadow btn-xs sharp me-1">
                  <i className="fa-solid fa-copy"></i>
                </button>
              </div>
            ) : (
              <FetchAction
                onCLick={() => handleFetchHotelReference(id)}
                disabled={isHotelReferenceFetching && referenceBookingId === id}
              />
            )}
          </>
        );
      }
    },
    {
      key: 'customerInfo',
      header: () => <span>Customer Info</span>,
      cell: (props) => {
        const {
          customerName = null,
          customerContact = null,
          customerEmail = null
        } = props.row.original;

        return (
          <div>
            {customerName && <p className="m-0 lh-base">{customerName}</p>}

            {customerContact && (
              <p className="m-0 lh-base">
                <a
                  href={`tel:${customerContact}`}
                  className="m-0 lh-base text-muted fs-12 d-inline-flex">
                  {customerContact}
                </a>
              </p>
            )}

            {customerEmail && (
              <p className="m-0 lh-base">
                <a
                  href={`mailto:${customerEmail}`}
                  className="m-0 lh-base text-muted fs-12 d-inline-flex">
                  {customerEmail}
                </a>
              </p>
            )}
          </div>
        );
      }
    },
    {
      key: 'checkInDate',
      header: () => <span>Check in date</span>,
      cell: (props) => {
        const date = dateFormatterWithShortMonth(props.getValue());

        return <span>{date}</span>;
      }
    },
    {
      key: 'checkOutDate',
      header: () => <span>Check out date</span>,
      cell: (props) => {
        const date = dateFormatterWithShortMonth(props.getValue());

        return <span>{date}</span>;
      }
    },
    {
      key: 'noOfNights',
      header: () => <span>No. of night</span>,
      cell: (props) => {
        return <span>{props.getValue()}</span>;
      }
    },

    {
      key: 'propertyInfo',
      header: () => <span>Property Info</span>,
      cell: (props) => {
        const { propertyName = null } = props.row.original;

        return <TableCellLargeText cellValue={propertyName} />;
      }
    },
    {
      key: 'roomName',
      header: () => <span>Room Info</span>,
      cell: (props) => {
        return <TableCellLargeText cellValue={props.getValue()} />;
      }
    },
    {
      key: 'noOfGuest',
      header: () => <span>No. of Guest</span>,
      cell: (props) => {
        const { noOfAdult = null, noOfChild = null } = props.row.original;

        return (
          <TableCellLargeText
            cellValue={
              <>
                {noOfAdult && <>{formatAdultCount(noOfAdult)}</>}

                <br />

                {noOfChild !== 0 && formatChildCount(noOfChild)}
              </>
            }
          />
        );
      }
    },
    {
      key: 'bookingStatus',
      header: () => <span>Booking Status</span>,
      cell: (props) => {
        const bookingStatus = props.getValue();
        const badgeClass = HOTEL_BOOKING_STATUS_CLASSES[bookingStatus];

        return <span className={badgeClass}>{bookingStatus}</span>;
      }
    },
    {
      key: 'paymentStatus',
      header: () => <span>Payment Status</span>,
      cell: (props) => {
        const paymentStatus = props.getValue();
        const badgeClass = HOTEL_PAYMENT_STATUS_CLASSES[paymentStatus];

        return (
          <span className={badgeClass}>
            {paymentStatus ? paymentStatus : 'N/A'}
          </span>
        );
      }
    },
    {
      key: 'currentRefundStatus',
      header: () => <span>Refund Status</span>,
      cell: (props) => {
        const refundStatus = props.getValue();
        const badgeClass = HOTEL_REFUND_STATUS_CLASSES[refundStatus];

        return (
          <span className={badgeClass}>
            {refundStatus ? refundStatus : 'N/A'}
          </span>
        );
      }
    },
    {
      key: 'totalPaid',
      header: () => <span>Paid Amount</span>,
      cell: (props) => {
        const amount = props.getValue();

        return (
          <p className="text-end m-0 lh-base">
            {amount ? formatAmount(props.getValue()) : 'N/A'}
          </p>
        );
      }
    },
    {
      key: 'paymentMethod',
      header: () => <span>Payment Method</span>,
      cell: (props) => {
        return (
          <p className="text-center m-0 lh-base">{props.getValue() || 'N/A'}</p>
        );
      }
    },
    {
      key: 'gatewayChannelName',
      header: () => (
        <p className="text-center m-0 lh-base">
          Gateway <br />
          Channel
        </p>
      ),
      cell: (props) => {
        return (
          <p className="text-center m-0 lh-base">{props.getValue() || 'N/A'}</p>
        );
      }
    },
    {
      key: 'paymentGatewayTrackingId',
      header: () => (
        <span>
          Gateway <br />
          Tracking ID
        </span>
      ),
      cell: (props) => {
        return <span>{props.getValue() ?? 'N/A'}</span>;
      }
    },
    {
      key: 'merchantReferenceId',
      header: () => (
        <span>
          Merchant <br />
          Reference ID
        </span>
      ),
      cell: (props) => {
        return <span>{props.getValue() ?? 'N/A'}</span>;
      }
    },
    {
      key: 'refundAmount',
      header: () => <span>Refund Amount</span>,
      cell: (props) => {
        return (
          <p className="m-0 lh-base text-end">
            {formatAmount(props.getValue()) ?? 'N/A'}
          </p>
        );
      }
    },
    {
      key: 'cancellation',
      header: () => <span>Cancellation Period</span>,
      cell: (props) => {
        const { cancellationDate = null, cancellationToCheckInDateGap = null } =
          props.row.original;

        return (
          <div>
            {cancellationDate ? (
              <>
                <OverlayTrigger
                  placement="top"
                  overlay={
                    <Tooltip placement="top">Cancellation Date</Tooltip>
                  }>
                  <time className="lh-base" dateTime={cancellationDate}>
                    {formatDateTimeWithShortMonthYear(cancellationDate)}
                  </time>
                </OverlayTrigger>

                {cancellationToCheckInDateGap && (
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip placement="top">
                        Time gap between cancellation and check-in. (Negative
                        values mean cancellation is after check-in.)
                      </Tooltip>
                    }>
                    <p className="m-0 lh-base text-muted">
                      {cancellationToCheckInDateGap}
                    </p>
                  </OverlayTrigger>
                )}
              </>
            ) : (
              <p className="m-0 lh-base">N/A</p>
            )}
          </div>
        );
      }
    },
    {
      key: 'platformType',
      header: () => <span>Platform Type</span>,
      cell: (props) => {
        const value = props.getValue();

        return <p className="m-0 lh-base">{value ? value : 'N/A'}</p>;
      }
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => bookingListAction(row)
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  const onSubmitSearch = (formDataSearch) => {
    const {
      bookingNumber,
      customerName,
      customerPhone,
      propertyName,
      bookingStatus,
      paymentStatus,
      refundStatus,
      fromDate,
      toDate,
      dateType
    } = formDataSearch || {};

    const newSearchCriteria = {
      bookingNumber: bookingNumber,
      customerName: customerName,
      customerPhone: customerPhone,
      propertyName: propertyName,
      bookingStatus: bookingStatus
        ? bookingStatus?.map((item) => item?.value)
        : [],
      paymentStatus: paymentStatus
        ? paymentStatus?.map((item) => item?.value)
        : [],
      refundStatus: refundStatus
        ? refundStatus?.map((item) => item?.value)
        : [],
      dateType: dateType ? parseInt(dateType) : null,
      fromDate: formatDateOnly(fromDate),
      toDate:
        toDate === null ? formatDateOnly(fromDate) : formatDateOnly(toDate)
    };

    setSearchCriteria(newSearchCriteria);
    setPagination({ pageNumber: 1, pageSize: size });
  };

  const handleEditSingleReservationItem = (data) => {
    if (data) {
      setSingleReservationDetailsForEdit(data);
    }
  };

  const handleCloseModal = () => {
    setSingleReservationDetailsForEdit(null);
  };

  function onSubmit(values) {
    onSubmitSearch(values);
  }

  const advanceSearchFields = [
    {
      name: 'bookingNumber',
      placeholder: 'Enter Booking Number',
      type: 'input',
      label: 'Booking Number'
    },
    {
      name: 'bookingStatus',
      label: 'Booking Status',
      placeholder: 'Select Booking Status',
      options: bookingStatusDropdown,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'paymentStatus',
      label: 'Payment Status',
      placeholder: 'Select Payment Status',
      options: paymentStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'refundStatus',
      label: 'Refund Status',
      placeholder: 'Select Refund Status',
      options: refundStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'customerName',
      placeholder: 'Enter Customer Name',
      type: 'input',
      label: 'Customer Name'
    },
    {
      name: 'customerPhone',
      placeholder: 'Enter Customer Contact No',
      type: 'input',
      label: 'Customer Contact No'
    },
    {
      name: 'propertyName',
      placeholder: 'Enter Property Name',
      type: 'input',
      label: 'Property Name'
    },
    {
      name: 'dateType',
      label: 'Date Type',
      options: [
        { label: 'Reservation date', value: 1 },
        { label: 'Check In', value: 2 },
        { label: 'Check Out', value: 3 }
      ],
      type: 'select',
      fieldProps: {
        handleChange: (event, handler, action) => {
          if (action?.action == 'clear') {
            handler('');
            setIsDateSelected(false);
          }
          handler(event);
          setIsDateSelected(!!event?.target?.value);
        }
      }
    },
    {
      name: 'fromDate',
      label: 'From Date',
      type: 'date',
      fieldProps: {
        disabled: !isDateSelected
      }
    },
    {
      name: 'toDate',
      label: 'To Date',
      type: 'date',
      fieldProps: {
        disabled: !isDateSelected
      }
    }
  ];

  function handleCloseBookingDetailsModal() {
    setSelectedBookingId(null);
  }

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Reservation List'}
        motherMenu="Hotel Service"
        pageContent={'Reservation List : Reservation'}
      />
      <CustomTable
        serverPagination
        fieldArray={advanceSearchFields}
        isLoading={searchLoading}
        onSearch={onSubmit}
        columns={columnData}
        data={bookingData || []}
        title="Reservation List"
      />

      {!!singleReservationDetailsForEdit && (
        <ReservationModal
          handleCloseModal={handleCloseModal}
          singleReservationDetailsForEdit={singleReservationDetailsForEdit}
          fetchSearchResults={fetchSearchResults}
        />
      )}

      {!!selectedBookingId && (
        <HotelBookingDetailsModal
          showBookingDetailsModal={!!selectedBookingId}
          onCloseBookingDetailsModal={handleCloseBookingDetailsModal}
          bookingDetailsData={bookingDetailsData}
          isLoading={isBookingDetailsDataFetching}
        />
      )}
    </Fragment>
  );
};

export default ReservationListAdmin;
