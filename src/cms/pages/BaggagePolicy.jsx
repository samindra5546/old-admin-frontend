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
import {
  PassengerTypeOptions,
  SegmentTypeOptions
} from '../constants/enumOptions';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const BaggagePolicy = () => {
  const inputFormRef = useRef(null);
  const [baggagePolicyId, setBaggagePolicyId] = useState(null);
  const [deletingBaggagePolicyId, setDeletingBaggagePolicyId] = useState(null);
  const [filterSegmentType, setFilterSegmentType] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    segmentType: null,
    passengerType: null,
    checkedBaggage: '',
    carryOnBaggage: '',
    excessBaggage: '',
    isActive: true
  };

  const schema = yup.object().shape({
    segmentType: validateNumber().required('Segment Type is required'),
    passengerType: validateNumber().required('Passenger Type is required'),
    checkedBaggage: yup.string().trim().notRequired(),
    carryOnBaggage: yup.string().trim().notRequired(),
    excessBaggage: yup.string().trim().notRequired(),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (filterSegmentType) queryParams.append('SegmentType', filterSegmentType);

    return queryParams.toString();
  };

  const {
    isLoading: allBaggagePolicyLoading,
    refetch,
    data: { data: allBaggagePolicyResponse = {} } = {}
  } = useQuery([`/api/BaggagePolicy/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allBaggagePolicy = normalizeListData(allBaggagePolicyResponse);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: baggagePolicyRefetch } = useQuery(
    [`/api/BaggagePolicy/Get/${baggagePolicyId}`],
    {
      enabled: !!baggagePolicyId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBaggagePolicyId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/BaggagePolicy/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/BaggagePolicy/Update',
    onSuccess: () => {
      reset(defaultValues);
      setBaggagePolicyId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BaggagePolicy/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (baggagePolicyId === deletingBaggagePolicyId) {
        reset(defaultValues);
        setBaggagePolicyId(null);
      }
    },
    onSettled: () => {
      setDeletingBaggagePolicyId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      segmentType: Number(data?.segmentType),
      passengerType: Number(data?.passengerType),
      checkedBaggage: data?.checkedBaggage || '',
      carryOnBaggage: data?.carryOnBaggage || '',
      excessBaggage: data?.excessBaggage || '',
      isActive: data?.isActive ?? true
    };

    if (baggagePolicyId) {
      updateMutate({ ...payload, id: baggagePolicyId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setBaggagePolicyId(data?.id);
    setValue('segmentType', data?.segmentType ?? null);
    setValue('passengerType', data?.passengerType ?? null);
    setValue('checkedBaggage', data?.checkedBaggage || '');
    setValue('carryOnBaggage', data?.carryOnBaggage || '');
    setValue('excessBaggage', data?.excessBaggage || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('segmentType');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBaggagePolicyId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'segmentType',
      label: 'Segment Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: SegmentTypeOptions
      }
    },
    {
      name: 'passengerType',
      label: 'Passenger Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: PassengerTypeOptions
      }
    },
    {
      name: 'checkedBaggage',
      label: 'Checked Baggage'
    },
    {
      name: 'carryOnBaggage',
      label: 'Carry-On Baggage'
    },
    {
      name: 'excessBaggage',
      label: 'Excess Baggage'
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
      field: 'segmentType',
      headerName: 'Segment',
      renderCell: ({ value }) =>
        SegmentTypeOptions.find((item) => item.id === value)?.name || 'N/A'
    },
    {
      field: 'passengerType',
      headerName: 'Passenger',
      renderCell: ({ value }) =>
        PassengerTypeOptions.find((item) => item.id === value)?.name || 'N/A'
    },
    {
      field: 'checkedBaggage',
      headerName: 'Checked',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'carryOnBaggage',
      headerName: 'Carry',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'excessBaggage',
      headerName: 'Excess',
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
              onClick={() => setBaggagePolicyId(row?.id)}
              disabled={baggagePolicyId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBaggagePolicyId === row?.id ? (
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
        activeMenu="Baggage Policy"
        motherMenu="CMS"
        pageContent="Baggage Policy"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {baggagePolicyId ? 'Update' : 'Create'} Baggage Policy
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
                        setBaggagePolicyId(null);
                      }}
                      onUpdateReset={() => baggagePolicyRefetch()}
                      isUpdating={baggagePolicyId}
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
                <h4 className="card-title">Baggage Policy List</h4>
                <ClearableSelectFilter
                  options={SegmentTypeOptions}
                  value={filterSegmentType}
                  placeholder="Filter by Segment"
                  onChange={setFilterSegmentType}
                />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBaggagePolicy}
                  columns={columns}
                  tableLoading={allBaggagePolicyLoading}
                />
                <TablePagination
                  totalPages={allBaggagePolicyResponse?.totalPages}
                  totalRecords={allBaggagePolicyResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BaggagePolicy;

