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
import { BaggageTypeOptions } from '../constants/enumOptions';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const BaggageRule = () => {
  const inputFormRef = useRef(null);
  const [baggageRuleId, setBaggageRuleId] = useState(null);
  const [deletingBaggageRuleId, setDeletingBaggageRuleId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    aircraft: '',
    baggageType: null,
    dimensionRule: '',
    isActive: true
  };

  const schema = yup.object().shape({
    aircraft: yup.string().trim().required('Aircraft is required'),
    baggageType: validateNumber().required('Baggage Type is required'),
    dimensionRule: yup.string().trim().required('Dimension Rule is required'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam) queryParams.append('Aircraft', searchParam);

    return queryParams.toString();
  };

  const {
    isLoading: allBaggageRuleLoading,
    refetch,
    data: { data: allBaggageRuleResponse = {} } = {}
  } = useQuery([`/api/BaggageRule/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allBaggageRule = normalizeListData(allBaggageRuleResponse);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: baggageRuleRefetch } = useQuery(
    [`/api/BaggageRule/Get/${baggageRuleId}`],
    {
      enabled: !!baggageRuleId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBaggageRuleId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/BaggageRule/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/BaggageRule/Update',
    onSuccess: () => {
      reset(defaultValues);
      setBaggageRuleId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BaggageRule/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (baggageRuleId === deletingBaggageRuleId) {
        reset(defaultValues);
        setBaggageRuleId(null);
      }
    },
    onSettled: () => {
      setDeletingBaggageRuleId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      aircraft: data?.aircraft,
      baggageType: Number(data?.baggageType),
      dimensionRule: data?.dimensionRule,
      isActive: data?.isActive ?? true
    };

    if (baggageRuleId) {
      updateMutate({ ...payload, id: baggageRuleId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setBaggageRuleId(data?.id);
    setValue('aircraft', data?.aircraft || '');
    setValue('baggageType', data?.baggageType ?? null);
    setValue('dimensionRule', data?.dimensionRule || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('aircraft');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBaggageRuleId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'aircraft',
      label: 'Aircraft',
      required: true
    },
    {
      name: 'baggageType',
      label: 'Baggage Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: BaggageTypeOptions
      }
    },
    {
      name: 'dimensionRule',
      label: 'Dimension Rule',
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
      field: 'aircraft',
      headerName: 'Aircraft'
    },
    {
      field: 'baggageType',
      headerName: 'Baggage Type',
      renderCell: ({ value }) =>
        BaggageTypeOptions.find((item) => item.id === value)?.name || 'N/A'
    },
    {
      field: 'dimensionRule',
      headerName: 'Dimension Rule',
      renderCell: ({ value }) => value || 'N/A'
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
              onClick={() => setBaggageRuleId(row?.id)}
              disabled={baggageRuleId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBaggageRuleId === row?.id ? (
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
        activeMenu="Baggage Rule"
        motherMenu="CMS"
        pageContent="Baggage Rule"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {baggageRuleId ? 'Update' : 'Create'} Baggage Rule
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
                        setBaggageRuleId(null);
                      }}
                      onUpdateReset={() => baggageRuleRefetch()}
                      isUpdating={baggageRuleId}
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
                <h4 className="card-title">Baggage Rule List</h4>
                <TableSearchBar placeholderText="Search by aircraft" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBaggageRule}
                  columns={columns}
                  tableLoading={allBaggageRuleLoading}
                />
                <TablePagination
                  totalPages={allBaggageRuleResponse?.totalPages}
                  totalRecords={allBaggageRuleResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BaggageRule;

