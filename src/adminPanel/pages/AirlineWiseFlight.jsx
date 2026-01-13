import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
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

const AirlineWiseFlight = () => {
  const [flightId, setFlightId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const { airlineId } = useParams();

  const activedays = [
    { id: 'Saturday', name: 'Saturday' },
    { id: 'Sunday', name: 'Sunday' },
    { id: 'Monday', name: 'Monday' },
    { id: 'Tuesday', name: 'Tuesday' },
    { id: 'Wednesday', name: 'Wednesday' },
    { id: 'Thursday', name: 'Thursday' },
    { id: 'Friday', name: 'Friday' }
  ];

  const schema = yup
    .object()
    .shape({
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
      activeDays: yup
        .array()
        .of(
          yup.object().shape({
            id: yup.string().required(),
            name: yup.string().required()
          })
        )
        .min(1, 'Please select at least one day')
        .required('Please select at least one day'),
      duration: validateNumber().required('Duration is required'),
      departureDate: yup.string().trim().required('Departure Date is required'),
      arrivalDate: yup.string().trim().required('Arrival Date is required'),
      tripTypeId: validateNumber().required('Trip Type is required'),
      startingPrice: validateNumber().required('Starting Price is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      arrivalAirportId: null,
      departureAirportId: null
    }
  });

  const {
    data: { data: allFlights = {} } = {},
    isLoading: allFlightsLoading,
    refetch
  } = useQuery(
    [
      `/api/AirlineWiseFlight/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}&AirlinePageId=${airlineId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { refetch: singleRefetch } = useQuery(
    [`/api/AirlineWiseFlight/Get/${flightId}`, flightId],
    {
      enabled: !!flightId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setFlightId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: tripTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForAirportWithCities`
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/AirlineWiseFlight/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWiseFlight/Update',
      onSuccess: () => {
        setFlightId();
        refetch();
        reset();
      }
    });

  // Form submit handler
  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      activedays: data.activedays?.map((d) => d.name),
      airlinePageId: airlineId
    };

    if (!flightId) {
      createMutation(payload);
    } else {
      payload.id = flightId;
      updateMutation(payload);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setValue(
      'activedays',
      data.activedays?.map((d) => ({ id: d, name: d }))
    );

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const inputFields = [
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
      name: 'departureDate',
      controller: DatePickerController,
      required: true
    },
    {
      name: 'arrivalDate',
      controller: DatePickerController,
      required: true
    },
    {
      name: 'activeDays',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: activedays
      }
    },
    {
      name: 'duration',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'tripTypeId',
      label: 'Trip Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: { options: tripTypes }
    },
    {
      name: 'startingPrice',
      required: true
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'slugName'
    },
    {
      field: 'airlineName'
    },
    {
      field: 'departureDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'departureAirportName'
    },
    {
      field: 'arrivalDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'arrivalAirportName'
    },
    {
      field: 'duration'
    },
    {
      field: 'activeDays',
      headerName: 'Days (S M T W T F S)',
      renderCell: ({ value }) => <div>{formatDays(value)}</div>
    },
    {
      field: 'startingPrice'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.FlightUpdate}>
            <button
              onClick={() => setFlightId(row?.id)}
              disabled={flightId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Flights"
        motherMenu="Airline Wise Page Setup"
        pageContent="Flights"
        isBack
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={flightId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {flightId ? 'Update' : 'Create'} Flight
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-validate"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={createLoading || updateLoading}
                      onFormReset={() => {
                        reset();
                        setFlightId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!flightId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper permissionCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Flights List</h4>
                <TableSearchBar placeholderText="Slug or Airline" />
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allFlights?.data}
                  tableLoading={allFlightsLoading}
                />

                <TablePagination
                  totalPages={allFlights?.totalPages}
                  totalRecords={allFlights?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default AirlineWiseFlight;
