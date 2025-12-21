import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../../common/hooks/useUrlPagination';
import CustomTable from '../../../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../../../flight/components/Common/TableComponents/TablePagination';
import { handleOnErrorValidationMessage } from '../../../../../../flight/helpers/validationMessageHandler';
import {
  dateFormatter,
  prettyDateTime
} from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import B2CUserHistoryGreetings from './B2CUserHistoryGreetings';

const B2CUserHistoryGreetingsBookingListTable = () => {
  const { id: userId } = useParams();
  const [open, setOpen] = useState(false);
  const { page, size, setPage } = useUrlPagination();
  const [bookingId, setBookingId] = useState(null);
  const [isCurrent, setIsCurrent] = useState(true);

  const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => {
    setOpen(false);
    setBookingId(null);
  };
  const bookingTabs = [
    {
      id: 1,
      title: 'Current Booking'
    },
    {
      id: 2,
      title: 'Previous Booking'
    }
  ];

  const {
    data: { data: allBookings = {} } = {},
    isLoading: allBookingsLoading
  } = useQuery(
    [
      `/api/CustomerReport/GetBookingList?UserId=${userId}&IsCurrent=${isCurrent}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestCode',
      headerName: 'Request Id'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customerName'
    },
    {
      field: 'phone'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'tripTypeName',
      headerName: 'Travel Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'originAirportName',
      headerName: 'From'
    },
    {
      field: 'destinationAirportName',
      headerName: 'To'
    },
    {
      field: 'journeyDate',
      renderCell: ({ value }) => dateFormatter(value)
    },
    {
      field: 'returnDate',
      renderCell: ({ value }) => dateFormatter(value)
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      renderCell: ({ value }) => `${value} Person`
    },
    {
      field: 'cabinClassName',
      label: 'Class'
    },
    {
      field: 'supplierName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'netInvoiceAmount',
      headerName: 'Total Service Amount'
    },
    {
      field: 'paymentStatusName',
      headerName: 'Payment Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingStatusName',
      headerName: 'Booking Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'customerStatusName',
      headerName: 'Customer Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'refundStatusName',
      headerName: 'Refund Status',
      renderCell: ({ value }) => (value ? convertToTitleCase(value) : 'N/A')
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
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="View Details"
              onClick={() => {
                handleOpenUserDetailsModal();
                setBookingId(row?.id);
              }}>
              <i className="fas fa-eye"></i>
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <Tabs
        defaultActiveKey={1}
        id="servicewise-booking-tab"
        className="border-0"
        onSelect={(param) => {
          setPage(1);
          setIsCurrent(param === '1');
        }}>
        {bookingTabs?.map((bookingTab) => (
          <Tab
            key={`${bookingTab?.id}`}
            title={bookingTab?.title}
            eventKey={bookingTab?.id}>
            <CustomTable
              columns={tableColumns}
              data={allBookings?.data}
              tableLoading={allBookingsLoading}
            />

            <TablePagination
              totalPages={allBookings?.totalPages}
              totalRecords={allBookings?.totalRecords}
            />
          </Tab>
        ))}
      </Tabs>

      <B2CUserHistoryGreetings
        show={open}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </div>
  );
};

export default B2CUserHistoryGreetingsBookingListTable;
