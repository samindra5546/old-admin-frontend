import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import { Button } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import * as yup from 'yup';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import SearchModal from '../../components/common/SearchModal';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { isEmptyObject } from '../../utils/commonFunc';
import { postingKeyTypes, postingKeyTypesMap } from '../../utils/constants';

const GLindicator = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const postingKeyTypeOptions =
    Object.entries(postingKeyTypes || {})?.map((pk) => ({
      name: pk?.[0],
      code: pk?.[1]
    })) || [];

  const { data: items } = useGET(`${API.PURPOSE_DD}`);
  const purposeOptions = items?.data?.map((item) => ({
    name: item?.name,
    code: item?.id
  }));

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Name', className: '', key: 'name' },
    { label: 'Indicator', className: '', key: 'indicator' },
    // { label: 'Code', className: '', key: 'code' },
    {
      label: 'IS SPGL',
      className: '',
      key: 'isSpGl',
      render: (value) => `${value ? 'Yes' : 'No'}`
    },
    {
      label: 'Type',
      className: '',
      key: 'type',
      render: (value) => `${postingKeyTypesMap?.get(value)} - (${value})`
    },
    { label: 'Recon GL Code', className: '', key: 'reconGlNo' },
    { label: 'GL Name', className: '', key: 'reconGlName' },
    {
      label: 'Purpose',
      className: '',
      key: 'purposeName',
      render: (value, row) =>
        parseInt(value) === 0 ? null : `${value} - (${row?.purpose})`
    }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(Object.keys(data)?.length > 0);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        // code: yup.string().required('SPGL Code is required.'),
        name: yup.string().required('Name is required.'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Type is required'),
        purpose: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Purpose is required'),
        indicator: yup.string().required('Indicator is required.'),
        accountNo: yup.string().required('Recon GL Code is required.'),
        glName: yup.string().required('GL Name is required.')
      })
    ),
    defaultValues: {
      name: '',
      type: 1,
      indicator: '',
      isSpGl: true,
      accountNo: '',
      glName: '',
      reconGlId: '',
      purpose: 1
    },
    values: !isEmptyObject(editableItem)
      ? {
          name: editableItem?.name,
          type: editableItem?.type,
          indicator: editableItem?.indicator,
          isSpGl: editableItem?.isSpGl,
          accountNo: editableItem?.reconGlNo,
          glName: editableItem?.reconGlName,
          reconGlId: editableItem?.reconGlId,
          purpose: editableItem?.purpose
        }
      : {
          name: '',
          indicator: '',
          type: 1,
          isSpGl: true,
          accountNo: '',
          glName: '',
          reconGlId: '',
          purpose: 1
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allSPGLRefetch();
    reset();
  };

  //Create SPGL
  const { mutate: createSPGLMutate, isLoading: isCreateSPGLLoading } = usePost(
    API.create_spgl__api,
    onSuccess
  );

  //Update SPGL
  const { mutate: updateSPGLMutate, isLoading: isUpdateSPGLLoading } = usePut(
    API.update_spgl__api,
    onSuccess
  );

  //Delete SPGL
  const { mutate: deleteSPGLMutate, isLoading: isDeleteSPGLLoading } =
    useDelete(API.delete_spgl__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteSPGLMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    // console.log(data);
    if (isUpdating) {
      data.id = editableItem?.id;
      updateSPGLMutate(data);
    } else {
      createSPGLMutate(data);
    }
  };

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all SPGL list
  const {
    data: allSPGLData,
    isLoading: isAllSPGLLoading,
    refetch: allSPGLRefetch
  } = useGET(
    API.get_all_spgl__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // -----------------------------------Get all ReconGL list
  const { data: reconGLlist } = useGET(
    API.GlCode + `?isActive=true&isReconGL=true&getAll=true`,
    null,
    searchLayout
  );

  const reconGLdropdown = reconGLlist?.data?.map((data) => ({
    name: `${data?.accName} (${data?.accountNo})`,
    id: data?.id
  }));

  const searchFields = [
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select Type'
    },
    {
      label: 'Indicator',
      name: 'indicator',
      type: 'text',
      placeholder: 'Enter Indicator'
    },
    {
      label: 'Is SPGL',
      name: 'isSpGl',
      type: 'dropdown',
      options: [
        // { name: 'All', code: null },
        { name: 'Yes', code: true },
        { name: 'No', code: false }
      ],
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'All'
    },
    {
      label: 'Recon-GL Number',
      name: 'rId',
      placeholder: 'Enter Account Number',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      onPasteAutoFill: true,
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    }
  ];

  const fields = [
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter name',
      required: true,
      disabled: false
    },
    {
      label: 'Indicator',
      name: 'indicator',
      type: 'text',
      placeholder: 'Enter Indicator',
      required: true,
      disabled: false
    },
    {
      label: 'Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataValue: 'code',
      dataLabel: 'name',
      placeholder: 'Select a value',
      required: true,
      disabled: false
    },
    {
      label: 'Recon GL Code',
      name: 'accountNo',
      type: 'autocomplete',
      placeholder: 'Enter Recon GL Code',
      required: true,
      disabled: false
    },
    {
      label: 'GL Name',
      name: 'glName',
      type: 'text',
      placeholder: 'Select Recon GL Code',
      required: true,
      disabled: true
    },
    {
      text: 'Is SPGL',
      name: 'isSpGl',
      type: 'checkbox',
      required: true,
      disabled: false
    },
    {
      label: 'Purpose',
      name: 'purpose',
      type: 'dropdown',
      options: purposeOptions,
      dataValue: 'code',
      dataLabel: 'name',
      placeholder: 'Select a purpose',
      required: true,
      disabled: false
    }
  ];

  const selectedAccountNumber = watch('accountNo');

  useEffect(() => {
    if (selectedAccountNumber?.toString().length < 8) {
      setValue('reconGlId', '', { shouldDirty: true });
      setValue('glName', '', { shouldDirty: true });
    }
  }, [selectedAccountNumber]);

  const getItemFromParentGlTable = (data) => {
    setValue('glName', data?.accName, { shouldDirty: true });
    setValue('reconGlId', data?.id, { shouldDirty: true });
    setValue('accountNo', data?.accountNo, { shouldDirty: true });
    clearErrors('accountNo');
  };

  const getSelectedValueFromDropDown = (data, field) => {
    setValue(field, data?.code, { shouldDirty: true });
  };

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={'GL Indicator'} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'GL Indicator'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allSPGLRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} GL Indicator</h3>
                    <div onClick={modalClose}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {fields.map((field, index) => (
                        <div
                          className={`${field?.type === 'checkbox' ? 'form-group row mt-3' : 'form-group row'}`}
                          key={index}>
                          {field?.type !== 'checkbox' && (
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-name">
                              {field?.label}
                              {field?.required && (
                                <span className="text-danger">&nbsp;*</span>
                              )}
                            </label>
                          )}
                          <div
                            className={`${field?.type === 'autocomplete' ? 'position-relative col-lg-12' : 'col-lg-12'}`}>
                            <CommonInputFields
                              control={control}
                              name={field?.name}
                              type={field?.type}
                              placeholder={field?.placeholder}
                              disabled={field?.disabled}
                              noBottomMargin
                              errors={errors}
                              {...(field?.type === 'autocomplete' && {
                                asyncOptionsUrl:
                                  API.GlCode +
                                  `?isActive=true&isReconGL=true&reconGLFor=${postingKeyTypesMap?.get(watch('type'))?.toLowerCase()}&glCode=`,
                                getSelectedValue: getItemFromParentGlTable,
                                dataLabel: 'accountNo',
                                dataValue: 'accountNo'
                                // onPasteAutoFill: true,
                                // inputDisable: false
                              })}
                              {...(field?.type === 'dropdown' && {
                                dataLabel: field?.dataLabel,
                                dataValue: field?.dataValue,
                                options: field?.options,
                                getSelectedValue: (data) =>
                                  getSelectedValueFromDropDown(
                                    data,
                                    field?.name
                                  )
                              })}
                              {...(field?.type === 'checkbox' && {
                                text: field?.text
                              })}
                            />
                            {field?.type === 'autocomplete' && (
                              <Button
                                className="position-absolute top-0 p-2"
                                variant="outline-primary"
                                style={{ right: 15 }}
                                onClick={() => {
                                  setShowModal(true);
                                }}>
                                <BiSearch size={25} />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={() => reset()}
                          disabled={
                            isCreateSPGLLoading ||
                            isUpdateSPGLLoading ||
                            isDeleteSPGLLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreateSPGLLoading ||
                            isUpdateSPGLLoading ||
                            isDeleteSPGLLoading ||
                            !isDirty
                          }>
                          {isUpdating ? 'Update' : 'Save'}
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )}

            <SearchModal
              show={showModal}
              onClose={handleCloseModal}
              size={'lg'}
              criteria={'c'}
              getItemFromParentGlTable={getItemFromParentGlTable}
              status={true}
              customQuery={`&isReconGL=true&reconGLFor=${postingKeyTypesMap?.get(watch('type'))?.toLowerCase()}`}
            />

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={allSPGLRefetch}
                customQuery="&isReconGL=true"
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allSPGLData?.data}
                  isLoading={isAllSPGLLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allSPGLRefetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GLindicator;

