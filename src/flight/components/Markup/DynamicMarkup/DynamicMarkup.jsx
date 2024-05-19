import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { scrollToForm } from '../../../../utilities/helperUtils';
import { validAndActivationValidationSchemaInject } from '../../../helpers/commonValidationSchemas';
import flightAPI from '../../../helpers/flightAPI';
import mutationToaster from '../../../helpers/mutationToaster';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../../Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../../Common/TripDetailsRemarksStatus';
import PageTitle from '../../SharedLayouts/PageTitle';
import { notifySuccess } from '../../SharedLayouts/Toaster';
import DynamicMarkupInputExtras from './DynamicMarkupInputExtras';
import DynamicMarkupTable from './DynamicMarkupTable';

const FLAG_TYPES = ['None', 'All', 'Only', 'AllExcept'];
const REQUIRED_FLAG_TYPES = ['Only', 'AllExcept'];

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
    .test('isValue', 'Value type is not selected', (value, context) => {
      return !!context.parent.markupValue;
    })
    .test(
      'greaterThanZero',
      'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
      (value, context) => {
        // Check the condition based on type
        if (context.parent.markupType === 'P') {
          return (
            parseInt(value) > 0 &&
            parseInt(value) < 100 &&
            value.match(/^\d+(?:\.\d{1,2})?$/)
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
          return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
        }
        return true;
      }
    ),
  isActive: yup.boolean().required('isActive is required'),
  remarks: yup.string().max(500, 'Remarks can not be more than 500 characters')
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
      [fieldName]: value ? value : !activeFields[fieldName]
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
      }
    }
  );

  const { data: { data: dynamicMarkupForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicMarkup/Get/${markupForUpdateId}`],
    {
      enabled: !!markupForUpdateId
    }
  );

  const dynamicDiscountSchemaWithDates =
    validAndActivationValidationSchemaInject(
      dynamicMarkupSchema,
      dynamicMarkupForUpdate
    );

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(dynamicDiscountSchemaWithDates)
  });

  const setFormValues = (data) => {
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
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post('/api/DynamicMarkup/Add', payload)),
      {
        onSuccess: () => {
          refetchAllDynamicMarkups();
          handleReset();
        }
      }
    );

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.put('/api/DynamicMarkup/Update', payload)),
    {
      onSuccess: () => {
        refetchAllDynamicMarkups();
        handleReset();
      }
    }
  );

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
                    Dynamic Markup Name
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
                    disabled={isMarkupSubmissionLoading || markupUpdateLoading}>
                    {isMarkupSubmissionLoading || markupUpdateLoading
                      ? 'Loading...'
                      : dynamicMarkupForUpdate?.id
                        ? 'Update'
                        : 'Add'}
                  </button>
                  {!!dynamicMarkupForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(markupForUpdateId ? false : true)
                      }>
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
    </div>
  );
};

export default DynamicMarkup;
