import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { useNavigate } from 'react-router-dom';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonTable from '../../components/common/CommonTable';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';

import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import useDelete from '../../hooks/use-delete';
import usePut from '../../hooks/use-put.hook';

import styles from '../chequeManagement/common.module.css';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import AccReactSelectInputController from '../../components/common/FormController/AccReactSelectInputController';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const ParticularWiseGLmap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const navigate = useNavigate();
  const { PARTICULAR_W_GL_MAP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  // const [editableItem, setEditableItem] = useState();
  const [searchLayout, setSearchLayout] = useState(false);
  const [isMapped, setIsMapped] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const MockSupplier = [
    { name: 'Samindra', id: 1 },
    { name: 'Nabil', id: 2 }
  ];

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({ defaultValues: { supplierId: 0 } });

  const handleAddBtn = () => {
    navigate(`create`);
  };

  const getSelectedValueGlName = (obj) => {
    if (!obj) return;

    // code === 1 ? console.log('parent') : console.log('child');
    // console.log(obj);

    setValue(`parentAccName`, obj?.accName);
    setValue(`chartOfParentAccountId`, obj?.id);

    //reset COA
    setValue(`chartOfAccountId`, 0);
    setValue(`accName`, '');
    setValue(`accountNo`, '');

    // {
    //   "id": 0,
    //   "voucherParticularId": 1,
    //   "chartOfAccountId": 0,
    //   "supplierId": 0,
    //   "chartOfParentAccountId": 0
    // }
  };

  const getSelectedValueSubGlName = (obj) => {
    if (!obj) return;
    // console.log(obj);

    setValue(`chartOfAccountId`, obj?.id);
    setValue(`accName`, obj?.accName);

    //update parent COA
    setValue(`parentAccountNo`, obj?.accParent);
    setValue(`parentAccName`, obj?.accParentName);
    setValue(`chartOfParentAccountId`, obj?.chartOfParentAccountId);
  };

  const handleEdit = (data) => {
    // console.log(data);

    data?.chartOfAccountId && data?.chartOfParentAccountId
      ? setIsMapped(true)
      : setIsMapped(false);

    setValue(`id`, data?.id);
    setValue(`voucherParticularId`, data?.voucherParticularId);
    setValue(`particularName`, data?.particularName);

    setValue(`chartOfAccountId`, data?.chartOfAccountId);
    setValue(`chartOfParentAccountId`, data?.chartOfParentAccountId);

    setValue(`accName`, data?.accName);
    setValue(`accountNo`, data?.accountNo);

    setValue(`parentAccName`, data?.parentAccName);
    setValue(`parentAccountNo`, data?.parentAccountNo);
    setValue(
      `isDefault`,
      data?.isDefault === true ? 1 : data?.isDefault === false ? 2 : ''
    );

    // setEditableItem(data);
    setIsUpdating(true);
  };

  const { data: voucherDropDown } = useGET(API.DROPDOWN_VOUCHER_PARTICULAR);

  const ParticularTypeOptions = [
    {
      name: 'Vendor',
      id: 1
    },
    {
      name: 'Customer',
      id: 2
    },
    {
      name: 'Bank',
      id: 3
    },
    {
      name: 'GL',
      id: 4
    }
  ];

  const VoucherTypeOptions =
    voucherDropDown?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  const searchFields = [
    {
      label: 'Particular Name',
      placeholder: 'Select A Particular',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'VoucherParticularId',
      type: 'dropdown',
      options: VoucherTypeOptions,
      isSearchable: true
    },
    {
      label: 'Parent Account Name',
      name: 'AccParentAccountName',
      type: 'text',
      placeholder: 'Enter Parent Account Name'
    },
    {
      label: 'Parent Account Number',
      name: 'AccParentAccountNo',
      type: 'text',
      placeholder: 'Enter Parent Account Number'
    },
    {
      label: 'Subsidiary Ledger Name',
      name: 'ChartOfAccountName',
      type: 'text',
      placeholder: 'Enter Account Name'
    },
    {
      label: 'Subsidiary Ledger Number',
      name: 'ChartOfAccountNo',
      type: 'text',
      placeholder: 'Enter Account Number'
    },
    {
      label: 'Supplier Name',
      name: 'SupplierName',
      type: 'text',
      placeholder: 'Enter Supplier Name'
    },
    {
      label: 'Particular Type',
      name: 'ParticularType',
      type: 'dropdown',
      placeholder: 'Select An Option',
      dataLabel: 'name',
      dataValue: 'id',
      options: ParticularTypeOptions
    },
    {
      label: 'Supplier Wise',
      name: 'IsSupplierWise',
      type: 'booleanRadio'
    },
    {
      label: 'Is Parent',
      name: 'IsParent',
      type: 'booleanRadio'
    }
  ];

  const modalClose = () => {
    setIsUpdating(false);
    setIsMapped(false);
    // setEditableItem();
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
  };

  //Update Operation
  const UpdateEndpoint = API.UPDATE_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate: UpdateMapping, isLoading: updateInProgress } = usePut(
    UpdateEndpoint,
    onSuccess
  );

  //Delete Operation
  const deleteEndpoint = API.DEL_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate } = useDelete(deleteEndpoint, onSuccess);

  const onSubmit = (data) => {
    modalClose();
    let formData = data;
    if (formData?.isDefault === 1) formData.isDefault = true;
    if (formData?.isDefault === 2) formData.isDefault = false;
    if (isUpdating) {
      if (isMapped) {
        formData?.chartOfAccountId && formData?.chartOfParentAccountId
          ? UpdateMapping(formData)
          : notifyWarning('Both GL and Sub GL should be selected');
      } else UpdateMapping(formData);
    }
  };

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

  const headings = [
    { label: 'Particular Name', className: '', key: 'particularName' },
    { label: 'Particular Code', className: '', key: 'particularCode' },
    { label: 'Parent Account', className: '', key: 'parentAccountNo' },
    { label: 'Parent Account Name', className: '', key: 'parentAccName' },
    {
      label: 'Account Type',
      className: '',
      key: 'parentAccType'
    },
    { label: 'Sub Ledger Number', className: '', key: 'accountNo' },
    { label: 'Sub Ledger Name', className: '', key: 'accName' },
    // { label: 'Sub GL Type', className: '', key: 'accType' },
    { label: 'Supplier', className: '', key: 'supplierName' }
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

  // Get all voucher particular GL map list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_ALL_MAPPING_API + `PageNumber=${page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={PARTICULAR_W_GL_MAP}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Particular wise GL Map List'}
              handleAdd={handleAddBtn}
              enableExport={false}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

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
                  isActionSticky
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            {isUpdating && hasUpdatePermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Mapping</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-2">
                        <div className="my-3 col-lg-12">
                          <div className="row">
                            {/* <label
                              htmlFor="val-supplierId"
                              className="col-4 fs-5 form-label">
                              Supplier
                            </label>

                            <div className="col-8">
                              <Controller
                                control={control}
                                name="supplierId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedOpn = MockSupplier?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-supplierId"
                                      options={MockSupplier}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => {
                                        onChange(e.id);
                                        // setSupplier(e.id);
                                      }}
                                      value={selectedOpn ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select Supplier"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                            </div> */}

                            <div className="col-4">
                              <label
                                className="col-form-label fs-5"
                                htmlFor={`input-supplierId`}>
                                Supplier
                              </label>
                            </div>
                            <div className="col-8">
                              <AccReactSelectInputController
                                control={control}
                                options={MockSupplier}
                                name="supplierId"
                                // onInputChange={setTransactionId}
                                isClearable
                              />
                            </div>
                          </div>
                        </div>

                        <div className="col-lg-12 mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`particularName`}
                            control={control}
                            label={'Particular Name'}
                            disabled
                          />
                        </div>

                        <div className="col-lg-12 mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'autocomplete'}
                            name={`parentAccountNo`}
                            asyncOptionsUrl={
                              API.ChartOfParentAccountGetByGLCodeAndTypeId +
                              '?isActive=true&glCode='
                            }
                            dataLabel="accountNo"
                            dataValue="accountNo"
                            control={control}
                            // inputDisable={true}
                            getSelectedValue={(obj) =>
                              getSelectedValueGlName(obj)
                            }
                            label={'GL Number'}
                          />
                        </div>

                        <div className="col-lg-12 mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`parentAccName`}
                            control={control}
                            label={'GL Name'}
                            disabled
                          />
                        </div>

                        <div className="col-lg-12 mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'autocomplete'}
                            name={`accountNo`}
                            asyncOptionsUrl={
                              API.GlCode + '?isActive=true&glCode='
                            }
                            dataLabel="accountNo"
                            dataValue="accountNo"
                            control={control}
                            // inputDisable={true}
                            getSelectedValue={(obj) =>
                              getSelectedValueSubGlName(obj)
                            }
                            label={'Sub Ledger Number'}
                          />
                        </div>

                        <div className="col-lg-12 mt-3">
                          <CommonInputFields
                            errors={errors}
                            type={'text'}
                            name={`accName`}
                            control={control}
                            label={'Sub Ledger Name'}
                            disabled
                          />
                        </div>

                        <div className="row">
                          <div className="col-4">
                            <label
                              className="col-form-label fs-5"
                              htmlFor={`input-isDefault`}>
                              Default:
                            </label>
                          </div>
                          <div className="col-8">
                            <AccReactSelectInputController
                              control={control}
                              options={[
                                { id: 1, name: 'Yes' },
                                { id: 2, name: 'No' }
                              ]}
                              name="isDefault"
                              // onInputChange={setTransactionId}
                              // isClearable
                            />
                          </div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        {/* <button
                          type="button"
                          className="btn btn-danger"
                          onClick={reset}
                          disabled={updateInProgress}>
                          Reset
                        </button> */}

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={updateInProgress}>
                          Update
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ParticularWiseGLmap;

