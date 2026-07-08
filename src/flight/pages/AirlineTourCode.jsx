import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { getCurrentUTCMinDate } from '../../utilities/dateFormatter';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateDate } from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { showSubmitButtonText } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';
import AirlineTourCodeTable from '../components/Flight/AirlineTourCode/AirlineTourCodeTable';
import AirlineTourCodeDetailsInputs from '../components/Flight/AirlineTourCode/AirlineTourCodeDetailsInputs';
import AirlineTourCodePeriodRemarks from '../components/Flight/AirlineTourCode/AirlineTourCodePeriodRemarks';

const checkIfPreviousValid = (date) => {
  if (!date) return false;

  const inputDate = new Date(date);
  const currentDate = getCurrentUTCMinDate();

  return !isNaN(inputDate.getTime()) && inputDate < currentDate;
};

const getMinDateConfig = (fieldName, previousState = {}) => {
  if (checkIfPreviousValid(previousState?.[fieldName])) {
    return {
      value: previousState[fieldName],
      message: 'Must be greater than or equal to previous date'
    };
  }

  return {
    value: getCurrentUTCMinDate(),
    message: 'Must be greater than or equal to current date'
  };
};

const getRequiredDateSchema = (fieldName, label, previousState = {}) => {
  const minDateConfig = getMinDateConfig(fieldName, previousState);

  return validateDate()
    .required(`${label} is required`)
    .min(minDateConfig.value, minDateConfig.message);
};

const getRequiredDateEndSchema = ({
  fieldName,
  label,
  startFieldName,
  startLabel,
  previousState = {}
}) =>
  validateDate()
    .required(`${label} is required`)
    .when(startFieldName, {
      is: (value) => !!value,
      then: (subschema) =>
        subschema.min(
          yup.ref(startFieldName),
          `Must be greater than ${startLabel}`
        ),
      otherwise: (subschema) => {
        const minDateConfig = getMinDateConfig(fieldName, previousState);

        return subschema.min(minDateConfig.value, minDateConfig.message);
      }
    });

const airlineTourCodeDateValidationSchemaInject = (
  validationSchema,
  previousState = {}
) =>
  validationSchema.shape({
    validFrom: getRequiredDateSchema('validFrom', 'Valid From', previousState),
    validTo: getRequiredDateEndSchema({
      fieldName: 'validTo',
      label: 'Valid To',
      startFieldName: 'validFrom',
      startLabel: 'Valid From',
      previousState
    }),
    inboundStartDate: getRequiredDateSchema(
      'inboundStartDate',
      'Inbound Start Date',
      previousState
    ),
    inboundEndDate: getRequiredDateEndSchema({
      fieldName: 'inboundEndDate',
      label: 'Inbound End Date',
      startFieldName: 'inboundStartDate',
      startLabel: 'Inbound Start Date',
      previousState
    }),
    outboundStartDate: getRequiredDateSchema(
      'outboundStartDate',
      'Outbound Start Date',
      previousState
    ),
    outboundEndDate: getRequiredDateEndSchema({
      fieldName: 'outboundEndDate',
      label: 'Outbound End Date',
      startFieldName: 'outboundStartDate',
      startLabel: 'Outbound Start Date',
      previousState
    })
  });

const requiredSelectionArray = (message) =>
  yup.array().typeError(message).required(message).min(1, message);

const airlineTourCodeSchema = yup.object().shape({
  name: yup
    .string()
    .required('Tour Code Name is required')
    .max(200, 'Tour Code Name can not be more than 200 characters'),
  tourCode: yup
    .string()
    .trim()
    .required('Tour code is required')
    .max(200, 'Tour code can not be more than 200 characters'),
  airlineId: yup
    .number()
    .typeError('Airline is required')
    .required('Airline is required'),
  isActive: yup.boolean().required('Status is required'),
  suppliers: requiredSelectionArray('Suppliers are required'),
  tripTypes: requiredSelectionArray('Trip types are required'),
  cabinClasses: requiredSelectionArray('Cabin classes are required'),
  rbds: yup.array().notRequired(),
  originAirports: requiredSelectionArray('Origin airports are required'),
  destinationAirports: requiredSelectionArray(
    'Destination airports are required'
  ),
  originCountries: requiredSelectionArray('Origin countries are required'),
  destinationCountries: requiredSelectionArray(
    'Destination countries are required'
  ),
  remarks: yup
    .string()
    .notRequired()
    .max(500, 'Remarks can not be more than 500 characters')
});

const AirlineTourCode = () => {
  const [airlineTourCodeIdForUpdate, setAirlineTourCodeForUpdateId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [activeFields, setActiveFields] = useState({});

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const toggleActiveField = (fieldName, value = null) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: value || !activeFields[fieldName]
    }));
  };

  const {
    refetch: refetchAllTourCodes,
    isLoading: isAllTourCodeLoading,
    data: { data: allTourCodeData = {} } = {}
  } = useQuery(
    [
      `/api/AirlineTourCode/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: airlineTourCodeForUpdate = {} } = {} } = useQuery(
    [`/api/AirlineTourCode/Get/${airlineTourCodeIdForUpdate}`],
    {
      enabled: !!airlineTourCodeIdForUpdate,
      cacheTime: 0,
      onError: (response) => {
        setAirlineTourCodeForUpdateId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const airlineTourCodeSchemaWithDates =
    airlineTourCodeDateValidationSchemaInject(
      airlineTourCodeSchema,
      airlineTourCodeForUpdate
    );

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(airlineTourCodeSchemaWithDates)
  });

  const setFormValues = (data) => {
    reset();
    const newFormValues = data ?? airlineTourCodeForUpdate;
    setActiveFields({
      'airlines-switch': Boolean(newFormValues?.airlineFlag !== 'None'),
      'city-switch': Boolean(
        newFormValues?.originCityFlag !== 'None' ||
        newFormValues?.destinationCityFlag !== 'None'
      )
    });

    Object.entries(newFormValues).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus('name');
    scrollToForm();
  };

  useEffect(() => {
    if (airlineTourCodeForUpdate.id) {
      setFormValues();
    }
  }, [airlineTourCodeForUpdate]);

  // ADD mutation
  const { mutate: airlineTourCodeSubmission, isLoading: isAirlineTourCodeSubmissionLoading } =
    useFlightCreate({
      endpoint: '/api/AirlineTourCode/Add',
      onSuccess: () => {
        refetchAllTourCodes();
        handleReset();
      }
    });

  // PUT mutation
  const { mutate: airlineTourCodeUpdate, isLoading: airlineTourCodeUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/AirlineTourCode/Update',
      onSuccess: () => {
        refetchAllTourCodes();
        handleReset();
      }
    });

  const handleFormSubmit = (payload) => {
    if (airlineTourCodeForUpdate?.id) {
      payload['id'] = airlineTourCodeForUpdate?.id;
      airlineTourCodeUpdate(payload);
    } else {
      airlineTourCodeSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setAirlineTourCodeForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  // duplicate
  const handleDuplicate = async (id) => {
    return;
    if (!id) return;
    getSingleData(id);
  };

  const getSingleData = async (duplicateId) => {
    try {
      const {
        data: { data }
      } = await flightAPI.get(`/api/AirlineTourCode/Get/${duplicateId}`);

      // eslint-disable-next-line no-unused-vars
      const { id, ...newData } = data;
      newData.name = `${newData.name} - copy`;
      notifySuccess('Copied');
      setAirlineTourCodeForUpdateId(null);
      setFormValues(newData);
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  return (
    <div>
      <PageTitle
        motherMenu="Dynamic Selection"
        activeMenu="Airline Tour Code"
      />
      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!airlineTourCodeForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {airlineTourCodeForUpdate?.id ? 'Update ' : 'Add'} Airline Tour
              Code
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                <div className="row">
                  {/* Airline Tour Code Name */}
                  <div className="col-lg-6">
                    <div className="form-group row g-0">
                      <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                        <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                          Tour code Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                      </div>

                      <Controller
                        control={control}
                        name="name"
                        defaultValue={''}
                        render={({ field, fieldState: { error } }) => (
                          <div className="col-lg-9">
                            <input
                              className="form-control"
                              id="val-name"
                              name="val-name"
                              placeholder="Enter Tour Code Name"
                              {...field}
                            />
                            {error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        )}
                      />
                    </div>
                  </div>

                  {/* Airline Tour Code */}
                  <div className="col-lg-6">
                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                        <label
                          htmlFor="val-tourCode"
                          className="mb-1 ms-4 ps-1">
                          Tour Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                      </div>
                      <Controller
                        control={control}
                        name="tourCode"
                        defaultValue={''}
                        render={({ field, fieldState: { error } }) => (
                          <div className="col-lg-9">
                            <input
                              className="form-control"
                              id="val-tourCode"
                              name="val-tourCode"
                              placeholder="Enter Tour Code"
                              {...field}
                            />
                            {error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* supplier, airline, trip-type, cabin-class, RBD, status, origin-destination airport, origin-destination country */}
                <AirlineTourCodeDetailsInputs
                  control={control}
                  toggleActiveField={toggleActiveField}
                  isFieldActive={isFieldActive}
                />

                <hr />
                <h6>Sales and Travel Period</h6>

                <AirlineTourCodePeriodRemarks
                  control={control}
                  watch={watch}
                  updateHandlerData={airlineTourCodeForUpdate}
                />

                {/* actions */}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-10 ms-auto d-flex gap-1">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={
                        isAirlineTourCodeSubmissionLoading || airlineTourCodeUpdateLoading
                      }>
                      {showSubmitButtonText({
                        id: airlineTourCodeForUpdate?.id,
                        updateLoading: airlineTourCodeUpdateLoading,
                        createLoading: isAirlineTourCodeSubmissionLoading
                      })}
                    </button>
                    {!!airlineTourCodeForUpdate?.id && (
                      <button
                        type="button"
                        className="btn btn-info"
                        onClick={() =>
                          handleReset(!airlineTourCodeIdForUpdate)
                        }>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleReset(true)}>
                      {airlineTourCodeForUpdate?.id ? 'Cancel' : 'Reset'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Airline Tour Code List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <AirlineTourCodeTable
                data={allTourCodeData}
                dataLoading={isAllTourCodeLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={(id) => {
                  setAirlineTourCodeForUpdateId(id);
                  reset();
                }}
                refetch={refetchAllTourCodes}
                airlineTourCodeIdForUpdate={airlineTourCodeIdForUpdate}
                handleDuplicate={handleDuplicate}
              />
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default AirlineTourCode;
