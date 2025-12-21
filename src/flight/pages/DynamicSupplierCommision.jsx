import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import DynamicSupplierCommisionInputExtras from '../components/Flight/DynamicSupplierCommision/DynamicSupplierCommisionInputExtras';
import DynamicSupplierCommisionTable from '../components/Flight/DynamicSupplierCommision/DynamicSupplierCommissionTable';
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

const twoDecimalPointRegExp = /^\d+(?:\.\d{1,2})?$/;
const twoDigitAndMax16Num = /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/;

const dynamicSupplierCommissionSchema = yup.object().shape({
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
  commissionType: yup.string().oneOf(['F', 'P'], 'Commission type is required'),
  commissionValue: yup
    .string()
    .test('isValue', 'Commission type is not selected', (value, context) => {
      return !!context.parent.commissionType;
    })
    .test(
      'greaterThanZero',
      'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
      (value, context) => {
        // Check the condition based on type
        if (context.parent.commissionType === 'P') {
          return !!(
            parseFloat(value) > 0 &&
            parseFloat(value) < 100 &&
            twoDecimalPointRegExp?.exec(value)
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
        if (context.parent.commissionType === 'F') {
          return !!twoDigitAndMax16Num?.exec(value);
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

const DynamicSupplierCommision = () => {
  const inputFormRef = useRef(null);
  const [supplierCommissionForUpdateId, setSupplierCommissionForUpdateId] =
    useState(null);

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
    refetch: refetchAllDynamicSupplierCommissions,
    isLoading: isAllDynamicSupplierCommissionsLoading,
    data: { data: allDynamicSupplierCommissions = {} } = {}
  } = useQuery(
    [
      `/api/DynamicSupplierCommission/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: dynamicSupplierCommissionForUpdate = {} } = {} } =
    useQuery(
      [`/api/DynamicSupplierCommission/Get/${supplierCommissionForUpdateId}`],
      {
        enabled: !!supplierCommissionForUpdateId,
        cacheTime: 0,
        onError: (response) => {
          setSupplierCommissionForUpdateId('');
          handleOnErrorValidationMessage(response);
        }
      }
    );

  const dynamicDiscountSchemaWithDates =
    validAndActivationValidationSchemaInject(
      dynamicSupplierCommissionSchema,
      dynamicSupplierCommissionForUpdate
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
    clearErrors('commissionValue');
  }, [watch('commissionType')]);

  const setFormValues = (data) => {
    reset();
    const newFormValues = data ?? dynamicSupplierCommissionForUpdate;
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
    if (dynamicSupplierCommissionForUpdate.id) {
      setFormValues();
    }
  }, [dynamicSupplierCommissionForUpdate]);

  const {
    mutate: supplierCommissionSubmission,
    isLoading: isSupplierCommissionSubmissionLoading
  } = useFlightCreate({
    endpoint: '/api/DynamicSupplierCommission/Add',
    onSuccess: () => {
      refetchAllDynamicSupplierCommissions();
      handleReset();
    }
  });

  const {
    mutate: supplierCommissionUpdate,
    isLoading: supplierCommissionUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/DynamicSupplierCommission/Update',
    onSuccess: () => {
      refetchAllDynamicSupplierCommissions();
      handleReset();
    }
  });

  const handleFormSubmit = (payload) => {
    if (dynamicSupplierCommissionForUpdate?.id) {
      payload['id'] = dynamicSupplierCommissionForUpdate.id;
      supplierCommissionUpdate(payload);
    } else {
      supplierCommissionSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setSupplierCommissionForUpdateId(null);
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
      } = await flightAPI.get(
        `/api/DynamicSupplierCommission/Get/${duplicateId}`
      );

      // eslint-disable-next-line no-unused-vars
      const { id, ...newData } = data;
      newData.name = `${newData.name} - copy`;
      notifySuccess('Copied');
      setSupplierCommissionForUpdateId(null);
      setFormValues(newData);
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  return (
    <div>
      <PageTitle
        motherMenu="Dynamic Selection"
        activeMenu="Supplier Commission"
      />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!supplierCommissionForUpdateId}>
        <div className="card">
          <div ref={inputFormRef} />
          <div className="card-header">
            <h4 className="card-title">Add Dynamic Supplier Commission</h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                {/* Name */}
                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                      Commission Name{' '}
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
                          placeholder="Enter Dynamic Supplier Commission Name"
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
                  // reset={handleReset}
                  setValue={setValue}
                  toggleActiveField={toggleActiveField}
                  isFieldActive={isFieldActive}
                />

                <hr />
                <DynamicSupplierCommisionInputExtras control={control} />

                <TripDetailsRemarksStatus
                  control={control}
                  watch={watch}
                  updateHanderData={dynamicSupplierCommissionForUpdate}
                />

                {/* actions */}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-10 ms-auto d-flex gap-1">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={
                        isSupplierCommissionSubmissionLoading ||
                        supplierCommissionUpdateLoading
                      }>
                      {showSubmitButtonText({
                        id: dynamicSupplierCommissionForUpdate?.id,
                        createLoading: isSupplierCommissionSubmissionLoading,
                        updateLoading: supplierCommissionUpdateLoading
                      })}
                    </button>
                    {!!dynamicSupplierCommissionForUpdate?.id && (
                      <button
                        type="button"
                        className="btn btn-info"
                        onClick={() =>
                          handleReset(!supplierCommissionForUpdateId)
                        }>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleReset(true)}>
                      {dynamicSupplierCommissionForUpdate?.id
                        ? 'Cancel'
                        : 'Reset'}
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
              <h4 className="card-title">Dynamic Supplier Commission List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <DynamicSupplierCommisionTable
                data={allDynamicSupplierCommissions}
                dataLoading={isAllDynamicSupplierCommissionsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={(id) => setSupplierCommissionForUpdateId(id)}
                refetch={refetchAllDynamicSupplierCommissions}
                supplierCommissionForUpdateId={supplierCommissionForUpdateId}
                handleDuplicate={handleDuplicate}
              />
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default DynamicSupplierCommision;
