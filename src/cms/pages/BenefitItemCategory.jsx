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
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const BenefitItemCategory = () => {
  const inputFormRef = useRef(null);
  const [benefitItemCategoryId, setBenefitItemCategoryId] = useState(null);
  const [deletingBenefitItemCategoryId, setDeletingBenefitItemCategoryId] =
    useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    title: '',
    isActive: true
  };

  const schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Title is required')
      .max(200, 'Title should be less than 200 characters'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('Title', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allBenefitItemCategoryLoading,
    refetch,
    data: { data: allBenefitItemCategory = {} } = {}
  } = useQuery([`/api/BenefitItemCategory/GetAll?${getQueryString()}`], {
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

  const { refetch: singleBenefitItemCategoryRefetch } = useQuery(
    [`/api/BenefitItemCategory/Get/${benefitItemCategoryId}`],
    {
      enabled: !!benefitItemCategoryId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBenefitItemCategoryId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/BenefitItemCategory/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/BenefitItemCategory/Update',
    onSuccess: () => {
      reset(defaultValues);
      setBenefitItemCategoryId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BenefitItemCategory/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (benefitItemCategoryId === deletingBenefitItemCategoryId) {
        reset(defaultValues);
        setBenefitItemCategoryId(null);
      }
    },
    onSettled: () => {
      setDeletingBenefitItemCategoryId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      title: data?.title?.trim(),
      isActive: data?.isActive ?? true
    };

    if (benefitItemCategoryId) {
      updateMutate({ ...payload, id: benefitItemCategoryId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setBenefitItemCategoryId(data?.id);
    setValue('title', data?.title || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('title');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBenefitItemCategoryId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'title',
      label: 'Title',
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
      field: 'title',
      headerName: 'Title',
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
              onClick={() => setBenefitItemCategoryId(row?.id)}
              disabled={benefitItemCategoryId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBenefitItemCategoryId === row?.id ? (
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
        activeMenu="Benefit Item Category"
        motherMenu="CMS"
        pageContent="Benefit Item Category"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {benefitItemCategoryId ? 'Update' : 'Create'} Benefit Item
                  Category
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
                        setBenefitItemCategoryId(null);
                      }}
                      onUpdateReset={() => singleBenefitItemCategoryRefetch()}
                      isUpdating={benefitItemCategoryId}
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
                <h4 className="card-title">Benefit Item Category List</h4>
                <TableSearchBar placeholderText="Search by title" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBenefitItemCategory?.data}
                  columns={columns}
                  tableLoading={allBenefitItemCategoryLoading}
                />
                <TablePagination
                  totalPages={allBenefitItemCategory?.totalPages}
                  totalRecords={allBenefitItemCategory?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BenefitItemCategory;

