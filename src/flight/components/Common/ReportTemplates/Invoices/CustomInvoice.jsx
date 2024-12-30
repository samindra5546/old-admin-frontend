import Barcode from 'react-barcode';
import FirstTripLogoRed from '../../../../../images/logo/firsttrip-red-logo.svg';
import { invoiceDateFormatter } from '../../../../../utilities/dateFormatter';
import ContactUser from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import NoticeForTravellers from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForTravellers';
import OrderDetailsForCustomInvoice from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/OrderDetailsForCustomInvoice';
import SectionHeader from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';

const CustomInvoice = ({ ticketData = {} }) => {
  return (
    <div className="ticket-invoice-template-container">
      <div className="row">
        <div className="col-6 d-flex flex-column align-items-start">
          <div className="brand-logo-container">
            <img className="w-100" src={FirstTripLogoRed} alt="brand-logo" />
          </div>
          <table className="mt-3">
            <thead>
              <tr>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-w600">Booking ID</td>
                <td className="ps-3">{ticketData?.bookingCode || 'N/A'}</td>
              </tr>
              <tr>
                <td className="font-w600">Document ID</td>
                <td className="ps-3">{ticketData?.invoiceCode || 'N/A'}</td>
              </tr>
              <tr>
                <td className="font-w600">Date</td>
                <td className="ps-3">
                  {invoiceDateFormatter(ticketData?.date)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="col-6 d-flex flex-column justify-content-between align-items-end">
          <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
            www.firsttrip.com
          </a>

          <div className="airline-pnr-container d-flex-col align-items-end">
            <Barcode
              textAlign="right"
              value={ticketData?.pnr ?? 'N/A'}
              height={40}
              width={2}
              fontOptions="bold"
              fontSize={26}
              marginRight={-1}
              displayValue={false}
            />

            <div className="d-flex justify-content-end align-items-center gap-2">
              <h6 className="fw-normal mb-1">PNR</h6>
              <h3 className="text-black">{ticketData?.airlinePNR ?? 'N/A'}</h3>
            </div>
          </div>
          <h3 className="font-w600 text-accent">Flights</h3>
        </div>
      </div>

      {/* B2C User contact */}
      {!!ticketData?.email && (
        <div className="break-avoid">
          <SectionHeader headerText="Contact" />
          <ContactUser
            contactUser={{
              name: ticketData?.name,
              email: ticketData?.email,
              contactNumber: ticketData?.phone,
              userId: ''
            }}
          />
        </div>
      )}

      {/* Order Details */}
      <div className="break-avoid">
        <SectionHeader headerText="Order Details" />
        <OrderDetailsForCustomInvoice
          emiCustomerChargeRate={ticketData?.emiCustomerChargeRate}
          totalEMIFeesAmount={ticketData?.totalEMIFeesAmount}
          emiMonth={ticketData?.emiMonth}
          amount={ticketData?.ammount}
          remarks={ticketData?.remarks}
          otherCharge={ticketData?.otherCharge}
          isPaid={ticketData?.isPaid}
          paymentMode={ticketData?.paymentMethod}
        />
      </div>
      {/* Notice For Travellers */}
      <NoticeForTravellers />
    </div>
  );
};

export default CustomInvoice;
