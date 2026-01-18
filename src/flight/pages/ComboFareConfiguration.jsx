import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TimePickerController from '../../common/components/FormComponents/TimePickerController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

function ComboFareConfiguration() {
  const [comboFareConfigurationId, setComboFareConfigurationId] =
    useState(null);
  const [supplierOne, setSupplierOne] = useState([]);
  const [supplierTwo, setSupplierTwo] = useState([]);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  // form default values
  const formDefaultValues = {
    flightTypeId: null,
    comboCode: '',
    comboFareName: '',
    priority: '',
    supplierOneCode: '',
    supplierTwoCode: '',
    airlineOneCode: '',
    airlineTwoCode: '',
    originAirportCode: '',
    destinationAirportCode: '',
    flightTimeStartOne: null,
    flightTimeEndOne: null,
    flightTimeStartTwo: null,
    flightTimeEndTwo: null,
    differenceBetweenFlight: '',
    isActive: true
  };

  function getTimePeriod(timeStr) {
    if (!timeStr) return 'Invalid Time';

    const [hourStr] = timeStr.split(':');
    const hour = parseInt(hourStr, 10);

    if (hour >= 4 && hour < 7) return 'Early Morning';
    if (hour >= 7 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    if (hour >= 17 && hour < 20) return 'Evening';
    if (hour >= 20 && hour <= 23) return 'Night';
    if (hour >= 0 && hour < 4) return 'Late Night';

    return 'Unknown';
  }

  const requiredString = (msg) =>
    yup
      .string()
      .transform((value) => (value === null ? '' : value))
      .trim()
      .required(msg);

  const notSameAsField = (fieldName, msg) =>
    yup.string().test('not-same', msg, function (value) {
      return value !== this.parent[fieldName];
    });

  const isTimeBefore = (startField, endField, msg) =>
    yup.string().test('is-before', msg, function (_, context) {
      const start = context.parent[startField];
      const end = context.parent[endField];
      if (!start || !end) return true;
      const [sh, sm, ss] = start.split(':').map(Number);
      const [eh, em, es] = end.split(':').map(Number);

      const startDate = new Date(0, 0, 0, sh, sm, ss || 0);
      const endDate = new Date(0, 0, 0, eh, em, es || 0);

      return startDate < endDate;
    });

  const comboFareConfigurationValidationSchema = yup.object().shape({
    flightTypeId: validateNumber().required('Flight Type is Required'),
    comboCode: requiredString('Combo Fare Code is Required')
      .max(30, 'Combo Fare Code must be at most 30 characters')
      .matches(
        /^[a-zA-Z0-9_]+$/,
        'Code must contain only letters, numbers or underscore'
      ),
    comboFareName: requiredString('Combo Fare Name is Required').max(
      100,
      'Combo Fare Name must be at most 100 characters'
    ),
    isActive: yup.boolean(),
    supplierOneCode: requiredString('Departure Supplier Code is Required'),
    supplierTwoCode: requiredString('Return Supplier Code is Required'),
    airlineOneCode: requiredString('Departure Airline Code is Required'),
    airlineTwoCode: requiredString('Return Airline Code is Required').concat(
      notSameAsField(
        'airlineOneCode',
        'Airline Two Code must be different from Airline Code One'
      )
    ),
    originAirportCode: yup
      .string()
      .trim()
      .required('Departure Airport is required'),
    destinationAirportCode: yup
      .string()
      .trim()
      .required('Arrival Airport is required')
      .test({
        name: 'diff-airport',
        message: 'Must be different form Origin Airport',
        test: (value, context) => {
          return `${value}` !== `${context.parent.originAirportCode}`;
        }
      }),
    flightTimeStartOne: requiredString('Flight-1 Start Time is Required'),
    flightTimeEndOne: requiredString('Flight-1 End Time is Required').concat(
      isTimeBefore(
        'flightTimeStartOne',
        'flightTimeEndOne',
        'Flight-1 End Time cannot be before or same with Flight-1 Start Time'
      )
    ),
    flightTimeStartTwo: requiredString('Flight-2 Start Time is Required'),
    flightTimeEndTwo: requiredString('Flight-2 End Time is Required').concat(
      isTimeBefore(
        'flightTimeStartTwo',
        'flightTimeEndTwo',
        'Flight-2 End Time cannot be before or same with Flight-2 Start Time'
      )
    ),
    differenceBetweenFlight: validateNumber()
      .required('Difference Between Flight is Required')
      .min(1, 'Difference Between Flight must be greater than 0'),
    priority: validateNumber()
      .required('Priority is Required')
      .min(1, 'Priority must be greater than 0')
  });

  const { handleSubmit, setFocus, setValue, control, reset, watch } = useForm({
    resolver: yupResolver(comboFareConfigurationValidationSchema),
    defaultValues: formDefaultValues
  });
  const flightType = watch('flightTypeId');
  const handleAirportCodeFlightTypeParams = () =>
    !flightType
      ? ''
      : !!flightType && flightType === 1
        ? `IsDomestic=${true}`
        : `IsDomestic=${false}`;
  console.log(handleAirportCodeFlightTypeParams());

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data };

    if (!comboFareConfigurationId) {
      comboFareConfigurationCreateMutate(payload);
    } else {
      payload['id'] = comboFareConfigurationId;
      comboFareConfigurationUpdateMutation(payload);
    }
  };

  // Add Mutation
  const {
    mutate: comboFareConfigurationCreateMutate,
    isLoading: comboFareConfigurationCreateIsLoading
  } = useFlightCreate({
    endpoint: '/api/ComboFareConfiguration/Add',
    onSuccess: () => {
      allComboFareConfigurationDataRefetch();
      reset(formDefaultValues);
    }
  });

  // Update Mutation
  const {
    mutate: comboFareConfigurationUpdateMutation,
    isLoading: comboFareConfigurationUpdateIsLoading
  } = useFlightUpdate({
    endpoint: '/api/ComboFareConfiguration/Update',
    onSuccess: () => {
      allComboFareConfigurationDataRefetch();
      reset(formDefaultValues);
      setComboFareConfigurationId(null);
    }
  });

  // delete mutation
  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/ComboFareConfiguration/Delete',
    onSuccess: () => {
      allComboFareConfigurationDataRefetch();
    }
  });

  // airline dropdown
  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlinesWithCode'
  ]);

  // supplier dropdown
  const { data: { data: supplierList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliersWithCode'
  ]);

  const { data: { data: flightTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const { data: { data: airports = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAirportsWithCode?${handleAirportCodeFlightTypeParams()}`
    ],
    {
      enabled: !!flightType
    }
  );

  // getting all combo fare configuration data
  const {
    refetch: allComboFareConfigurationDataRefetch,
    isLoading: isAllComboFareConfigurationDataLoading,
    data: { data: allComboFareConfigurationData = {} } = {}
  } = useQuery(
    [
      `/api/ComboFareConfiguration/GetAll?ComboCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting single  data.........//
  const { data: { data: singleComboFareConfigurationData = {} } = {} } =
    useQuery([`/api/ComboFareConfiguration/Get/${comboFareConfigurationId}`], {
      enabled: !!comboFareConfigurationId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
        setSupplierOne([
          {
            code: data.supplierOneCode,
            name:
              data.supplierOneName ?? convertToTitleCase(data?.supplierOneCode)
          }
        ]);
        setSupplierTwo([
          {
            code: data.supplierTwoCode,
            name:
              data.supplierTwoName ?? convertToTitleCase(data?.supplierTwoCode)
          }
        ]);
      },
      onError: (response) => {
        setComboFareConfigurationId(null);
        handleOnErrorValidationMessage(response);
      }
    });

  const updatedSupplierList = [
    ...supplierList,
    ...[...supplierOne, ...supplierTwo]
      .filter(
        (obj, index, self) =>
          index === self.findIndex((o) => o.code === obj.code)
      )
      .filter((obj) => !supplierList.some((item) => item.code === obj.code))
  ];

  const globalFlightTimeRange = [
    { label: 'Morning Flight', value: new Date(0, 0, 0, 8, 0, 0) },
    { label: 'Evening Flight', value: new Date(0, 0, 0, 18, 0, 0) }
  ];

  // form input components
  const formInputs = [
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: flightTypes
      }
    },
    {
      name: 'comboCode',
      label: 'Combo Fare Code',
      required: true
    },
    {
      name: 'comboFareName',
      required: true
    },
    {
      name: 'priority',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'supplierOneCode',
      label: 'Departure Supplier Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: comboFareConfigurationId ? updatedSupplierList : supplierList,
        isClearable: true
      }
    },
    {
      name: 'supplierTwoCode',
      label: 'Return Supplier Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: comboFareConfigurationId ? updatedSupplierList : supplierList,
        isClearable: true
      }
    },
    {
      name: 'airlineOneCode',
      label: 'Departure Airline Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: airlines,
        isClearable: true
      }
    },
    {
      name: 'airlineTwoCode',
      label: 'Return Airline Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: airlines,
        isClearable: true
      }
    },
    {
      name: 'originAirportCode',
      label: 'Departure Origin (From)',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code',
        readOnly: !flightType
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'Departure Destination (To)',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code',
        readOnly: !flightType
      }
    },
    {
      name: 'flightTimeStartOne',
      label: '1st Flight Start Time',
      required: true,
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
        ranges: globalFlightTimeRange
      }
    },
    {
      name: 'flightTimeEndOne',
      label: '1st Flight End Time',
      required: true,
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
        ranges: globalFlightTimeRange
      }
    },
    {
      name: 'flightTimeStartTwo',
      label: '2nd Flight Start Time',
      required: true,
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
        ranges: globalFlightTimeRange
      }
    },
    {
      name: 'flightTimeEndTwo',
      label: '2nd Flight End Time',
      required: true,
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
        ranges: globalFlightTimeRange
      }
    },
    {
      name: 'differenceBetweenFlight',
      label: (
        <>
          Difference Between Flight<small>(Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  // setting value for update
  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data?.[el.name]);
    });

    setFocus('comboCode');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    reset({ ...formDefaultValues });
    setComboFareConfigurationId(null);
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'comboCode'
    },
    {
      field: 'comboFareName'
    },
    {
      field: 'priority'
    },
    {
      field: 'supplierOneName',
      headerName: 'Departure Supplier'
    },
    {
      field: 'supplierTwoName',
      headerName: 'Return Supplier'
    },
    {
      field: 'airlineOneCode',
      headerName: 'Departure Airline'
    },
    {
      field: 'airlineTwoCode',
      headerName: 'Return Airline'
    },
    {
      field: 'originAirportCode',
      headerName: 'Departure Origin (From)'
    },
    {
      field: 'destinationAirportCode',
      headerName: 'Departure Destination (To)'
    },
    {
      field: 'flightTimeStartOne',
      headerName: 'Flight-1 Time Range',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex flex-column gap-2">
            <span>{getTimePeriod(row?.flightTimeStartOne)}</span>
            <span>
              {row.flightTimeStartOne} - {row.flightTimeEndOne}
            </span>
          </div>
        );
      }
    },
    {
      field: 'flightTimeStartTwo',
      headerName: 'Flight-2 Time Range',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex flex-column gap-2">
            <span>{getTimePeriod(row?.flightTimeStartTwo)}</span>
            <span>
              {row.flightTimeStartTwo} - {row.flightTimeEndTwo}
            </span>
          </div>
        );
      }
    },
    {
      field: 'differenceBetweenFlight',
      headerName: 'Flight Difference (Minutes)'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      headerClasses: 'text-center sticky-col-right-prev',
      bodyClasses: 'text-center sticky-col-right-prev',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={comboFareConfigurationId === row?.id}
                onClick={() => setComboFareConfigurationId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Combo Fare Configuration"
        motherMenu="General Setup"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!comboFareConfigurationId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {comboFareConfigurationId ? 'Update' : 'Create'} Combo Fare
                  Configuration
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() =>
                        setFormValues(singleComboFareConfigurationData)
                      }
                      isUpdating={!!comboFareConfigurationId}
                      isLoading={
                        comboFareConfigurationCreateIsLoading ||
                        comboFareConfigurationUpdateIsLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Combo Fare Configuration List</h4>
                <TableSearchBar placeholderText="Enter Combo Fare Code" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allComboFareConfigurationData?.data || []}
                  tableLoading={isAllComboFareConfigurationDataLoading}
                />

                <TablePagination
                  totalPages={allComboFareConfigurationData?.totalPages}
                  totalRecords={allComboFareConfigurationData?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
}

export default ComboFareConfiguration;
