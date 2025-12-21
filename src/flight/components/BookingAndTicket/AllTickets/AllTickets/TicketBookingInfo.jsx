import { prettyDateTime } from '../../../../../utilities/dateFormatter';

const TicketBookingInfo = ({ bookingInfo = {} }) => {
  const w16 = {
    width: '16.5%'
  };

  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={w16}>Booking Id</th>
            <th style={w16}>Unique Transaction Id</th>
            <th style={w16}>Supplier</th>
            <th style={w16}>Supplier PNR</th>
            <th style={w16}>Airline PNR</th>
            <th style={w16}>Booking Date</th>
          </tr>

          <tr className="data">
            <td>{bookingInfo?.bookingCode || 'N/A'}</td>
            <td>{bookingInfo?.uniqueTransID || 'N/A'}</td>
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
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={w16}>Special Fare Type</th>
            <th style={w16}>Branded Fare</th>
            <th style={w16}>Combo Fare</th>
            <th style={w16}>Combo Reference</th>
            <th style={w16}>Platform Type</th>
            <th style={w16}>Other Platform Type</th>
          </tr>

          <tr className="data">
            <td>{bookingInfo?.fareTypeName || 'N/A'}</td>
            <td>{bookingInfo?.brandedFare || 'N/A'}</td>
            <td>{bookingInfo?.comboFare || 'N/A'}</td>
            <td>{bookingInfo?.comboReferenceCode || 'N/A'}</td>
            <td>{bookingInfo?.platformTypeName || 'N/A'}</td>
            <td>{bookingInfo?.otherPlatformTypeName || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default TicketBookingInfo;
