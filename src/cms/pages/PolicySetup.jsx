import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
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
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const policyTypeOptions = [
  { id: 1, name: 'Reissue' },
  { id: 2, name: 'Cancellation' },
  { id: 3, name: 'Refund' }
];

const createEmptySubTitle = () => ({ subTitle: '' });
const createEmptyTitle = () => ({
  title: '',
  subTitles: [createEmptySubTitle()]
});

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const PolicySubTitleFields = ({ control, titleIndex, removeTitle }) => {
  const {
    fields: subTitleFields,
    append: appendSubTitle,
    remove: removeSubTitle
  } = useFieldArray({
    control,
    name: `titles.${titleIndex}.subTitles`,
    keyName: 'fieldId'
  });

  return (
    <div className="border rounded p-3 mb-3 bg-white">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0">Title {titleIndex + 1}</h6>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={() => removeTitle(titleIndex)}>
          Remove Title
        </button>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-12">
          <FormInputLabel
            label="Title"
            inputName={`titles.${titleIndex}.title`}
          />
          <TextInputController
            control={control}
            name={`titles.${titleIndex}.title`}
            placeholder="Enter title"
            max={200}
          />
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="mb-0">Sub Titles</h6>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => appendSubTitle(createEmptySubTitle())}>
          Add Sub Title
        </button>
      </div>

      <div className="d-flex flex-column gap-2">
        {subTitleFields.map((subTitleField, subTitleIndex) => (
          <div
            className="row g-2 align-items-center"
            key={subTitleField.fieldId}>
            <div className="col-lg-10">
              <TextInputController
                control={control}
                name={`titles.${titleIndex}.subTitles.${subTitleIndex}.subTitle`}
                placeholder="Enter sub title"
                max={200}
              />
            </div>
            <div className="col-lg-2 d-flex justify-content-end">
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => removeSubTitle(subTitleIndex)}
                disabled={subTitleFields.length === 1}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PolicySetup = () => {
  const inputFormRef = useRef(null);
  const [policySetupId, setPolicySetupId] = useState(null);
  const [deletingPolicySetupId, setDeletingPolicySetupId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    policyType: null,
    header: '',
    isActive: true,
    titles: [createEmptyTitle()]
  };

  const schema = yup.object().shape({
    policyType: validateNumber().required('Policy Type is required'),
    header: yup
      .string()
      .trim()
      .required('Header is required')
      .max(1000, 'Header should be less than 1000 characters'),
    titles: yup
      .array()
      .of(
        yup.object().shape({
          title: yup
            .string()
            .trim()
            .nullable()
            .max(200, 'Title should be less than 200 characters'),
          subTitles: yup
            .array()
            .of(
              yup.object().shape({
                subTitle: yup
                  .string()
                  .trim()
                  .nullable()
                  .max(200, 'Sub Title should be less than 200 characters')
              })
            )
            .notRequired()
        })
      )
      .notRequired(),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('Header', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allPolicySetupLoading,
    refetch,
    data: { data: allPolicySetupResponse = {} } = {}
  } = useQuery([`/api/PolicySetup/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allPolicySetup = normalizeListData(allPolicySetupResponse);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const {
    fields: titleFields,
    append: appendTitle,
    remove: removeTitle,
    replace: replaceTitles
  } = useFieldArray({
    control,
    name: 'titles',
    keyName: 'fieldId'
  });

  const { refetch: singlePolicySetupRefetch } = useQuery(
    [`/api/PolicySetup/Get/${policySetupId}`],
    {
      enabled: !!policySetupId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setPolicySetupId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/PolicySetup/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/PolicySetup/Update',
    onSuccess: () => {
      reset(defaultValues);
      setPolicySetupId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/PolicySetup/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (policySetupId === deletingPolicySetupId) {
        reset(defaultValues);
        setPolicySetupId(null);
      }
    },
    onSettled: () => {
      setDeletingPolicySetupId(null);
    }
  });

  const onSubmit = (data) => {
    const sanitizedTitles = (data?.titles || [])
      .map((titleEntry) => ({
        title: titleEntry?.title?.trim() || '',
        subTitles: (titleEntry?.subTitles || [])
          .map((subTitleEntry) => ({
            subTitle: subTitleEntry?.subTitle?.trim() || ''
          }))
          .filter((subTitleEntry) => subTitleEntry.subTitle)
      }))
      .filter(
        (titleEntry) => titleEntry.title || titleEntry.subTitles.length > 0
      );

    const payload = {
      policyType: Number(data?.policyType),
      header: data?.header?.trim(),
      titles: sanitizedTitles,
      isActive: data?.isActive ?? true
    };

    if (policySetupId) {
      updateMutate({ ...payload, id: policySetupId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setPolicySetupId(data?.id);
    setValue('policyType', data?.policyType ?? null);
    setValue('header', data?.header || '');
    setValue('isActive', data?.isActive ?? true);

    const mappedTitles =
      Array.isArray(data?.titles) && data?.titles.length > 0
        ? data?.titles.map((titleEntry) => ({
            title: titleEntry?.title || '',
            subTitles:
              Array.isArray(titleEntry?.subTitles) &&
              titleEntry?.subTitles.length
                ? titleEntry.subTitles.map((subTitleEntry) => ({
                    subTitle: subTitleEntry?.subTitle || ''
                  }))
                : [createEmptySubTitle()]
          }))
        : [createEmptyTitle()];

    replaceTitles(mappedTitles);

    setFocus('policyType');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingPolicySetupId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'policyType',
      label: 'Policy Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: policyTypeOptions
      }
    },
    {
      name: 'header',
      label: 'Header Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 4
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
      field: 'policyType',
      headerName: 'Policy Type',
      renderCell: ({ value }) =>
        policyTypeOptions.find((type) => type.id === value)?.name || 'N/A'
    },
    {
      field: 'header',
      headerName: 'Header',
      renderCell: ({ value }) => {
        const text = (value || '').trim();
        return text
          ? text.length > 120
            ? `${text.slice(0, 120)}...`
            : text
          : 'N/A';
      }
    },
    {
      field: 'titles',
      headerName: 'Titles',
      renderCell: ({ row }) => row?.titles?.length ?? row?.titleCount ?? 'N/A'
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
              onClick={() => setPolicySetupId(row?.id)}
              disabled={policySetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingPolicySetupId === row?.id ? (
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
        activeMenu="Policy Setup"
        motherMenu="CMS"
        pageContent="Policy Setup"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {policySetupId ? 'Update' : 'Create'} Policy Setup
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
                      isSingleColumn={true}
                    />

                    <div className="mt-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Title / Sub Title Management</h5>
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => appendTitle(createEmptyTitle())}>
                          Add Title
                        </button>
                      </div>

                      {titleFields.map((titleField, titleIndex) => (
                        <PolicySubTitleFields
                          key={titleField.fieldId}
                          control={control}
                          titleIndex={titleIndex}
                          removeTitle={removeTitle}
                        />
                      ))}
                    </div>

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setPolicySetupId(null);
                        replaceTitles(defaultValues.titles);
                      }}
                      onUpdateReset={() => singlePolicySetupRefetch()}
                      isUpdating={policySetupId}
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
                <h4 className="card-title">Policy Setup List</h4>
                <TableSearchBar placeholderText="Search by Header" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allPolicySetup}
                  columns={columns}
                  tableLoading={allPolicySetupLoading}
                />
                <TablePagination
                  totalPages={allPolicySetupResponse?.totalPages}
                  totalRecords={allPolicySetupResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default PolicySetup;

