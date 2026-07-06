import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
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
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const RouteFeeSetup = () => {
  const inputFormRef = useRef(null);
  const [routeFeeSetupId, setRouteFeeSetupId] = useState(null);
  const [deletingRouteFeeSetupId, setDeletingRouteFeeSetupId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    departureAirportId: null,
    arrivalAirportId: null,
    routeFee: null,
    isActive: true
  };

  const schema = yup.object().shape({
    departureAirportId: validateNumber().required(
      'Departure Airport is required'
    ),
    arrivalAirportId: validateNumber()
      .required('Arrival Airport is required')
      .test(
        'unique-airport-pair',
        'Arrival Airport must be different from Departure Airport',
        function (value) {
          const departureAirportId = this.parent?.departureAirportId;
          if (departureAirportId == null || value == null) return true;
          return Number(departureAirportId) !== Number(value);
        }
      ),
    routeFee: validateNumber()
      .required('Route Fee is required')
      .min(0, 'Route Fee cannot be negative'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('SearchText', searchParam);

    return queryParams.toString();
  };

  const {
    isLoading: allRouteFeeSetupLoading,
    refetch,
    data: { data: allRouteFeeSetup = {} } = {}
  } = useQuery([`/api/RouteFeeSetup/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { data: { data: allAirports = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: singleRouteFeeSetupRefetch } = useQuery(
    [`/api/RouteFeeSetup/Get/${routeFeeSetupId}`],
    {
      enabled: !!routeFeeSetupId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setRouteFeeSetupId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/RouteFeeSetup/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/RouteFeeSetup/Update',
    onSuccess: () => {
      reset(defaultValues);
      setRouteFeeSetupId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/RouteFeeSetup/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (routeFeeSetupId === deletingRouteFeeSetupId) {
        reset(defaultValues);
        setRouteFeeSetupId(null);
      }
    },
    onSettled: () => {
      setDeletingRouteFeeSetupId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      departureAirportId: Number(data?.departureAirportId),
      arrivalAirportId: Number(data?.arrivalAirportId),
      fee: Number(data?.routeFee),
      isActive: data?.isActive ?? true
    };

    if (routeFeeSetupId) {
      updateMutate({ ...payload, id: routeFeeSetupId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setRouteFeeSetupId(data?.id);
    setValue('departureAirportId', data?.departureAirportId ?? null);
    setValue('arrivalAirportId', data?.arrivalAirportId ?? null);
    setValue('routeFee', data?.routeFee ?? data?.fee ?? null);
    setValue('isActive', data?.isActive ?? true);

    setFocus('departureAirportId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingRouteFeeSetupId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'departureAirportId',
      label: 'Departure Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAirports
      }
    },
    {
      name: 'arrivalAirportId',
      label: 'Arrival Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAirports
      }
    },
    {
      name: 'routeFee',
      label: 'Route Fee',
      required: true,
      inputProps: {
        type: 'number',
        min: 0,
        step: '0.01'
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
      field: 'departureAirportName',
      headerName: 'Departure',
      renderCell: ({ row }) =>
        row?.departureAirportName || row?.departureAirport || 'N/A'
    },
    {
      field: 'arrivalAirportName',
      headerName: 'Arrival',
      renderCell: ({ row }) =>
        row?.arrivalAirportName || row?.arrivalAirport || 'N/A'
    },
    {
      field: 'routeFee',
      headerName: 'Route Fee',
      renderCell: ({ row }) => row?.routeFee ?? row?.fee ?? row?.amount ?? 'N/A'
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
              onClick={() => setRouteFeeSetupId(row?.id)}
              disabled={routeFeeSetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingRouteFeeSetupId === row?.id ? (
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
        activeMenu="Route Fee Setup"
        motherMenu="CMS"
        pageContent="Route Fee Setup"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {routeFeeSetupId ? 'Update' : 'Create'} Route Fee Setup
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
                        setRouteFeeSetupId(null);
                      }}
                      onUpdateReset={() => singleRouteFeeSetupRefetch()}
                      isUpdating={routeFeeSetupId}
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
                <h4 className="card-title">Route Fee Setup List</h4>
                <TableSearchBar placeholderText="Search by Departure or Arrival" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allRouteFeeSetup?.data}
                  columns={columns}
                  tableLoading={allRouteFeeSetupLoading}
                />
                <TablePagination
                  totalPages={allRouteFeeSetup?.totalPages}
                  totalRecords={allRouteFeeSetup?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default RouteFeeSetup;

