import React, { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdClose } from 'react-icons/md';
import { MultiSelect } from 'react-multi-select-component';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { postingKeyTypes } from '../../utils/constants';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';

const SupplierReconGLconfig = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { SUPPLIER_RECON_TITLE_TEXT, TITLE_TEXT, SUPPLIER_RECON_LIST } =
    BREADCRUMB_TEXT.accPayable;

  const [isAdd, setIsAdd] = useState(false);
  // const [editableItem, setEditableItem] = useState({});
  // const [isReset, setIsReset] = useState(false);
  // const [isUpdating, setIsUpdating] = useState(false);
  // const [showModal, setShowModal] = useState(false);

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Supplier Number', className: '', key: 'supplierNumber' },
    { label: 'Supplier Name', className: '', key: 'supplierName' },
    { label: 'Recon GL Number', className: '', key: 'reconGlNo' },
    { label: 'Recon GL Name', className: '', key: 'reconGlName' },
    {
      label: 'Indicator',
      className: '',
      key: 'indicatorName',
      render: (val, row) => <span>{`${val} (${row?.indicator})`}</span>
    }
  ];

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();

    // setIsUpdating(false);
    // setEditableItem({});
  };

  // function handleCloseModal() {
  //   setShowModal(false);
  // }

  const resetFormHandler = () => {
    // setIsReset((prev) => !prev);
    reset();
    setSelected([]);
  };

  const initialValues = {
    glIndicatorId: '',
    accountNo: '',
    accName: '',
    chartOfParentAccountId: ''
  }

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: initialValues,
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add supplier recon GL
  const supplierReconGlAdd = API.SUPPLIER_RECON_GL_ADD;
  const { mutate, isLoading: addInProgress } = usePost(
    supplierReconGlAdd,
    onSuccess
  );

  const prepareFinalData = (initialArr, finalArr, indicatorId) => {
    const initialMap = new Map(initialArr.map((item) => [item.value, item]));
    const finalMap = new Map(finalArr.map((item) => [item.value, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ supplierId: item?.value, indicatorId: indicatorId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        supplierId: item?.value,
        id: item?.mapId,
        indicatorId: indicatorId
      }));

    // console.log({ addedItems, deletedItems });
    return {
      addedItems,
      deletedItems
    };
  };

  const onSubmit = (data) => {
    if (!data?.accName) {
      notifyWarning('Provide GL Information');
      return;
    }

    if (selected?.length === 0) {
      notifyWarning('Empty Selection');
      return;
    }

    // const alteredList = Object.values(data?.supplierGLlist);
    // const formData = prepareData(supplierGLlist, alteredList, data);

    const formData = prepareFinalData(
      initialSelectedItems,
      selected,
      parseInt(data?.glIndicatorId)
    );

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
    // console.log(formData);
  };

  const handleRadioChange = (val, option) => {
    setValue('accName', null);
    setValue('accountNo', null);
    setValue('chartOfParentAccountId', null);
    // setValue('supplierGLlist', []);
  };

  // const getSelectedValue = (data) => {
  //   setTimeout(() => {
  //     setValue('accName', data?.accName);
  //     setValue('chartOfParentAccountId', data?.id);
  //   }, 0);
  //   // setValue('accName', data?.accName);
  //   // setValue('chartOfParentAccountId', data?.id);
  // };

  // Get all supplier recon GL list
  const { data, isLoading, refetch } = useGET(
    API.SUPPLIER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all SPGL info
  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      spglTypeId: postingKeyTypes?.Vendor,
      withRegular: isAdd || searchLayout ? true : false
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((data) => ({
    ...data,
    name: `${data?.name} (${data?.indicator})`,
    code: data?.id
  }));

  // const { lessThan2000 } = splitArrayById(SPGLdata?.data);

  //all drop downs
  //   const { data: BankDropDown } = useGET(
  //     API.DROPDOWN_BANK,
  //     null,
  //     isAdd ? true : false
  //   );

  const {
    data: SupplierReconData,
    isLoading: supplierGlLoading,
    isSuccess
  } = useGET(
    `${API.SUPPLIER_RECON_GL_MAP}?glIndicatorId=${watch('glIndicatorId')}`,
    null,
    watch('glIndicatorId') ? true : false
  );

  //transformed data
  const supplierGLlist = SupplierReconData?.data?.suppliers?.map((item) => {
    const option = {
      label: item?.name,
      value: item?.id,
      disabled: item?.supplierReconGlMap?.isEditable === false,
      mapId: item?.supplierReconGlMap?.id
    };
    return option;
  });

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  useEffect(() => {
    if (isSuccess) {
      // console.log(SupplierReconData?.data);
      // setValue('supplierGLlist', []);

      setValue('accName', SupplierReconData?.data?.reconGlName);
      setValue('accountNo', SupplierReconData?.data?.reconGlNo);
      setValue('chartOfParentAccountId', SupplierReconData?.data?.reconGlId);
    }

    const selectedSuppliers = SupplierReconData?.data?.suppliers
      ?.map((item) => ({
        label: item?.name,
        value: item?.id,
        isSelected: !!item?.supplierReconGlMap?.id,
        mapId: item?.supplierReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedSuppliers?.length > 0 ? selectedSuppliers : []);
    setInitialSelectedItems(
      selectedSuppliers?.length > 0 ? selectedSuppliers : []
    );
  }, [isSuccess, SupplierReconData]);

  // function prepareData(initialData, finalData, formData) {
  //   const result = {
  //     addedItems: [],
  //     deletedItems: []
  //   };

  //   initialData?.forEach((initialItem) => {
  //     const finalItem = finalData.find((item) => item.id === initialItem.id);

  //     if (finalItem) {
  //       // Check if the value changed from false (initial) to true (final)
  //       if (initialItem.value === false && finalItem.value === true) {
  //         result.addedItems.push({
  //           supplierId: finalItem?.id,
  //           reconGlId: formData?.chartOfParentAccountId,
  //           indicatorId: parseInt(formData?.glIndicatorId)
  //         });
  //       }

  //       // Check if the value changed from true (initial) to false (final)
  //       if (initialItem.value === true && finalItem.value === false) {
  //         result.deletedItems.push({
  //           ...initialItem.mapInfo
  //         });
  //       }
  //     }
  //   });

  //   return result;
  // }

  const sections = [
    {
      id: 1,
      name: 'specialGL',
      title: 'SPGL Information',
      fields: [
        {
          type: 'radioGroup',
          name: 'glIndicatorId',
          dataLabel: 'name',
          dataValue: 'code',
          options: SPGLdataList
        }
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'GL Information',
      fields: [
        {
          label: 'Recon GL Code',
          type: 'text',
          name: 'accountNo',
          placeholder: 'Code',
          disabled: true
        },
        {
          // label: 'Recon GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    }
    // {
    //   id: 3,
    //   name: 'supplierGL',
    //   title: 'Supplier GL',
    //   fields: [
    //     {
    //       type: 'checkboxGroup',
    //       name: 'supplierGLlist',
    //       dataLabel: 'label',
    //       dataValue: 'value',
    //       options: supplierGLlist
    //     }
    //   ]
    // }
  ];

  const searchFields = [
    {
      label: 'Supplier Number',
      name: 'supplierNumber',
      type: 'text',
      placeholder: 'Enter Number'
    },
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Recon-GL Number',
      name: 'rId',
      placeholder: 'Enter Account Number',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      required: true,
      onPasteAutoFill: true,
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    },
    {
      label: 'Indicator',
      name: 'indicatorId',
      type: 'dropdown',
      placeholder: 'Select One',
      dataLabel: 'name',
      dataValue: 'id',
      options: SPGLdataList
    }
  ];

  const handleSelection = (data) => {
    // const filtered = data?.filter((item) => !item?.disabled);
    setSelected(data);
  };

  return (
    <>
      <PageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={SUPPLIER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_RECON_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              //   refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              //   enableExport={hasDownloadPermission}
              //   handleExport={handleExport}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <>
                <CommonModal show={true} size={'xl'}>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      action="#"
                      method="post"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div className="d-flex justify-content-between">
                        <h3 className="mb-3">{`Modify Supplier Recon GL`}</h3>
                        {/* <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Supplier Recon GL`}</h3> */}
                        <div
                          onClick={modalClose}
                          className={styles.hoverEffectPointer}>
                          <MdClose size={20} />
                        </div>
                      </div>
                      <div
                      // style={{ border: '1px solid red' }}
                      >
                        {sections?.map((item, index) => (
                          <fieldset
                            key={item?.id}
                            className="border rounded"
                            style={{
                              marginBottom: '2%',
                              paddingLeft: '2%',
                              paddingRight: '2%'
                            }}>
                            <legend className="float-none w-auto fs-4 fw-bold">
                              {item?.title}
                            </legend>

                            <Row>
                              {item?.fields?.map((field, filedIndex) => (
                                <Col key={field?.name}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      //   required={field?.required}
                                      errors={errors}
                                      control={control}
                                      {...(field?.type === 'radioGroup' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        onChangeCallback: handleRadioChange
                                      })}
                                      // {...(field?.type === 'checkboxGroup' && {
                                      //   dataLabel: field?.dataLabel,
                                      //   dataValue: field?.dataValue,
                                      //   options: field?.options,
                                      //   setValue: setValue,
                                      //   getValue: getValues,
                                      //   isReset: isReset,
                                      //   showSearch: true,
                                      //   isLoading:
                                      //     supplierGlLoading &&
                                      //     !!watch('chartOfParentAccountId')
                                      //       ? true
                                      //       : false
                                      // })}
                                      // {...(field?.type === 'autocomplete' && {
                                      //   placeholder: field?.isParentGl
                                      //     ? 'Enter GL Code'
                                      //     : 'Enter Recon GL Code',
                                      //   asyncOptionsUrl:
                                      //     (field?.isParentGl
                                      //       ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                      //       : API.GlCode) +
                                      //     `?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`,
                                      //   getSelectedValue: getSelectedValue,
                                      //   inputDisable: true,
                                      //   dataLabel: 'accountNo',
                                      //   dataValue: 'accountNo'
                                      // })}
                                      //   {...field}
                                    />
                                    {/* {field?.type === 'autocomplete' && (
                                      <Button
                                        className="position-absolute top-0 p-2"
                                        variant="outline-primary"
                                        style={{ right: 0 }}
                                        onClick={() => {
                                          setShowModal(true);
                                        }}>
                                        <BiSearch size={25} />
                                      </Button>
                                    )} */}
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </fieldset>
                        ))}
                      </div>

                      <fieldset
                        className="border rounded"
                        style={{
                          marginBottom: '2%',
                          paddingLeft: '2%',
                          paddingRight: '2%'
                        }}>
                        <legend className="float-none w-auto fs-4 fw-bold">
                          Supplier GL
                        </legend>
                        <MultiSelect
                          // isOpen={true}
                          options={
                            supplierGLlist?.length > 0 ? supplierGLlist : []
                          }
                          className={`mb-3 ${styles.rmsc}`}
                          value={selected}
                          onChange={handleSelection}
                          // isCreatable={true}
                          overrideStrings={{
                            selectSomeItems: 'Select one or more',
                            allItemsAreSelected: 'All are selected'
                          }}
                          ClearSelectedIcon={null}
                          valueRenderer={() => {
                            if (
                              selected?.length > 0 &&
                              supplierGLlist?.length > 0 &&
                              selected?.length !== supplierGLlist?.length
                            )
                              return `${selected?.length} Selected out of ${supplierGLlist?.length}`;
                            else return;
                          }}
                        />
                      </fieldset>

                      <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                        <button
                          type="reset"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}
                          disabled={addInProgress || !isDirty}>
                          {FORM_TEXTS.CLEAR}
                        </button>

                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          disabled={addInProgress || !isDirty}>
                          {FORM_TEXTS.SUBMIT}
                        </Button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                {/* <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'c'}
                  getItemFromParentGlTable={(data) => {
                    setValue('accName', data?.accName);
                    setValue('chartOfParentAccountId', data?.id);
                    setValue('accountNo', data?.accountNo);
                    clearErrors('accountNo');
                  }}
                  customQuery="&isReconGL=true&reconGLFor=vendor"
                  status={true}
                /> */}
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                customQuery="&isReconGL=true&reconGLFor=vendor"
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  // actionIcons={actionIcons}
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

export default SupplierReconGLconfig;
