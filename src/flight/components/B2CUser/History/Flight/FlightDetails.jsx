import { prettyDateTime } from "../../../../../utilities/dateFormatter";

const FlightDetails = ({ flights = [] }) => {
  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information">
        <tbody className="">
          <tr className="title">
            {/* {!!currentTicket && <th></th>} */}
            <th>Departure</th>
            <th>Arrival</th>
            <th>Flight Number</th>
            <th>Duration</th>
            <th>Baggage</th>
          </tr>
          {flights?.map((flight, idx) => {
            return (
              <tr className="data" key={idx}>
                {/* {!!currentTicket && (
                    <td>
                      <input type="checkbox" name="" id="" />
                    </td>
                  )} */}
                <td>
                  {flight?.originAirportCode} ({flight?.originCity},
                  {flight?.originCountry}) <br /> {flight?.originAirportName}{' '}
                  <br />
                  {prettyDateTime(flight?.depatureDate, true)}
                  <br />
                  Terminal:&nbsp;{flight?.originTerminal ?? 'N/A'}
                </td>
                <td>
                  {flight?.destinationAirportCode} ({flight?.destinationCity},
                  {flight?.destinationCountry}) <br />{' '}
                  {flight?.destinationAirportName} <br />
                  {prettyDateTime(flight?.arivalDate, true)}
                  <br />
                  Terminal:&nbsp;{flight?.destinationTerminal ?? 'N/A'}
                </td>
                <td>
                  {flight?.airlineCode} - {flight?.flightNumber} <br />
                  {flight?.cabinClassName}
                  {!!flight?.bookingClass && ' - ' + flight?.bookingClass}
                  <br />
                  {flight?.airlineModel}
                </td>
                <td>{flight?.travelTime}</td>
                <td>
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FlightDetails;
