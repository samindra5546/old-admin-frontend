import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import RefundRequestedModal from '../AllTickets/AllTickets/Popups/RefundRequestedModal';
import ReissueRequestedModal from '../AllTickets/AllTickets/Popups/ReissueRequestedModal';
import TicketActionModal from './TicketActions/TicketActionModal';

const TicketCanceledStatus = 7;
const TicketVoidStatus = 8;
const TicketRefundRequest = 9;
const TicketRefundedStatus = 10;
const TicketReissueRequest = 11;
const TicketPaymentReversedStatus = 15;

const NotEditableStatuses = [
  TicketVoidStatus,
  TicketRefundedStatus,
  TicketPaymentReversedStatus
];
const RejectableStatus = [TicketRefundRequest, TicketReissueRequest];

const TicketActions = ({ ticketData = {} }) => {
  const [actionType, setActionType] = useState('');
  const { parentMenu = '' } = useParams();
  const navigate = useNavigate();
  const finalStatus = ticketData?.finalStatus;
  const bookingId = ticketData?.bookingId;
  const supplierData = {
    supplierPnr: ticketData?.supplierPnr,
    supplierId: ticketData?.supplierId
  };
  const [isReissueModal, setIsReissueModal] = useState(false);
  const [isRefundModal, setIsRefundModal] = useState(false);

  const { mutate: ticketRefundMutation } = useFlightUpdate({
    endpoint: '/api/Booking/TicketStatusUpdateForRefund',
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const { mutate: ticketCancelMutation } = useFlightUpdate({
    endpoint: `/api/Booking/TicketStatusUpdateForCancel/${bookingId}`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const { mutate: ticketRejectMutation } = useFlightCreate({
    endpoint: `/api/Booking/RejectBookingRequest/${bookingId}`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const { mutate: ticketApprovedMutation } = useFlightUpdate({
    endpoint: '/api/Booking/TicketStatusUpdateForApproval',
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const invoiceTypeId =
    ticketData?.eTicketHistoryInvoiceRegistries[0]?.invoiceTypeId;

  const handleMarkRefunded = async () => {
    const { value, isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revive this ticket!',
      ...(invoiceTypeId === 5 || ['failed-auto-tickets'].includes(parentMenu)
        ? {}
        : {
            input: 'checkbox',
            inputValue: false,
            inputPlaceholder: 'Mark this refund as VOID'
          }),
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketRefundMutation({
        bookingId,
        isVoid: !!value
      });
    }
  };

  const handleMarkCancelled = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'You can only refund or re-issue this ticket after this!',
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketCancelMutation();
    }
  };

  const handleRejected = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'This request will revert to previous booking state!',
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketRejectMutation();
    }
  };

  const handleApproved = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'This request will revert to previous booking state!',
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketApprovedMutation({
        bookingId,
        isVoid: false
      });
    }
  };

  const actionButtons = [
    {
      title: 'ISSUED',
      componentCode: FlightComponentCode.MarkAsIssued,
      action: () =>
        navigate(
          `/${parentMenu}/invoice-registry/${bookingId}/mark-as-issued`,
          {
            state: supplierData
          }
        ),
      enabled:
        ['failed-auto-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(finalStatus)
    },
    // {
    //   title: 'REISSUED',
    //   componentCode: FlightComponentCode.MarkAsReIssued,
    //   action: () =>
    //     navigate(
    //       `/${parentMenu}/invoice-registry/${bookingId}/mark-as-reissued`,
    //       {
    //         state: supplierData
    //       }
    //     ),
    //   enabled:
    //     ['reissue-requests', 'all-tickets'].includes(parentMenu) &&
    //     !NotEditableStatuses.includes(finalStatus)
    // },
    // {
    //   title: 'REFUNDED',
    //   componentCode: FlightComponentCode.MarkAsRefunded,
    //   action: handleMarkRefunded,
    //   enabled:
    //     [
    //       'failed-auto-tickets',
    //       'refund-requests',
    //       'escalated-tickets',
    //       'all-tickets'
    //     ].includes(parentMenu) && !NotEditableStatuses.includes(finalStatus)
    // },
    {
      title: 'REISSUE REQUESTED',
      componentCode: FlightComponentCode.MarkAsReIssued,
      action: () => setIsReissueModal(true),
      enabled:
        ['all-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(finalStatus)
    },
    {
      title: 'REFUND REQUESTED',
      componentCode: FlightComponentCode.MarkAsRefunded,
      action: () => setIsRefundModal(true),
      enabled:
        ['all-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(finalStatus)
    },
    {
      title: 'REFUNDED',
      componentCode: FlightComponentCode.MarkAsManualRefunded,
      action: () => setActionType('REFUNDED_MANUAL'),
      enabled:
        ['pending-manual-refund'].includes(parentMenu) &&
        !NotEditableStatuses.includes(finalStatus)
    },
    {
      title: 'CANCELLED',
      componentCode: FlightComponentCode.MarkAsCancelled,
      action: handleMarkCancelled,
      enabled:
        ['refund-requests', 'reissue-requests', 'all-tickets'].includes(
          parentMenu
        ) &&
        ![...NotEditableStatuses, TicketCanceledStatus].includes(finalStatus)
    },
    {
      title: 'REJECTED',
      componentCode: FlightComponentCode.MarkAsRejected,
      action: handleRejected,
      enabled:
        ['reissue-requests', 'refund-requests'].includes(parentMenu) &&
        RejectableStatus.includes(finalStatus)
    },
    {
      title: 'APPROVED',
      componentCode: FlightComponentCode.MarkAsApproved,
      action: handleApproved,
      enabled: ['refund-approval-queue'].includes(parentMenu)
    },
    {
      title: 'REVERSAL',
      componentCode: FlightComponentCode.MarkAsPaymentReversal,
      action: handleMarkRefunded,
      enabled: ['failed-auto-tickets'].includes(parentMenu)
    }
  ];

  const activatedActionButtons = actionButtons?.filter((btn) => !!btn.enabled);
  return (
    <div>
      <div className="d-flex justify-content-center gap-3 custom-button">
        {activatedActionButtons?.map(
          ({ title = '', componentCode = '', action = console.log }) => {
            return (
              <PermissionWrapper key={title} componentCode={componentCode}>
                <button className="btn" onClick={action}>
                  MARK AS <b>{title}</b>
                </button>
              </PermissionWrapper>
            );
          }
        )}
      </div>

      {!!actionType && (
        <TicketActionModal
          actionType={actionType}
          handleClose={() => setActionType('')}
          bookingId={bookingId}
          isUsdPayment={ticketData?.isUsdPayment}
        />
      )}

      {!!isReissueModal && (
        <ReissueRequestedModal
          open={isReissueModal}
          handleClose={() => setIsReissueModal(false)}
          bookingId={bookingId}
          setIsReissueModal={setIsReissueModal}
        />
      )}

      {!!isRefundModal && (
        <RefundRequestedModal
          open={isRefundModal}
          handleClose={() => setIsRefundModal(false)}
          bookingId={bookingId}
          setIsRefundModal={setIsRefundModal}
        />
      )}
    </div>
  );
};

export default TicketActions;
