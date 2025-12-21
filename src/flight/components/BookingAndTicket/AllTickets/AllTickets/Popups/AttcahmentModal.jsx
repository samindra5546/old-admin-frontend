import NoDataImage from '@images/background/empty.svg';
import { Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const AttachmentModal = ({ modalShow, onHide, fileUrl }) => {
  const isPdf = fileUrl?.toString()?.toLowerCase()?.endsWith('.pdf');
  const isDoc = fileUrl?.toString()?.toLowerCase()?.endsWith('.doc');
  const isCsv = fileUrl?.toString()?.toLowerCase()?.endsWith('.csv');
  const isXlsx = fileUrl?.toString()?.toLowerCase()?.endsWith('.xlsx');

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
      <Modal.Body className="text-center" style={{ minHeight: '200px' }}>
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
        {fileUrl && (isDoc || isCsv || isXlsx) && (
          <>
            <h5>Can not preview this file, please dowload to see.</h5>
            <Link to={fileUrl} target="_blank">
              <button className="btn btn-success">Download File</button>
            </Link>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default AttachmentModal;
