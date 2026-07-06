import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInput from '../../common/components/CustomInputComponents/ReactSelectInput';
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

const BRAND_ASSET_TYPE_ICON_OPTIONS = [
  { id: 1, name: 'Aircraft', icon: 'fa-solid fa-plane' },
  { id: 2, name: 'Guideline', icon: 'fa-solid fa-book' },
  { id: 3, name: 'Logo', icon: 'fa-solid fa-image' }
];

const BrandAssetType = () => {
  const [brandAssetTypeId, setBrandAssetTypeId] = useState(null);
  const [deletingBrandAssetTypeId, setDeletingBrandAssetTypeId] =
    useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageSize', size);
    queryParams.append('PageNumber', page);

    if (searchParam?.trim()) {
      queryParams.append('Name', searchParam.trim());
    }

    return queryParams.toString();
  };

  const {
    isLoading: allBrandAssetTypeLoading,
    refetch,
    data: { data: allBrandAssetType = {} } = {}
  } = useQuery([`/api/BrandAssetType/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const brandAssetTypeValidationList = allBrandAssetType?.data ?? [];

  const brandAssetTypeSchema = useMemo(
    () =>
      yup.object().shape({
        name: yup
          .string()
          .trim()
          .required('Brand Asset Type Name is required')
          .max(200, 'Brand Asset Type Name should be less than 200 characters')
          .test(
            'unique-brand-asset-type-name',
            'Brand Asset Type Name already exists',
            (value) => {
              if (!value?.trim()) return true;

              return !brandAssetTypeValidationList.some(
                (item) =>
                  item?.id !== brandAssetTypeId &&
                  item?.name?.trim()?.toLowerCase() ===
                    value.trim().toLowerCase()
              );
            }
          ),
        icon: yup
          .number()
          .typeError('Icon is required')
          .required('Icon is required'),
        isActive: yup.boolean().notRequired()
      }),
    [brandAssetTypeValidationList, brandAssetTypeId]
  );

  const { refetch: brandAssetTypeRefetch } = useQuery(
    [`/api/BrandAssetType/Get/${brandAssetTypeId}`],
    {
      enabled: !!brandAssetTypeId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBrandAssetTypeId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: brandAssetTypeAddMutate, isLoading: brandAssetTypeLoading } =
    useCmsCreate({
      endpoint: '/api/BrandAssetType/Add',
      onSuccess: () => {
        reset({ isActive: true, icon: null });
        refetch();
      }
    });

  const {
    mutate: brandAssetTypeUpdateMutate,
    isLoading: brandAssetTypeUpdateLoading
  } = useCmsUpdate({
    endpoint: '/api/BrandAssetType/Update',
    onSuccess: () => {
      refetch();
      reset({ isActive: true, icon: null });
      setBrandAssetTypeId(null);
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BrandAssetType/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (brandAssetTypeId === deletingBrandAssetTypeId) {
        reset({ isActive: true, icon: null });
        setBrandAssetTypeId(null);
      }
    },
    onSettled: () => {
      setDeletingBrandAssetTypeId(null);
    }
  });

  const { handleSubmit, setValue, reset, setFocus, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(brandAssetTypeSchema),
      defaultValues: {
        icon: null,
        isActive: true
      }
    });

  const onSubmit = (data) => {
    const payload = { ...data };

    if (brandAssetTypeId) {
      payload.id = brandAssetTypeId;
      brandAssetTypeUpdateMutate(payload);
    } else {
      brandAssetTypeAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setBrandAssetTypeId(data?.id);
    clearErrors();
    setValue('name', data?.name);
    setValue('icon', data?.icon);
    setValue('isActive', data?.isActive);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const deleteHandler = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBrandAssetTypeId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Brand Asset Type Name',
      required: true
    },
    {
      name: 'icon',
      label: 'Select Icon',
      required: true,
      controller: BrandAssetTypeIconSelectController,
      inputProps: {
        options: BRAND_ASSET_TYPE_ICON_OPTIONS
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
      field: 'name',
      headerName: 'Brand Asset Type'
    },
    {
      field: 'iconName',
      headerName: 'Icon',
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
              onClick={() => setBrandAssetTypeId(row?.id)}
              disabled={brandAssetTypeId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBrandAssetTypeId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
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
        activeMenu="Brand Asset Type"
        motherMenu="CMS"
        pageContent="Brand Asset Type"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {brandAssetTypeId ? 'Update' : 'Create'} Brand Asset Type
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
                        reset({ isActive: true, icon: null });
                        setBrandAssetTypeId(null);
                      }}
                      onUpdateReset={() => brandAssetTypeRefetch()}
                      isUpdating={brandAssetTypeId}
                      isNoColumn
                      isLoading={
                        brandAssetTypeLoading || brandAssetTypeUpdateLoading
                      }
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
              <div className="card-header d-flex justify-content-between flex-wrap gap-3 align-items-center">
                <h4 className="card-title">Brand Asset Type List</h4>

                <div className="d-flex flex-wrap gap-2 align-items-center justify-content-end">
                  <TableSearchBar placeholderText="Search by Brand Asset Type" />
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBrandAssetType?.data}
                  columns={columns}
                  tableLoading={allBrandAssetTypeLoading}
                />
                <TablePagination
                  totalPages={allBrandAssetType?.totalPages}
                  totalRecords={allBrandAssetType?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

const BrandAssetTypeIconSelectController = ({
  control = {},
  name = '',
  options = [],
  defaultValue = null,
  readOnly = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <>
          <ReactSelectInput
            id={`input-${name}`}
            options={options}
            onChange={onChange}
            value={value}
            readOnly={readOnly}
          />
          {!!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </>
      )}
    />
  );
};

export default BrandAssetType;

