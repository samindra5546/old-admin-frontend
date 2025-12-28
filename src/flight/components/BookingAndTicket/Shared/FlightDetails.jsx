import { prettyDateTime } from '../../../../utilities/dateFormatter';

const FlightDetails = ({ flightSegment = [] }) => {
  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information flight-details-table mb-0">
        <tbody className="">
          <tr className="title">
            <th>Departure</th>
            <th>Arrival</th>
            <th>Flight Number</th>
            <th>Duration</th>
            <th>
              Baggage <small>(Carry On)</small>
            </th>
            <th>
              Baggage <small>(Check In)</small>
            </th>
          </tr>
          {flightSegment?.map((flight, idx) => {
            return (
              <tr className="data" key={idx + 1}>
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
                  {flight?.cabinClass}
                  {!!flight?.bookingClass && ' - ' + flight?.bookingClass}
                  <br />
                  {flight?.airlineModel}
                </td>

                <td>
                  {!!flight?.layoverDuration && (
                    <span>
                      <b>Layover: </b>
                      {flight?.layoverDuration}
                      <br />
                    </span>
                  )}
                  {!!flight?.travelTime && (
                    <span>
                      <b>Travel: </b>
                      {flight?.travelTime}
                    </span>
                  )}
                </td>

                <td>
                  {!!flight?.carryOnBaggageForAdult && (
                    <span>
                      <b>Adult: </b>
                      {flight?.carryOnBaggageForAdult}
                      <br />
                    </span>
                  )}
                  {!!flight?.carryOnBaggageForChild && (
                    <span>
                      <b>Child: </b>
                      {flight?.carryOnBaggageForChild}
                      <br />
                    </span>
                  )}
                  {!!flight?.carryOnBaggageForInfant && (
                    <span>
                      <b>Infant: </b>
                      {flight?.carryOnBaggageForInfant}
                    </span>
                  )}
                </td>
                <td>
                  {!!flight?.checkInBaggageForAdult && (
                    <span>
                      <b>Adult: </b>
                      {flight?.checkInBaggageForAdult}
                      <br />
                    </span>
                  )}
                  {!!flight?.checkInBaggageForChild && (
                    <span>
                      <b>Child: </b>
                      {flight?.checkInBaggageForChild}
                      <br />
                    </span>
                  )}
                  {!!flight?.checkInBaggageForInfant && (
                    <span>
                      <b>Infant: </b>
                      {flight?.checkInBaggageForInfant}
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
