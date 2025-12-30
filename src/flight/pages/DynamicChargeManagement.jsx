import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import DynamicChargeManagementTable from '../components/Flight/DynamicChargeManagementTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { showSubmitButtonText } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const FLAG_TYPES = ['None', 'All', 'Only', 'AllExcept'];
const REQUIRED_FLAG_TYPES = ['Only', 'AllExcept'];

const DynamicChargeManagement = () => {
  const [markupForUpdateId, setMarkupForUpdateId] = useState(null);

  const decimalNumberRegExp = /^\d+(?:\.\d{1,4})?$/;
  const decimalNumberRequiredRegExp = /^(?=.*\d)\d{1,16}(\.\d{1,4})?$/;

  function commonNumberCheckingSchema() {
    return yup
      .number()
      .min(0, "Value can't be negative")
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('This field is required');
  }

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [activeFields, setActiveFields] = useState({});

  const schema = yup.object().shape({
    name: yup
      .string()
      .required('Name is required')
      .max(200, 'Name can not be more than 200 characters'),
    suppliers: yup.array().min(1, 'Suppliers are required'),
    tripTypes: yup.array().min(1, 'Trip types are required'),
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
    isActive: yup.boolean().required('isActive is required'),
    reissueConvenienceRate: yup
      .string()
      .trim()
      .test(
        '2DigitAndMax16Num',
        'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
        (value) => {
          if (value) {
            return !!decimalNumberRequiredRegExp?.exec(value);
          }
          return true;
        }
      )
      .required('Re Issue Convenience Rate is Required'),
    refundConvenienceRate: yup
      .string()
      .trim()
      .test(
        '2DigitAndMax16Num',
        'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
        (value) => {
          if (value) {
            return !!decimalNumberRequiredRegExp?.exec(value);
          }
          return true;
        }
      )
      .required('Refund Convenience Rate is Required'),
    voidConvenienceRate: yup
      .string()
      .trim()
      .test(
        '2DigitAndMax16Num',
        'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
        (value) => {
          if (value) {
            return !!decimalNumberRequiredRegExp?.exec(value);
          }
          return true;
        }
      )
      .required('Void Convenience Rate is Required'),
    aitRate: yup
      .string()
      .trim()
      .required('AIT Rate is Required')
      .test(
        'greaterThanZero',
        'Min 1 digit, Max input value 99, after Decimal point 4 digits.',
        (value) => {
          return !!(
            parseFloat(value) > 0 &&
            parseFloat(value) < 100 &&
            decimalNumberRegExp?.exec(value)
          );
        }
      ),
    voidChargeAdult: commonNumberCheckingSchema(),
    voidChargeChild: commonNumberCheckingSchema(),
    voidChargeInfant: commonNumberCheckingSchema(),
    reissueChargeAdult: commonNumberCheckingSchema(),
    reissueChargeChild: commonNumberCheckingSchema(),
    reissueChargeInfant: commonNumberCheckingSchema(),
    refundChargeAdult: commonNumberCheckingSchema(),
    refundChargeChild: commonNumberCheckingSchema(),
    refundChargeInfant: commonNumberCheckingSchema()
  });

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
    refetch: refetchAllData,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery(
    [
      `/api/DynamicChargeManagement/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: dataForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicChargeManagement/Get/${markupForUpdateId}`],
    {
      enabled: !!markupForUpdateId,
      cacheTime: 0,
      onError: (response) => {
        setMarkupForUpdateId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const setFormValues = (data) => {
    reset();
    const newFormValues = data ?? dataForUpdate;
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
    if (dataForUpdate.id) {
      setFormValues();
    }
  }, [dataForUpdate]);

  const { mutate: markupSubmission, isLoading: isMarkupSubmissionLoading } =
    useFlightCreate({
      endpoint: '/api/DynamicChargeManagement/Add',
      onSuccess: () => {
        refetchAllData();
        handleReset();
      }
    });

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DynamicChargeManagement/Update',
      onSuccess: () => {
        refetchAllData();
        handleReset();
      }
    });

  const handleFormSubmit = (payload) => {
    if (dataForUpdate?.id) {
      payload['id'] = dataForUpdate?.id;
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
      } = await flightAPI.get(
        `/api/DynamicChargeManagement/Get/${duplicateId}`
      );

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

  // common form inputs
  const formInputs = [
    {
      name: 'reissueConvenienceRate',
      label: 'Re-Issue Convenience Rate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundConvenienceRate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'voidConvenienceRate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitRate',
      required: true,
      inputProps: {
        type: 'number',
        placeholder: 'Enter AIT Rate'
      }
    }
  ];

  // void config form inputs
  const voidConfigInputs = [
    {
      name: 'voidChargeAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'voidChargeChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'voidChargeInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  // reissue config form inputs
  const reissueConfigInputs = [
    {
      name: 'reissueChargeAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];
  // refund config form inputs
  const refundConfigInputs = [
    {
      name: 'refundChargeAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  return (
    <div>
      <PageTitle
        motherMenu="Dynamic Selection"
        activeMenu="Dynamic Charge Management"
      />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!dataForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Add Dynamic Charge Management</h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                {/* Name */}
                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                      Name <span className="text-danger">&nbsp;*</span>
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
                          placeholder="Enter Dynamic Charge Management Name"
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

                <TripDetailsRemarksStatus
                  control={control}
                  watch={watch}
                  updateHanderData={dataForUpdate}
                />

                {/* Chare Management */}

                <SimpleFormBuilder control={control} formInputs={formInputs} />

                {/* Void */}
                <div className="mt-4">
                  <h4 className="">Void Service Charge</h4>
                </div>
                <hr />

                <SimpleFormBuilder
                  control={control}
                  formInputs={voidConfigInputs}
                />

                {/* Reissue */}
                <div className="mt-4">
                  <h4 className="">Reissue Service Charge</h4>
                </div>
                <hr />

                <SimpleFormBuilder
                  control={control}
                  formInputs={reissueConfigInputs}
                />

                {/* Refund */}
                <div className="mt-4">
                  <h4 className="">Refund Service Charge</h4>
                </div>
                <hr />

                <SimpleFormBuilder
                  control={control}
                  formInputs={refundConfigInputs}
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
                        id: dataForUpdate?.id,
                        createLoading: isMarkupSubmissionLoading,
                        updateLoading: markupUpdateLoading
                      })}
                    </button>
                    {!!dataForUpdate?.id && (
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
                      {dataForUpdate?.id ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Dynamic Charge Management List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <DynamicChargeManagementTable
                data={allData}
                dataLoading={allDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={(id) => {
                  setMarkupForUpdateId(id);
                  reset();
                }}
                refetch={refetchAllData}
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

export default DynamicChargeManagement;
