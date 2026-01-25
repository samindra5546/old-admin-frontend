import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { Modal } from 'react-bootstrap';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const RequestOfETicketModal = ({
  open = false,
  handleClose = console.log,
  bookingId = ''
}) => {
  const { data: { data: data = [] } = {}, isLoading: dataLoading } = useQuery(
    [`/api/BookingRequestHistory/GetLatestActiveRequestDetails/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );
  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="reprice-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal">
          {!data?.bookingId && 'No Request Found'}
          {data?.bookingId &&
            'Request for ' +
              (data?.isReissue
                ? 'Reissue'
                : data?.isRefund
                  ? 'Refund'
                  : data?.isVoid
                    ? 'Void'
                    : '')}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        {dataLoading ? (
          <CustomLoading />
        ) : !data?.bookingId ? (
          <div className="alert alert-warning text-center" role="alert">
            No Data Found!
          </div>
        ) : (
          <Fragment>
            <div className="table-responsive">
              <table className="table table-information table-borderless">
                <tbody>
                  <tr>
                    <td>
                      <span className="fw-bold">Request Date: </span>
                      {prettyDateTime(data.requestDate, true) || 'N/A'}
                    </td>
                    <td colSpan={5}></td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
              <h4>Passegers</h4>
              <table className="table table-information table-borderless">
                <tbody className="title fw-bold text-center">
                  <tr>
                    <td>Is Request?</td>
                    <td>Passenger Name</td>
                    <td>Type</td>
                    <td>Phone</td>
                    <td>Ticket Number</td>
                    <td>Ticket Status</td>
                  </tr>
                </tbody>
                <tbody className="text-center">
                  {data?.passengers?.map((pax, index) => (
                    <tr key={index + 1}>
                      <td className="d-flex justify-content-center align-items-end gap-2">
                        <input
                          type="checkbox"
                          checked={pax?.isRequestedPax}
                          disabled
                          className="form-check-input"
                        />
                        {pax?.isRequestedPax ? 'Yes' : 'No'}
                      </td>
                      <td>{pax?.passengerName}</td>
                      <td>{pax?.passengerType}</td>
                      <td>{pax?.phoneCountryCode + pax?.phone || 'N/A'}</td>
                      <td>{pax?.ticketNumber}</td>
                      <td>{pax?.ticketStatusName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <br />
              {data?.directions?.length > 0 && (
                <>
                  <h4>Directions</h4>
                  <table className="table table-information table-borderless table-fixed">
                    <thead className="title fw-bold">
                      <tr>
                        <th>From</th>
                        <th>To</th>
                        <th>Actual Flight Date</th>
                        <th>Expected Flight Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data?.directions?.map((s, i) => (
                        <tr key={i}>
                          <td>{s.currentOriginAirportCode}</td>
                          <td>{s.currentDestinationAirportCode}</td>
                          <td>{prettyDateTime(s.currentFlightDate, true)}</td>
                          <td>{prettyDateTime(s.expectedFlightDate, true)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
            {data?.remarks && (
              <div className="mt-3">
                <h6>Remarks: {data?.remarks}</h6>
              </div>
            )}
          </Fragment>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RequestOfETicketModal;
