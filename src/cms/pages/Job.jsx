import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { formatDatewithMonth } from '../../utilities/dateFormatter';
import {
  validateAmount,
  validateEditor,
  validateNumber
} from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const JOB_LINK_REGEX = /^[a-z0-9_-]+$/;
const IMAGE_MAX_SIZE = 2 * 1024 * 1024;
const IMAGE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/webp'
];
const APPLY_BUTTON_TYPES = [
  { id: 1, name: 'Yes' },
  { id: 2, name: 'No' }
];

const isValidImageType = (value) => {
  if (!value || typeof value === 'string') return true;
  return IMAGE_ALLOWED_TYPES.includes(value?.type);
};

const getTomorrowStartISOString = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.toISOString();
};

const Job = () => {
  const [jobId, setJobId] = useState(null);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageSize', size);
    queryParams.append('PageNumber', page);
    if (searchParam) queryParams.append('JobValue', searchParam);

    return queryParams.toString();
  };

  const {
    isLoading: allJobLoading,
    refetch,
    data: { data: allJob = {} } = {}
  } = useQuery([`/api/Job/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { data: { data: allJobCategories = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForJobCategories'],
    {
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const baseSchema = yup.object().shape({
    link: yup
      .string()
      .trim()
      .required('Job Link is required')
      .matches(
        JOB_LINK_REGEX,
        'Job Link must be URL-friendly (lowercase, numbers, hyphens, underscores)'
      ),
    jobCategoryId: validateNumber().required('Job Category is required'),
    jobValue: yup
      .string()
      .trim()
      .required('Job Title is required')
      .max(200, 'Job Title should be less than 200 characters'),
    jobPosition: yup
      .string()
      .trim()
      .required('Job Position is required')
      .max(200, 'Job Position should be less than 200 characters'),
    numberOfVacancies: validateAmount({ allowDecimal: false })
      .min(0, 'Number of Vacancies cannot be negative')
      .notRequired(),
    deadline: yup
      .string()
      .nullable()
      .notRequired()
      .test(
        'future-deadline',
        'Deadline must be a future date',
        (value) =>
          !value || new Date(value) >= new Date(getTomorrowStartISOString())
      ),
    detailsTitle: yup
      .string()
      .trim()
      .max(200, 'Details Title should be less than 200 characters')
      .nullable(),
    applyButton: validateNumber().notRequired(),
    applyButtonLink: yup
      .string()
      .trim()
      .url('Please input a valid URL')
      .max(2000, 'Apply Button Link should be less than 2000 characters')
      .when('applyButton', {
        is: 1,
        then: (schema) => schema.required('Apply Button Link is required'),
        otherwise: (schema) => schema.notRequired()
      }),
    header: yup
      .string()
      .trim()
      .max(200, 'Header should be less than 200 characters'),
    description: validateEditor('Job Description'),
    specialInstruction: yup.string().trim().nullable().notRequired(),
    isActive: yup.boolean().notRequired()
  });

  const createSchema = baseSchema.shape({
    imagePathWeb: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .required('Web Image is required')
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().required('Web Image is required');
    }),
    imagePathMobile: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .notRequired()
          .nullable()
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().notRequired().nullable();
    })
  });

  const updateSchema = baseSchema.shape({
    imagePathWeb: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          })
          .required('Web Image is required');
      }

      return yup.string().notRequired();
    }),
    imagePathMobile: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .notRequired()
          .nullable()
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().notRequired().nullable();
    })
  });

  const { refetch: jobRefetch } = useQuery([`/api/Job/Get/${jobId}`], {
    enabled: !!jobId,
    cacheTime: 0,
    onSuccess: ({ data }) => {
      setFormValue(data);
    },
    onError: (response) => {
      setJobId(null);
      handleOnErrorValidationMessage(response);
    }
  });

  const { mutate: jobAddMutate, isLoading: jobLoading } = useCmsCreate({
    endpoint: '/api/Job/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const { mutate: jobUpdateMutate, isLoading: jobUpdateLoading } = useCmsUpdate(
    {
      endpoint: '/api/Job/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setJobId(null);
      }
    }
  );

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/Job/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (jobId === deletingJobId) {
        reset();
        setJobId(null);
      }
    },
    onSettled: () => {
      setDeletingJobId(null);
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
    resolver: yupResolver(jobId ? updateSchema : createSchema),
    defaultValues: {
      link: '',
      jobCategoryId: null,
      jobValue: '',
      jobPosition: '',
      numberOfVacancies: null,
      deadline: null,
      detailsTitle: '',
      applyButton: 2,
      isActive: true,
      imagePathWeb: undefined,
      imagePathMobile: undefined,
      header: '',
      description: '',
      specialInstruction: ''
    }
  });

  const applyButton = watch('applyButton');

  useEffect(() => {
    if (applyButton !== 1) {
      setValue('applyButtonLink', '');
    }
  }, [applyButton, setValue]);

  const onSubmit = (data) => {
    if (
      detectUnsafeHtml(data.description) ||
      detectUnsafeHtml(data.specialInstruction)
    )
      return;

    const payload = {
      ...data,
      header: data?.header?.trim?.() || '',
      applyButtonLink: data?.applyButtonLink || null,
      imagePathWeb:
        typeof data.imagePathWeb === 'object' ? data.imagePathWeb : null,
      imagePathMobile:
        typeof data.imagePathMobile === 'object' ? data.imagePathMobile : null
    };

    if (jobId) {
      payload.id = jobId;
      jobUpdateMutate(payload);
    } else {
      jobAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setJobId(data?.id);
    clearErrors();
    setValue('link', data?.link);
    setValue('jobCategoryId', data?.jobCategoryId);
    setValue('jobValue', data?.jobValue);
    setValue('jobPosition', data?.jobPosition);
    setValue('numberOfVacancies', data?.numberOfVacancies);
    setValue('deadline', data?.deadline);
    setValue('detailsTitle', data?.detailsTitle);
    setValue('applyButton', data?.applyButton ?? 2);
    setValue(
      'applyButtonLink',
      data?.applyButtonLink === 'N/A' ? '' : data?.applyButtonLink
    );
    setValue('imagePathWeb', data?.imageUrlForWeb || data?.imagePathWeb);
    setValue(
      'imagePathMobile',
      data?.imageUrlForMobile || data?.imagePathMobile
    );
    setValue('header', data?.header ?? '');
    setValue('description', data?.description);
    setValue('specialInstruction', data?.specialInstruction);
    setValue('isActive', data?.isActive);

    setFocus('link');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const deleteHandler = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingJobId(id);
      deleteMutate(id);
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'jobValue',
      headerName: 'Job Title'
    },
    {
      field: 'jobCategoryName',
      headerName: 'Job Category',
      renderCell: ({ row, value }) =>
        value || row?.categoryName || row?.jobCategory?.name || 'N/A'
    },
    {
      field: 'jobPosition',
      headerName: 'Position'
    },
    {
      field: 'link',
      headerName: 'Job Slug'
    },
    {
      field: 'numberOfVacancies',
      headerName: 'Vacancies',
      renderCell: ({ value }) => value ?? 'N/A'
    },
    {
      field: 'deadline',
      headerName: 'Deadline',
      renderCell: ({ value }) => formatDatewithMonth(value) || 'N/A'
    },
    {
      field: 'applyButton',
      headerName: 'Apply Button',
      renderCell: ({ value }) =>
        APPLY_BUTTON_TYPES.find((item) => item.id === value)?.name ?? 'N/A'
    },
    {
      field: 'applyButtonLink',
      headerName: 'Apply Link',
      renderCell: ({ value }) =>
        value && value !== 'N/A' ? (
          <Link to={value} target="_blank">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </Link>
        ) : (
          'N/A'
        )
    },
    {
      field: 'imageUrlForWeb',
      headerName: 'Web Image',
      renderCell: ({ row }) => {
        const imageSource = row?.imageUrlForWeb || row?.imagePathWeb;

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
      field: 'imageUrlForMobile',
      headerName: 'Mobile Image',
      renderCell: ({ row }) => {
        const imageSource = row?.imageUrlForMobile || row?.imagePathMobile;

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
              onClick={() => setJobId(row?.id)}
              disabled={jobId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingJobId === row?.id ? (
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
      <PageTitle activeMenu="Job" motherMenu="CMS" pageContent="Job" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {jobId ? 'Update' : 'Create'} Job
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    {/* Row 1: Job Slug | Job Category */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Job Slug</span>
                            <span className="text-danger">*</span>
                          </label>
                          <TextInputController
                            control={control}
                            name="link"
                            placeholder="example-job-link"
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Job Category</span>
                            <span className="text-danger">*</span>
                          </label>
                          <ReactSelectInputController
                            control={control}
                            name="jobCategoryId"
                            options={allJobCategories}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Job Title | Job Position */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Job Title</span>
                            <span className="text-danger">*</span>
                          </label>
                          <TextInputController
                            control={control}
                            name="jobValue"
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Job Position</span>
                            <span className="text-danger">*</span>
                          </label>
                          <TextInputController
                            control={control}
                            name="jobPosition"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 3: Number of Vacancies | Deadline */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Number Of Vacancies</span>
                          </label>
                          <Controller
                            control={control}
                            name="numberOfVacancies"
                            render={({
                              field: { value, ...field },
                              fieldState: { error }
                            }) => (
                              <Fragment>
                                <input
                                  {...field}
                                  type="number"
                                  className="form-control"
                                  placeholder="Enter Number Of Vacancies"
                                  min="0"
                                  value={value ?? ''}
                                  onKeyDown={(e) => {
                                    if (['.', ',', 'e', 'E'].includes(e.key)) {
                                      e.preventDefault();
                                    }
                                  }}
                                />
                                {error && (
                                  <p className="text-danger m-0">
                                    {error.message}
                                  </p>
                                )}
                              </Fragment>
                            )}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Deadline</span>
                          </label>
                          <DatePickerController
                            control={control}
                            name="deadline"
                            dateOnly
                            min={getTomorrowStartISOString()}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 4: Details Title | Apply Button */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Details Title</span>
                          </label>
                          <TextInputController
                            control={control}
                            name="detailsTitle"
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Apply Button</span>
                          </label>
                          <ReactSelectInputController
                            control={control}
                            name="applyButton"
                            options={APPLY_BUTTON_TYPES}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 5: Apply Button Link (Full Width - Conditional) */}
                    {applyButton === 1 && (
                      <div className="row">
                        <div className="col-12">
                          <div className="form-group mb-3">
                            <label className="form-label">
                              <span>Apply Button Link</span>
                              <span className="text-danger">*</span>
                            </label>
                            <TextInputController
                              control={control}
                              name="applyButtonLink"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Row 6: Upload Image | Upload Image Mobile */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Upload Image</span>
                            <span className="text-danger">*</span>
                          </label>
                          <ImageInputController
                            control={control}
                            name="imagePathWeb"
                            recommendation="Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB"
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Upload Image Mobile</span>
                          </label>
                          <ImageInputController
                            control={control}
                            name="imagePathMobile"
                            recommendation="Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 7: Header (Full Width) */}
                    <div className="row">
                      <div className="col-12">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Header</span>
                          </label>
                          <TextInputController
                            control={control}
                            name="header"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 8: Job Description (Full Width) */}
                    <div className="row">
                      <div className="col-12">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Job Description</span>
                            <span className="text-danger">*</span>
                          </label>
                          <RichTextEditorController
                            control={control}
                            name="description"
                            minHeight={250}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 9: Special Instruction (Full Width) */}
                    <div className="row">
                      <div className="col-12">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Special Instruction</span>
                          </label>
                          <RichTextEditorController
                            control={control}
                            name="specialInstruction"
                            minHeight={250}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 10: Status (Full Width) */}
                    <div className="row">
                      <div className="col-12">
                        <div className="form-group mb-3">
                          <label className="form-label">
                            <span>Status</span>
                          </label>
                          <SwitchInputController
                            control={control}
                            name="isActive"
                            inputProps={{
                              activeText: 'Active',
                              inactiveText: 'Inactive'
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setJobId(null);
                      }}
                      onUpdateReset={() => jobRefetch()}
                      isUpdating={jobId}
                      isLoading={jobLoading || jobUpdateLoading}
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
                <h4 className="card-title">Job List</h4>
                <TableSearchBar placeholderText="Search by Job Title" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allJob?.data}
                  columns={columns}
                  tableLoading={allJobLoading}
                />
                <TablePagination
                  totalPages={allJob?.totalPages}
                  totalRecords={allJob?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Job;

