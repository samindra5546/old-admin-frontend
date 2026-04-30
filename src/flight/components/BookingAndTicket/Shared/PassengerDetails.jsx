import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  dateFormatter,
  prettyDateTime
} from '../../../../utilities/dateFormatter';
import CustomLoading from '../../SharedLayouts/CustomLoading';

const PassengerDetails = ({ passengers = [] }) => {
  const [modalShow, setModalShow] = useState(false);
  const [fileUrl, setFileUrl] = useState('');
  const [title, setTitle] = useState('');

  const onHide = () => setModalShow(false);

  const showData = (url, title) => {
    setModalShow(true);
    setFileUrl(url);
    setTitle(title);
  };

  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Date of Birth</th>
            <th>Type</th>
            <th>Contact Number</th>
            <th>E-mail</th>
            <th>F.F.N</th>
            <th>Student ID</th>
            <th>Passenger Key</th>
            <th>E-ticket Number</th>
            <th>Passport Number</th>
            <th>Ticket Issue Date</th>
            <th className="text-center">Attachment</th>
          </tr>
          {passengers?.map((passenger) => {
            return (
              <tr className="data" key={passenger?.id}>
                <td>{passenger?.name || 'N/A'}</td>
                <td>{dateFormatter(passenger?.dateOfBirth) || 'N/A'}</td>
                <td>{passenger?.type || 'N/A'}</td>
                <td>{passenger?.phone || 'N/A'}</td>
                <td>{passenger?.email || 'N/A'}</td>
                <td>{passenger?.frequentFlyerNumber || 'N/A'}</td>
                <td>{passenger?.studentId || 'N/A'}</td>
                <td>{passenger?.uniquePassengerCode || 'N/A'}</td>
                <td>{passenger?.eTicketNumber || 'N/A'}</td>
                <td>{passenger?.passportNumber || 'N/A'}</td>
                {/* Passport and Visa modal */}
                <Modal
                  show={modalShow}
                  onHide={onHide}
                  size="lg"
                  aria-labelledby="contained-modal-title-vcenter"
                  centered>
                  <Modal.Header closeButton>
                    <Modal.Title id="contained-modal-title-vcenter">
                      {title}
                    </Modal.Title>
                  </Modal.Header>
                  <Modal.Body
                    className="text-center"
                    style={{
                      minHeight: '600px',
                      overflow: 'hidden',
                      padding: '1rem'
                    }}>
                    {fileUrl ? (
                      <img
                        src={fileUrl}
                        alt=""
                        style={{
                          width: '100%',
                          maxHeight: 'calc(100vh - 180px)',
                          objectFit: 'contain',
                          display: 'block',
                          margin: '0 auto'
                        }}
                      />
                    ) : (
                      <CustomLoading />
                    )}
                  </Modal.Body>
                </Modal>
                {/* Modal end */}
                <td>
                  {passenger?.ticketIssueDate
                    ? prettyDateTime(passenger?.ticketIssueDate)
                    : 'N/A'}
                </td>
                <td>
                  {!(
                    passenger?.passportFileUrl ||
                    passenger?.visaFileUrl ||
                    passenger?.studentAttachmentFileName
                  ) && 'N/A'}
                  {passenger?.passportFileUrl && (
                    <button
                      className="me-3 bg-transparent"
                      title="Click to see Passport"
                      onClick={() =>
                        showData(passenger?.passportFileUrl, 'Passport')
                      }>
                      <u>Passport</u>
                    </button>
                  )}
                  {passenger?.visaFileUrl && (
                    <button
                      className="bg-transparent"
                      title="Click to see Visa"
                      onClick={() => showData(passenger?.visaFileUrl, 'Visa')}>
                      <u>Visa</u>
                    </button>
                  )}
                  {passenger?.studentAttachmentFileURL &&
                    passenger?.studentAttachmentFileName && (
                      <button
                        className="ms-3 bg-transparent"
                        title="Click to see Student"
                        onClick={() =>
                          showData(
                            passenger?.studentAttachmentFileURL,
                            'Student'
                          )
                        }>
                        <u>Student</u>
                      </button>
                    )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PassengerDetails;
