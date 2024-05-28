import { createColumnHelper } from '@tanstack/react-table';
import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  CancelAction,
  EditAction,
  UpdateAction
} from '../../../shared/components/table/CustomTableActions';
import CustomMailModal from '../../../tour/components/common/CustomMailModal';
import { cancelConfirmation } from '../../../tour/tour-utils/swal';
import {
  useVisaPost,
  useVisaPut,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import { visaBookingDateFormatter } from '../../visa-utils/dateFormatter';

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

const VisaBookingActionColumn = (props, handleReset) => {
  const [showCancellationMailModal, setShowCancellationMailModal] =
    useState(false);
  const [shouldGetCancellationEmail, setShouldGetCancellationEmail] =
    useState(false);
  const navigate = useNavigate();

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
    }
  });

  const { mutate: handleMutate } = useVisaPut(
    `/visaBooking/cancleVisaBooking?id=${props?.original?.id}`,
    {
      onSuccess: (res) => {
        setShouldGetCancellationEmail(true);
        Swal.fire('Cancelled!', `Visa booking has been cancelled.`, 'success');
        handleReset();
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
  return Object.keys(actionableStatus)?.includes(
    props.original?.visaBookingStatus
  ) ? (
    <>
      <Fragment>
        <div className="d-flex gap-2">
          <EditAction
            onCLick={() => {
              navigate('/visa-booking-list/create', {
                state: {
                  bookingId: props?.original?.id
                }
              });
            }}
          />
          <CancelAction
            onCLick={() => {
              handleCancel(props);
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
            }}
          />
        )}
      </Fragment>
    </>
  ) : null;
};

export const VisaBookingListColumns = (handleReset) => [
  columnHelper.accessor('inquiryNumber', {
    header: () => <span>Request ID</span>
  }),
  columnHelper.accessor('requestDate', {
    header: () => <span>Request Date</span>,
    cell: (props) => (
      <span>
        {props?.getValue()
          ? visaBookingDateFormatter(new Date(props.getValue()))
          : null}
      </span>
    )
  }),
  columnHelper.accessor('countryName', {
    header: () => <span>Country Name</span>
  }),
  columnHelper.accessor('bookingDate', {
    header: () => <span>Booking Date</span>,
    cell: (props) => (
      <span>
        {props?.getValue()
          ? visaBookingDateFormatter(new Date(props.getValue()))
          : null}
      </span>
    )
  }),
  columnHelper.accessor('supplierName', {
    header: () => <span>Supplier Name</span>
  }),
  columnHelper.accessor('visaEntryType', {
    header: () => <span>Visa Entry Type</span>
  }),
  columnHelper.accessor('noOfTravellers', {
    header: () => <span>Number of Travelers</span>,
    cell: (data) => <div className="text-end">{data.getValue()}</div>
  }),
  columnHelper.accessor('nameOfCustomer', {
    header: () => <span>Name of Customer</span>
  }),
  columnHelper.accessor('phoneNumber', {
    header: () => <span>Contact Info</span>
  }),
  columnHelper.accessor('netServiceAmountAfterDiscBooking', {
    header: () => <span>Total Service Amount</span>,
    cell: (data) => <div className="text-end">{data.getValue()}</div>
  }),
  columnHelper.accessor('totalPaid', {
    header: () => <span>Total Paid</span>,
    cell: (data) => <div className="text-end">{data.getValue()}</div>
  }),
  columnHelper.accessor('totalDue', {
    header: () => <span>Total Due</span>,
    cell: (data) => <div className="text-end">{data.getValue()}</div>
  }),
  columnHelper.accessor('paymentStatus', {
    header: () => <span>Payment Status</span>,
    cell: (data) => <div className="text-end">{data.getValue()}</div>
  }),
  columnHelper.accessor('visaBookingStatus', {
    header: () => <span>Booking Status</span>
  }),
  columnHelper.accessor('refundStatus', {
    header: () => <span>Refund Status</span>
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: ({ row }) => VisaBookingActionColumn(row, handleReset)
  })
];

