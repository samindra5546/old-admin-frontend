import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const TicketStatus = ({ bookingInfo = {} }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Final Status</th>
            <th>Customer Status</th>
            <th>Booking Status</th>
            <th>Payment Status</th>
            <th>Ticket Status</th>
            <th>Refund Status</th>
            <th>Reissue Status</th>
          </tr>

          <tr className="data">
            <td>{convertToTitleCase(bookingInfo?.finalStatusName) || 'N/A'}</td>
            <td>
              {convertToTitleCase(bookingInfo?.customerStatusName) || 'N/A'}
            </td>
            <td>
              {convertToTitleCase(bookingInfo?.bookingStatusName) || 'N/A'}
            </td>
            <td>
              {convertToTitleCase(bookingInfo?.paymentStatusName) || 'N/A'}
            </td>
            <td>
              {convertToTitleCase(bookingInfo?.ticketStatusName) || 'N/A'}
            </td>
            <td>
              {convertToTitleCase(bookingInfo?.refundStatusName) || 'N/A'}
            </td>
            <td>
              {convertToTitleCase(bookingInfo?.reissueStatusName) || 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default TicketStatus;
