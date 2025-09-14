import NoDataImage from '@images/background/oops.svg';
import { Modal } from 'react-bootstrap';

const AttachmentModal = ({ modalShow, onHide, fileUrl }) => {
  const isPdf = fileUrl?.toString()?.toLowerCase()?.endsWith('.pdf');

  return (
    <Modal
      show={modalShow}
      onHide={onHide}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered>
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">Attachment</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center" style={{ minHeight: '600px' }}>
        {!fileUrl && <img src={NoDataImage} alt="empty" />}
        {fileUrl && isPdf && (
          <embed
            src={fileUrl}
            type="application/pdf"
            width="100%"
            height="600px"
            style={{ maxHeight: '600px' }}
          />
        )}
        {fileUrl && !isPdf && (
          <img
            src={fileUrl}
            alt=""
            width={700}
            className="img-fluid"
            style={{ maxHeight: '600px', objectFit: 'contain' }}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};

export default AttachmentModal;
