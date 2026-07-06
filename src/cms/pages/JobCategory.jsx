import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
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

const CATEGORY_LINK_REGEX = /^[a-z0-9_-]+$/;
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

const JobCategory = () => {
  const [jobCategoryId, setJobCategoryId] = useState(null);
  const [deletingJobCategoryId, setDeletingJobCategoryId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageSize', size);
    queryParams.append('PageNumber', page);
    if (searchParam) queryParams.append('Name', searchParam);

    return queryParams.toString();
  };

  const {
    isLoading: allJobCategoryLoading,
    refetch,
    data: { data: allJobCategory = {} } = {}
  } = useQuery([`/api/JobCategory/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const jobCategoryBaseSchema = yup.object().shape({
    name: yup.string().trim().required('Job Category is required'),
    link: yup
      .string()
      .trim()
      .required('Category Slug is required')
      .matches(
        CATEGORY_LINK_REGEX,
        'Category Slug must be URL-friendly (lowercase, numbers, hyphens, underscores)'
      ),
    isActive: yup.boolean().notRequired()
  });

  const jobCategoryCreateSchema = jobCategoryBaseSchema.shape({
    imagePathName: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Image is required')
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, svg, webp) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().required('Image is required');
    })
  });

  const jobCategoryUpdateSchema = jobCategoryBaseSchema.shape({
    imagePathName: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Image is required')
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, svg, webp) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().required('Image is required');
    })
  });

  const { refetch: jobCategoryRefetch } = useQuery(
    [`/api/JobCategory/Get/${jobCategoryId}`],
    {
      enabled: !!jobCategoryId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setJobCategoryId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: jobCategoryAddMutate, isLoading: jobCategoryLoading } =
    useCmsCreate({
      endpoint: '/api/JobCategory/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  const {
    mutate: jobCategoryUpdateMutate,
    isLoading: jobCategoryUpdateLoading
  } = useCmsUpdate({
    endpoint: '/api/JobCategory/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setJobCategoryId(null);
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/JobCategory/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (jobCategoryId === deletingJobCategoryId) {
        reset();
        setJobCategoryId(null);
      }
    },
    onSettled: () => {
      setDeletingJobCategoryId(null);
    }
  });

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      jobCategoryId ? jobCategoryUpdateSchema : jobCategoryCreateSchema
    ),
    defaultValues: {
      isActive: true,
      imagePathName: undefined
    }
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      imagePathName:
        typeof data.imagePathName === 'object' ? data.imagePathName : null
    };

    if (jobCategoryId) {
      payload.id = jobCategoryId;
      jobCategoryUpdateMutate(payload);
    } else {
      jobCategoryAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setJobCategoryId(data?.id);
    setValue('name', data?.name);
    setValue('link', data?.link);
    setValue(
      'imagePathName',
      data?.imagePathNameURL || data?.imageUrl || data?.imagePathName
    );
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
      setDeletingJobCategoryId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Job Category',
      required: true
    },
    {
      name: 'link',
      label: 'Category Slug',
      required: true,
      inputProps: {
        placeholder: 'example-category-slug'
      }
    },
    {
      name: 'imagePathName',
      label: 'Upload Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: 'Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB'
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
      headerName: 'Job Category'
    },
    {
      field: 'link',
      headerName: 'Category Slug'
    },
    {
      field: 'imagePathNameURL',
      headerName: 'Image',
      renderCell: ({ row }) => {
        const imageSource = row?.imageUrl || row?.imagePathName;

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
              onClick={() => setJobCategoryId(row?.id)}
              disabled={jobCategoryId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingJobCategoryId === row?.id ? (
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
        activeMenu="Job Category"
        motherMenu="CMS"
        pageContent="Job Category"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {jobCategoryId ? 'Update' : 'Create'} Job Category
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
                        reset();
                        setJobCategoryId(null);
                      }}
                      onUpdateReset={() => jobCategoryRefetch()}
                      isUpdating={jobCategoryId}
                      isLoading={jobCategoryLoading || jobCategoryUpdateLoading}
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
                <h4 className="card-title">Job Category List</h4>
                <TableSearchBar placeholderText="Search by Job Category" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allJobCategory?.data}
                  columns={columns}
                  tableLoading={allJobCategoryLoading}
                />
                <TablePagination
                  totalPages={allJobCategory?.totalPages}
                  totalRecords={allJobCategory?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default JobCategory;
