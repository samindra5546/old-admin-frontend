import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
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

const CancellationRatioAdm = () => {
  const inputFormRef = useRef(null);
  const [cancellationRatioAdmId, setCancellationRatioAdmId] = useState(null);
  const [deletingCancellationRatioAdmId, setDeletingCancellationRatioAdmId] =
    useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    matrixLabel: '',
    regionFees: null,
    customDestination: '',
    admFee: null,
    isActive: true
  };

  const schema = yup.object().shape({
    matrixLabel: yup
      .string()
      .trim()
      .required('Matrix Label is required')
      .max(200, 'Matrix Label should be less than 200 characters'),
    regionFees: validateNumber()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' ? null : value
      )
      .min(0, 'Region Fees cannot be negative'),
    customDestination: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'Custom Destination should be less than 200 characters'),
    admFee: validateNumber()
      .required('ADM Fee is required')
      .min(0, 'ADM Fee cannot be negative'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim())
      queryParams.append('SearchText', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allCancellationRatioAdmLoading,
    refetch,
    data: { data: allCancellationRatioAdm = {} } = {}
  } = useQuery([`/api/CancellationRatioAdm/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: singleCancellationRatioAdmRefetch } = useQuery(
    [`/api/CancellationRatioAdm/Get/${cancellationRatioAdmId}`],
    {
      enabled: !!cancellationRatioAdmId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setCancellationRatioAdmId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/CancellationRatioAdm/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/CancellationRatioAdm/Update',
    onSuccess: () => {
      reset(defaultValues);
      setCancellationRatioAdmId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/CancellationRatioAdm/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (cancellationRatioAdmId === deletingCancellationRatioAdmId) {
        reset(defaultValues);
        setCancellationRatioAdmId(null);
      }
    },
    onSettled: () => {
      setDeletingCancellationRatioAdmId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      matrixLabel: data?.matrixLabel?.trim(),
      regionFees:
        data?.regionFees === '' || data?.regionFees == null
          ? null
          : Number(data?.regionFees),
      customDestination: data?.customDestination?.trim() || '',
      admFee: Number(data?.admFee),
      isActive: data?.isActive ?? true
    };

    if (cancellationRatioAdmId) {
      updateMutate({ ...payload, id: cancellationRatioAdmId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setCancellationRatioAdmId(data?.id);
    setValue('matrixLabel', data?.matrixLabel || '');
    setValue('regionFees', data?.regionFees ?? null);
    setValue('customDestination', data?.customDestination || '');
    setValue('admFee', data?.admFee ?? null);
    setValue('isActive', data?.isActive ?? true);

    setFocus('matrixLabel');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingCancellationRatioAdmId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'matrixLabel',
      label: 'Matrix Label',
      required: true
    },
    {
      name: 'regionFees',
      label: 'Region Fees',
      inputProps: {
        type: 'number',
        min: 0,
        step: '0.01'
      }
    },
    {
      name: 'customDestination',
      label: 'Custom Destination'
    },
    {
      name: 'admFee',
      label: 'ADM Fee',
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
      field: 'matrixLabel',
      headerName: 'Matrix Label',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'regionFees',
      headerName: 'Region Fees',
      renderCell: ({ value }) => (value == null ? 'N/A' : value)
    },
    {
      field: 'customDestination',
      headerName: 'Custom Destination',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'admFee',
      headerName: 'ADM Fee',
      renderCell: ({ value }) => (value == null ? 'N/A' : value)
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
              onClick={() => setCancellationRatioAdmId(row?.id)}
              disabled={cancellationRatioAdmId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingCancellationRatioAdmId === row?.id ? (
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
        activeMenu="Cancellation Ratio Adm"
        motherMenu="CMS"
        pageContent="Cancellation Ratio Adm"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {cancellationRatioAdmId ? 'Update' : 'Create'} Cancellation
                  Ratio Adm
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
                        setCancellationRatioAdmId(null);
                      }}
                      onUpdateReset={() => singleCancellationRatioAdmRefetch()}
                      isUpdating={cancellationRatioAdmId}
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
                <h4 className="card-title">Cancellation Ratio Adm List</h4>
                <TableSearchBar placeholderText="Search" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allCancellationRatioAdm?.data}
                  columns={columns}
                  tableLoading={allCancellationRatioAdmLoading}
                />
                <TablePagination
                  totalPages={allCancellationRatioAdm?.totalPages}
                  totalRecords={allCancellationRatioAdm?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default CancellationRatioAdm;

