import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { exportPdfToBase64Async } from '../../../../../utilities/exportPdfUtils';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../../hooks/useFlightUpdate';
import TicketIssueInvoiceTemplate from '../../Shared/InvoiceTemplates/TicketIssueInvoiceTemplate';
import DownloadETicket from './Popups/DownloadETicket';
import EditETicket from './Popups/EditETicket';
import SendETicketEmail from './Popups/SendETicketEmail';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [TicketVoidStatus, TicketRefundedStatus];

const InvoiceRegistryActions = ({
  ticketData = {},
  ticketDataLoading = false,
  refetchTicketReportInfo = () => {}
}) => {
  const navigate = useNavigate();
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const { parentMenu = '', bookingId = '' } = useParams();
  const printRef = useRef();
  const queryClient = useQueryClient();

  const {
    data: { data: emailConfigs = {} } = {},
    error: emailError = {},
    refetch: refetchEmailReciverInfo
  } = useQuery([`/api/AllTicket/GetEmailReceiverInfoForTicket/${bookingId}`]);

  const refetchInvoiceRegistry = async () => {
    await refetchTicketReportInfo();
    await refetchEmailReciverInfo();
    await queryClient.invalidateQueries([
      `/api/AllTicket/GetInvoiceRegistry/${bookingId}`
    ]);
    await queryClient.invalidateQueries([
      `/api/AllTicket/GetETicketHistory/${bookingId}`
    ]);
  };

  const { mutateAsync: emailEticketMutationAsync } = useFlightCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true
  });

  const { mutateAsync: ticketApproveMutationAsync } = useFlightUpdate({
    endpoint: `/api/TicketModeration/TicketStatusUpdateForApprove/${bookingId}`,
    idempotencyKey: bookingId
  });

  const { mutate: ticketMutationEscalate } = useFlightUpdate({
    endpoint: `/api/TicketModeration/TicketStatusUpdateForEscalate`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      navigate(-1);
    }
  });

  const handleTicketApprove = async () => {
    if (emailError?.response?.data?.message) {
      await Swal.fire({
        title: 'Something went wrong',
        text:
          emailError?.response?.data?.message ??
          'Email template not found, Please set the template.',
        icon: 'error'
      });
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Are you sure you want to approve this ticket? Once approved, you can only refund or re-issue it later.',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Approve'
    });

    if (isConfirmed) {
      await ticketApproveMutationAsync({ id: bookingId });
      await refetchInvoiceRegistry();

      const data = {};
      data['subject'] = emailConfigs?.subject;
      data['body'] = emailConfigs?.htmlBody;
      data['to'] = emailConfigs?.to;
      data['cc'] = emailConfigs?.cc;
      data['base64Data'] = await exportPdfToBase64Async(printRef);
      data['base64FileName'] =
        `E-Ticket of Booking ID ${ticketData?.bookingId}`;

      await emailEticketMutationAsync(
        toFormData(data, {
          separator: 'bracket'
        })
      );

      navigate(-1);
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
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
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

  const ticketActionsButtons = [
    {
      title: 'EDIT',
      action: () => setETicketEditModal(true),
      enabled:
        ['reissue-requests', 'all-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(ticketData?.bookingFinalStatus)
    },
    {
      title: 'DOWNLOAD',
      action: () => setETicketDownloadPreview(true),
      enabled: ['reissue-requests', 'all-tickets'].includes(parentMenu)
    },
    {
      title: 'MAIL',
      action: () => setETicketEmailPreview(true),
      enabled: ['reissue-requests', 'all-tickets'].includes(parentMenu)
    },
    {
      title: 'APPROVE',
      action: () => handleTicketApprove(),
      enabled:
        ['ticket-moderation', 'escalated-tickets'].includes(parentMenu) &&
        !NotEditableStatuses.includes(ticketData?.bookingFinalStatus)
    },
    {
      title: 'ESCALATE',
      action: () => handleTicketEscalate(),
      enabled:
        ['ticket-moderation'].includes(parentMenu) &&
        !NotEditableStatuses.includes(ticketData?.bookingFinalStatus)
    },
    {
      title: 'SPLIT',
      action: () => navigate(`split-ticket`),
      enabled:
        ['refund-requests', 'reissue-requests', 'all-tickets'].includes(
          parentMenu
        ) && !NotEditableStatuses.includes(ticketData?.bookingFinalStatus)
    }
  ];

  const activatedTicketActionButtons = ticketActionsButtons?.filter(
    (btn) => !!btn.enabled
  );

  const ticketInvoice = useMemo(
    () => <TicketIssueInvoiceTemplate ref={printRef} ticketData={ticketData} />,
    [ticketData]
  );

  return (
    <div>
      {!ticketDataLoading && ticketData?.bookingId && (
        <div>
          {!!activatedTicketActionButtons?.length && (
            <div className="card py-3">
              <div className=" d-flex justify-content-evenly gap-2 custom-button">
                {activatedTicketActionButtons?.map(
                  ({ title = '', action = console.log }, idx) => {
                    return (
                      <button key={idx} className="btn" onClick={action}>
                        {title} E-TICKET
                      </button>
                    );
                  }
                )}
              </div>

              <div className="d-none">{ticketInvoice}</div>
            </div>
          )}

          {/* Edit Confirm Modal */}
          {!!eTicketEditModal && (
            <EditETicket
              open={!!eTicketEditModal}
              handleClose={() => setETicketEditModal(false)}
              bookingId={bookingId}
            />
          )}

          {/* Download Confirm Modal */}
          {!!eTicketDownloadPreview && (
            <DownloadETicket
              open={!!eTicketDownloadPreview}
              handleClose={() => setETicketDownloadPreview(false)}
              bookingId={bookingId}
              ticketInvoice={ticketInvoice}
              printRef={printRef}
            />
          )}

          {/* Email Confirm Modal */}
          {!!eTicketEmailPreview && (
            <SendETicketEmail
              open={!!eTicketEmailPreview}
              handleClose={() => setETicketEmailPreview(false)}
              emailEticketMutationAsync={emailEticketMutationAsync}
              bookingId={bookingId}
              ticketInvoice={ticketInvoice}
              printRef={printRef}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default InvoiceRegistryActions;
