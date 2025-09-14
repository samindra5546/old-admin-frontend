import { Table } from 'react-bootstrap';
import FlightIcon from '../../../../../../images/report/flight_icon.png';

const BaggageAllowence = ({ flightSegmentData = [] }) => {
  return (
    <div className="break-avoid baggage-details-container table-first-cell-dashed-border mt-5">
      <p className="ps-4 py-2 font-w600 text-secondary">Baggage Allowance</p>
      {flightSegmentData?.map((segment, idx) => {
        return (
          <BaggageAllowenceTable
            key={`${segment?.departureAirportCode}-${idx}`}
            segmentData={segment?.itinerarySegments}
          />
        );
      })}
    </div>
  );
};

const BaggageAllowenceTable = ({ segmentData = [] }) => {
  if (!segmentData?.length) return null;

  return (
    <Table>
      <tbody>
        {segmentData?.map((flightData, index) => {
          return (
            <tr key={index + 1}>
              <td>
                <div className="d-flex align-items-center justify-content-between px-2">
                  <h5 className="m-0 fw-semibold">
                    {flightData?.originAirportCode}
                  </h5>
                  <div className="flight-icon-container">
                    <img src={FlightIcon} alt="" />
                  </div>
                  <h5 className="m-0 fw-semibold">
                    {flightData?.destinationAirportCode}
                  </h5>
                </div>
              </td>
              <td>
                 {flightData?.checkInBaggageForAdult && <div className="w-100">
                  <p className="font-w600">
                    <small>Adult</small>
                  </p>
                  <p className="lh-sm mt-1">
                    <small className="font-w600 text-dark">
                      Carry-on • 7 Kilograms
                    </small>
                  </p>
                  <p className="lh-sm mt-1">
                    <small className="font-w600 text-dark">
                      Check-in •{' '}
                      {flightData?.checkInBaggageForAdult || '0 Kilogram'}
                    </small>
                  </p>
                </div>}
              </td>
              <td>
              {flightData?.checkInBaggageForChild &&<div className="w-100">
                  <p className="fw-bold">
                    <small>Child</small>
                  </p>
                  <p className="lh-sm mt-1 text-border">
                    <small className="font-w600 text-dark">
                      Carry-on • 7 Kilograms
                    </small>
                  </p>
                  <p className="lh-sm mt-1">
                    <small className="font-w600 text-dark">
                      Check-in •{' '}
                      {flightData?.checkInBaggageForChild || '0 Kilogram'}
                    </small>
                  </p>
                </div>}
              </td>
              <td>
                {flightData?.checkInBaggageForInfant && <div className="w-100">
                  <p className="fw-bold">
                    <small>Infant</small>
                  </p>
                  <p className="lh-sm mt-1">
                    <small className="font-w600 text-dark">
                      Carry-on • 0 Kilograms
                    </small>
                  </p>
                  <p className="lh-sm mt-1">
                    <small className="text-dark font-w600">
                      Check-in •{' '}
                      {flightData?.checkInBaggageForInfant || '0 Kilogram'}
                    </small>
                  </p>
                </div>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
};

export default BaggageAllowence;
