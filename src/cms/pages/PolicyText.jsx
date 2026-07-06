import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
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

const stripHtml = (text = '') => {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text || '';
  const decoded = textarea.value;

  return decoded
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const PolicyText = () => {
  const inputFormRef = useRef(null);
  const [policyTextId, setPolicyTextId] = useState(null);
  const [deletingPolicyTextId, setDeletingPolicyTextId] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);

    return queryParams.toString();
  };

  const {
    isLoading: allPolicyTextLoading,
    refetch,
    data: { data: allPolicyTextResponse = {} } = {}
  } = useQuery([`/api/PolicyText/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allPolicyText = normalizeListData(allPolicyTextResponse);

  const schema = yup.object().shape({
    text: validateEditor('Policy'),
    isActive: yup.boolean().required('Status is required')
  });

  const defaultValues = {
    text: '',
    isActive: true
  };

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: policyTextRefetch } = useQuery(
    [`/api/PolicyText/Get/${policyTextId}`],
    {
      enabled: !!policyTextId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setPolicyTextId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/PolicyText/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/PolicyText/Update',
    onSuccess: () => {
      reset(defaultValues);
      setPolicyTextId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/PolicyText/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (policyTextId === deletingPolicyTextId) {
        reset(defaultValues);
        setPolicyTextId(null);
      }
    },
    onSettled: () => {
      setDeletingPolicyTextId(null);
    }
  });

  const onSubmit = (data) => {
    if (detectUnsafeHtml(data?.text)) return;

    const payload = {
      text: data?.text,
      isActive: data?.isActive
    };

    if (policyTextId) {
      updateMutate({ ...payload, id: policyTextId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setPolicyTextId(data?.id);
    setValue('text', data?.text || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('text');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingPolicyTextId(id);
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
      field: 'text',
      headerName: 'Policy',
      renderCell: ({ value }) => {
        const plainText = stripHtml(value || '');
        if (!plainText) return 'N/A';

        const words = plainText.split(' ').filter(Boolean);
        const previewText =
          words.length > 3 ? `${words.slice(0, 3).join(' ')}...` : plainText;

        return <span title={plainText}>{previewText}</span>;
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
              onClick={() => setPolicyTextId(row?.id)}
              disabled={policyTextId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingPolicyTextId === row?.id ? (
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
        activeMenu="Policy Text"
        motherMenu="CMS"
        pageContent="Policy Text"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {policyTextId ? 'Update' : 'Create'} Policy Text
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row form-group">
                      <div className="col-xl-12 mb-3">
                        <FormInputLabel
                          label="Policy"
                          inputName="text"
                          required
                        />
                        <RichTextEditorController
                          control={control}
                          name="text"
                          minHeight={220}
                          showCustomButtons
                        />
                      </div>
                    </div>

                    <SimpleFormBuilder
                      control={control}
                      formInputs={[
                        {
                          name: 'isActive',
                          label: 'Status',
                          required: true,
                          controller: SwitchInputController,
                          inputProps: {
                            activeText: 'Active',
                            inactiveText: 'Inactive'
                          }
                        }
                      ]}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setPolicyTextId(null);
                      }}
                      onUpdateReset={() => policyTextRefetch()}
                      isUpdating={policyTextId}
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
                <h4 className="card-title">Policy Text List</h4>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allPolicyText}
                  columns={columns}
                  tableLoading={allPolicyTextLoading}
                />
                <TablePagination
                  totalPages={allPolicyTextResponse?.totalPages}
                  totalRecords={allPolicyTextResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default PolicyText;

