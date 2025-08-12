
import { formatDateWithDay } from "../../../../shared/utils/dateFormatter"
const HolidayBookingInfo = ({ bookingNumber, bookingDate, bookingStatus, paymentStatus, totalAmount }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Booking Number</th>
            <th>Booking Date</th>
            <th>Booking Status</th>
            <th>Payment Status</th>
            <th>Total Amount</th>
          </tr>

          <tr>
            <td className="fw-bold">{bookingNumber || 'N/A'}</td>
            <td>
              {bookingDate
                ? formatDateWithDay(bookingDate)
                : 'N/A'}
            </td>
            <td>{bookingStatus || 'N/A'}</td>
            {paymentStatus && (
              <td>{paymentStatus || 'N/A'}</td>
            )}
            <td>{totalAmount || 0}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export default HolidayBookingInfo