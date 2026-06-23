import { Fragment, useState } from 'react';
import { Modal } from 'react-bootstrap';

const PdfViewerModal = ({ pdfUrl, title = 'PDF Viewer' }) => {
  const [modalStatus, setModalStatus] = useState(false);

  const modalOpenHandler = () => setModalStatus(true);
  const modalCloseHandler = () => setModalStatus(false);

  if (!pdfUrl) return null;

  return (
    <Fragment>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
        <button
          title="View PDF"
          onClick={modalOpenHandler}
          className="btn btn-link p-0"
          style={{
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            padding: '8px 12px',
            borderRadius: '6px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f5f5f5';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.transform = 'scale(1)';
          }}>
          <i
            className="fa-solid fa-file-pdf"
            style={{
              fontSize: '32px',
              color: '#d32f2f'
            }}
          />
        </button>
      </div>

      <Modal
        onHide={modalCloseHandler}
        backdrop="static"
        keyboard={false}
        centered
        show={modalStatus}
        size="xl">
        <Modal.Header closeButton className="align-items-center gap-2">
          <Modal.Title
            className="mb-0 flex-grow-1 text-truncate"
            title={title}
            style={{ minWidth: 0 }}>
            {title}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body style={{ height: '750px', overflow: 'auto' }}>
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            style={{ border: 'none' }}
            title={title}
          />
        </Modal.Body>
      </Modal>
    </Fragment>
  );
};

export default PdfViewerModal;

