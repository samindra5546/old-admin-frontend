import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ClearableSelectFilter from '../../common/components/FilterComponents/ClearableSelectFilter';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import { SegmentTypeOptions } from '../constants/enumOptions';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const CheckInCounter = () => {
  const inputFormRef = useRef(null);
  const [checkInCounterId, setCheckInCounterId] = useState(null);
  const [deletingCheckInCounterId, setDeletingCheckInCounterId] =
    useState(null);
  const [filterFlightType, setFilterFlightType] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    flightType: null,
    open: '',
    close: '',
    isActive: true
  };

  const schema = yup.object().shape({
    flightType: validateNumber().required('Flight Type is required'),
    open: yup.string().trim().required('Open is required'),
    close: yup.string().trim().required('Close is required'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (filterFlightType) queryParams.append('FlightType', filterFlightType);

    return queryParams.toString();
  };

  const {
    isLoading: allCheckInCounterLoading,
    refetch,
    data: { data: allCheckInCounterResponse = {} } = {}
  } = useQuery([`/api/CheckInCounter/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allCheckInCounter = normalizeListData(allCheckInCounterResponse);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: checkInCounterRefetch } = useQuery(
    [`/api/CheckInCounter/Get/${checkInCounterId}`],
    {
      enabled: !!checkInCounterId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setCheckInCounterId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/CheckInCounter/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/CheckInCounter/Update',
    onSuccess: () => {
      reset(defaultValues);
      setCheckInCounterId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/CheckInCounter/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (checkInCounterId === deletingCheckInCounterId) {
        reset(defaultValues);
        setCheckInCounterId(null);
      }
    },
    onSettled: () => {
      setDeletingCheckInCounterId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      flightType: Number(data?.flightType),
      open: data?.open,
      close: data?.close,
      isActive: data?.isActive ?? true
    };

    if (checkInCounterId) {
      updateMutate({ ...payload, id: checkInCounterId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setCheckInCounterId(data?.id);
    setValue('flightType', data?.flightType ?? null);
    setValue('open', data?.open || '');
    setValue('close', data?.close || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('flightType');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingCheckInCounterId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'flightType',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: SegmentTypeOptions
      }
    },
    {
      name: 'open',
      label: 'Open',
      required: true
    },
    {
      name: 'close',
      label: 'Close',
      required: true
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
      field: 'flightType',
      headerName: 'Flight Type',
      renderCell: ({ value }) =>
        SegmentTypeOptions.find((item) => item.id === value)?.name || 'N/A'
    },
    {
      field: 'open',
      headerName: 'Open'
    },
    {
      field: 'close',
      headerName: 'Close'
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
              onClick={() => setCheckInCounterId(row?.id)}
              disabled={checkInCounterId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingCheckInCounterId === row?.id ? (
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
        activeMenu="Check-in Counter"
        motherMenu="CMS"
        pageContent="Check-in Counter"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {checkInCounterId ? 'Update' : 'Create'} Check-in Counter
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

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setCheckInCounterId(null);
                      }}
                      onUpdateReset={() => checkInCounterRefetch()}
                      isUpdating={checkInCounterId}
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
                <h4 className="card-title">Check-in Counter List</h4>
                <ClearableSelectFilter
                  options={SegmentTypeOptions}
                  value={filterFlightType}
                  placeholder="Filter by Flight Type"
                  onChange={setFilterFlightType}
                />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allCheckInCounter}
                  columns={columns}
                  tableLoading={allCheckInCounterLoading}
                />
                <TablePagination
                  totalPages={allCheckInCounterResponse?.totalPages}
                  totalRecords={allCheckInCounterResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default CheckInCounter;

