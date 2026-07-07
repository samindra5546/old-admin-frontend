import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ClearableSelectFilter from '../../common/components/FilterComponents/ClearableSelectFilter';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import TimePickerController from '../../common/components/FormComponents/TimePickerController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const getMinutesFromTime = (timeValue) => {
  if (!timeValue || typeof timeValue !== 'string') return null;

  const [hours = 0, minutes = 0] = timeValue
    .split(':')
    .map((part) => Number(part || 0));

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  return hours * 60 + minutes;
};

const normalizeRichTextPayload = (content = '') => {
  if (typeof content !== 'string') return '';

  const trimmedContent = content.trim();
  if (!trimmedContent) return '';

  const normalizedHtml = trimmedContent.toLowerCase();
  if (
    normalizedHtml === '<p></p>' ||
    normalizedHtml === '<p><br></p>' ||
    normalizedHtml === '<p>&nbsp;</p>'
  ) {
    return '';
  }

  return trimmedContent;
};

const emptyScheduleRow = {
  id: 0,
  flightNumber: '',
  busTime: null,
  flightTime: null
};

const dedicatedBusServiceSchema = yup.object().shape({
  cityId: validateNumber().required('City is required'),
  departCity: yup
    .string()
    .trim()
    .required('Depart City is required')
    .max(200, 'Depart City should be less than 200 characters'),
  returnCity: yup
    .string()
    .trim()
    .required('Return City is required')
    .max(200, 'Return City should be less than 200 characters'),
  description: yup.string().trim().nullable(),
  isActive: yup.boolean().notRequired(),
  schedules: yup
    .array()
    .of(
      yup.object().shape({
        id: yup.number().nullable().notRequired(),
        flightNumber: yup.string().trim().required('Flight Number is required'),
        busTime: yup.string().trim().required('Bus Time is required'),
        flightTime: yup
          .string()
          .trim()
          .required('Flight Time is required')
          .test(
            'flight-time-after-bus-time',
            'Flight Time must be greater than or equal to Bus Time',
            function (value) {
              const busTime = this.parent?.busTime;
              const flightTimeInMinutes = getMinutesFromTime(value);
              const busTimeInMinutes = getMinutesFromTime(busTime);

              return flightTimeInMinutes >= busTimeInMinutes;
            }
          )
      })
    )
    .test(
      'unique-flight-number',
      'Flight Number must be unique',
      (schedules = []) => {
        const flightNumbers = schedules
          .map((item) => (item?.flightNumber || '').trim().toLowerCase())
          .filter(Boolean);

        return new Set(flightNumbers).size === flightNumbers.length;
      }
    )
});

const DedicatedBusService = () => {
  const inputFormRef = useRef(null);
  const [dedicatedBusServiceId, setDedicatedBusServiceId] = useState(null);
  const [deletingDedicatedBusServiceId, setDeletingDedicatedBusServiceId] =
    useState(null);
  const [filterCityId, setFilterCityId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    cityId: null,
    departCity: '',
    returnCity: '',
    description: '',
    isActive: true,
    schedules: [{ ...emptyScheduleRow }]
  };

  const {
    handleSubmit,
    setValue,
    reset,
    setFocus,
    control,
    watch,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(dedicatedBusServiceSchema),
    defaultValues
  });

  const {
    fields: scheduleFields,
    append,
    remove
  } = useFieldArray({
    control,
    name: 'schedules',
    keyName: 'fieldId'
  });

  const scheduleRows = watch('schedules', scheduleFields);

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam) queryParams.append('SearchText', searchParam);
    if (filterCityId) queryParams.append('CityId', filterCityId);

    return queryParams.toString();
  };

  const {
    isLoading: allDedicatedBusServiceLoading,
    refetch,
    data: { data: allDedicatedBusService = {} } = {}
  } = useQuery([`/api/DedicatedBusService/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { data: { data: allCities = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);

  const { refetch: dedicatedBusServiceRefetch } = useQuery(
    [`/api/DedicatedBusService/Get/${dedicatedBusServiceId}`],
    {
      enabled: !!dedicatedBusServiceId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setDedicatedBusServiceId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/DedicatedBusService/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/DedicatedBusService/Update',
    onSuccess: () => {
      reset(defaultValues);
      setDedicatedBusServiceId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/DedicatedBusService/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (dedicatedBusServiceId === deletingDedicatedBusServiceId) {
        reset(defaultValues);
        setDedicatedBusServiceId(null);
      }
    },
    onSettled: () => {
      setDeletingDedicatedBusServiceId(null);
    }
  });

  const { isLoading: deleteScheduleLoading } = useCmsDelete({
    endpoint: '/api/DedicatedBusService/ScheduleDelete',
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const setFormValue = (data = {}) => {
    setDedicatedBusServiceId(data?.id);
    clearErrors();

    setValue('cityId', data?.cityId || null);
    setValue('departCity', data?.departCity || data?.departCityName || '');
    setValue('returnCity', data?.returnCity || data?.returnCityName || '');
    setValue('description', normalizeRichTextPayload(data?.description));
    setValue('isActive', data?.isActive ?? true);
    setValue(
      'schedules',
      data?.schedules?.length
        ? data.schedules.map((item) => ({
            id: item?.id || 0,
            flightNumber: item?.flightNumber || '',
            busTime: item?.busTime || null,
            flightTime: item?.flightTime || null
          }))
        : []
    );

    setFocus('cityId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const onSubmit = (data) => {
    const payload = {
      cityId: data?.cityId,
      departCity: data?.departCity?.trim(),
      returnCity: data?.returnCity?.trim(),
      description: normalizeRichTextPayload(data?.description),
      schedules: (data?.schedules || []).map((schedule) => ({
        flightNumber: schedule?.flightNumber,
        busTime: schedule?.busTime,
        flightTime: schedule?.flightTime
      }))
    };

    if (dedicatedBusServiceId) {
      updateMutate({
        ...payload,
        id: dedicatedBusServiceId,
        isActive: data?.isActive ?? true,
        schedules: (data?.schedules || []).map((schedule) => ({
          id: schedule?.id || 0,
          flightNumber: schedule?.flightNumber,
          busTime: schedule?.busTime,
          flightTime: schedule?.flightTime
        }))
      });
      return;
    }

    addMutate(payload);
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingDedicatedBusServiceId(id);
      deleteMutate(id);
    }
  };

  const handleScheduleRowDelete = async (index) => {
    const row = scheduleRows?.[index];

    if (row?.id) {
      const result = await deleteConfirmation();
      if (!result.isConfirmed) return;
    }

    remove(index);
  };

  const formInputs = [
    {
      name: 'cityId',
      label: 'City',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCities
      }
    },
    {
      name: 'departCity',
      label: 'Depart City',
      required: true,
      inputProps: {
        type: 'text',
        max: 200
      }
    },
    {
      name: 'returnCity',
      label: 'Return City',
      required: true,
      inputProps: {
        type: 'text',
        max: 200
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

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'cityName',
      headerName: 'City',
      renderCell: ({ row, value }) => value || row?.city || row?.cityId || 'N/A'
    },
    {
      field: 'departCity',
      headerName: 'Depart City',
      renderCell: ({ row, value }) =>
        row?.departCityName || row?.departRoute || value || 'N/A'
    },
    {
      field: 'returnCity',
      headerName: 'Return City',
      renderCell: ({ row, value }) =>
        row?.returnCityName || row?.returnRoute || value || 'N/A'
    },
    {
      field: 'flightNumber',
      headerName: 'Flight Number',
      renderCell: ({ row }) =>
        row?.schedules?.map((item) => item?.flightNumber)?.join(', ') || 'N/A'
    },
    {
      field: 'busTime',
      headerName: 'Bus Time',
      renderCell: ({ row }) =>
        row?.schedules?.map((item) => item?.busTime)?.join(', ') || 'N/A'
    },
    {
      field: 'flightTime',
      headerName: 'Flight Time',
      renderCell: ({ row }) =>
        row?.schedules?.map((item) => item?.flightTime)?.join(', ') || 'N/A'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setDedicatedBusServiceId(row?.id)}
              disabled={dedicatedBusServiceId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingDedicatedBusServiceId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  handleDelete(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Dedicated Bus Service"
        motherMenu="CMS"
        pageContent="Dedicated Bus Service"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {dedicatedBusServiceId ? 'Update' : 'Create'} Dedicated Bus
                  Service
                </h4>
              </div>

              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="form-group mb-3 row col-xl-12">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel label="Note" inputName="description" />
                      </div>
                      <div className="col-lg-10">
                        <RichTextEditorController
                          control={control}
                          name="description"
                          minHeight={220}
                        />
                      </div>
                    </div>

                    <Table className="form-table">
                      <thead>
                        <tr>
                          <th className="w-25">Flight Number</th>
                          <th className="w-25">Bus Time</th>
                          <th className="w-25">Flight Time</th>
                          <th className="w-15">
                            <button
                              type="button"
                              className="btn btn-success"
                              onClick={() => append({ ...emptyScheduleRow })}>
                              + Add
                            </button>
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {scheduleRows?.map((field, index) => (
                          <tr key={field?.fieldId || field?.id || index}>
                            <td className="align-top">
                              <TextInputController
                                control={control}
                                defaultValue=""
                                name={`schedules.${index}.flightNumber`}
                              />
                            </td>
                            <td className="align-top">
                              <TimePickerController
                                control={control}
                                defaultValue={null}
                                name={`schedules.${index}.busTime`}
                                isSecond={false}
                              />
                            </td>
                            <td className="align-top">
                              <TimePickerController
                                control={control}
                                defaultValue={null}
                                name={`schedules.${index}.flightTime`}
                                isSecond={false}
                              />
                            </td>
                            <td className="text-center align-top">
                              <button
                                type="button"
                                className="btn btn-danger"
                                disabled={deleteScheduleLoading}
                                onClick={() => handleScheduleRowDelete(index)}>
                                <i className="fa fa-trash"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>

                    {!!errors?.schedules?.message && (
                      <p className="text-danger mb-4 mx-2">
                        {errors?.schedules?.message}
                      </p>
                    )}

                    <SimpleFormActions
                      isNoColumn
                      onFormReset={() => {
                        reset(defaultValues);
                        setDedicatedBusServiceId(null);
                      }}
                      onUpdateReset={() => dedicatedBusServiceRefetch()}
                      isUpdating={dedicatedBusServiceId}
                      isLoading={addLoading || updateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Dedicated Bus Service List</h4>
                <div className="d-flex gap-2 align-items-center flex-wrap">
                  <ClearableSelectFilter
                    options={allCities}
                    value={filterCityId}
                    placeholder="City"
                    onChange={setFilterCityId}
                  />
                  <TableSearchBar placeholderText="Search by Flight Number, City" />
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  data={allDedicatedBusService?.data}
                  columns={columns}
                  tableLoading={allDedicatedBusServiceLoading}
                />
                <TablePagination
                  totalPages={allDedicatedBusService?.totalPages}
                  totalRecords={allDedicatedBusService?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default DedicatedBusService;
