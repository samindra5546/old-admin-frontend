import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ClearableSelectFilter from '../../common/components/FilterComponents/ClearableSelectFilter';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const IMAGE_MAX_SIZE = 2 * 1024 * 1024;
const IMAGE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/webp'
];

const isValidImageType = (value) => {
  if (!value || typeof value === 'string') return true;
  return IMAGE_ALLOWED_TYPES.includes(value?.type);
};

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const BenefitItem = () => {
  const inputFormRef = useRef(null);
  const [benefitItemId, setBenefitItemId] = useState(null);
  const [deletingBenefitItemId, setDeletingBenefitItemId] = useState(null);
  const [filterCategoryId, setFilterCategoryId] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    benefitItemCategoryId: null,
    brand: '',
    discount: null,
    logoPath: undefined
  };

  const baseSchema = yup.object().shape({
    benefitItemCategoryId: validateNumber().required(
      'Benefit Item Category is required'
    ),
    brand: yup
      .string()
      .trim()
      .required('Brand is required')
      .max(200, 'Brand should be less than 200 characters'),
    discount: validateNumber()
      .required('Discount is required')
      .min(0, 'Discount cannot be negative')
  });

  const createSchema = baseSchema.shape({
    logoPath: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Logo is required')
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().required('Logo is required');
    })
  });

  const updateSchema = baseSchema.shape({
    logoPath: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Logo is required')
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().required('Logo is required');
    })
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (filterCategoryId)
      queryParams.append('BenefitItemCategoryId', filterCategoryId);

    return queryParams.toString();
  };

  const {
    isLoading: allBenefitItemLoading,
    refetch,
    data: { data: allBenefitItemResponse = {} } = {}
  } = useQuery([`/api/BenefitItem/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allBenefitItem = normalizeListData(allBenefitItemResponse);

  const { data: { data: allBenefitItemCategories = [] } = {} } = useQuery([
    '/api/BenefitItem/DropdownForBenefitItemCategories'
  ]);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(benefitItemId ? updateSchema : createSchema),
    defaultValues
  });

  const { refetch: singleBenefitItemRefetch } = useQuery(
    [`/api/BenefitItem/Get/${benefitItemId}`],
    {
      enabled: !!benefitItemId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBenefitItemId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/BenefitItem/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/BenefitItem/Update',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      setBenefitItemId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BenefitItem/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (benefitItemId === deletingBenefitItemId) {
        reset(defaultValues);
        setBenefitItemId(null);
      }
    },
    onSettled: () => {
      setDeletingBenefitItemId(null);
    }
  });

  const onSubmit = (data) => {
    const selectedCategory = allBenefitItemCategories.find(
      (item) => Number(item?.id) === Number(data?.benefitItemCategoryId)
    );

    const payload = {
      benefitItemCategoryId: Number(data?.benefitItemCategoryId),
      benefitItemCategoryTitle:
        selectedCategory?.title || selectedCategory?.name || '',
      brand: data?.brand?.trim(),
      discount: Number(data?.discount),
      logoPath: typeof data?.logoPath === 'object' ? data?.logoPath : null
    };

    if (benefitItemId) {
      updateMutate({ ...payload, id: benefitItemId });
      return;
    }
    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setBenefitItemId(data?.id);
    setValue('benefitItemCategoryId', data?.benefitItemCategoryId ?? null);
    setValue('brand', data?.brand || data?.title || '');
    setValue('discount', data?.discount ?? null);
    setValue('logoPath', data?.logoPathUrl || data?.logoUrl || data?.logoPath);

    setFocus('benefitItemCategoryId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBenefitItemId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'benefitItemCategoryId',
      label: 'Benefit Item Category',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allBenefitItemCategories
      }
    },
    {
      name: 'brand',
      label: 'Brand',
      required: true
    },
    {
      name: 'discount',
      label: 'Discount',
      required: true,
      inputProps: {
        type: 'number',
        min: 0,
        step: '0.01'
      }
    },
    {
      name: 'logoPath',
      label: 'Logo',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: 'Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB'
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
      field: 'benefitItemCategoryTitle',
      headerName: 'Category',
      renderCell: ({ row }) =>
        row?.benefitItemCategoryTitle || row?.benefitItemCategoryName || 'N/A'
    },
    {
      field: 'brand',
      headerName: 'Brand',
      renderCell: ({ row }) => row?.brand || row?.title || 'N/A'
    },
    {
      field: 'discount',
      headerName: 'Discount',
      renderCell: ({ value }) => (value == null ? 'N/A' : value)
    },
    {
      field: 'logoPathUrl',
      headerName: 'Logo',
      renderCell: ({ row }) => {
        const imageSource = row?.logoPathUrl || row?.logoUrl || row?.logoPath;

        return imageSource ? (
          <img
            src={imageSource}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setBenefitItemId(row?.id)}
              disabled={benefitItemId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBenefitItemId === row?.id ? (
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
        activeMenu="Benefit Item"
        motherMenu="CMS"
        pageContent="Benefit Item"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {benefitItemId ? 'Update' : 'Create'} Benefit Item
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
                        setBenefitItemId(null);
                      }}
                      onUpdateReset={() => singleBenefitItemRefetch()}
                      isUpdating={benefitItemId}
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
                <h4 className="card-title">Benefit Item List</h4>
                <ClearableSelectFilter
                  options={allBenefitItemCategories}
                  value={filterCategoryId}
                  placeholder="Filter by Category"
                  onChange={setFilterCategoryId}
                />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBenefitItem}
                  columns={columns}
                  tableLoading={allBenefitItemLoading}
                />
                <TablePagination
                  totalPages={allBenefitItemResponse?.totalPages}
                  totalRecords={allBenefitItemResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BenefitItem;

