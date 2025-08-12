import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import MailInvoiceContainer from '../../../shared/components/MailInvoiceContainer';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';

import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { formatDateOnly } from '../../../utilities/dateFormatter';
import { VisaBookingListColumns } from './list-table';
import { TableView } from './TableView';

const dateType = [
  {
    value: false,
    label: 'Inquiry Date'
  },
  {
    value: true,
    label: 'Booking Date'
  }
];

const VisaBookingList = () => {
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});

  const [isDateSelected, setIsDateSelected] = useState(false);

  const [bookingId, setBookingId] = useState('');
  const [showPaymentHistoryTableModal, setShowPaymentHistoryTableModal] =
    useState(false);
  const [rowId, setRowID] = useState(false);

  //pagination
  const { page, size, setPage, setSize, setPagination } = useUrlPagination();

  const defaultParam = {
    requestId: null,
    visaServiceName: null,
    visaModeId: null,
    countryName: null,
    customerName: null,
    bookingStatus: null,
    paymentStatus: null,
    fromDate: null,
    toDate: null,
    isBookingDate: null
  };

  const navigate = useNavigate();

  const { mutate, data, isLoading } = usePostMutation(
    `/visaBooking/getAll`,
    {
      isDisableToaster: true,
      onSuccess: (res) => {
        if (res?.data) {
          const { content, ...rest } = res.data;
          setPagination(rest);
        }
      }
    },
    {
      params: {
        page,
        size
      }
    }
  );

  const paymentStatuses = [
    {
      value: 1,
      label: 'Unpaid'
    },
    {
      value: 2,
      label: 'Partially Paid'
    },
    {
      value: 3,
      label: 'Fully Paid'
    }
  ];

  const { data: modes } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const { data: bookingStatus } = useGetQuery(
    ['bookingStatus'],
    '/visaBooking/bookingStatusDropdown',
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.value
        }))
    }
  );

  const onSubmit = (data) => {
    const params = {};

    params.requestId = data?.requestId ?? null;
    params.visaServiceName = data?.visaServiceName ?? null;

    data?.bookingStatus && data?.bookingStatus?.length > 0
      ? (params.bookingStatus = data?.bookingStatus?.map((item) => item?.value))
      : (params.bookingStatus = null);

    data?.paymentStatus && data?.paymentStatus?.length > 0
      ? (params.paymentStatus = data?.paymentStatus?.map((item) => item?.value))
      : (params.paymentStatus = null);
    data?.visaModeId && data?.visaModeId?.length > 0
      ? (params.visaModeId = data?.visaModeId?.map((item) => item?.label))
      : (params.visaModeId = null);

    params.countryName = data?.countryName ?? null;
    params.customerName = data?.customerName ?? null;

    if (data?.isBookingDate == 'false') {
      params.isBookingDate = false;
    } else if (data?.isBookingDate == 'true') {
      params.isBookingDate = true;
    }
    if (isDateSelected) {
      params.fromDate = data?.fromDate ? formatDateOnly(data.fromDate) : null;

      params.toDate = data?.toDate ? formatDateOnly(data.toDate) : null;
    }
    // mutate(searchParam);
    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  // useEffect(() => {
  //   setQueries((prevState) => {
  //     const updatedState = { ...prevState, pageNumber: page, pageSize: size };
  //     mutate(updatedState);
  //     return updatedState;
  //   });
  // }, [page, size]);

  function handleModalOpen(bookingId, modalType) {
    setBookingId(bookingId);
    if (modalType === 'payment_history') {
      setShowPaymentHistoryTableModal(true);
    } else if (modalType === 'mail_invoice') {
      setRowID(bookingId);
    }
  }

  const advanceSearchFields = [
    {
      name: 'requestId',
      label: 'Request ID',
      type: 'input'
    },
    {
      name: 'visaServiceName',
      label: 'Visa Service Name',
      type: 'input'
    },

    {
      name: 'bookingStatus',
      label: 'Visa Booking Status',
      options: bookingStatus,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'paymentStatus',
      label: 'Payment Status',
      options: paymentStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'visaModeId',
      label: 'Visa Mode',
      options: modes,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'countryName',
      label: 'Country',
      type: 'input'
    },
    {
      name: 'customerName',
      label: 'Customer Name',
      type: 'input'
    },
    {
      name: 'isBookingDate',
      label: 'Date Type',
      options: dateType,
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

  const refetchBookingList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchBookingList();
  }, [page, size]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Visa Service Booking List'}
        motherMenu="Visa Service"
        pageContent={'Visa Booking List : Visa Booking'}
      />

      {/* <CreateOrBackToList path="/visa-booking" title="Create" /> */}
      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => {
            navigate('/visa-booking-list/create');
          }}>
          Create
        </button>
      </div>

      <CustomTable
        isLoading={isLoading}
        columns={VisaBookingListColumns(refetchBookingList, handleModalOpen)}
        serverPagination
        fieldArray={advanceSearchFields}
        onSearch={onSubmit}
        data={data?.data?.content}
        title="Visa Service Booking List"
        setIsDateSelected={setIsDateSelected}
      />

      <CustomModal
        title=""
        showModal={showPaymentHistoryTableModal}
        onClose={() => {
          setShowPaymentHistoryTableModal(false);
        }}>
        <TableView bookingId={bookingId} />
      </CustomModal>

      {!!rowId && (
        <MailInvoiceContainer
          bookingId={bookingId}
          notificationArea="VISA_BOOKING_STATUS_UPDATE"
          module="visa"
          show={rowId}
          setShow={setRowID}
        />
      )}
    </Fragment>
  );
};

export default VisaBookingList;

