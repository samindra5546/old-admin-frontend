import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const reissueData = [
  {
    journeyGroup: 1,
    currentOriginAirportCode: 'DAC',
    currentDestinationAirportCode: 'JFK',
    currentFlightDate: '2026-02-11T00:00:00Z',
    expectedOriginAirportCode: null,
    expectedDestinationAirportCode: null,
    expectedFlightDate: '2026-02-15T00:00:00Z',
    segments: [
      {
        operationCarrierCode: 'BS',
        operationCarrierName: 'US Bangla Airlines',

        originAirportCode: 'DAC',
        originAirportName: 'Dhaka',
        originTerminal: 'Terminal 1',

        destinationAirportCode: 'DXB',
        destinationAirportName: 'Dubai International Airport',
        destinationTerminal: 'Terminal 8',

        departureDate: '2026-02-18T00:00:00Z',
        arrivalDate: '2026-02-19T00:00:00Z',

        cabinClassId: 1,
        bookingClass: 'Q',
        flightNumber: 'QR642',
        airlineModel: 'Boeing 777-300ER',
        flightTime: '17:45',
        techStops: 1,
        layoverDuration: '4h 35m'
      },
      {
        operationCarrierCode: 'QR',
        operationCarrierName: 'Qatar Airways',

        originAirportCode: 'DXB',
        originAirportName: 'Dubai Internation',
        originTerminal: 'Terminal 1',

        destinationAirportCode: 'JFK',
        destinationAirportName: 'John F. Kennedy International Airport',
        destinationTerminal: 'Terminal 8',

        departureDate: '2026-02-18T00:00:00Z',
        arrivalDate: '2026-02-19T00:00:00Z',

        cabinClassId: 1,
        bookingClass: 'Q',
        flightNumber: 'QR642',
        airlineModel: 'Boeing 777-300ER',
        flightTime: '17:45',
        techStops: 1,
        layoverDuration: '9h 35m'
      }
    ]
  },
  {
    journeyGroup: 2,
    currentOriginAirportCode: 'JFK',
    currentDestinationAirportCode: 'DAC',
    currentFlightDate: '2026-02-13T00:00:00Z',
    expectedOriginAirportCode: null,
    expectedDestinationAirportCode: null,
    expectedFlightDate: '2026-02-18T00:00:00Z',
    segments: [
      {
        operationCarrierCode: 'QR',
        operationCarrierName: 'Qatar Airways',

        originAirportCode: 'JFK',
        originAirportName: 'America',
        originTerminal: 'Terminal 1',

        destinationAirportCode: 'IST',
        destinationAirportName: 'Istanbul International Airport',
        destinationTerminal: 'Terminal 8',

        departureDate: '2026-02-18T00:00:00Z',
        arrivalDate: '2026-02-19T00:00:00Z',

        cabinClassId: 1,
        bookingClass: 'Q',
        flightNumber: 'QR642',
        airlineModel: 'Boeing 777-300ER',
        flightTime: '17:45',
        techStops: 1,
        layoverDuration: '2h 35m'
      },
      {
        operationCarrierCode: 'QR',
        operationCarrierName: 'Qatar Airways',

        originAirportCode: 'IST',
        originAirportName: 'Istanbul',
        originTerminal: 'Terminal 1',

        destinationAirportCode: 'DXB',
        destinationAirportName: 'Dubani International Airport',
        destinationTerminal: 'Terminal 8',

        departureDate: '2026-02-18T00:00:00Z',
        arrivalDate: '2026-02-19T00:00:00Z',

        cabinClassId: 1,
        bookingClass: 'Q',
        flightNumber: 'QR642',
        airlineModel: 'Boeing 777-300ER',
        flightTime: '17:45',
        techStops: 1,
        layoverDuration: '2h 35m'
      },
      {
        operationCarrierCode: 'BS',
        operationCarrierName: 'US Bangla Airlines',

        originAirportCode: 'DXB',
        originAirportName: 'Dubai',
        originTerminal: 'Terminal 1',

        destinationAirportCode: 'DAC',
        destinationAirportName: 'Dhaka International Airport',
        destinationTerminal: 'Terminal 8',

        departureDate: '2026-02-18T00:00:00Z',
        arrivalDate: '2026-02-19T00:00:00Z',

        cabinClassId: 1,
        bookingClass: 'Q',
        flightNumber: 'QR642',
        airlineModel: 'Boeing 777-300ER',
        flightTime: '17:45',
        techStops: 1,
        layoverDuration: '2h 35m'
      }
    ]
  }
];

const RequestOfETicketModal = ({
  open = false,
  handleClose = console.log,
  bookingId = ''
}) => {
  const [isEditable, setIsEditable] = useState(false);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      reissueJourneyGroups: []
    }
  });

  const { data: { data: data = [] } = {}, isLoading: dataLoading } = useQuery(
    [`/api/BookingRequestHistory/GetLatestActiveRequestDetails/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    if (!reissueData || reissueData.length === 0) return;

    // We map to the exact structure we want to submit
    const formattedData = reissueData.map((group) => ({
      journeyGroup: group.journeyGroup,
      currentOriginAirportCode: group.currentOriginAirportCode,
      currentDestinationAirportCode: group.currentDestinationAirportCode,
      currentFlightDate: group.currentFlightDate,
      expectedOriginAirportCode: group.expectedOriginAirportCode,
      expectedDestinationAirportCode: group.expectedDestinationAirportCode,
      expectedFlightDate: group.expectedFlightDate,
      segments: group.segments.map((seg) => ({
        ...seg,
        originAirportCode: seg.originAirportCode,
        destinationAirportCode: seg.destinationAirportCode,
        departureDate: seg.departureDate,
        arrivalDate: seg.arrivalDate,
        operationCarrierCode: seg.operationCarrierCode,
        flightNumber: seg.flightNumber,
        cabinClassId: seg.cabinClassId,
        bookingClass: seg.bookingClass,
        airlineModel: seg.airlineModel,
        flightTime: seg.flightTime,
        techStops: seg.techStops,
        layoverDuration: seg.layoverDuration
      }))
    }));

    reset({ reissueJourneyGroups: formattedData });
  }, [reissueData, reset]);

  const onSubmit = (data) => {
    console.log('Form Data Submitted: ', data);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="reprice-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal">
          {!data?.bookingId && 'No Request Found'}
          {data?.bookingId &&
            'Request for ' +
              (data?.isReissue
                ? 'Reissue'
                : data?.isRefund
                  ? 'Refund'
                  : data?.isVoid
                    ? 'Void'
                    : '')}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        {dataLoading ? (
          <CustomLoading />
        ) : !data?.bookingId ? (
          <div className="alert alert-warning text-center" role="alert">
            No Data Found!
          </div>
        ) : (
          <Fragment>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="table-responsive">
                <table className="table table-information table-borderless">
                  <tbody>
                    <tr>
                      <td>
                        <span className="fw-bold">Request Date: </span>
                        {prettyDateTime(data.requestDate, true) || 'N/A'}
                      </td>
                      <td colSpan={5}></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
                <h4>Passegers</h4>
                <table className="table table-information table-borderless">
                  <tbody className="title fw-bold text-center">
                    <tr>
                      <td>Is Request?</td>
                      <td>Passenger Name</td>
                      <td>Type</td>
                      <td>Phone</td>
                      <td>Ticket Number</td>
                      <td>Ticket Status</td>
                    </tr>
                  </tbody>
                  <tbody className="text-center">
                    {data?.passengers?.map((pax, index) => (
                      <tr key={index + 1}>
                        <td className="d-flex justify-content-center align-items-end gap-2">
                          <input
                            type="checkbox"
                            checked={pax?.isRequestedPax}
                            disabled
                            className="form-check-input"
                          />
                          {pax?.isRequestedPax ? 'Yes' : 'No'}
                        </td>
                        <td>{pax?.passengerName}</td>
                        <td>{pax?.passengerType}</td>
                        <td>{pax?.phoneCountryCode + pax?.phone || 'N/A'}</td>
                        <td>{pax?.ticketNumber}</td>
                        <td>{pax?.ticketStatusName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <br />
                {data?.directions?.length &&
                  !(data?.isRefund || data?.isRefund) > 0 && (
                    <>
                      <h4>Directions</h4>
                      <table className="table table-information table-borderless table-fixed">
                        <thead className="title fw-bold">
                          <tr>
                            <th>From</th>
                            <th>To</th>
                            <th>Actual Flight Date</th>
                            <th>Expected Flight Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data?.directions?.map((s, i) => (
                            <tr key={i}>
                              <td>{s.currentOriginAirportCode}</td>
                              <td>{s.currentDestinationAirportCode}</td>
                              <td>
                                {prettyDateTime(s.currentFlightDate, true)}
                              </td>
                              <td>
                                {prettyDateTime(s.expectedFlightDate, true)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}

                <div className="d-flex align-items-center gap-2 justify-content-end my-3">
                  <input
                    id="is-update"
                    type="checkbox"
                    className="form-check-input p-0 m-0"
                    onClick={() => {
                      setIsEditable(!isEditable);
                    }}
                  />
                  <label htmlFor="is-update" className="p-0 m-0">
                    Update Data?
                  </label>
                </div>
                {data?.directions?.length && data?.isReissue && (
                  <div>
                    {reissueData?.map((d, i) => (
                      <div key={i} className="border p-2 mb-4 border-dark">
                        <div className="d-flex justify-content-between align-items-center m-0 p-0">
                          <div>
                            <h6>Departure</h6>
                            <p>{d.currentOriginAirportCode}</p>
                          </div>
                          <div>
                            <h6>Arrival</h6>
                            <p>{d.currentDestinationAirportCode}</p>
                          </div>
                          <div>
                            <h6>Current Flight Date</h6>
                            <p>{prettyDateTime(d.currentFlightDate, true)}</p>
                          </div>
                          <div>
                            <h6>Expected Flight Date</h6>
                            <p>{prettyDateTime(d.expectedFlightDate, true)}</p>
                          </div>
                        </div>
                        <ReissueFlightSegments
                          control={control}
                          journeyGroupIndex={i}
                          isEditable={isEditable}
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="d-flex gap-2 justify-content-center mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!isEditable}>
                    Submit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => reset()}
                    disabled={!isEditable}>
                    Reset
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <h6>Remarks: {data?.remarks || 'N/A'}</h6>
              </div>
            </form>
          </Fragment>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RequestOfETicketModal;

const ReissueFlightSegments = ({ control, journeyGroupIndex, isEditable }) => {
  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlinesWithCode'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirportsWithCode'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const fieldArrayPath = `reissueJourneyGroups.${journeyGroupIndex}.segments`;

  const {
    fields: segments,
    append,
    remove
  } = useFieldArray({
    control,
    name: fieldArrayPath,
    keyName: 'segmentId' // better than flightDetailsId
  });

  const formInputs = [
    {
      name: 'originAirportCode',
      label: 'Origin Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions,
        valueKey: 'code',
        readOnly: !isEditable
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'Destination Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions,
        valueKey: 'code',
        readOnly: !isEditable
      }
    },
    {
      name: 'departureDate',
      controller: DatePickerController,
      props: {
        min: new Date(),
        readOnly: !isEditable
      }
    },
    {
      name: 'arrivalDate',
      controller: DatePickerController,
      props: {
        min: new Date(),
        readOnly: !isEditable
      }
    },
    {
      name: 'operationCarrierCode',
      label: 'Airline',
      controller: ReactSelectInputController,
      props: {
        options: airlinesOptions,
        valueKey: 'code',
        readOnly: !isEditable
      }
    },
    {
      name: 'flightNumber',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      props: {
        options: cabinClassesOptions,
        readOnly: !isEditable
      }
    },
    {
      name: 'bookingClass',
      label: 'RBD',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'airlineModel',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'flightTime',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'originTerminal',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'destinationTerminal',
      props: {
        readOnly: !isEditable
      }
    },
    {
      name: 'techStops',
      required: false,
      props: {
        type: 'number',
        readOnly: !isEditable
      }
    },
    {
      name: 'layoverDuration',
      props: {
        readOnly: !isEditable
      }
    }
  ];
  return (
    <div className="mt-4 overflow-hidden">
      {segments?.map((segment, index) => {
        const prefix = `${fieldArrayPath}[${index}]`;
        return (
          <div key={segment.segmentId} className="row">
            {index !== 0 && (
              <div>
                <hr className="mt-3" />
              </div>
            )}
            <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
              <h6 className="m-0">
                <u>Segment {index + 1}:</u>
              </h6>{' '}
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={!isEditable}
                  onClick={() => append({})}>
                  + Segment
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  disabled={!isEditable || segments?.length <= 1}
                  onClick={() => remove(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>
            </div>

            {/* Flight Details Form */}
            {formInputs?.map(
              ({
                name,
                label,
                required = true,
                controller: InputController = TextInputController,
                props = {}
              }) => (
                <div className="col-xl-6 form-group mb-2 row " key={name}>
                  <div className="col-lg-5">
                    <FormInputLabel
                      required={required}
                      label={label || convertToTitleCase(name)}
                      inputName={`${prefix}.${name}`}
                    />
                  </div>
                  <div className="col-lg-7">
                    <InputController
                      control={control}
                      name={`${prefix}.${name}`}
                      placeholder={`Enter ${label || convertToTitleCase(name)}`}
                      {...props}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
};

export { ReissueFlightSegments };
