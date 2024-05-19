import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useFieldArray, useFormState, useWatch } from 'react-hook-form';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../../common/components/FormComponents/SelectInputController';
import SwitchInputController from '../../../../../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

const FLIGHT_GROUPS = new Array(5).fill(null).map((_, index) => ({
  id: index + 1,
  name: `Group ${index + 1}`
}));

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
  const flightDetailsError = errors?.flightDetails?.message;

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
    '/api/Airline/DropdownForAirlines'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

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
      name: 'depatureDate',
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
      controller: SelectInputController,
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
      name: 'group',
      controller: SelectInputController,
      props: {
        options: FLIGHT_GROUPS
      }
    },
    {
      name: 'techStops',
      required: false,
      props: {
        type: 'number'
      }
    },
    {
      name: 'isReturning',
      required: true,
      controller: SwitchInputController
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
                .map(({ field }) => (
                  <div className="col-xl-6 form-group mb-2 row" key={field}>
                    <div className="col-lg-4">
                      <FormInputLabel
                        required
                        label={convertToTitleCase(`${field}Baggage`)}
                        inputName={`flightDetails[${index}].${field}BaggageUnit`}
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="row">
                        <div className="col-7">
                          <TextInputController
                            control={control}
                            type="number"
                            name={`flightDetails[${index}].${field}BaggageAmount`}
                            placeholder="Amount"
                          />
                        </div>
                        <div className="col-5">
                          <TextInputController
                            control={control}
                            name={`flightDetails[${index}].${field}BaggageUnit`}
                            placeholder="Unit"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          );
        })}
      </div>
      <div>
        {flightDetailsError && (
          <span role="alert" className="d-block text-danger">
            * {flightDetailsError}
          </span>
        )}
      </div>
    </div>
  );
};

export default FlightDetailsForm;
