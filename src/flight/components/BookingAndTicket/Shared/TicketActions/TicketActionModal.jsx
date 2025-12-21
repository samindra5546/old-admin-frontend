import { Modal } from 'react-bootstrap';
import TicketImportByPNR from '../../../../pages/TicketImportByPNR';
import TicketManualRefund from './Actions/TicketManualRefund';
import TicketMarkRefunded from './Actions/TicketMarkRefunded';

const getModalSize = (actionType) => {
  switch (actionType) {
    case 'ISSUED':
      return 'xl';

    case 'REISSUED':
      return 'xl';

    case 'REFUNDED':
      return 'md';

    case 'REFUNDED_MANUAL':
      return 'md';

    default:
      return 'md';
  }
};

const getModalActionComponent = (actionType) => {
  switch (actionType) {
    case 'ISSUED':
      return TicketImportByPNR;

    case 'REISSUED':
      return TicketImportByPNR;

    case 'REFUNDED':
      return TicketMarkRefunded;

    case 'REFUNDED_MANUAL':
      return TicketManualRefund;

    default:
      return null;
  }
};

const TicketActionModal = ({
  actionType,
  handleClose,
  bookingId,
  isUsdPayment
}) => {
  const modalSize = getModalSize(actionType);
  const ActionComponent = getModalActionComponent(actionType);

  return (
    <Modal
      show={!!actionType}
      onHide={handleClose}
      centered
      backdrop="static"
      size={modalSize}>
      <Modal.Header closeButton>
        <h4 className="m-0">MARK AS {actionType?.split('_')[0]}</h4>
      </Modal.Header>
      <Modal.Body className="ticket-action-modal-body-container">
        <ActionComponent
          actionType={actionType}
          bookingId={bookingId}
          handleClose={handleClose}
          isUsdPayment={isUsdPayment}
        />
      </Modal.Body>
    </Modal>
  );
};

export default TicketActionModal;
