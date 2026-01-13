import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../../constants/PermissionComponentCode';
import useFlightUpdate from '../../../../hooks/useFlightUpdate';
import BookingIssueETicketReport from './Popups/BookingIssueETicketReport';
import EditETicket from './Popups/EditETicket';
import FlightLogHistoryTimeline from './Popups/FlightLogHistoryTimeline';
import RepriceETicketModal from './Popups/RepriceETicketModal';
import RequestOfETicketModal from './Popups/RequestOfETicketModal';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;
const TicketPaymentReversedStatus = 15;

const NotEditableStatuses = [
  TicketVoidStatus,
  TicketRefundedStatus,
  TicketPaymentReversedStatus
];

const InvoiceRegistryActions = ({
  bookingStatuses = {},
  refetchTicketReportInfo
}) => {
  const navigate = useNavigate();
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const [eTicketLogModal, setETicketLogModal] = useState(false);
  const [repriceETicketModal, setRepriceETicketModal] = useState(false);
  const [requestOfETicketModal, setRequestOfETicketModal] = useState(false);
  const { parentMenu = '', bookingId = '' } = useParams();

  const [previewType, setPreviewType] = useState('');

  const { mutate: ticketApproveMutation } = useFlightUpdate({
    endpoint: `/api/TicketModeration/TicketStatusUpdateForApprove/${bookingId}`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const { mutate: ticketMutationEscalate } = useFlightUpdate({
    endpoint: `/api/TicketModeration/TicketStatusUpdateForEscalate`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const handleTicketApprove = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Are you sure you want to approve this ticket? Once approved, you can only refund or re-issue it later.',
      showCancelButton: true,
      confirmButtonText: 'Approve'
    });

    if (isConfirmed) {
      ticketApproveMutation({ id: bookingId });
    }
  };

  const handleTicketEscalate = async () => {
    const { isConfirmed, value } = await Swal.fire({
      title: 'Are you sure?',
      input: 'text',
      inputValidator: (result) => !result && 'You need to write something!',
      inputPlaceholder: 'Type your remarks here',
      inputAttributes: {
        autocapitalize: 'off'
      },
      text: 'Are you sure you want to escalate this ticket? Escalating a ticket means it will be sent to a higher level of support for further assistance.',
      showCancelButton: true,
      confirmButtonText: 'Escalate'
    });

    if (isConfirmed) {
      if (value && bookingId) {
        ticketMutationEscalate({
          id: bookingId,
          bookingId: bookingId,
          escalateRemarks: value
        });
      }
    }
  };

  const handleRepriceTicketDetails = () => setRepriceETicketModal(true);

  const ticketActionsButtons = [
    {
      title: 'LOGS OF',
      action: () => setETicketLogModal(true),
      enabled: true
    },
    {
      title: 'EDIT',
      componentCode: FlightComponentCode.EditEticket,
      action: () => setETicketEditModal(true),
      enabled:
        ['reissue-requests', 'all-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingStatuses?.finalStatus)
    },
    {
      title: 'DOWNLOAD',
      componentCode: FlightComponentCode.DownloadEticket,
      action: () => {
        setPreviewType('invoice');
      }
      // enabled: ['reissue-requests', 'all-tickets'].includes(parentMenu)
    },
    {
      title: 'MAIL',
      componentCode: FlightComponentCode.MailEticket,
      action: () => {
        setPreviewType('mail');
      }
      // enabled: ['reissue-requests', 'all-tickets'].includes(parentMenu)
    },
    {
      title: 'REQUEST OF',
      componentCode: FlightComponentCode.RequestOfETicket,
      action: () => {
        setRequestOfETicketModal(true);
      },
      enabled: ['reissue-requests', 'refund-requests'].includes(parentMenu)
    },
    {
      title: 'APPROVE',
      componentCode: FlightComponentCode.ApproveEticket,
      action: () => handleTicketApprove(),
      enabled:
        ['ticket-moderation', 'escalated-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingStatuses?.finalStatus)
    },
    {
      title: 'ESCALATE',
      componentCode: FlightComponentCode.EscalateEticket,
      action: () => handleTicketEscalate(),
      enabled:
        ['ticket-moderation'].includes(parentMenu) &&
        !NotEditableStatuses.includes(bookingStatuses?.finalStatus)
    },
    {
      title: 'SPLIT',
      componentCode: FlightComponentCode.SplitEticket,
      action: () => navigate(`split-ticket`),
      enabled:
        ['refund-requests', 'reissue-requests', 'all-tickets'].includes(
          parentMenu
        ) && !NotEditableStatuses.includes(bookingStatuses?.finalStatus)
    },
    {
      title: 'REPRICE',
      componentCode: FlightComponentCode.RepriceETicket,
      action: () => handleRepriceTicketDetails(),
      enabled:
        ['invalid-business-tickets'].includes(parentMenu) &&
        bookingStatuses?.bookingStatus === 2
    }
  ];

  const activatedTicketActionButtons = ticketActionsButtons?.filter(
    (btn) => !!btn.enabled
  );

  return (
    <div>
      <div>
        {!!activatedTicketActionButtons?.length && (
          <div className="card py-3">
            <div className=" d-flex justify-content-evenly gap-2 custom-button">
              {activatedTicketActionButtons?.map(
                ({ title = '', componentCode = '', action = console.log }) => {
                  return (
                    <PermissionWrapper
                      key={title}
                      componentCode={componentCode}>
                      <button className="btn" onClick={action}>
                        {title} E-TICKET
                      </button>
                    </PermissionWrapper>
                  );
                }
              )}
            </div>

            <div className="d-none">{''}</div>
          </div>
        )}

        {/* Edit Confirm Modal */}
        {!!eTicketEditModal && (
          <EditETicket
            open={!!eTicketEditModal}
            handleClose={() => setETicketEditModal(false)}
            bookingId={bookingId}
            refetchAllPassengers={refetchTicketReportInfo}
          />
        )}

        {!!previewType && (
          <BookingIssueETicketReport
            open={!!previewType}
            handleClose={() => setPreviewType('')}
            bookingId={bookingId}
            previewType={previewType}
            invoiceTypeId={1}
          />
        )}

        {!!eTicketLogModal && (
          <FlightLogHistoryTimeline
            open={!!eTicketLogModal}
            handleClose={() => setETicketLogModal(false)}
          />
        )}

        {/* reprice Modal */}
        {!!repriceETicketModal && (
          <RepriceETicketModal
            bookingId={bookingId}
            open={!!repriceETicketModal}
            handleClose={() => setRepriceETicketModal(false)}
          />
        )}

        {/* request of e ticket Modal */}
        {!!requestOfETicketModal && (
          <RequestOfETicketModal
            bookingId={bookingId}
            open={!!requestOfETicketModal}
            handleClose={() => setRequestOfETicketModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default InvoiceRegistryActions;
