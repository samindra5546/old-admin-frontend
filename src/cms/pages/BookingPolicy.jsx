import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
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
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import {
  validateEditor,
  validateNumber
} from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const bookingPolicyClassTypeOptions = [
  { id: 1, name: 'General' },
  { id: 2, name: 'Legal Position' },
  { id: 3, name: 'Scope' },
  { id: 4, name: 'Booking Violations' }
];

const BookingPolicy = () => {
  const inputFormRef = useRef(null);
  const [bookingPolicyId, setBookingPolicyId] = useState(null);
  const [deletingBookingPolicyId, setDeletingBookingPolicyId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    title: '',
    classType: null,
    content: '',
    isActive: true
  };

  const schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Title is required')
      .max(200, 'Title should be less than 200 characters'),
    classType: validateNumber().required('Class Type is required'),
    content: validateEditor('Content'),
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
    isLoading: allBookingPolicyLoading,
    refetch,
    data: { data: allBookingPolicyResponse = {} } = {}
  } = useQuery([`/api/BookingPolicy/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allBookingPolicy = Array.isArray(allBookingPolicyResponse)
    ? allBookingPolicyResponse
    : allBookingPolicyResponse?.data || [];

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: singleBookingPolicyRefetch } = useQuery(
    [`/api/BookingPolicy/Get/${bookingPolicyId}`],
    {
      enabled: !!bookingPolicyId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBookingPolicyId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/BookingPolicy/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/BookingPolicy/Update',
    onSuccess: () => {
      reset(defaultValues);
      setBookingPolicyId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/BookingPolicy/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (bookingPolicyId === deletingBookingPolicyId) {
        reset(defaultValues);
        setBookingPolicyId(null);
      }
    },
    onSettled: () => {
      setDeletingBookingPolicyId(null);
    }
  });

  const onSubmit = (data) => {
    if (detectUnsafeHtml(data?.content)) return;

    const payload = {
      title: data?.title?.trim(),
      classType: Number(data?.classType),
      content: data?.content,
      isActive: data?.isActive ?? true
    };

    if (bookingPolicyId) {
      updateMutate({ ...payload, id: bookingPolicyId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setBookingPolicyId(data?.id);
    setValue('title', data?.title || '');
    setValue('classType', data?.classType ?? null);
    setValue('content', data?.content || '');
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
      setDeletingBookingPolicyId(id);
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
      name: 'classType',
      label: 'Class Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: bookingPolicyClassTypeOptions
      }
    },
    // content moved to RichTextEditorController block below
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

  const stripHtml = (text = '') => {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text || '';
    const decoded = textarea.value;

    return decoded
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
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
      field: 'classType',
      headerName: 'Class Type',
      renderCell: ({ value }) => {
        const classTypeObj = bookingPolicyClassTypeOptions.find(
          (type) => type.id === value
        );
        return classTypeObj ? classTypeObj.name : 'N/A';
      }
    },
    {
      field: 'content',
      headerName: 'Content',
      renderCell: ({ value }) => {
        const plainText = stripHtml(value || '');
        if (!plainText) return 'N/A';

        return plainText.length > 100
          ? `${plainText.substring(0, 100)}...`
          : plainText;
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
              onClick={() => setBookingPolicyId(row?.id)}
              disabled={bookingPolicyId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingBookingPolicyId === row?.id ? (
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
        activeMenu="Booking Policy"
        motherMenu="CMS"
        pageContent="Booking Policy"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {bookingPolicyId ? 'Update' : 'Create'} Booking Policy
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
                    <div className="row form-group">
                      <div className="col-xl-12 mb-3">
                        <FormInputLabel
                          label="Content"
                          inputName="content"
                          required
                        />
                        <RichTextEditorController
                          control={control}
                          name="content"
                          minHeight={220}
                          showCustomButtons
                        />
                      </div>
                    </div>

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setBookingPolicyId(null);
                      }}
                      onUpdateReset={() => singleBookingPolicyRefetch()}
                      isUpdating={bookingPolicyId}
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
                <h4 className="card-title">Booking Policy List</h4>
                <TableSearchBar placeholderText="Search by Title" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allBookingPolicy}
                  columns={columns}
                  tableLoading={allBookingPolicyLoading}
                />
                <TablePagination
                  totalPages={allBookingPolicyResponse?.totalPages}
                  totalRecords={allBookingPolicyResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default BookingPolicy;

