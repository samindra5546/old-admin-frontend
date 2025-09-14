import { prettyDateTime } from '../../../../../utilities/dateFormatter';

const TicketBookingInfo = ({ bookingInfo = {} }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Booking Id</th>
            <th>Unique Transaction Id</th>
            <th>Special Fare Type</th>
            <th>Branded Fare</th>
            <th>Combo Fare</th>
            <th>Platform Type</th>
            <th>Supplier</th>
            <th>Supplier PNR</th>
            <th>Airline PNR</th>
            <th>Booking Date</th>
          </tr>

          <tr className="data">
            <td>{bookingInfo?.bookingCode || 'N/A'}</td>
            <td>{bookingInfo?.uniqueTransID || 'N/A'}</td>
            <td>{bookingInfo?.fareTypeName || 'N/A'}</td>
            <td>{bookingInfo?.brandedFare || 'N/A'}</td>
            <td>{bookingInfo?.comboFare || 'N/A'}</td>
            <td>{bookingInfo?.platformTypeName || 'N/A'}</td>
            <td>{bookingInfo?.supplierName || 'N/A'}</td>
            <td>{bookingInfo?.supplierPnr || 'N/A'}</td>
            <td>{bookingInfo?.airlinePnr || 'N/A'}</td>

            <td>
              {bookingInfo?.bookingDate
                ? prettyDateTime(bookingInfo?.bookingDate)
                : 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default TicketBookingInfo;
