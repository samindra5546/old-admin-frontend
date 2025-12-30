import { useQuery } from '@tanstack/react-query';
import { useFieldArray, useFormState, useWatch } from 'react-hook-form';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

const FLIGHT_GROUPS = new Array(5).fill(null).map((_, index) => ({
  id: index + 1,
  name: `Trip ${index + 1}`
}));

const ONE_WAY_TRIP_OPTIONS = [{ name: 'Depart', id: 1 }];
const ROUND_TRIP_OPTIONS = [
  { name: 'Depart', id: 1 },
  { name: 'Return', id: 2 }
];

const FlightDetailsForm = ({ control = {} }) => {
  const {
    fields: flightDetails = [],
    append,
    remove
  } = useFieldArray({
    control,
    name: 'flightDetails',
    exact: true,
    keyName: 'flightDetailsId'
  });

  const passengerDetails = useWatch({
    control,
    name: 'passengerDetails',
    exact: true
  });

  const { errors } = useFormState({ control });

  const isAdultAvailable = passengerDetails?.some(
    (pax) => pax?.passengerType === 'ADT'
  );
  const isChildAvailable = passengerDetails?.some(
    (pax) => pax?.passengerType === 'CHD' || pax?.passengerType === 'CNN'
  );
  const isInfantAvailable = passengerDetails?.some(
    (pax) => pax?.passengerType === 'INF'
  );

  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const journeyType = useWatch({ control, name: 'tripTypeId' });
  const journeyTypeOptions = () => {
    if (parseInt(journeyType) === 1) {
      return ONE_WAY_TRIP_OPTIONS;
    }

    return parseInt(journeyType) === 2 ? ROUND_TRIP_OPTIONS : FLIGHT_GROUPS;
  };

  const formInputs = [
    {
      name: 'originAirportId',
      label: 'Origin Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions
      }
    },
    {
      name: 'destinationAirportId',
      label: 'Destination Airport',
      controller: ReactSelectInputController,
      props: {
        options: airportOptions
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
      name: 'arivalDate',
      controller: DatePickerController,
      props: {
        min: new Date()
      }
    },
    {
      name: 'airlineId',
      label: 'Airline',
      controller: ReactSelectInputController,
      props: {
        options: airlinesOptions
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
      name: 'travelTime'
    },
    {
      name: 'originTerminal'
    },
    {
      name: 'destinationTerminal'
    },
    {
      name: 'journeyGroup',
      controller: ReactSelectInputController,
      props: {
        options: journeyTypeOptions()
      }
    },
    {
      name: 'techStops',
      required: false,
      props: {
        type: 'number',
        defaultValue: 0
      }
    }
  ];

  const baggageFormInputs = [
    {
      field: 'adult',
      enabled: !!isAdultAvailable
    },
    {
      field: 'child',
      enabled: !!isChildAvailable
    },
    {
      field: 'infant',
      enabled: !!isInfantAvailable
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between mb-2">
        <p className="text-accent fw-bold fs-4">Flight Details</p>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => append({})}>
          + Segment
        </button>
      </div>
      <div>
        {flightDetails?.map(({ flightDetailsId = '' }, index) => {
          return (
            <div key={flightDetailsId} className="row">
              {index !== 0 && (
                <div>
                  <hr className="mt-3" />
                </div>
              )}
              <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
                <h6 className="m-0">
                  <u>Segment {index + 1}:</u>
                </h6>{' '}
                <button
                  className="btn btn-danger"
                  type="button"
                  disabled={flightDetails?.length <= 1}
                  onClick={() => remove(index)}>
                  <i className="fa fa-trash"></i>
                </button>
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
                    <div className="col-lg-4">
                      <FormInputLabel
                        required={required}
                        label={label || convertToTitleCase(name)}
                        inputName={`flightDetails[${index}].${name}`}
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputController
                        control={control}
                        name={`flightDetails[${index}].${name}`}
                        placeholder={`Enter ${
                          label || convertToTitleCase(name)
                        }`}
                        {...props}
                      />
                    </div>
                  </div>
                )
              )}

              {/* Baggage Forms */}
              {baggageFormInputs
                ?.filter((e) => e.enabled)
                .map(({ field }, idx) => (
                  <div key={field + idx} style={{ width: '98%' }}>
                    <div className="col-xl-12 form-group mb-2 row">
                      <div className="col-lg-2">
                        <FormInputLabel
                          required={field !== 'infant'}
                          label={
                            <span>
                              {convertToTitleCase(`${field}Baggage`)}{' '}
                              <small>(Cabin)</small>
                            </span>
                          }
                          inputName={`flightDetails[${index}].${field}BaggageAmount`}
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="col-lg-12">
                          <div className="row gx-2">
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                // type="number"
                                name={`flightDetails[${index}].${field}CarryOnBaggageInKg`}
                                placeholder="Amount in KG (Ex: 10 KG)"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CarryOnBaggageInPieces`}
                                placeholder="Piece (EX: 1 PC)"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CarryOnBaggageDimension`}
                                placeholder="Dimension"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CarryOnBaggageFreeText`}
                                placeholder="Free Text"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12 form-group mb-2 row">
                      <div className="col-lg-2">
                        <FormInputLabel
                          required={field !== 'infant'}
                          label={
                            <span>
                              {convertToTitleCase(`${field}Baggage`)}
                              <small>(Check-In)</small>
                            </span>
                          }
                          inputName={`flightDetails[${index}].${field}BaggageAmount`}
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="col-lg-12">
                          <div className="row gx-2">
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CheckInBaggageInKg`}
                                placeholder="Amount in KG (Ex: 10 KG)"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CheckInBaggageInPieces`}
                                placeholder="Piece (EX: 10 PCS)"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CheckInBaggageDimension`}
                                placeholder="Dimension"
                              />
                            </div>
                            <div className="col-3">
                              <TextInputController
                                control={control}
                                name={`flightDetails[${index}].${field}CheckInBaggageFreeText`}
                                placeholder="Free Text"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {errors?.flightDetails?.[index]?.root?.message && (
                <div className="col-xl-12" style={{ width: '96%' }}>
                  <div className="row">
                    <div className="col-xl-2"></div>
                    <div className="col-xl-9">
                      <span role="alert" className="d-block text-danger">
                        {errors?.flightDetails?.[index]?.root?.message}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FlightDetailsForm;
