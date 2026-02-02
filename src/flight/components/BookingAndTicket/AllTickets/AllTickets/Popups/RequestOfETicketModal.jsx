import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../../../../common/hooks/useValidatedForm';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import { validateNumber } from '../../../../../../utilities/validationUtils';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const RequestOfETicketModal = ({
  open = false,
  handleClose = console.log,
  bookingId = ''
}) => {
  const [isEditable, setIsEditable] = useState(false);

  const requiredString = (field) =>
    yup.string().trim().required(`${field} is required`);

  const segmentSchema = yup.object().shape({
    originAirportCode: requiredString('Origin Airport'),
    destinationAirportCode: requiredString('Destination Airport'),
    departureDate: requiredString('Departure Date'),
    arrivalDate: requiredString('Arrival Date'),
    operationCarrierCode: requiredString('Airline'),
    flightNumber: requiredString('Flight Number'),
    cabinClassId: validateNumber().required('Cabin Class'),
    bookingClass: requiredString('RBD'),
    airlineModel: requiredString('Airline Model'),
    flightTime: requiredString('Flight Time'),
    originTerminal: requiredString('Origin Terminal'),
    destinationTerminal: requiredString('Destination Terminal'),
    techStops: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0, 'Tech Stops can not be negative')
      .max(999, 'Tech Stops can not be more than 3 digits')
      .nullable()
      .notRequired()
  });

  const directionSchema = yup.object().shape({
    expectedSegments: yup
      .array()
      .of(segmentSchema)
      .min(1, 'At least one segment is required per direction')
      .required('Segments are required')
  });

  const schema = yup.object().shape({
    directions: yup
      .array()
      .of(directionSchema)
      .min(1, 'At least one direction is required')
      .required('Flight directions are required')
  });

  const { control, handleSubmit, reset } = useValidatedForm(schema);

  const checkboxRef = useRef(null);
  const originalDataRef = useRef(null);

  const {
    data: { data: apiData = [] } = {},
    isLoading: dataLoading,
    refetch
  } = useQuery(
    [`/api/BookingRequestHistory/GetLatestActiveRequestDetails/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { mutate: updateMutation, isLoading: updateLoading } = useFlightUpdate({
    endpoint: '/api/BookingRequestHistory/UpdateBookingRequestSegments',
    onSuccess: () => {
      refetch();
      setIsEditable(false);
    }
  });

  useEffect(() => {
    if (!apiData?.directions || apiData?.directions?.length === 0) return;

    const formattedDirections = apiData?.directions?.map((group) => {
      // Decide which segments to put into the form (for editing)
      const formSegments =
        group.expectedSegments && group.expectedSegments.length > 0
          ? group.expectedSegments
          : group.currentSegments;

      return {
        id: group.id,
        journeyGroup: group.journeyGroup,
        currentOriginAirportCode: group.currentOriginAirportCode,
        currentDestinationAirportCode: group.currentDestinationAirportCode,
        currentFlightDate: group.currentFlightDate,
        expectedOriginAirportCode: group.expectedOriginAirportCode,
        expectedDestinationAirportCode: group.expectedDestinationAirportCode,
        expectedFlightDate: group.expectedFlightDate,

        // What goes into the form fields / FieldArray
        expectedSegments: formSegments?.map((seg) => ({
          ...seg,
          id: seg.id,
          serialNo: seg.serialNo,
          originAirportCode: seg.originAirportCode ?? '',
          destinationAirportCode: seg.destinationAirportCode ?? '',
          departureDate: seg.departureDate ?? '',
          arrivalDate: seg.arrivalDate ?? '',
          operationCarrierCode: seg.operationCarrierCode ?? '',
          flightNumber: seg.flightNumber ?? '',
          cabinClassId: seg.cabinClassId ?? null,
          bookingClass: seg.bookingClass ?? '',
          airlineModel: seg.airlineModel ?? '',
          flightTime: seg.flightTime ?? '',
          originTerminal: seg.originTerminal ?? '',
          destinationTerminal: seg.destinationTerminal ?? '',
          techStops: seg.techStops ?? 0,
          layoverDuration: seg.layoverDuration ?? ''
        }))
      };
    });

    originalDataRef.current = { directions: formattedDirections };
    reset({ directions: formattedDirections });
  }, [apiData?.directions, reset]);

  const handleToggleEdit = () => {
    if (isEditable) {
      if (originalDataRef.current) {
        reset(originalDataRef.current);
      }
    }
    setIsEditable((prev) => !prev);
  };

  const onSubmit = (data) => {
    const payload = { bookingRequestId: apiData?.id, ...data };
    updateMutation(payload);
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
          {!apiData?.bookingId && 'No Request Found'}
          {apiData?.bookingId &&
            'Request for ' +
              (apiData?.isReissue
                ? 'Reissue'
                : apiData?.isRefund
                  ? 'Refund'
                  : apiData?.isVoid
                    ? 'Void'
                    : '')}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        {dataLoading ? (
          <CustomLoading />
        ) : !apiData?.bookingId ? (
          <div className="alert alert-warning text-center" role="alert">
            No Data Found!
          </div>
        ) : (
          <Fragment>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="table-responsive">
                <div className="d-flex justify-content-between">
                  <div>
                    <span className="fw-bold">Request Date: </span>
                    {prettyDateTime(apiData.requestDate, true) || 'N/A'}
                  </div>
                  <div>
                    <div>
                      <span className="fw-bold">Request Type: </span>
                      {apiData?.isAuto ? 'Auto' : 'Manual'}
                    </div>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="fw-bold">Remarks: </span>
                  {apiData?.remarks || 'N/A'}{' '}
                </div>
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
                    {apiData?.passengers?.map((pax, index) => (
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
                {apiData?.directions?.length > 0 &&
                (apiData?.isRefund || apiData?.isVoid) ? (
                  <Fragment>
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
                        {apiData?.directions?.map((s, i) => (
                          <tr key={i}>
                            <td>{s.currentOriginAirportCode}</td>
                            <td>{s.currentDestinationAirportCode}</td>
                            <td>{prettyDateTime(s.currentFlightDate, true)}</td>
                            <td>
                              {prettyDateTime(s.expectedFlightDate, true)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Fragment>
                ) : apiData?.directions?.length > 0 && apiData?.isReissue ? (
                  <Fragment>
                    <div className="d-flex align-items-center gap-2 justify-content-end my-3">
                      <input
                        id="is-update"
                        type="checkbox"
                        className="form-check-input p-0 m-0"
                        onChange={handleToggleEdit}
                        ref={checkboxRef}
                        checked={isEditable}
                      />
                      <label htmlFor="is-update" className="p-0 m-0">
                        Update Data?
                      </label>
                    </div>
                    {apiData?.directions?.length > 0 && apiData?.isReissue && (
                      <div>
                        {apiData?.directions?.map((d, i) => (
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
                                <h6>Actual Flight Date</h6>
                                <p>
                                  {prettyDateTime(d.currentFlightDate, true)}
                                </p>
                              </div>
                              <div>
                                <h6>Expected Flight Date</h6>
                                <p>
                                  {prettyDateTime(d.expectedFlightDate, true)}
                                </p>
                              </div>
                            </div>
                            <ReissueFlightSegments
                              data={apiData}
                              control={control}
                              journeyGroupIndex={i}
                              isEditable={isEditable}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {(!!apiData?.directions?.[0]?.expectedSegments?.length ||
                      !!apiData?.directions?.[0]?.currentSegments?.length) &&
                      isEditable && (
                        <div className="d-flex gap-2 justify-content-center mt-4">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={updateLoading}>
                            Submit
                          </button>
                          <button
                            type="button"
                            className="btn btn-info"
                            onClick={() => {
                              checkboxRef.current.focus();
                              if (originalDataRef.current) {
                                reset(originalDataRef.current);
                              }
                            }}>
                            Reset
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => setIsEditable(!isEditable)}>
                            Cancel
                          </button>
                        </div>
                      )}
                  </Fragment>
                ) : (
                  <></>
                )}
              </div>
            </form>
          </Fragment>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RequestOfETicketModal;

const ReissueFlightSegments = ({
  data,
  control,
  journeyGroupIndex,
  isEditable
}) => {
  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlinesWithCode'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirportsWithCode'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const fieldArrayPath = `directions.${journeyGroupIndex}.expectedSegments`;

  const { fields: expectedSegments } = useFieldArray({
    control,
    name: fieldArrayPath,
    keyName: 'segmentId' // better than flightDetailsId
  });

  const currentGroup = data?.directions?.[journeyGroupIndex];

  const displaySegments =
    currentGroup?.expectedSegments?.length > 0
      ? currentGroup.expectedSegments
      : [];

  const hasExpectedSegments = displaySegments.length > 0;

  const formInputs = [
    {
      name: 'originAirportCode',
      label: 'Origin Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'Destination Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'departureDate',
      controller: DatePickerController,
      props: {
        min: new Date()
      }
    },
    {
      name: 'arrivalDate',
      controller: DatePickerController,
      props: {
        min: new Date()
      }
    },
    {
      name: 'operationCarrierCode',
      label: 'Airline',
      controller: ReactSelectInputController,
      props: {
        options: airlinesOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'flightNumber'
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      props: {
        options: cabinClassesOptions
      }
    },
    {
      name: 'bookingClass',
      label: 'RBD'
    },
    {
      name: 'airlineModel'
    },
    {
      name: 'flightTime'
    },
    {
      name: 'originTerminal'
    },
    {
      name: 'destinationTerminal'
    },
    {
      name: 'techStops',
      required: false,
      props: {
        type: 'number'
      }
    },
    {
      name: 'layoverDuration',
      required: false,
      props: {
        readOnly: true
      }
    }
  ];
  return (
    <div className="mt-4 overflow-hidden">
      {!isEditable ? (
        // ── VIEW MODE ───────────────────────────────────────
        <div>
          {!hasExpectedSegments ? (
            <div className="alert alert-warning text-center py-4">
              No segment data available for expected itinerary
            </div>
          ) : (
            displaySegments?.map((segment, index) => (
              <div key={index} className="row">
                <div className="col-12 d-flex justify-content-between align-items-center mb-3">
                  <h6 className="m-0">
                    <u>Segment {index + 1}</u>
                  </h6>
                </div>

                {formInputs?.map(({ name, label }) => {
                  let value = segment?.[name] || 'N/A';

                  if (name === 'departureDate' || name === 'arrivalDate') {
                    value =
                      value && value !== 'N/A'
                        ? prettyDateTime(value, true)
                        : 'N/A';
                  }

                  if (name === 'cabinClassId') {
                    value =
                      cabinClassesOptions.find((opt) => opt.id === value)
                        ?.name ?? value;
                  }
                  return (
                    <div key={name} className="col-xl-6 form-group mb-2 row">
                      <div className="col-lg-5">
                        <FormInputLabel
                          label={label || convertToTitleCase(name)}
                        />
                      </div>
                      <div className="col-lg-7">
                        <p className="mb-0 py-1 fw-medium">{value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      ) : (
        // ── EDIT MODE ───────────────────────────────────────
        <div>
          {!expectedSegments.length && (
            <div className="alert alert-warning text-center py-4">
              No segment data available for current itinerary
            </div>
          )}
          {expectedSegments?.map((segment, index) => {
            const prefix = `${fieldArrayPath}[${index}]`;

            return (
              <div key={segment.segmentId} className="row">
                {index > 0 && <hr className="mt-3 mb-4" />}

                <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
                  <h6 className="m-0">
                    <u>Segment {index + 1}</u>
                  </h6>
                </div>

                {formInputs?.map(
                  ({
                    name,
                    label,
                    required = true,
                    controller: InputController = TextInputController,
                    props = {}
                  }) => (
                    <div key={name} className="col-xl-6 form-group mb-2 row">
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
      )}
    </div>
  );
};

export { ReissueFlightSegments };
