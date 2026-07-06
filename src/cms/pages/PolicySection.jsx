import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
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
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateEditor } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const PolicySection = () => {
  const inputFormRef = useRef(null);
  const [policySectionId, setPolicySectionId] = useState(null);
  const [deletingPolicySectionId, setDeletingPolicySectionId] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);

    return queryParams.toString();
  };

  const {
    isLoading: allPolicySectionLoading,
    refetch,
    data: { data: allPolicySectionResponse = {} } = {}
  } = useQuery([`/api/PolicySection/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allPolicySection = normalizeListData(allPolicySectionResponse);

  const schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Section Title is required')
      .test('unique-title', 'Section Title already exists', (value) => {
        if (!value?.trim()) return true;

        return !allPolicySection.some(
          (item) =>
            item?.id !== policySectionId &&
            item?.title?.trim()?.toLowerCase() === value.trim().toLowerCase()
        );
      }),
    description: validateEditor('Description'),
    isActive: yup.boolean().required('Status is required')
  });

  const defaultValues = {
    title: '',
    description: '',
    isActive: true
  };

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: policySectionRefetch } = useQuery(
    [`/api/PolicySection/Get/${policySectionId}`],
    {
      enabled: !!policySectionId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setPolicySectionId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/PolicySection/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/PolicySection/Update',
    onSuccess: () => {
      reset(defaultValues);
      setPolicySectionId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/PolicySection/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (policySectionId === deletingPolicySectionId) {
        reset(defaultValues);
        setPolicySectionId(null);
      }
    },
    onSettled: () => {
      setDeletingPolicySectionId(null);
    }
  });

  const onSubmit = (data) => {
    if (detectUnsafeHtml(data?.description)) return;

    const payload = {
      title: data?.title,
      description: data?.description,
      isActive: data?.isActive
    };

    if (policySectionId) {
      updateMutate({ ...payload, id: policySectionId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setPolicySectionId(data?.id);
    setValue('title', data?.title || '');
    setValue('description', data?.description || '');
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
      setDeletingPolicySectionId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'title',
      label: 'Section Title',
      required: true
    },

    {
      name: 'description',
      label: 'Description',
      required: true,
      controller: RichTextEditorController,
      inputProps: {
        minHeight: 300,
        placeholder: 'Enter description',
        columns: 12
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
      field: 'title',
      headerName: 'Section Title'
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
              onClick={() => setPolicySectionId(row?.id)}
              disabled={policySectionId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingPolicySectionId === row?.id ? (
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
        activeMenu="Policy Section"
        motherMenu="CMS"
        pageContent="Policy Section"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {policySectionId ? 'Update' : 'Create'} Policy Section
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
                      isSingleColumn
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setPolicySectionId(null);
                      }}
                      onUpdateReset={() => policySectionRefetch()}
                      isUpdating={policySectionId}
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
              <div className="card-header">
                <h4 className="card-title">Policy Section List</h4>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allPolicySection}
                  columns={columns}
                  tableLoading={allPolicySectionLoading}
                />
                <TablePagination
                  totalPages={allPolicySectionResponse?.totalPages}
                  totalRecords={allPolicySectionResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default PolicySection;

