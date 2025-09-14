import { useQuery } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import CustomLoading from '../../../../../../flight/components/SharedLayouts/CustomLoading';
import { handleOnErrorValidationMessage } from '../../../../../../flight/helpers/validationMessageHandler';
import InvoiceTicketHistory from './InvoiceTicketHistory';

const B2CUserHistoryFlight = ({ show, handleClose, bookingId }) => {
  const {
    data: { data: ticketHistory = [] } = {},
    isLoading: ticketHistoryLoading
  } = useQuery(
    [`/api/AllTicket/GetInvoiceRegistryDetails/${bookingId}`, bookingId],
    {
      enabled: !!bookingId,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Flight Info</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {ticketHistoryLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <InvoiceTicketHistory
            bookingId={bookingId}
            ticketHistory={ticketHistory}
            ticketHistoryLoading={ticketHistoryLoading}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};
export default B2CUserHistoryFlight;
