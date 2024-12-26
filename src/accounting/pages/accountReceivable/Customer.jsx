import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { FaEye } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import CustomerValidationSchema from '../../components/centralconfiguration/validation/CustomerValidationSchema';
import { BooleanStatusFieldRender } from '../../components/common/CheapComponents';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import SearchModal from '../../components/common/SearchModal';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { allowOnlyPhoneNumber, isEmptyObject } from '../../utils/commonFunc';
import { booleanOptions, postingKeyTypes } from '../../utils/constants';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';

const Customer = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CUSTOMER_TITLE_TEXT, TITLE_TEXT, CUSTOMER_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [isView, setIsView] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    {
      label: 'Group',
      key: 'customerGroupName'
    },
    {
      label: 'Customer Number',
      className: 'text-center',
      key: 'customerNumber'
    },
    { label: 'Customer Name', className: '', key: 'customerName' },
    { label: 'Agency Code', className: 'text-center', key: 'agencyCode' },
    { label: 'Mobile', className: '', key: 'mobileNumber' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'status',
      render: (value) => <BooleanStatusFieldRender value={value} />
    }
  ];

  //export customer list
  const { downloadExcel } = useExcelDownload();
  const customerExport = API.CUSTOMER_EXPORT;
  const handleExport = () => {
    const fileName = 'Customer';
    downloadExcel(customerExport, searchValues, fileName);
  };

  // Get all customer list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_LIST_CUSTOMER +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      spglTypeId: postingKeyTypes?.Customer,
      withRegular: isAdd || searchLayout ? true : false
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((item) => {
    const customerMapItem = editableItem?.customerMaps?.find(
      (mapItem) => mapItem.indicatorId === item?.id
    );

    let option = {
      value: Boolean(customerMapItem !== undefined),
      label: `${item?.name} (${item?.indicator})`,
      title: `${item?.reconGlNo} - ${item?.reconGlName}`,
      id: item?.id,
      disabled: Boolean(
        customerMapItem !== undefined && customerMapItem.isEditable === false
      )
    };

    return option;
  });

  const handleView = (data) => {
    // console.log(data);
    setEditableItem(data);
    setIsView(true);
  };

  const getValue = (key) => {
    const propertyKey = detailsKeyValueMap.get(key);
    return propertyKey
      ? editableItem[propertyKey] === true
        ? 'Active'
        : editableItem[propertyKey] === false
          ? 'Inactive'
          : editableItem[propertyKey]
      : 'N/A';
  };

  const detailsKeyValueMap = new Map([
    ['Group', 'customerGroupName'],
    ['Customer Number', 'customerNumber'],
    ['Name', 'customerName'],
    ['Manager Name', 'accountManager'],
    ['Agency Code', 'agencyCode'],
    ['Status', 'status'],

    ['Recon GL Code', 'reconGlNo'],
    ['GL Name', 'reconGlName'],

    ['Address', 'address'],
    ['City', 'city'],
    ['Mobile Number', 'mobileNumber'],
    ['Zone Code', 'zoneCode'],
    ['E-mail', 'emailAddress'],
    ['Zone Name', 'zoneName'],

    ['Payment Terms', 'paymentTerm'],
    ['Currency', 'currencyName']
  ]);

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
    setSearchLayout(false);
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          CustomerDelete(id);
        }
      });
    }
  };

  const handleAddBtn = () => {
    setValue('status', true, { shouldDirty: true });
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setIsView(false);
    setEditableItem({});
    resetFormHandler();
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
  };

  const initialIndicatorIds = SPGLdataList?.reduce((acc, item, index) => {
    if (item?.value) {
      acc[`true-${index}`] = { id: item?.id, value: item?.value };
      return acc;
    }

    acc[`false-${index}`] = { id: item?.id, value: item?.value };
    return acc;
  }, {});

  const initialValues = {
    accName: '',
    accountManager: '',
    accountNo: '',
    address: '',
    agencyCode: '',
    chartOfParentAccountId: '',
    city: '',
    currencyInformationId: '',
    customerGroupId: '',
    customerName: '',
    customerNumber: '',
    emailAddress: '',
    indicatorIds: initialIndicatorIds,
    isReverseEntry: false,
    mobileNumber: '',
    paymentTermId: '',
    status: true,
    zoneCode: '',
    zoneName: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(CustomerValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          paymentTermId: editableItem?.paymentTermId?.toString() ?? '',
          currencyInformationId:
            editableItem?.currencyInformationId?.toString() || '',
          customerGroupId: editableItem?.customerGroupId?.toString() || '',
          zoneCode: editableItem?.zoneCode ?? '',
          zoneName: editableItem?.zoneName ?? '',
          customerName: editableItem?.customerName || '',
          customerNumber: editableItem?.customerNumber || '',
          address: editableItem?.address ?? '',
          emailAddress: editableItem?.emailAddress || '',
          mobileNumber: editableItem?.mobileNumber || '',
          indicatorIds: initialIndicatorIds,

          chartOfParentAccountId: editableItem?.reconGlId || '',
          accName: editableItem?.reconGlName || '',
          accountNo: editableItem?.reconGlNo || '',
          isReverseEntry: false,
          city: editableItem?.city || '',
          accountManager: editableItem?.accountManager ?? '',
          status: !!editableItem?.status,
          agencyCode: editableItem?.agencyCode ?? ''
        }
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add customer
  const customerAdd = API.ADD_CUSTOMER;
  const { mutate, isLoading: addInProgress } = usePost(customerAdd, onSuccess);

  //update customer
  const updateCustomer = API.UPDATE_CUSTOMER;
  const { mutate: CustomerUpdate, isLoading: isCustomerUpdating } = usePut(
    updateCustomer,
    onSuccess
  );

  //delete customer
  const deleteCustomer = API.DELETE_CUSTOMER;
  const { mutate: CustomerDelete } = useDelete(deleteCustomer, onSuccess);

  const onSubmit = (data) => {
    const formData = {
      indicatorIds: Object.values(data?.indicatorIds)
        ?.map((item) => (item?.value === true ? item?.id : null))
        ?.filter((id) => id !== null),
      customerName: data?.customerName ?? '',
      reconGlId:
        parseInt(data?.chartOfParentAccountId) > 0
          ? parseInt(data?.chartOfParentAccountId)
          : null,
      paymentTermId:
        parseInt(data?.paymentTermId) > 0
          ? parseInt(data?.paymentTermId)
          : null,
      currencyInformationId:
        parseInt(data?.currencyInformationId) > 0
          ? parseInt(data?.currencyInformationId)
          : null,
      customerGroupId:
        parseInt(data?.customerGroupId) > 0
          ? parseInt(data?.customerGroupId)
          : null,
      zoneCode: data?.zoneCode ?? '',
      zoneName: data?.zoneName ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      emailAddress: data?.emailAddress || null,
      address: data?.address ?? '',
      city: data?.city ?? '',
      accountManager: data?.accountManager ?? '',
      status: Boolean(data?.status),
      agencyCode: data?.agencyCode ?? ''
    };

    if (isUpdating) {
      CustomerUpdate({ id: editableItem?.id, ...formData });
    } else
      mutate({ isReverseEntry: Boolean(data?.isReverseEntry), ...formData });
  };

  const getSelectedValue = (data) => {
    if (isEmptyObject(data)) {
      setValue('accName', '', { shouldDirty: true });
      setValue('chartOfParentAccountId', '', { shouldDirty: true });
      return;
    }

    setValue('accName', data?.accName, { shouldDirty: true });
    setValue('chartOfParentAccountId', data?.id, { shouldDirty: true });
  };

  //all drop downs
  const { data: customerGroupOptions } = useGET(API.CUSTOMER_GROUPS_DD);

  const { data: GrDropDown } = useGET(
    API.CUSTOMER_GROUPS_DD,
    null,
    isAdd ? true : false
  );
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  //----------------------------- payment terms -----------------------------
  const { data: PaymentTerms } = useGET(
    API.PAYMENT_TERMS_DD,
    null,
    isAdd ? true : false
  );
  const TermsDropDown =
    PaymentTerms?.data?.length > 0
      ? PaymentTerms?.data?.map((paymentTerms) => ({
          name: `${paymentTerms.name}`,
          id: paymentTerms.id
        }))
      : [];

  const { data: CurrencyList } = useGET(
    `${API.currencydropdownyear}`,
    null,
    isAdd ? true : false
  );

  const CurrencyDropDown =
    CurrencyList?.data?.length > 0
      ? CurrencyList?.data?.map((cur) => ({
          name: `${cur.name} (${cur.code})`,
          id: cur.id
        }))
      : [];

  const getSelectedValueFromDropDown = (data, field) => {
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName, { shouldDirty: true });
  };

  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />, // View icon
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View
    },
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

  const sections = [
    {
      id: 1,
      name: 'customerInfo',
      title: 'Customer Information',
      fields: [
        {
          label: 'Group',
          name: 'customerGroupId',
          type: 'dropdown',
          placeholder: 'Select Group',
          options: GroupsDropDown,
          dataLabel: 'name',
          dataValue: 'id',
          required: true
        },
        {
          label: 'Customer Number',
          name: 'customerNumber',
          type: 'text',
          placeholder: 'Auto generated',
          disabled: true
        },
        {
          label: 'Name',
          name: 'customerName',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        },
        {
          label: 'Manager Name',
          name: 'accountManager',
          type: 'text',
          placeholder: 'Enter Name',
          required: false
        },
        {
          label: 'Agency Code',
          name: 'agencyCode',
          type: 'text',
          placeholder: 'Enter Code',
          required: true
        },
        {
          label: 'Status',
          name: 'status',
          type: 'status',
          required: false,
          onchange: (e) => {
            setValue('status', Boolean(e?.target?.checked), {
              shouldDirty: true
            });
          }
        },
        {},
        isUpdating && editableItem?.hasReverseEntry === true
          ? {}
          : {
              label: 'Create Supplier',
              name: 'isReverseEntry',
              type: 'checkbox',
              text: 'Yes'
            }
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'Recon GL Map',
      fields: [
        {
          type: 'checkboxGroup',
          name: 'indicatorIds',
          dataLabel: 'label',
          dataValue: 'value',
          options: SPGLdataList
        }
        // {
        //   label: 'Recon GL Code',
        //   type: 'autocomplete',
        //   name: 'accountNo'
        //   // isParentGl: true
        // },
        // {
        //   label: 'GL Name',
        //   name: 'accName',
        //   type: 'text',
        //   placeholder: 'GL Name',
        //   disabled: true
        // }
      ]
    },
    {
      id: 3,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
        {
          label: 'Address',
          name: 'address',
          type: 'textarea',
          placeholder: 'Enter Address'
        },
        {
          label: 'City',
          name: 'city',
          type: 'text',
          placeholder: 'Enter City'
        },
        {
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'text',
          placeholder: 'Enter Mobile Number',
          isPhone: true
        },
        {
          label: 'Zone Code',
          name: 'zoneCode',
          type: 'text',
          placeholder: 'Enter Zone Code'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail'
        },
        {
          label: 'Zone Name',
          name: 'zoneName',
          type: 'text',
          placeholder: 'Enter Zone Name'
        }
      ]
    },
    {
      id: 4,
      name: 'paymentInfo',
      title: 'Payment Information',
      fields: [
        {
          label: 'Payment Terms',
          name: 'paymentTermId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: TermsDropDown,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: CurrencyDropDown,
          dataLabel: 'name',
          dataValue: 'id'
        }
      ]
    }
  ];

  const searchFields = [
    {
      label: 'Group',
      name: 'customerGroupId',
      type: 'reactInputDropDown',
      dataLabel: 'name',
      dataCode: 'id',
      options: customerGroupOptions?.data || [],
      placeholder: 'Select Group'
    },
    {
      label: 'Customer Number',
      name: 'customerNumber',
      type: 'text',
      placeholder: 'Enter Number'
    },
    {
      label: 'Customer Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Email Address',
      name: 'emailAddress',
      type: 'text',
      placeholder: 'Enter Email'
    },
    {
      label: 'Mobile Number',
      name: 'mobileNumber',
      type: 'text',
      placeholder: 'Enter Mobile Number'
    },
    {
      label: 'Agency Code',
      name: 'agencyCode',
      type: 'text',
      placeholder: 'Enter Agency Code'
    },
    {
      label: 'Zone Code',
      name: 'zoneCode',
      type: 'text',
      placeholder: 'Enter Zone Code'
    },
    {
      label: 'Manager',
      name: 'accountManager',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      options: booleanOptions(true),
      placeholder: 'Select Status'
    }
  ];

  return (
    <>
      <PageTitle motherMenu={TITLE_TEXT} activeMenu={CUSTOMER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CUSTOMER_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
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
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Customer`}</h3>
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
                            key={item?.id + index}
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
                              {item?.fields?.map((field, fieldIndex) => (
                                <Col
                                  xs={12}
                                  sm={12}
                                  md={12}
                                  lg={field?.type === 'checkboxGroup' ? 12 : 6}
                                  key={fieldIndex}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      required={field?.required}
                                      errors={errors}
                                      control={control}
                                      {...(field?.type === 'checkboxGroup' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        height: 70
                                        // setValue: setValue,
                                        // getValue: getValues,
                                        // isReset: isReset,
                                        // showSearch: true,
                                        // isLoading:
                                        //   customerGlLoading &&
                                        //   !!watch('chartOfParentAccountId')
                                        //     ? true
                                        //     : false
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
                                      {...(field?.type === 'text' &&
                                        field?.isPhone && {
                                          onKeyPress: (e) =>
                                            allowOnlyPhoneNumber(e)
                                        })}
                                      {...(field?.type === 'autocomplete' && {
                                        placeholder: field?.isParentGl
                                          ? 'Enter GL Code'
                                          : 'Enter Recon GL Code',
                                        asyncOptionsUrl:
                                          (field?.isParentGl
                                            ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                            : API.GlCode) +
                                          `?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`,
                                        getSelectedValue: getSelectedValue,
                                        dataLabel: 'accountNo',
                                        dataValue: 'accountNo',
                                        onPasteAutoFill: true,
                                        inputDisable: false
                                      })}
                                      {...(field?.type === 'checkbox' && {
                                        text: field?.text
                                      })}
                                      //   {...field}
                                    />
                                    {field?.type === 'autocomplete' && (
                                      <Button
                                        className="position-absolute top-0 p-2"
                                        variant="outline-primary"
                                        style={{ right: 0 }}
                                        onClick={() => {
                                          setShowModal(true);
                                        }}>
                                        <BiSearch size={25} />
                                      </Button>
                                    )}
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </fieldset>
                        ))}
                      </div>
                      <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                        <button
                          type="reset"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}
                          disabled={
                            addInProgress || isCustomerUpdating || !isDirty
                          }>
                          {FORM_TEXTS.CLEAR}
                        </button>

                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          disabled={
                            addInProgress || isCustomerUpdating || !isDirty
                          }>
                          {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
                        </Button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'c'}
                  getItemFromParentGlTable={(data) => {
                    if (!data) {
                      setValue('accName', '', { shouldDirty: true });
                      return;
                    }
                    setValue('accName', data?.accName, { shouldDirty: true });
                    setValue('chartOfParentAccountId', data?.id, {
                      shouldDirty: true
                    });
                    setValue('accountNo', data?.accountNo, {
                      shouldDirty: true
                    });
                    clearErrors('accountNo');
                  }}
                  customQuery="&isReconGL=true&reconGLFor=customer"
                  status={true}
                />
              </>
            )}

            {/*...................... View Customer ......................*/}
            {isView && (
              <CommonModal show={true} size={'lg'}>
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`Customer Details`}</h3>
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
                        padding: '0 2% 2%'
                      }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      <Row>
                        {item?.fields
                          ?.filter(
                            (f) =>
                              f?.name !== 'isReverseEntry' &&
                              Object.keys(f || {}).length > 0
                          )
                          ?.map((field, ind) => (
                            <Fragment key={ind}>
                              {field?.type === 'checkboxGroup' ? (
                                <table
                                  className="table table-responsive table-hover"
                                  style={{ marginBottom: '-2px' }}>
                                  <thead className="text-center thead-primary">
                                    <tr>
                                      <th className="p-2 text-white text-wrap w-25">
                                        Indicator
                                      </th>
                                      <th className="p-2 text-white text-wrap w-25">
                                        Recon GL No
                                      </th>
                                      <th className="p-2 text-white w-50">
                                        Recon GL Name
                                      </th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {editableItem?.customerMaps?.length > 0 ? (
                                      editableItem?.customerMaps?.map(
                                        (item, index) => (
                                          <tr key={index}>
                                            <td>{`${item?.indicatorName} (${item?.indicator})`}</td>
                                            <td>{`${item?.reconGlNo}`}</td>
                                            <td>{`${item?.reconGlName}`}</td>
                                          </tr>
                                        )
                                      )
                                    ) : (
                                      <tr>
                                        <td
                                          colSpan={3}
                                          className="text-danger text-center">
                                          No Information Found!
                                        </td>{' '}
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              ) : (
                                <Col
                                  xs={12}
                                  sm={12}
                                  md={12}
                                  lg={6}
                                  key={field?.name}>
                                  <div
                                    // style={{ border: '1px solid red' }}
                                    className="row">
                                    <div className="col-6 fw-bold">
                                      {field?.label}:
                                    </div>
                                    <div className="col-6">
                                      {getValue(field?.label)}
                                    </div>
                                  </div>
                                </Col>
                              )}
                            </Fragment>
                          ))}
                      </Row>
                    </fieldset>
                  ))}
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

export default Customer;
