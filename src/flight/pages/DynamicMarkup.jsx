import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { greaterThanZeroRegExp } from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import DynamicMarkupInputExtras from '../components/Flight/DynamicMarkup/DynamicMarkupInputExtras';
import DynamicMarkupTable from '../components/Flight/DynamicMarkup/DynamicMarkupTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import flightAPI from '../helpers/flightAPI';
import { showSubmitButtonText } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const FLAG_TYPES = ['None', 'All', 'Only', 'AllExcept'];
const REQUIRED_FLAG_TYPES = ['Only', 'AllExcept'];
const TwoDigitAndMax16NumRegExp = /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/;

const dynamicMarkupSchema = yup.object().shape({
  name: yup
    .string()
    .required('Name is required')
    .max(200, 'Name can not be more than 200 characters'),
  suppliers: yup.array().min(1, 'Suppliers are required'),
  tripTypes: yup.array().min(1, 'Trip types are required'),
  cabinClasses: yup.array().min(1, 'Cabin classes are required'),
  airlineFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Airline flag is required'),
  airlines: yup
    .array()
    .when('airlineFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Airlines are required')
        : schema.notRequired()
    ),
  originAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin airport flag is required'),
  originAirports: yup
    .array()
    .when('originAirportFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin airports are required')
        : schema.notRequired()
    ),
  destinationAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination airport flag is required'),
  destinationAirports: yup
    .array()
    .when('destinationAirportFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination airports are required')
        : schema.notRequired()
    ),
  originCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin city flag is required'),
  originCities: yup
    .array()
    .when('originCityFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin Cities are required')
        : schema.notRequired()
    ),
  destinationCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination city flag is required'),
  destinationCities: yup
    .array()
    .when('destinationCityFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination Cities are required')
        : schema.notRequired()
    ),
  originCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin country flag is required'),
  originCountries: yup
    .array()
    .when('originCountryFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin Countries are required')
        : schema.notRequired()
    ),
  destinationCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination country flag is required'),
  destinationCountries: yup
    .array()
    .when('destinationCountryFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination Countries are required')
        : schema.notRequired()
    ),
  markupType: yup.string().oneOf(['F', 'P'], 'Markup type is required'),
  markupValue: yup
    .string()
    .test('isValue', 'Markup type is not selected', (value, context) => {
      return !!context.parent.markupType;
    })
    .test(
      'greaterThanZero',
      'Value must be greater than 0 and less than 100, with up to 2 decimal places',
      (value, context) => {
        if (context.parent.markupType === 'P') {
          return !!(
            parseFloat(value) > 0 &&
            parseFloat(value) < 100 &&
            greaterThanZeroRegExp?.exec(value)
          );
        }
        return true;
      }
    )
    .test(
      '2DigitAndMax16Num',
      'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
      (value, context) => {
        // Check the condition based on type
        if (context.parent.markupType === 'F') {
          return !!TwoDigitAndMax16NumRegExp?.exec(value);
        }
        return true;
      }
    ),
  isActive: yup.boolean().required('isActive is required'),
  remarks: yup
    .string()
    .notRequired()
    .max(500, 'Remarks can not be more than 500 characters')
});

const DynamicMarkup = () => {
  const [markupForUpdateId, setMarkupForUpdateId] = useState(null);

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
    refetch: refetchAllDynamicMarkups,
    isLoading: isAllDynamicMarkupsLoading,
    data: { data: allDynamicMarkups = {} } = {}
  } = useQuery(
    [
      `/api/DynamicMarkup/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: dynamicMarkupForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicMarkup/Get/${markupForUpdateId}`],
    {
      enabled: !!markupForUpdateId,
      cacheTime: 0,
      onError: (response) => {
        setMarkupForUpdateId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const dynamicDiscountSchemaWithDates =
    validAndActivationValidationSchemaInject(
      dynamicMarkupSchema,
      dynamicMarkupForUpdate
    );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    watch,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(dynamicDiscountSchemaWithDates)
  });

  useEffect(() => {
    clearErrors('markupValue');
  }, [watch('markupType')]);

  const setFormValues = (data) => {
    reset();
    const newFormValues = data ?? dynamicMarkupForUpdate;
    setActiveFields({
      'airlines-switch': Boolean(newFormValues?.airlineFlag !== 'None'),
      'airport-switch': Boolean(
        newFormValues?.originAirportFlag !== 'None' ||
          newFormValues?.destinationAirportFlag !== 'None'
      ),
      'city-switch': Boolean(
        newFormValues?.originCityFlag !== 'None' ||
          newFormValues?.destinationCityFlag !== 'None'
      ),
      'country-switch': Boolean(
        newFormValues?.originCountryFlag !== 'None' ||
          newFormValues?.destinationCountryFlag !== 'None'
      )
    });

    Object.entries(newFormValues).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus('name');
    scrollToForm();
  };

  useEffect(() => {
    if (dynamicMarkupForUpdate.id) {
      setFormValues();
    }
  }, [dynamicMarkupForUpdate]);

  const { mutate: markupSubmission, isLoading: isMarkupSubmissionLoading } =
    useFlightCreate({
      endpoint: '/api/DynamicMarkup/Add',
      onSuccess: () => {
        refetchAllDynamicMarkups();
        handleReset();
      }
    });

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DynamicMarkup/Update',
      onSuccess: () => {
        refetchAllDynamicMarkups();
        handleReset();
      }
    });

  const handleFormSubmit = (payload) => {
    if (dynamicMarkupForUpdate?.id) {
      payload['id'] = dynamicMarkupForUpdate?.id;
      markupUpdate(payload);
    } else {
      markupSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setMarkupForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  // duplicate
  const handleDuplicate = async (id) => {
    if (!id) return;
    getSingleData(id);
  };

  const getSingleData = async (duplicateId) => {
    try {
      const {
        data: { data }
      } = await flightAPI.get(`/api/DynamicMarkup/Get/${duplicateId}`);

      // eslint-disable-next-line no-unused-vars
      const { id, ...newData } = data;
      newData.name = `${newData.name} - copy`;
      notifySuccess('Copied');
      setMarkupForUpdateId(null);
      setFormValues(newData);
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  return (
    <div>
      <PageTitle motherMenu="Dynamic Selection" activeMenu="Markup" />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!dynamicMarkupForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Add Dynamic Markup</h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                {/* Name */}
                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                      Dynamic Markup Name{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <Controller
                    control={control}
                    name="name"
                    defaultValue={''}
                    render={({ field, fieldState: { error } }) => (
                      <div className="col-lg-8">
                        <input
                          className="form-control"
                          id="val-name"
                          name="val-name"
                          placeholder="Enter Dynamic Markup Name"
                          {...field}
                        />
                        {error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </div>
                    )}
                  />
                </div>

                <TripDetailsInputs
                  control={control}
                  toggleActiveField={toggleActiveField}
                  isFieldActive={isFieldActive}
                />

                <hr />
                <DynamicMarkupInputExtras control={control} />

                <TripDetailsRemarksStatus
                  control={control}
                  watch={watch}
                  updateHanderData={dynamicMarkupForUpdate}
                />

                {/* actions */}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-10 ms-auto d-flex gap-1">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={
                        isMarkupSubmissionLoading || markupUpdateLoading
                      }>
                      {showSubmitButtonText({
                        id: dynamicMarkupForUpdate?.id,
                        createLoading: isMarkupSubmissionLoading,
                        updateLoading: markupUpdateLoading
                      })}
                    </button>
                    {!!dynamicMarkupForUpdate?.id && (
                      <button
                        type="button"
                        className="btn btn-info"
                        onClick={() => handleReset(!markupForUpdateId)}>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleReset(true)}>
                      {dynamicMarkupForUpdate?.id ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Dynamic Markup List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <DynamicMarkupTable
                data={allDynamicMarkups}
                dataLoading={isAllDynamicMarkupsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={(id) => {
                  setMarkupForUpdateId(id);
                  reset();
                }}
                refetch={refetchAllDynamicMarkups}
                markupForUpdateId={markupForUpdateId}
                handleDuplicate={handleDuplicate}
              />
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default DynamicMarkup;
