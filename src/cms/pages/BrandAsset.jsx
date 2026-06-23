import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import PdfViewerModal from '../../common/components/TableComponents/PdfViewerModal';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import CmsFileUploadController from '../components/CmsFileUploadController';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const FILE_MAX_SIZE = 2 * 1024 * 1024;
const FILE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/png',
  'image/svg+xml',
  'image/webp',
  'application/pdf'
];
const FILE_TYPE_OPTIONS = [
  { id: 1, name: 'Image' },
  { id: 2, name: 'Pdf' },
  { id: 3, name: 'Video' }
];

const isValidFileType = (value) => {
  if (!value || typeof value === 'string') return true;
  const selectedFile = Array.isArray(value) ? value?.[0] : value;
  if (!selectedFile) return true;
  return FILE_ALLOWED_TYPES.includes(selectedFile?.type);
};

const isValidFileSize = (value) => {
  if (!value || typeof value === 'string') return true;
  const selectedFile = Array.isArray(value) ? value?.[0] : value;
  if (!selectedFile) return true;
  return selectedFile?.size <= FILE_MAX_SIZE;
};

const getExpectedMimeTypes = (fileTypeId) => {
  switch (fileTypeId) {
    case 1: // Image
      return [
        'image/jpeg',
        'image/jpg',
        'image/gif',
        'image/png',
        'image/svg+xml',
        'image/webp'
      ];
    case 2: // PDF
      return ['application/pdf'];
    case 3: // Video
      return [
        'video/mp4',
        'video/mpeg',
        'video/quicktime',
        'video/x-msvideo',
        'video/webm'
      ];
    default:
      return [];
  }
};

const isFileTypeMatches = (file, selectedFileTypeId) => {
  if (!file || !selectedFileTypeId) return true;
  const expectedMimeTypes = getExpectedMimeTypes(Number(selectedFileTypeId));
  if (expectedMimeTypes.length === 0) return true;
  return expectedMimeTypes.includes(file?.type);
};

const parseSearchParamValue = (value) => {
  if (!value) return null;

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? value : numericValue;
};

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const BrandAsset = () => {
  const [brandAssetId, setBrandAssetId] = useState(null);
  const [deletingBrandAssetId, setDeletingBrandAssetId] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultBrandAssetTypeFilter = parseSearchParamValue(
    searchParams.get('brandAssetTypeId')
  );
  const [brandAssetTypeFilter] = useState(defaultBrandAssetTypeFilter);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();
    queryParams.append('PageSize', size);
    queryParams.append('PageNumber', page);
    if (searchParam?.trim()) {
      queryParams.append('Title', searchParam.trim());
    }
    return queryParams.toString();
  };

  const {
    isLoading: allBrandAssetLoading,
    refetch,
    data: { data: allBrandAssetResponse = {} } = {}
  } = useQuery([`/api/BrandAsset/GetAll?${getQueryString()}`], {
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const {
    data: { data: brandAssetTypeDropdownResponse = [] } = {},
    isLoading: brandAssetTypeDropdownLoading
  } = useQuery(['/api/CommonDropdown/DropdownForBrandAssetTypes'], {
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const normalizedBrandAssetValidationList = useMemo(
    () => normalizeListData(allBrandAssetResponse),
    [allBrandAssetResponse]
  );

  const brandAssetTypeOptions = useMemo(
    () => normalizeListData(brandAssetTypeDropdownResponse),
    [brandAssetTypeDropdownResponse]
  );

  const brandAssetBaseSchema = useMemo(
    () =>
      yup.object().shape({
        title: yup
          .string()
          .trim()
          .required('Title is required')
          .max(200, 'Title should be less than 200 characters')
          .test('unique-brand-asset-title', 'Title already exists', (value) => {
            if (!value?.trim()) return true;

            return !normalizedBrandAssetValidationList.some(
              (item) =>
                item?.id !== brandAssetId &&
                item?.title?.trim()?.toLowerCase() ===
                  value.trim().toLowerCase()
            );
          }),
        brandAssetTypeId: yup
          .mixed()
          .required('Asset Type is required')
          .nullable(),
        fileType: yup.mixed().required('File Type is required').nullable(),
        isCustomFile: yup.boolean().notRequired(),
        customFileLink: yup.string().when('isCustomFile', {
          is: true,
          then: (schema) =>
            schema
              .trim()
              .required('Custom File Link is required')
              .url('Please input a valid URL')
              .max(
                2000,
                'Custom File Link should be less than 2000 characters'
              ),
          otherwise: (schema) => schema.trim().nullable().notRequired()
        }),
        isActive: yup.boolean().notRequired()
      }),
    [normalizedBrandAssetValidationList, brandAssetId]
  );

  const brandAssetCreateSchema = brandAssetBaseSchema.shape({
    filePath: yup.lazy((value, context) => {
      if (context?.parent?.isCustomFile) {
        return yup.mixed().nullable().notRequired();
      }

      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Upload File/Image is required')
          .test(
            'fileFormat',
            'Only valid formats (JPG, PNG, SVG, WebP, GIF, PDF) are allowed',
            isValidFileType
          )
          .test('fileSize', 'Maximum file size 2MB', isValidFileSize)
          .test(
            'fileTypeMatch',
            'File type does not match selected File Type',
            function (value) {
              const selectedFile = Array.isArray(value) ? value?.[0] : value;
              return isFileTypeMatches(selectedFile, this.parent.fileType);
            }
          );
      }

      return yup.string().trim().required('Upload File/Image is required');
    })
  });

  const brandAssetUpdateSchema = brandAssetBaseSchema.shape({
    filePath: yup.lazy((value, context) => {
      if (context?.parent?.isCustomFile) {
        return yup.mixed().nullable().notRequired();
      }

      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Upload File/Image is required')
          .test(
            'fileFormat',
            'Only valid formats (JPG, PNG, SVG, WebP, GIF, PDF) are allowed',
            isValidFileType
          )
          .test('fileSize', 'Maximum file size 2MB', isValidFileSize)
          .test(
            'fileTypeMatch',
            'File type does not match selected File Type',
            function (value) {
              const selectedFile = Array.isArray(value) ? value?.[0] : value;
              return isFileTypeMatches(selectedFile, this.parent.fileType);
            }
          );
      }

      return yup.string().trim().required('Upload File/Image is required');
    })
  });

  const { refetch: brandAssetRefetch } = useQuery(
    [`/api/BrandAsset/Get/${brandAssetId}`],
    {
      enabled: !!brandAssetId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBrandAssetId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: brandAssetAddMutate, isLoading: brandAssetLoading } =
    useCmsCreate({
      endpoint: '/api/BrandAsset/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset({
          brandAssetTypeId: brandAssetTypeFilter ?? null,
          fileType: '',
          filePath: undefined,
          isCustomFile: false,
          isActive: true,
          customFileLink: ''
        });
        refetch();
      }
    });

  const { mutate: brandAssetUpdateMutate, isLoading: brandAssetUpdateLoading } =
    useCmsUpdate({
      endpoint: '/api/BrandAsset/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset({
          brandAssetTypeId: brandAssetTypeFilter ?? null,
          fileType: '',
          filePath: undefined,
          isCustomFile: false,
          isActive: true,
          customFileLink: ''
        });
        setBrandAssetId(null);
      }
    });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BrandAsset/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (brandAssetId === deletingBrandAssetId) {
        reset({
          brandAssetTypeId: brandAssetTypeFilter ?? null,
          fileType: '',
          filePath: undefined,
          isCustomFile: false,
          isActive: true,
          customFileLink: ''
        });
        setBrandAssetId(null);
      }
    },
    onSettled: () => {
      setDeletingBrandAssetId(null);
    }
  });

  const {
    handleSubmit,
    setValue,
    reset,
    setFocus,
    clearErrors,
    control,
    watch
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      brandAssetId ? brandAssetUpdateSchema : brandAssetCreateSchema
    ),
    defaultValues: {
      brandAssetTypeId: brandAssetTypeFilter ?? null,
      fileType: '',
      filePath: undefined,
      isCustomFile: false,
      isActive: true,
      customFileLink: ''
    }
  });

  const isCustomFile = watch('isCustomFile');

  useEffect(() => {
    if (isCustomFile) {
      setValue('filePath', null);
    } else {
      setValue('customFileLink', '');
    }
  }, [isCustomFile, setValue]);

  useEffect(() => {
    if (!brandAssetId) {
      setValue('brandAssetTypeId', brandAssetTypeFilter ?? null);
    }
  }, [brandAssetId, brandAssetTypeFilter, setValue]);

  useEffect(() => {
    if (brandAssetTypeFilter) {
      setSearchParams({ brandAssetTypeId: String(brandAssetTypeFilter) });
      return;
    }

    setSearchParams({});
  }, [brandAssetTypeFilter, setSearchParams]);

  const onSubmit = (data) => {
    const selectedFile = Array.isArray(data.filePath)
      ? data.filePath?.[0]
      : data.filePath;
    const payload = {
      ...data,
      filePath:
        !data.isCustomFile && selectedFile && typeof selectedFile === 'object'
          ? selectedFile
          : null
    };

    if (!data.isCustomFile) {
      payload.customFileLink = '';
    }

    if (brandAssetId) {
      payload.id = brandAssetId;
      brandAssetUpdateMutate(payload);
    } else {
      brandAssetAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setBrandAssetId(data?.id);
    clearErrors();
    setValue('title', data?.title);
    setValue('brandAssetTypeId', data?.brandAssetTypeId);
    setValue('fileType', data?.fileType);
    setValue('isCustomFile', !!data?.isCustomFile);
    setValue('customFileLink', data?.customFileLink ?? '');
    setValue('filePath', data?.imgUrl || data?.filePath);
    setValue('isActive', data?.isActive);

    setFocus('title');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const deleteHandler = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingBrandAssetId(id);
      deleteMutate(id);
    }
  };

  const filteredFormInputs = [
    {
      name: 'title',
      label: 'Title',
      required: true
    },
    {
      name: 'brandAssetTypeId',
      label: 'Asset Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: brandAssetTypeOptions,
        isLoading: brandAssetTypeDropdownLoading
      }
    },
    {
      name: 'fileType',
      label: 'File Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: FILE_TYPE_OPTIONS
      }
    },
    {
      name: 'isCustomFile',
      label: 'Use Custom File Link',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enabled',
        inactiveText: 'Disabled'
      }
    },
    {
      name: 'customFileLink',
      label: 'Custom File Link',
      required: false,
      hidden: !isCustomFile,
      inputProps: {
        placeholder: 'https://example.com/asset-file'
      }
    },
    {
      name: 'filePath',
      label: 'Upload File/Image',
      required: true,
      hidden: isCustomFile,
      controller: CmsFileUploadController,
      inputProps: {
        helperText: 'Allowed: JPG, PNG, SVG, WebP, GIF, PDF | Max 2MB'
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
  ].filter((input) => !input.hidden);

  useEffect(() => {
    rollbackPageByRecords(allBrandAssetResponse?.totalRecords);
  }, [allBrandAssetResponse?.totalRecords, rollbackPageByRecords]);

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
      headerName: 'Title'
    },
    {
      field: 'brandAssetTypeName',
      headerName: 'Asset Type',
      renderCell: ({ row, value }) =>
        value ||
        row?.assetTypeName ||
        brandAssetTypeOptions.find((item) => item?.id === row?.brandAssetTypeId)
          ?.name ||
        'N/A'
    },
    {
      field: 'fileType',
      headerName: 'File Type',
      renderCell: ({ value }) =>
        FILE_TYPE_OPTIONS.find((item) => item?.id === value)?.name ||
        value ||
        'N/A'
    },
    {
      field: 'filePath',
      headerName: 'Preview',
      renderCell: ({ row }) => {
        const imageSource = row?.imgUrl || row?.filePath;

        if (row?.customFileLink) {
          return (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%'
              }}>
              <Link
                to={row.customFileLink}
                target="_blank"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  transition: 'all 0.3s ease'
                }}>
                <i
                  className="fa-solid fa-arrow-up-right-from-square"
                  style={{ fontSize: '24px', color: '#1976d2' }}
                />
              </Link>
            </div>
          );
        }

        if (row?.fileType === 2) {
          return <PdfViewerModal pdfUrl={imageSource} title={row?.title} />;
        }

        return imageSource ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%'
            }}>
            <img
              src={imageSource}
              alt="unknown"
              height={'60px'}
              width={'100px'}
              onError={(e) => {
                e.target.style.display = 'none';
                const fallbackIcon = document.createElement('i');
                fallbackIcon.className = 'fa-solid fa-file';
                fallbackIcon.style.fontSize = '24px';
                fallbackIcon.style.color = '#666';
                e.target.parentElement.appendChild(fallbackIcon);
              }}
            />
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%'
            }}>
            <i
              className="fa-solid fa-file-slash"
              style={{ fontSize: '24px', color: '#999' }}
            />
          </div>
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
              onClick={() => setBrandAssetId(row?.id)}
              disabled={brandAssetId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBrandAssetId === row?.id ? (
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
        activeMenu="Brand Asset"
        motherMenu="CMS"
        pageContent="Brand Asset"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {brandAssetId ? 'Update' : 'Create'} Brand Asset
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filteredFormInputs}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset({
                          brandAssetTypeId: brandAssetTypeFilter ?? null,
                          fileType: '',
                          filePath: undefined,
                          isCustomFile: false,
                          isActive: true,
                          customFileLink: ''
                        });
                        setBrandAssetId(null);
                      }}
                      onUpdateReset={() => brandAssetRefetch()}
                      isUpdating={brandAssetId}
                      isNoColumn
                      isLoading={brandAssetLoading || brandAssetUpdateLoading}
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
                <h4 className="card-title">Brand Asset List</h4>

                <div className="d-flex flex-wrap gap-2 align-items-center justify-content-end">
                  <TableSearchBar placeholderText="Search by Brand Asset Title" />
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={normalizedBrandAssetValidationList}
                  columns={columns}
                  tableLoading={allBrandAssetLoading}
                />
                <TablePagination
                  totalPages={allBrandAssetResponse?.totalPages}
                  totalRecords={allBrandAssetResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BrandAsset;
