import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TicketActionModal from './TicketActions/TicketActionModal';

const TicketCanceledStatus = 7;
const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [TicketVoidStatus, TicketRefundedStatus];

const TicketActions = ({ ticketData = {} }) => {
  const [actionType, setActionType] = useState('');
  const { parentMenu = '' } = useParams();
  const navigate = useNavigate();

  const bookingFinalStatus = ticketData?.bookingFinalStatus;
  const bookingId = ticketData?.bookingId;
  const supplierData = {
    supplierPnr: ticketData?.supplierPnr,
    supplierId: ticketData?.supplierId
  };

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

  const handleMarkRefunded = async () => {
    const { value, isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revive this ticket!',
      input: 'checkbox',
      inputValue: false,
      inputPlaceholder: 'Mark this refund as VOID',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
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
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketCancelMutation();
    }
  };

  const actionButtons = [
    {
      title: 'ISSUED',
      action: () =>
        navigate(
          `/${parentMenu}/invoice-registry/${bookingId}/mark-as-issued`,
          {
            state: supplierData
          }
        ),
      enabled:
        ['failed-auto-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingFinalStatus)
    },
    {
      title: 'REISSUED',
      action: () =>
        navigate(
          `/${parentMenu}/invoice-registry/${bookingId}/mark-as-reissued`,
          {
            state: supplierData
          }
        ),
      enabled:
        ['refund-requests', 'reissue-requests', 'all-tickets'].includes(
          parentMenu
        ) && !NotEditableStatuses.includes(bookingFinalStatus)
    },
    {
      title: 'REFUNDED',
      action: handleMarkRefunded,
      enabled:
        [
          'failed-auto-tickets',
          'refund-requests',
          'reissue-requests',
          'escalated-tickets',
          'reissue-requests',
          'all-tickets'
        ].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingFinalStatus)
    },
    {
      title: 'REFUNDED',
      action: () => setActionType('REFUNDED_MANUAL'),
      enabled:
        ['pending-manual-refund'].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingFinalStatus)
    },
    {
      title: 'CANCELLED',
      action: handleMarkCancelled,
      enabled:
        ['refund-requests', 'reissue-requests', 'all-tickets'].includes(
          parentMenu
        ) &&
        ![...NotEditableStatuses, TicketCanceledStatus].includes(
          bookingFinalStatus
        )
    }
  ];

  const activatedActionButtons = actionButtons?.filter((btn) => !!btn.enabled);
  return (
    <div>
      <div className="d-flex justify-content-center gap-3 custom-button">
        {activatedActionButtons?.map(({ title = '', action }, idx) => {
          return (
            <button className="btn" key={idx} onClick={action}>
              MARK AS <b>{title}</b>
            </button>
          );
        })}
      </div>

      {!!actionType && (
        <TicketActionModal
          actionType={actionType}
          handleClose={() => setActionType('')}
          bookingId={bookingId}
        />
      )}
    </div>
  );
};

export default TicketActions;
