import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../../common/hooks/useUrlPagination';
import CommaSeparateValueRender from '../../../../../../flight/components/Common/TableComponents/CommaSeparateValueRender';
import CustomTable from '../../../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../../../flight/components/Common/TableComponents/TablePagination';
import { handleOnErrorValidationMessage } from '../../../../../../flight/helpers/validationMessageHandler';
import {
  dateFormatter,
  timeFormatter
} from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import B2CUserHistoryFlight from './B2CUserHistoryFlight';

const ServiceID = 1;

export default function B2CUserHistoryFlightBookingListTable() {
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

  const { data: { data: allBookings } = {}, isLoading: allBookingsLoading } =
    useQuery(
      [
        `/api/CustomerReport/GetTicketBookingList?UserId=${userId}&IsCurrent=${isCurrent}&PageNumber=${page}&PageSize=${size}`
      ],
      {
        onError: (error) => handleOnErrorValidationMessage(error)
      }
    );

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

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'userId'
    },
    {
      field: 'platformType'
    },
    {
      field: 'supplierName'
    },
    {
      field: 'supplierPNR'
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'issueDate',
      renderCell: ({ value }) => {
        return (
          <>
            {value && dateFormatter(value)} <br />
            {value && timeFormatter(value)}
          </>
        );
      }
    },
    {
      field: 'airline'
    },
    {
      field: 'route',
      renderCell: ({ value }) => <CommaSeparateValueRender data={value} />
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => (
        <CommaSeparateValueRender data={value} isDate />
      )
    },
    {
      field: 'pax',
      headerName: 'Pax',
      renderCell: ({ value }) => <CommaSeparateValueRender data={value} />
    },

    {
      field: 'primaryTravelerName'
    },
    {
      field: 'primaryTravelerPhone'
    },
    {
      field: 'ticketType',
      headerClasses: 'text-center'
    },
    {
      field: 'tripType'
    },
    {
      field: 'customerStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'paymentStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ticketStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'refundStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'reissueStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="View Details"
            onClick={() => {
              handleOpenUserDetailsModal();
              setBookingId(row?.id);
            }}>
            <i className="fas fa-eye"></i>
          </button>
        );
      }
    }
  ];

  return (
    <Fragment>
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
            key={`${ServiceID}-${bookingTab?.id}`}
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

      <B2CUserHistoryFlight
        show={open}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </Fragment>
  );
}
