import { createColumnHelper } from '@tanstack/react-table';
import { Fragment, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  CancelAction,
  DefaultAction,
  EditAction,
  MailAction,
  UpdateAction,
  ViewAction
} from '../../../shared/components/table/CustomTableActions';
import CustomMailModal from '../../../tour/components/common/CustomMailModal';
import { cancelConfirmation } from '../../../tour/tour-utils/swal';
import { dateFormatter } from '../../../utilities/dateFormatter';
import {
  useVisaPost,
  useVisaPut,
  useVisaQuery
} from '../../visa-api/visaQueryClient';

const columnHelper = createColumnHelper();

export const actionableStatus = Object.freeze({
  Draft: 'Draft',
  Processing: 'Processing',
  Submitted: 'Submitted'
});

export const nonActionableStatus = Object.freeze({
  Rejected: 'Rejected',
  Completed: 'Completed',
  Cancelled: 'Cancelled'
});

const VisaBookingActionColumn = (props, handleReset, handleModalOpen) => {
  const navigate = useNavigate();

  const [showCancellationMailModal, setShowCancellationMailModal] =
    useState(false);
  const [shouldGetCancellationEmail, setShouldGetCancellationEmail] =
    useState(false);

  const { data: mailData } = useVisaQuery(
    ['tour-booking-cancellation-mail-data', props?.original?.id],
    `/email/getEmailData?id=${props?.original?.id}&area=VISA_BOOKING_STATUS_UPDATE`,
    {
      enabled: shouldGetCancellationEmail
    }
  );

  const { mutate: sendMailMutate } = useVisaPost(`/email/sendmail`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(false);
      handleReset();
    }
  });

  const { mutate: handleMutate } = useVisaPut(
    `/visaBooking/cancleVisaBooking?id=${props?.original?.id}`,
    {
      onSuccess: (res) => {
        setShouldGetCancellationEmail(true);
        Swal.fire('Cancelled!', `Visa booking has been cancelled.`, 'success');
      }
    }
  );

  const handleCancel = (row) => {
    cancelConfirmation().then((result) => {
      if (result.isConfirmed) {
        const data = {
          id: row?.original?.id,
          cancellationRemarks: result?.value
        };
        handleMutate(data);
        setShowCancellationMailModal(true);
      }
    });
  };

  return (
    <div className="d-flex gap-2">
      <div className="d-flex gap-2">
        {/* <DefaultAction /> */}
        <ViewAction
          onCLick={() =>
            handleModalOpen?.(props?.original?.id, 'payment_history')
          }
          label="Payment History"
        />
        {props.original?.visaBookingStatus !== 'Draft' &&
          props.original?.visaBookingStatus !== 'Processing' && (
            <MailAction
              onCLick={() =>
                handleModalOpen?.(props?.original?.id, 'mail_invoice')
              }
            />
          )}
      </div>

      {Object.keys(actionableStatus)?.includes(
        props.original?.visaBookingStatus
      ) ? (
        <div className="d-flex">
          <div className="d-flex gap-2">
            <EditAction
              onCLick={() => {
                navigate('/visa-booking-list/update', {
                  state: {
                    bookingId: props?.original?.id
                  }
                });
              }}
            />

            <UpdateAction
              onCLick={() => {
                navigate('/traveller-status', {
                  state: {
                    inquiryNumber: props?.original?.inquiryNumber
                  }
                });
              }}
            />
            <CancelAction
              onCLick={() => {
                handleCancel(props);
              }}
            />
          </div>
          {showCancellationMailModal && (
            <CustomMailModal
              mailData={mailData}
              showModal={showCancellationMailModal}
              // setShowModal={setShowCancellationMailModal}
              onSubmit={(formData) => sendMailMutate(formData)}
              onClose={() => {
                setShowCancellationMailModal(false);
                setShouldGetCancellationEmail(false);
                handleReset();
              }}
            />
          )}
        </div>
      ) : null}
    </div>
  );
};

export const VisaBookingListColumns = (handleReset, handleModalOpen) => [
  columnHelper.accessor('inquiryNumber', {
    header: () => <span>Request ID</span>
  }),

  columnHelper.accessor('personalInfo', {
    header: () => <span>Personal Info</span>,
    accessorFn: (row) =>
      `${row?.nameOfCustomer} ${row?.phoneNumber} ${row?.email}`,
    cell: ({ row }) => {
      return (
        <div className="d-flex flex-column">
          <span
            className="class-for-name text-break"
            style={{ whiteSpace: 'pre-line' }}>
            {row.original.nameOfCustomer}
          </span>

          <span className="class-for-description" style={{ color: '#999999' }}>
            {row.original.email}
          </span>

          <span className="class-for-description" style={{ color: '#999999' }}>
            {row.original.phoneNumber}
          </span>
        </div>
      );
    }
  }),

  columnHelper.accessor('requestDate', {
    header: () => <span>Request/Booking Date</span>,
    accessorFn: (data) =>
      `${dateFormatter(data?.requestDate)} ${dateFormatter(data?.bookingDate)}`,
    cell: ({ row }) => {
      const { requestDate, bookingDate } = row.original;

      return (
        <div>
          {requestDate && (
            <div>
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Request Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{dateFormatter(requestDate)}</span>
                </div>
              </OverlayTrigger>
            </div>
          )}
          <div className="mt-2">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Booking Date
                </Tooltip>
              }>
              <div className="d-flex gap-2 align-items-center justify-content-center">
                <i className="text-secondary fa-solid fa-calendar"></i>
                <span>{dateFormatter(bookingDate)}</span>
              </div>
            </OverlayTrigger>
          </div>
        </div>
      );
    }
  }),
  columnHelper.accessor('platformType', {
    header: () => <span>Platform Type</span>
  }),
  columnHelper.accessor('visaServiceName', {
    header: () => <span>Visa Service Name</span>
  }),
  columnHelper.accessor('countryName', {
    header: () => <span>Country Name</span>
  }),

  columnHelper.accessor('supplierName', {
    header: () => <span>Supplier Name</span>
  }),
  columnHelper.accessor('visaEntryType', {
    header: () => <span>Visa Entry Type</span>
  }),
  columnHelper.accessor('visaMode', {
    header: () => <span>Visa Mode</span>
  }),
  columnHelper.accessor('noOfTravellers', {
    header: () => <span>Number of Travelers</span>,
    cell: (data) => <div className="text-center">{data.getValue()}</div>
  }),

  columnHelper.accessor('netServiceAmountAfterDiscBooking', {
    header: () => <span>Service Amount Details</span>,
    cell: ({ row }) => {
      return (
        <>
          <div className="d-flex justify-content-between mb-1">
            <span>Total Amount :</span>
            <span>
              &#2547; {row?.original?.netServiceAmountAfterDiscBooking}
            </span>
          </div>
          <div className="d-flex justify-content-between mb-1">
            <span>Paid :</span> <span>&#2547; {row?.original?.totalPaid}</span>
          </div>
          <div className="d-flex justify-content-between mb-0">
            <span>Due:</span> <span>&#2547; {row?.original?.totalDue}</span>
          </div>
        </>
      );
    }
  }),

  columnHelper.accessor('paymentStatus', {
    header: () => <span className="d-block text-center ">Status</span>,
    accessorFn: (row) =>
      `${row?.paymentStatus} ${row?.visaBookingStatus} ${row?.refundStatus}`,
    cell: ({ row }) => {
      return (
        <div className="d-flex gap-2">
          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip placement="top" className="in" id="tooltip-top">
                Booking Status
              </Tooltip>
            }>
            <span
              className={`badge dark text-black badge-${row?.original.visaBookingStatus === 'Pending' ? 'info' : row?.original.bookingStatus === 'Confirmed' ? 'success' : 'primary'}`}>
              {row?.original.visaBookingStatus}
            </span>
          </OverlayTrigger>

          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip placement="top" className="in" id="tooltip-top">
                Payment Status
              </Tooltip>
            }>
            <span
              // className="badge badge-secondary"
              className={`badge  dark badge-${row?.original.paymentStatus === 'Partial Payment' ? 'warning text-black' : row?.original.paymentStatus === 'Unpaid' ? 'danger' : 'success text-black'}`}>
              {row?.original.paymentStatus}
            </span>
          </OverlayTrigger>

          {row?.original.refundStatus == 'Refunded' && (
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Refund Status
                </Tooltip>
              }>
              <span className="badge text-black badge-dark">
                {row?.original.refundStatus}
              </span>
            </OverlayTrigger>
          )}
        </div>
      );
    }
  }),

  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: ({ row }) => (
      <div className="d-flex justify-content-center">
        {VisaBookingActionColumn(row, handleReset, handleModalOpen)}
      </div>
    )
  })
];

