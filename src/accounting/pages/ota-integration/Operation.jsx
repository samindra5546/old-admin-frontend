import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import useAccessPermission from '../../hooks/useAccessPermission';
import { isEmptyObject } from '../../utils/commonFunc';
import styles from '../chequeManagement/common.module.css';

const Operation = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const operationAddSchema = yup
    .object({
      operationName: yup.string().trim().required('Operation name is required'),
      operationCode: yup.string().trim().required('Operation code is required'),
      serviceId: yup.string().trim().required('Service name is required')
    })
    .required();

  const { OPERATION, INTEGRATION_TITLE_TXT, OPERATION_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const ServiceDropDown = [
    {
      name: 'Flight',
      id: 1
    },
    {
      name: 'Tour',
      id: 2
    },
    {
      name: 'Visa',
      id: 3
    },
    {
      name: 'TravelInsurance',
      id: 4
    },
    {
      name: 'GroupFare',
      id: 5
    },
    {
      name: 'MeetAndGreet',
      id: 6
    },
    {
      name: 'Hotel',
      id: 7
    },
    {
      name: 'Umrah',
      id: 8
    },
    {
      name: 'CashOnDelivery',
      id: 9
    }
  ];

  const headings = [
    { label: 'Operation Name', className: '', key: 'operationName' },
    { label: 'Operation Code', className: '', key: 'operationCode' },
    { label: 'Service Name', className: '', key: 'serviceName' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const initialValues = {
    operationName: '',
    operationCode: '',
    serviceId: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(operationAddSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          operationName: editableItem?.operationName,
          operationCode: editableItem?.operationCode,
          serviceId: editableItem?.serviceId?.toString()
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Operation
  const addOpsEndPint = API.ADD_OPERATION;
  const { mutate: AddOperation, isLoading: addOperationInProgress } = usePost(
    addOpsEndPint,
    onSuccess
  );

  //Update Operation
  const opsUpdateEndpoint = API.UPDATE_OPERATION;
  const { mutate: UpdateOperation, isLoading: updateOperationInProgress } =
    usePut(opsUpdateEndpoint, onSuccess);

  //Delete Operation
  const opsDeleteEndpoint = API.DEL_OPERATION;
  const { mutate, isLoading: Loading } = useDelete(
    opsDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    data.id = editableItem?.id;

    const payload = {
      ...data,
      serviceId: parseInt(data?.serviceId)
    };

    if (isUpdating) {
      UpdateOperation(payload);
    } else {
      AddOperation(payload);
    }
  };

  // clear form data
  const fnClear = () => reset();

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'operationName',
      type: 'text',
      placeholder: 'Enter Operation Name'
    },
    {
      label: 'Operation Code',
      name: 'operationCode',
      type: 'text',
      placeholder: 'Enter Operation Code'
    },
    {
      label: 'Service Name',
      name: 'serviceId',
      type: 'dropdown',
      placeholder: 'Enter Service Name',
      options: ServiceDropDown,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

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

  // Get all operation list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.OPERATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={OPERATION} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={OPERATION_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{`${isUpdating ? 'Update' : 'Add'} Operation Info`}</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* operation name */}
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationName">
                          Operation Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>

                        <div className="col-lg-12">
                          <CommonInputFields
                            className={'form-control mb-0'}
                            type={'text'}
                            control={control}
                            name={'operationName'}
                            placeholder="New Operation"
                            onKeyPress={handleKeyPress}
                            errors={errors}
                          />
                        </div>
                      </div>

                      {/* operation-code */}
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationCode">
                          Operation Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'operationCode'}
                            type="text"
                            onKeyPress={handleKeyPress}
                            errors={errors}
                            placeholder={'Operation Code'}
                          />
                        </div>
                      </div>

                      {/* service name */}
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-serviceId">
                          Service Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>

                        <div className="col-lg-12">
                          <CommonInputFields
                            placeholder={'Please Select A Service'}
                            control={control}
                            name={'serviceId'}
                            type={'dropdown'}
                            dataLabel={'name'}
                            dataValue={'id'}
                            options={ServiceDropDown || []}
                            errors={errors}
                          />
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addOperationInProgress ||
                            updateOperationInProgress ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addOperationInProgress ||
                            updateOperationInProgress ||
                            !isDirty
                          }>
                          Save
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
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

export default Operation;
