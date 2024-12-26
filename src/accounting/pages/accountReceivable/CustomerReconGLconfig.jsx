import React, { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { BiSearch } from 'react-icons/bi';
import { MdClose } from 'react-icons/md';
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
// import SearchModal from '../../components/common/SearchModal';
import { MultiSelect } from 'react-multi-select-component';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { postingKeyTypes } from '../../utils/constants';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';

const CustomerReconGLconfig = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CUSTOMER_RECON_TITLE_TEXT, TITLE_TEXT, CUSTOMER_RECON_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  // const [isReset, setIsReset] = useState(false);
  // const [editableItem, setEditableItem] = useState({});
  // const [showModal, setShowModal] = useState(false);
  // const [isUpdating, setIsUpdating] = useState(false);

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Customer Number', className: '', key: 'customerNumber' },
    { label: 'Customer Name', className: '', key: 'customerName' },
    { label: 'Recon GL Number', className: '', key: 'reconGlNo' },
    { label: 'Recon GL Name', className: '', key: 'reconGlName' },
    {
      label: 'Indicator',
      className: '',
      key: 'glIndicatorName',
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
    reset();
    setSelected([]);
    // setIsReset((prev) => !prev);
  };

  const initialValues = {
    accName: '',
    accountNo: '',
    chartOfParentAccountId: '',
    glIndicatorId: ''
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
    values: initialValues
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add customer recon GL
  const customerReconGLAdd = API.CUSTOMER_RECON_GL_ADD;
  const { mutate, isLoading: addInProgress } = usePost(
    customerReconGLAdd,
    onSuccess
  );

  const prepareFinalData = (initialArr, finalArr, indicatorId) => {
    const initialMap = new Map(initialArr.map((item) => [item.value, item]));
    const finalMap = new Map(finalArr.map((item) => [item.value, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ customerId: item?.value, indicatorId: indicatorId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        customerId: item?.value,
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

    const formData = prepareFinalData(
      initialSelectedItems,
      selected,
      parseInt(data?.glIndicatorId)
    );

    // const alteredList = Object.values(data?.customerGLlist);
    // const formData = prepareData(customerGLlist, alteredList, data);
    // console.log(formData);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
  };

  const handleRadioChange = (val, option) => {
    setValue('accName', '', { shouldDirty: true });
    setValue('accountNo', '', { shouldDirty: true });
    setValue('chartOfParentAccountId', '', { shouldDirty: true });
    // setValue('customerGLlist', []);
  };

  // const getSelectedValue = (data) => {
  //   setTimeout(() => {
  //     setValue('accName', data?.accName);
  //     setValue('chartOfParentAccountId', data?.id);
  //   }, 0);
  //   // setValue('accName', data?.accName);
  //   // setValue('chartOfParentAccountId', data?.id);
  // };

  const { data, isLoading, refetch } = useGET(
    API.CUSTOMER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all SPGL info
  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      spglTypeId: postingKeyTypes?.Customer,
      withRegular: isAdd || searchLayout ? true : false
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((data) => ({
    ...data,
    name: `${data?.name} (${data?.indicator})`,
    code: data?.id
  }));

  // const { greaterThan2000 } = splitArrayById(SPGLdata?.data);

  const {
    data: CustomerReconData,
    isLoading: customerGlLoading,
    isSuccess
  } = useGET(
    `${API.CUSTOMER_RECON_GL_MAP}/?glIndicatorId=${watch('glIndicatorId')}`,
    null,
    watch('glIndicatorId') ? true : false
  );

  //transformed data
  const customerGLlist = CustomerReconData?.data?.customers?.map((item) => {
    const option = {
      label: item?.name,
      value: item?.id,
      disabled: item?.customerReconGlMap?.isEditable === false,
      mapId: item?.customerReconGlMap?.id
    };
    return option;
  });

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  useEffect(() => {
    if (isSuccess) {
      setValue('accName', CustomerReconData?.data?.reconGlName, { shouldDirty: true });
      setValue('accountNo', CustomerReconData?.data?.reconGlNo, { shouldDirty: true });
      setValue('chartOfParentAccountId', CustomerReconData?.data?.reconGlId, { shouldDirty: true });
    }

    const selectedCustomers = CustomerReconData?.data?.customers
      ?.map((item) => ({
        label: item?.name,
        value: item?.id,
        isSelected: !!item?.customerReconGlMap?.id,
        mapId: item?.customerReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedCustomers?.length > 0 ? selectedCustomers : []);
    setInitialSelectedItems(
      selectedCustomers?.length > 0 ? selectedCustomers : []
    );
  }, [isSuccess, CustomerReconData]);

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
  //           id: 0,
  //           // customerGlId: finalItem.chartOfAccountId,
  //           customerId: finalItem?.id,
  //           reconGlId: formData?.chartOfParentAccountId,
  //           indicatorId: formData?.glIndicatorId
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

  const searchFields = [
    {
      label: 'Customer Name',
      name: 'customerName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Customer Number',
      name: 'customerNumber',
      type: 'text',
      placeholder: 'Enter Number'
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
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    },
    {
      label: 'Indicator',
      name: 'GLIndicatorId',
      type: 'dropdown',
      dataLabel: 'name',
      dataValue: 'id',
      options: SPGLdataList,
      placeholder: 'Select One'
    }
  ];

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
        // {
        //   label: 'Recon GL Code',
        //   type: 'autocomplete',
        //   name: 'accountNo'
        //   //   required: true,
        //   //   isParentGl: true
        // },
        {
          //   label: 'GL Name',
          name: 'accountNo',
          type: 'text',
          placeholder: 'Recon GL Code',
          disabled: true
        },
        {
          //   label: 'GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    }
    // {
    //   id: 3,
    //   name: 'customerGL',
    //   title: 'Customer GL',
    //   fields: [
    //     {
    //       type: 'checkboxGroup',
    //       name: 'customerGLlist',
    //       dataLabel: 'label',
    //       dataValue: 'value',
    //       options: customerGLlist
    //       //   options: []
    //     }
    //   ]
    // }
  ];

  const handleSelection = (data) => {
    // const filtered = data?.filter((item) => !item?.disabled);
    setSelected(data);
  };

  return (
    <>
      <PageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={CUSTOMER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CUSTOMER_RECON_LIST}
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
                        <h3 className="mb-3">{`Modify Customer Recon GL`}</h3>
                        {/* <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Customer Recon GL`}</h3> */}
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
                                      //     customerGlLoading &&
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
                                      //     `?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`,
                                      //   getSelectedValue: getSelectedValue,
                                      //   inputDisable: true,
                                      //   dataLabel: 'accountNo',
                                      //   dataValue: 'accountNo'
                                      // })}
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
                          Customer GL
                        </legend>
                        <MultiSelect
                          options={
                            customerGLlist?.length > 0 ? customerGLlist : []
                          }
                          // isOpen={true}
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
                              customerGLlist?.length > 0 &&
                              selected?.length !== customerGLlist?.length
                            )
                              return `${selected?.length} Selected out of ${customerGLlist?.length}`;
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
                  customQuery="&isReconGL=true&reconGLFor=customer"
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
                customQuery="&isReconGL=true&reconGLFor=customer"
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

export default CustomerReconGLconfig;
