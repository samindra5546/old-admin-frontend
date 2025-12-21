import moment from 'moment';
import { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import ETicketLogo from '../../../../../images/report/e-ticket.png';
import logo from '../../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { getPassengerType } from '../../../../helpers/utilities';

const TicketCopy = ({ ticketData = {} }, ref) => {
  return useMemo(
    () => (
      <div className="p-4 ticket-invoice-container" ref={ref}>
        {/* header start*/}
        <div className="row justify-content-between ticket-top-header-container break-avoid">
          <div className="col-3 brand-logo-container">
            <div className="brand-logo">
              <img src={logo} alt="brand-logo" />
            </div>
            <div className="e-ticket-logo">
              <img src={ETicketLogo} alt="e-ticket" />
            </div>
          </div>
          <div className="col-5 ticket-id-container">
            <table className="table table-sm table-borderless">
              <thead className="d-none">
                <tr>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan={2}>
                    <p className="fs-5 m-0 text-end">www.firsttrip.com</p>
                  </td>
                </tr>
                <tr>
                  <td className="align-bottom text-end">
                    <p className="m-0 fw-bold me-2">Airline PNR</p>
                  </td>
                  <td className="d-flex justify-content-end">
                    <div className="ticket-barcode">
                      <Barcode
                        value={ticketData?.airlinePNR ?? 'N/A'}
                        height={70}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="align-bottom text-end">
                    <p className="m-0  fw-bold me-2">Booking ID</p>
                  </td>
                  <td className="d-flex justify-content-end">
                    <p className="m-0">{ticketData?.bookingId}</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        {/* header end */}

        <div className="ticket-header-container break-avoid">
          <p className="ticket-header-text">Passenger Info</p>
        </div>

        <div className="mt-3 ticket-card-container break-avoid">
          <table className=" custom-ticket-table table table-sm table-borderless">
            <thead>
              <tr>
                <th className="border-right-dashed top-semicircle-border col-3">
                  <b>Name</b>
                </th>
                <th className="text-center">
                  <b>Type</b>
                </th>
                <th className="text-center">
                  <b>Contact Number</b>
                </th>
                <th className="text-center">
                  <b>E-ticket Number</b>
                </th>
                <th className="text-center">
                  <b>Ticket Issue Date</b>
                </th>
              </tr>
            </thead>
            <tbody>
              {ticketData?.eTicketPassengerInfoReport?.map(
                (passenger, idx, arr) => {
                  return (
                    <tr key={idx + 1}>
                      <td
                        className={`border-right-dashed ${
                          idx === arr?.length - 1
                            ? 'bottom-semicircle-border'
                            : ''
                        }`}>
                        {passenger?.name}
                      </td>
                      <td className="text-center">
                        {getPassengerType(passenger?.type)}
                      </td>
                      <td className="text-center">{passenger?.phone}</td>
                      <td className="text-center">
                        {passenger?.eTicketNumber ?? 'N/A'}
                      </td>
                      <td className="text-center">
                        {passenger?.ticketIssueDate
                          ? moment(passenger?.ticketIssueDate).format(
                              'DD-MM-YY, ddd'
                            )
                          : 'N/A'}
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-header-container break-avoid">
          <p className="ticket-header-text">Flight Details</p>
        </div>

        {ticketData?.eTicketFlightDetailsReport?.map((flight, idx) => {
          return (
            <div key={idx + 1} className="mt-3 ticket-card-container break-avoid">
              <table className="custom-ticket-table table table-sm table-borderless">
                <thead>
                  <tr className="table-auxilary-header">
                    <td
                      colSpan={2}
                      className="border-right-dashed top-semicircle-border airplane-link-logo">
                      <h4 className="mb-0">{flight?.originCity}</h4>
                      <p className="mb-0 airport-name-container">
                        {flight?.originAirportName}
                      </p>
                    </td>
                    <td colSpan={2}>
                      <h4 className="mb-0 airport-destination-container">
                        {flight?.destinationCity}
                      </h4>
                      <p className="mb-0 airport-destination-container airport-name-container">
                        {flight?.destinationAirportName}
                      </p>
                    </td>
                    <td colSpan={3}>
                      <div className="airline-logo-container">
                        <p className="fs-5">{flight?.airlineName}</p>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th className="col-2">
                      <b>Date</b>
                    </th>
                    <th className="border-right-dashed col-1">
                      <b>Time</b>
                    </th>
                    <th>
                      <b>&nbsp;&nbsp;&nbsp;Flight info</b>
                    </th>
                    <th>
                      <b>Flight Time</b>
                    </th>
                    <th>
                      <b>Flight Number</b>
                    </th>
                    <th>
                      <b>Baggage</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      {moment(flight?.depatureDate).format('DD MMM YYYY')}
                    </td>
                    <td className="border-right-dashed">
                      {moment(flight?.depatureDate).format('HH:mm')}
                    </td>
                    <td>
                      &nbsp;&nbsp;&nbsp;
                      <span className="text-accent">Departs:</span>{' '}
                      {flight?.originCity} ({flight?.originAirportCode})
                      <br />
                      &nbsp;&nbsp;&nbsp;
                      <span className="text-accent">Terminal:&nbsp;</span>{' '}
                      {flight?.originTerminal ?? 'N/A'}
                      <br />
                    </td>
                    <td>{flight?.travelTime}</td>
                    <td className="fw-bold fs-12">
                      {flight?.airlineCode} - {flight?.flightNumber} <br />
                      {flight?.cabinClass}
                      {!!flight?.bookingClass && ' - ' + flight?.bookingClass}
                      <br />
                    </td>
                    <td rowSpan={2}>
                      {!!flight?.adultBaggageAmount && (
                        <span className="text-nowrap">
                          <b>Adult: </b>
                          {`${flight?.adultBaggageAmount} ${flight?.adultBaggageUnit}`}
                        </span>
                      )}
                      {!!flight?.childBaggageAmount && (
                        <span className="text-nowrap">
                          <br />
                          <b>Child: </b>
                          {`${flight?.childBaggageAmount} ${flight?.childBaggageUnit}`}
                        </span>
                      )}
                      {!!flight?.infantBaggageAmount && (
                        <span className="text-nowrap">
                          <br />
                          <b>Infant: </b>
                          {`${flight?.infantBaggageAmount} ${flight?.infantBaggageUnit}`}
                        </span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td>{moment(flight?.arivalDate).format('DD MMM YYYY')}</td>
                    <td className="border-right-dashed bottom-semicircle-border">
                      {moment(flight?.arivalDate).format('HH:mm')}
                    </td>
                    <td>
                      &nbsp;&nbsp;&nbsp;
                      <span className="text-accent">Arrival: </span>
                      {flight?.destinationCity} (
                      {flight?.destinationAirportCode})
                      <br />
                      &nbsp;&nbsp;&nbsp;
                      <span className="text-accent">Terminal:&nbsp;</span>{' '}
                      {flight?.destinationTerminal ?? 'N/A'}
                    </td>
                    <td></td>
                    <td className="fw-bold fs-12">{flight?.airlineModel}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          );
        })}

        <div className="mt-4 break-avoid">
          <p className="notice-header">Important Notice For Travelers</p>
        </div>

        <div className="notice px-3 break-avoid">
          <h5 className="notice-title">Important Notice:</h5>
          <p className="notice-text ">
            Carriage and other services provided by the carrier are subject to
            conditions of carriage which are here by incorporated by reference.
            These conditions may be obtained from the issuing carrier.
          </p>
        </div>

        <div className="notice px-3 break-avoid">
          <h5 className="notice-title">Passport/Visa/Health:</h5>
          <p className="notice-text">
            Please ensure that you have all the required travel documents for
            your entire journey - i.e. valid passport & necessary Visas - and
            that you have had the recommended vaccinations/immunizations for
            your destination(s).
          </p>
        </div>

        <div className="notice px-3 break-avoid">
          <h5 className="notice-title">Carry-on Baggage Allowance:</h5>
          <p className="notice-text">
            LIMIT: 1 Carry-On bag per passenger / SIZE LIMIT: 22in x 15in x 8in
            (L+W+H=45 inches) / WEIGHT LIMIT: Max weight 7 kg / 15 lb.
          </p>
        </div>

        <div className="notice px-3 break-avoid">
          <h5 className="notice-title">Reporting Time:</h5>
          <p className="notice-text">
            Flights open for check-in 1 hour before scheduled departure time on
            domestic flights and 3 hours before scheduled departure time on
            international flights. Passengers must check-in 1 hour before flight
            departure. Check-in counters close 30 minutes before flight
            departure for domestic, and 90 minutes before the scheduled
            departure for international flights.
          </p>
        </div>
      </div>
    ),
    [ticketData]
  );
};

export default forwardRef(TicketCopy);
