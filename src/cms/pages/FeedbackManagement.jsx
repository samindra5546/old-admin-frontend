import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import CommonModal from '../../accounting/components/common/CommonModal';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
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
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const stripHtml = (value = '') =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getDisplayValue = (source = {}, keys = [], fallback = 'N/A') => {
  for (const key of keys) {
    const value = source?.[key];
    if (value == null) continue;

    const normalized = String(value).trim();
    if (normalized) return normalized;
  }

  return fallback;
};

const FeedbackManagement = () => {
  const inputFormRef = useRef(null);
  const [feedbackManagementId, setFeedbackManagementId] = useState(null);
  const [deletingFeedbackManagementId, setDeletingFeedbackManagementId] =
    useState(null);
  const [viewingCustomerFeedbackId, setViewingCustomerFeedbackId] =
    useState(null);
  const [isCustomerFeedbackModalOpen, setIsCustomerFeedbackModalOpen] =
    useState(false);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    title: '',
    description: '',
    isActive: true
  };

  const schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Title is required')
      .max(200, 'Title should be less than 200 characters'),
    description: yup.string().trim().required('Description is required'),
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
    isLoading: allFeedbackManagementLoading,
    refetch,
    data: { data: allFeedbackManagementResponse = {} } = {}
  } = useQuery([`/api/FeedBackManagement/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allFeedbackManagement = normalizeListData(
    allFeedbackManagementResponse
  );

  const getCustomerFeedbackQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);

    return queryParams.toString();
  };

  const {
    isLoading: allCustomerFeedbackLoading,
    data: { data: allCustomerFeedbackResponse = {} } = {}
  } = useQuery(
    [`/api/CustomerFeedback/GetAll?${getCustomerFeedbackQueryString()}`],
    {
      keepPreviousData: true,
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const allCustomerFeedback = normalizeListData(allCustomerFeedbackResponse);

  const {
    isLoading: customerFeedbackDetailsLoading,
    data: { data: customerFeedbackDetails = {} } = {}
  } = useQuery([`/api/CustomerFeedback/Get/${viewingCustomerFeedbackId}`], {
    enabled: !!viewingCustomerFeedbackId && isCustomerFeedbackModalOpen,
    cacheTime: 0,
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: singleFeedbackManagementRefetch } = useQuery(
    [`/api/FeedBackManagement/Get/${feedbackManagementId}`],
    {
      enabled: !!feedbackManagementId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setFeedbackManagementId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/FeedBackManagement/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/FeedBackManagement/Update',
    onSuccess: () => {
      reset(defaultValues);
      setFeedbackManagementId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/FeedBackManagement/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (feedbackManagementId === deletingFeedbackManagementId) {
        reset(defaultValues);
        setFeedbackManagementId(null);
      }
    },
    onSettled: () => {
      setDeletingFeedbackManagementId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      title: data?.title?.trim(),
      description: data?.description?.trim(),
      isActive: data?.isActive ?? true
    };

    if (feedbackManagementId) {
      updateMutate({ ...payload, id: feedbackManagementId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setFeedbackManagementId(data?.id);
    setValue('title', data?.title || '');
    setValue('description', data?.description || data?.content || '');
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
      setDeletingFeedbackManagementId(id);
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
      field: 'title',
      headerName: 'Title',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        const text = stripHtml(value || '');
        return text
          ? text.length > 120
            ? `${text.slice(0, 120)}...`
            : text
          : 'N/A';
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
              onClick={() => setFeedbackManagementId(row?.id)}
              disabled={feedbackManagementId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingFeedbackManagementId === row?.id ? (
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

  const customerFeedbackColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'fullName',
      headerName: 'Full Name',
      renderCell: ({ row }) =>
        getDisplayValue(row, ['fullName', 'name', 'customerName'])
    },
    {
      field: 'mobile',
      headerName: 'Mobile',
      renderCell: ({ row }) =>
        getDisplayValue(row, ['mobile', 'phone', 'phoneNumber'])
    },
    {
      field: 'emailAddress',
      headerName: 'Email Address',
      renderCell: ({ row }) =>
        getDisplayValue(row, ['emailAddress', 'email', 'customerEmail'])
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        const rowId = row?.id ?? row?.customerFeedbackId;

        return (
          <button
            type="button"
            className="btn btn-info shadow btn-xs sharp"
            disabled={!rowId}
            onClick={() => {
              setViewingCustomerFeedbackId(rowId);
              setIsCustomerFeedbackModalOpen(true);
            }}>
            <i className="fa fa-eye"></i>
          </button>
        );
      }
    }
  ];

  const closeCustomerFeedbackModal = () => {
    setIsCustomerFeedbackModalOpen(false);
    setViewingCustomerFeedbackId(null);
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Feedback Management"
        motherMenu="CMS"
        pageContent="Feedback Management"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {feedbackManagementId ? 'Update' : 'Create'} Feedback
                  Management
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Title"
                          inputName="title"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <TextInputController control={control} name="title" />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Description"
                          inputName="description"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <RichTextEditorController
                          control={control}
                          name="description"
                          minHeight={280}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel label="Status" inputName="isActive" />
                      </div>
                      <div className="col-lg-9">
                        <SwitchInputController
                          control={control}
                          name="isActive"
                          activeText="Active"
                          inactiveText="Inactive"
                        />
                      </div>
                    </div>

                    <SimpleFormActions
                      isNoColumn
                      onFormReset={() => {
                        reset(defaultValues);
                        setFeedbackManagementId(null);
                      }}
                      onUpdateReset={() => singleFeedbackManagementRefetch()}
                      isUpdating={feedbackManagementId}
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
                <h4 className="card-title">Customer Feedback List</h4>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allCustomerFeedback}
                  columns={customerFeedbackColumns}
                  tableLoading={allCustomerFeedbackLoading}
                />
                <TablePagination
                  totalPages={allCustomerFeedbackResponse?.totalPages}
                  totalRecords={allCustomerFeedbackResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Feedback Management List</h4>
                <TableSearchBar placeholderText="Search by Title" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allFeedbackManagement}
                  columns={columns}
                  tableLoading={allFeedbackManagementLoading}
                />
                <TablePagination
                  totalPages={allFeedbackManagementResponse?.totalPages}
                  totalRecords={allFeedbackManagementResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>

      <CommonModal
        show={isCustomerFeedbackModalOpen}
        onClose={closeCustomerFeedbackModal}
        size="xl">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Customer Feedback Details</h4>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={closeCustomerFeedbackModal}
          />
        </div>

        {customerFeedbackDetailsLoading ? (
          <Loader />
        ) : (
          <div className="row g-3">
            <div className="col-md-6">
              <p className="mb-1 text-muted">Full Name</p>
              <p className="mb-0 fw-semibold">
                {getDisplayValue(customerFeedbackDetails, [
                  'fullName',
                  'name',
                  'customerName'
                ])}
              </p>
            </div>

            <div className="col-md-6">
              <p className="mb-1 text-muted">Mobile</p>
              <p className="mb-0 fw-semibold">
                {getDisplayValue(customerFeedbackDetails, [
                  'mobile',
                  'phone',
                  'phoneNumber'
                ])}
              </p>
            </div>

            <div className="col-md-6">
              <p className="mb-1 text-muted">Email Address</p>
              <p className="mb-0 fw-semibold">
                {getDisplayValue(customerFeedbackDetails, [
                  'emailAddress',
                  'email',
                  'customerEmail'
                ])}
              </p>
            </div>

            <div className="col-md-6">
              <p className="mb-1 text-muted">Status</p>
              <p className="mb-0 fw-semibold">
                {getDisplayValue(customerFeedbackDetails, [
                  'status',
                  'feedbackStatus'
                ])}
              </p>
            </div>

            <div className="col-12">
              <p className="mb-1 text-muted">
                Please Type Your Feedback / Experience / Query
              </p>
              <p className="mb-0 fw-semibold">
                {getDisplayValue(
                  {
                    feedbackText: stripHtml(
                      customerFeedbackDetails?.feedbackText ||
                        customerFeedbackDetails?.feedback ||
                        customerFeedbackDetails?.description ||
                        customerFeedbackDetails?.query ||
                        customerFeedbackDetails?.message ||
                        ''
                    )
                  },
                  ['feedbackText']
                )}
              </p>
            </div>
          </div>
        )}
      </CommonModal>
    </Fragment>
  );
};

export default FeedbackManagement;

