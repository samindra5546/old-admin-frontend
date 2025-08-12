import { formatDateWithDay } from '../../../../shared/utils/dateFormatter';

export function HotelBookingInfo({ bookingInfo = {}, isUpdateMode = false }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Booking Number</th>
            <th>Booking Date</th>
            <th>Booking Status</th>
            {bookingInfo?.paymentStatus && <th>Payment Status</th>}
            {isUpdateMode && <th>Total Amount</th>}
          </tr>

          <tr>
            <td className="fw-bold">{bookingInfo?.bookingNumber || 'N/A'}</td>
            <td>
              {bookingInfo?.bookingDate
                ? formatDateWithDay(bookingInfo?.bookingDate)
                : 'N/A'}
            </td>
            <td>{bookingInfo?.bookingStatus || 'N/A'}</td>
            {bookingInfo?.paymentStatus && (
              <td>{bookingInfo?.paymentStatus || 'N/A'}</td>
            )}
            {isUpdateMode && <td>{bookingInfo?.totalAmount || 0}</td>}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

