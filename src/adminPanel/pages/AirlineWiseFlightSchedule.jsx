import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const formatDays = (activeDays = []) => {
  if (!activeDays) return 'S · M · T · W · T · F · S';
  const daysArray = Array.isArray(activeDays)
    ? activeDays
    : typeof activeDays === 'string'
      ? activeDays.split(',').map((d) => d.trim())
      : [];

  if (daysArray.length === 0) return 'S · M · T · W · T · F · S';

  const allDays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  const shortDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const activeSet = new Set(daysArray);

  return allDays
    .map((day, i) => (activeSet.has(day) ? shortDays[i] : '-'))
    .join(' · ');
};

const days = [
  { id: 'Saturday', name: 'Saturday' },
  { id: 'Sunday', name: 'Sunday' },
  { id: 'Monday', name: 'Monday' },
  { id: 'Tuesday', name: 'Tuesday' },
  { id: 'Wednesday', name: 'Wednesday' },
  { id: 'Thursday', name: 'Thursday' },
  { id: 'Friday', name: 'Friday' }
];

const AirlineWiseFlightSchedule = () => {
  const [flightId, setFlightId] = useState('');
  const { airlinePageId } = useParams();
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      flightNumber: yup
        .string()
        .trim()
        .required('Flight Number is required')
        .max(100, 'Flight Number should be less than 100 characters'),
      departureAirportId: yup
        .string()
        .typeError('Departure Airport is required')
        .required('Departure Airport Is Required')
        .test(
          'not-same-airport',
          'Departure Airport must be different from Arrival Airport',
          function (value, context) {
            return value !== context?.parent?.arrivalAirportId;
          }
        ),
      arrivalAirportId: yup
        .string()
        .typeError('Arrival Airport is required')
        .required('Arrival Airport Is Required')
        .test(
          'not-same-airport',
          'Arrival Airport must be different from Departure Airport',
          function (value, context) {
            return value !== context?.parent?.departureAirportId;
          }
        ),
      flightDuration: yup
        .string()
        .trim()
        .required('Flight Duration is required')
        .max(100, 'Flight Duration should be less than 100 characters'),
      activeDays: yup
        .array()
        .of(
          yup.object().shape({
            id: yup.string().required(),
            name: yup.string().required()
          })
        )
        .min(1, 'Please select at least one day')
        .required('Please select at least one day')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(schema);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForAirportWithCities`
  ]);

  const formInputs = [
    {
      name: 'flightNumber',
      required: true
    },
    {
      name: 'flightDuration',
      required: true
    },
    {
      name: 'departureAirportId',
      label: 'Departure Ariport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'arrivalAirportId',
      label: 'Arrival Ariport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'activeDays',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        isMulti: true,
        options: days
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

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue(
      'activeDays',
      data.activeDays.split(',').map((day) => ({
        id: day.trim(),
        name: day.trim()
      }))
    );
    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  const {
    data: { data: allOrganization = {} } = {},
    isLoading: allOrganizationLoading,
    refetch: allDataRefetch
  } = useQuery(
    [
      `/api/AirlineWiseFlightSchedule/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}&AirlinePageId=${airlinePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AirlineWiseFlightSchedule/Get/${flightId}`],
    {
      enabled: !!flightId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setFlightId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airlineName'
    },
    {
      field: 'flightNumber'
    },
    {
      field: 'flightDuration'
    },
    {
      field: 'departureAirportName'
    },
    {
      field: 'arrivalAirportName'
    },
    {
      field: 'activeDays',
      headerName: 'Days (S M T W T F S)',
      bodyClasses: 'text-center',
      renderCell: ({ value }) => <div>{formatDays(value)}</div>
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={
                AdminComponentCode.AirlineWiseFlightScheduleUpdate
              }>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={flightId === row?.id}
                onClick={() => setFlightId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];
  //#endregion

  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/AirlineWiseFlightSchedule/Add',
      onSuccess: () => {
        allDataRefetch();
        reset();
      }
    });

  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWiseFlightSchedule/Update',
      onSuccess: () => {
        reset();
        setFlightId(null);
        allDataRefetch();
      }
    });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      activeDays: data.activeDays.map((d) => d.id),
      airlinePageId: parseInt(airlinePageId)
    };
    if (flightId) {
      payload.id = flightId;
      updateMutation(payload);
    } else {
      createMutation(payload);
    }
  };

  const handleFormReset = () => {
    setFlightId(null);
    reset();
  };

  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="Airline Wise Flight Schedule"
        motherMenu="Airline Wise Page Setup"
        isBack
      />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.AirlineWiseFlightScheduleAdd}
        updateComponentCode={AdminComponentCode.AirlineWiseFlightScheduleUpdate}
        isUpdating={!!flightId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {flightId ? 'Update' : 'Create'} Airline Wise Flight Schedule
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="flight-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(singleData)}
                isUpdating={!!flightId}
                isLoading={createLoading || updateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper
        componentCode={AdminComponentCode.AirlineWiseFlightScheduleView}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Airline Wise Flight Schedule List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Enter Flight Number" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allOrganization?.data}
              tableLoading={allOrganizationLoading}
            />

            <TablePagination
              totalPages={allOrganization?.totalPages}
              totalRecords={allOrganization?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default AirlineWiseFlightSchedule;
