import { Fragment, useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';

const JsonRequestResponseLogViewer = ({ title = 'Log Viewer', logData }) => {
  const [modalStatus, setModalStatus] = useState(false);
  const [isModalContentLoading, setIsModalContentLoading] = useState(false);
  const [parsedData, setParsedData] = useState({});

  const modalOpenHandler = () => setModalStatus(true);
  const modalCloseHandler = () => setModalStatus(false);

  useEffect(() => {
    if (modalStatus) {
      setIsModalContentLoading(true);

      try {
        const decoded = decodeURI(logData);
        const json = JSON.parse(decoded);
        setParsedData(json);
      } catch (_) {
        setParsedData({});
      } finally {
        setIsModalContentLoading(false);
      }
    }
  }, [modalStatus, logData]);

  return (
    <Fragment>
      <button
        title={title}
        onClick={modalOpenHandler}
        className="btn btn-primary shadow btn-xs sharp me-1"
      >
        <i className="fa-solid fa-eye"></i>
      </button>

      <Modal
        onHide={modalCloseHandler}
        backdrop="static"
        keyboard={false}
        centered
        show={modalStatus}
        size="xl"
      >
        <Modal.Header closeButton>
          <div className="d-flex w-100 align-items-center justify-content-between me-2">
            <Modal.Title>{title}</Modal.Title>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(logData)}
              className="btn btn-primary shadow btn-xs d-flex align-items-center justify-content-center fs-14 gap-2 me-2"
            >
              <i className="fa-solid fa-copy mr-1"></i>
              <span>Copy Log</span>
            </button>
          </div>
        </Modal.Header>

        <Modal.Body>
          {isModalContentLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <JsonView data={parsedData} />
          )}
        </Modal.Body>
      </Modal>
    </Fragment>
  );
};

export default JsonRequestResponseLogViewer;
