import React from 'react';
import { Table } from 'react-bootstrap';
import { RiInformationFill } from 'react-icons/ri';
import FlightIcon from '../../../../../../images/report/flight_icon.png';

const BaggageAllowence = ({ flightSegmentData = {} }) => {
  return (
    <div className="break-avoid baggage-details-container table-first-cell-dashed-border mt-5">
      <p className="fw-bold ps-4 py-2">Baggage Allowence</p>
      <BaggageAllowenceTable
        segmentData={flightSegmentData?.depatureSegments}
      />

      <BaggageAllowenceTable segmentData={flightSegmentData?.returnSegments} />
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
            <tr key={index}>
              <td>
                <div className="d-flex align-items-center justify-content-between px-2">
                  <h5 className="m-0 fw-bold">
                    {flightData?.originAirportCode}
                  </h5>
                  <div className="flight-icon-container">
                    <img src={FlightIcon} alt="" />
                  </div>
                  <h5 className="m-0 fw-bold">
                    {flightData?.destinationAirportCode}
                  </h5>
                </div>
              </td>
              <td>
                <div className="w-100">
                  <p className="fw-bold">
                    <small>ADT</small>
                  </p>
                  {/* <p className="lh-sm">
                    <small>Carry-on • 1 piece</small>
                  </p> */}
                  <p className="lh-sm mt-2">
                    {flightData?.checkInBaggageForAdult ? (
                      <small>
                        Check-in • {flightData?.checkInBaggageForAdult}
                        {/* <br /> 23KG/50LBS
                      <br /> Length: 158CM/62IN */}
                      </small>
                    ) : (
                      <span>-</span>
                    )}
                  </p>
                </div>
              </td>
              <td>
                <div className="w-100">
                  <p className="fw-bold">
                    <small>CHD</small>
                  </p>
                  {/* <p className="lh-sm">
                    <small>Carry-on • 1 piece</small>
                  </p> */}
                  <p className="lh-sm mt-2">
                    {flightData?.checkInBaggageForChild ? (
                      <small>
                        Check-in • {flightData?.checkInBaggageForChild}
                        {/* <br /> 23KG/50LBS
                      <br /> Length: 158CM/62IN */}
                      </small>
                    ) : (
                      <span>-</span>
                    )}
                  </p>
                </div>
              </td>
              <td>
                <div className="w-100">
                  <p className="fw-bold">
                    <small>INF</small>
                  </p>
                  {/* <p className="lh-sm">
                    <small>Carry-on • 1 piece</small>
                  </p> */}
                  <p className="lh-sm mt-2">
                    {flightData?.checkInBaggageForInfant ? (
                      <small>
                        Check-in • {flightData?.checkInBaggageForInfant}
                        {/* <br /> 23KG/50LBS
                      <br /> Length: 158CM/62IN */}
                      </small>
                    ) : (
                      <span>-</span>
                    )}
                  </p>
                </div>
              </td>
              <td className="w-5">
                <div className="d-flex justify-content-center align-items-center">
                  <RiInformationFill className="fs-4 text-accent" />
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
};

export default BaggageAllowence;
