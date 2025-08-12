import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { FaEye } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import SupplierValidationSchema from '../../components/centralconfiguration/validation/supplierValidationSchema';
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
import { postingKeyTypes } from '../../utils/constants';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';

const Supplier = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { SUPPLIER_TITLE_TEXT, TITLE_TEXT, SUPPLIER_LIST } =
    BREADCRUMB_TEXT.accPayable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isOperatingSupplier, setIsOperatingSupplier] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [isView, setIsView] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Group', className: '', key: 'groupName' },
    { label: 'Supplier Number', className: '', key: 'supplierNumber' },
    { label: 'Supplier Name', className: '', key: 'name' },
    { label: 'Supplier Code', className: '', key: 'supplierCode' },
    { label: 'Mobile', className: '', key: 'mobileNumber' },
    { label: 'Cheque Name', className: '', key: 'chequeName' },
    {
      label: 'Status',
      key: 'status',
      render: (val) => <BooleanStatusFieldRender value={val} />
    }
  ];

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

  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      //spglTypeId: postingKeyTypes?.Vendor,
      //withRegular: isAdd || searchLayout ? true : false
      reconGLFor:1
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data.map(item=> ({label: item.name, value: item.id}));

  const initialValues = {
    groupId: '',
    name: '',
    supplierNumber: '',
    supplierCode: '',
    chequeName: '',
    chartOfParentAccountId: '',
    accName: '',
    accountNo: '',
    address: '',
    mobileNumber: '',
    emailAddress: '',
    contactPerson: '',
    reconGlIds: [],
    tinNumber: '',
    routingNumber: '',
    bankId: '',
    branchId: '',
    bankAccountId: '',
    bankAccountName: '',
    withHoldingTaxType: '',
    withHoldingTaxCode: '',
    currencyInformationId: '',
    binNumber: '',
    department: '',
    designation: '',
    paymentTerms: '',
    isReverseEntry: false,
    status: true
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(SupplierValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          name: editableItem?.name ?? '',
          supplierNumber: editableItem?.supplierNumber ?? '',
          chequeName: editableItem?.chequeName ?? '',
          groupId: editableItem?.groupId?.toString() ?? '',

          chartOfParentAccountId: editableItem?.reconGlId ?? '',
          accName: editableItem?.reconGlName ?? '',
          accountNo: editableItem?.reconGlNo ?? '',

          address: editableItem?.address ?? '',
          mobileNumber: editableItem?.mobileNumber ?? '',
          emailAddress: editableItem?.emailAddress ?? '',
          contactPerson: editableItem?.contactPerson ?? '',
          tinNumber: editableItem?.tinNumber ?? '',

          routingNumber: editableItem?.routingNumber ?? '',
          bankId: editableItem?.bankId?.toString() ?? '',
          branchId: editableItem?.bankBranchId?.toString() ?? '',
          bankAccountId: editableItem?.bankAccountId?.toString() ?? '',
          bankAccountName: editableItem?.bankAccountName ?? '',

          reconGlIds: editableItem.supplierMaps.map(i=> ({label: i.reconGlName, value: i.reconGlId})),

          withHoldingTaxType:
            editableItem?.withHoldingTaxType?.toString() ?? '',
          withHoldingTaxCode:
            editableItem?.withHoldingTaxCode?.toString() ?? '',
          currencyInformationId:
            editableItem?.currencyInformationId?.toString() ?? '',
          binNumber: editableItem?.binNumber ?? '',
          ...(isUpdating && editableItem?.hasReverseEntry
            ? {}
            : { isReverseEntry: false }),

          department: editableItem?.department ?? '',
          designation: editableItem?.designation ?? '',
          paymentTerms: editableItem?.paymentTerms?.toString() ?? '',
          supplierCode: editableItem?.supplierCode || '',
          status: !!editableItem?.status
        }
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add supplier
  const supplierAdd = API.ADD_SUPPLIER;
  const { mutate, isLoading: addInProgress } = usePost(supplierAdd, onSuccess);

  //update supplier
  const supplierUpdate = API.UPDATE_SUPPLIER;
  const { mutate: SupplierUpdate, isLoading: isSupplierUpdating } = usePut(
    supplierUpdate,
    onSuccess
  );

  //delete supplier
  const deleteSupplier = API.DELETE_SUPPLIER;
  const { mutate: SupplierDelete } = useDelete(deleteSupplier, onSuccess);

  const onSubmit = (data) => {
    if (parseInt(data?.bankId) > 0 && !parseInt(data?.bankAccountId) > 0) {
      notifyError('Bank Account Information is required');
      return;
    }

    const formData = {
      reconGlIds: data?.reconGlIds.map(i=> i.value),
      name: data?.name ?? '',
      chequeName: data?.chequeName ?? '',
      groupId: parseInt(data?.groupId) > 0 ? parseInt(data?.groupId) : null,
      reconGlId:
        parseInt(data?.chartOfParentAccountId) > 0
          ? parseInt(data?.chartOfParentAccountId)
          : null,
      bankAccountId:
        parseInt(data?.bankAccountId) > 0
          ? parseInt(data?.bankAccountId)
          : null,
      address: data?.address ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      emailAddress: data?.emailAddress ?? '',
      contactPerson: data?.contactPerson ?? '',
      tinNumber: data?.tinNumber ?? '',
      withHoldingTaxType:
        parseInt(data?.withHoldingTaxType) > 0
          ? parseInt(data?.withHoldingTaxType)
          : null,
      withHoldingTaxCode:
        parseInt(data?.withHoldingTaxCode) > 0
          ? parseInt(data?.withHoldingTaxCode)
          : null,
      currencyInformationId:
        parseInt(data?.currencyInformationId) > 0
          ? parseInt(data?.currencyInformationId)
          : null,
      paymentTerms:
        parseInt(data?.paymentTerms) > 0 ? parseInt(data?.paymentTerms) : null,
      binNumber: data?.binNumber ?? '',
      designation: data?.designation ?? '',
      department: data?.department ?? '',
      supplierCode: data?.supplierCode || '',
      status: Boolean(data?.status),
      isReverseEntry: Boolean(data?.isReverseEntry)
    };

    if (isUpdating) {
      SupplierUpdate({ id: editableItem?.id, ...formData });
    } else mutate({ ...formData });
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

  //export supplier list
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const supplierDownload = API.DOWNLOAD_SUPPLIER;
  const handleExport = () => {
    const fileName = 'Suppliers';
    downloadExcel(
      supplierDownload,
      { ...searchValues, isOperatingSupplier: isOperatingSupplier },
      fileName
    );
  };

  // Get all supplier list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_LIST_SUPPLIER +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}&isOperatingSupplier=${isOperatingSupplier}`,
    searchValues,
    hasViewPermission
  );

  //all drop downs
  const { data: groupDropDown } = useGET(API.SUPPLIER_GROUPS_DD);

  //----------------------------- groups -----------------------------
  const { data: GrDropDown } = useGET(
    API.SUPPLIER_GROUPS_DD,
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
  //----------------------------- tax codes -----------------------------
  const { data: TaxCodes } = useGET(
    API.TAX_CODE_DD,
    null,
    isAdd ? true : false
  );
  const TaxCodesDropDown =
    TaxCodes?.data?.length > 0
      ? TaxCodes?.data?.map((taxCode) => ({
          name: `${taxCode.name}`,
          id: taxCode.id
        }))
      : [];
  //----------------------------- tax types -----------------------------
  const { data: TaxTypes } = useGET(
    API.TAX_TYPE_DD,
    null,
    isAdd ? true : false
  );
  const TaxTypesDropDown =
    TaxTypes?.data?.length > 0
      ? TaxTypes?.data?.map((taxType) => ({
          name: `${taxType.name}`,
          id: taxType.id
        }))
      : [];
  //----------------------------- banks -----------------------------
  const { data: BankDropDown } = useGET(
    API.DROPDOWN_BANK,
    null,
    isAdd ? true : false
  );
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    isAdd && watch('bankId') ? true : false
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    isAdd && watch('branchId') ? true : false
  );

  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name
        }))
      : [];

  const { data: BranchDetails } = useGET(
    `${API.BANK_BRANCH_ID}/${watch('branchId') ?? ''}`,
    null,
    isAdd && watch('branchId') ? true : false
  );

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
    if (isEmptyObject(data)) {
      if (field === 'groupId') {
        setValue('groupId', '', { shouldDirty: true });
        setValue('department', '', { shouldDirty: true });
        setValue('designation', '', { shouldDirty: true });
        setValue('accountNo', '', { shouldDirty: true });
        setValue('accName', '', { shouldDirty: true });
        setValue('chartOfParentAccountId', '', { shouldDirty: true });
      }

      if (field === 'bankId') {
        setValue('branchId', '', { shouldDirty: true });
        setValue('bankAccountId', '', { shouldDirty: true });
        setValue('bankAccountName', '', { shouldDirty: true });
        setValue('routingNumber', '', { shouldDirty: true });
      }

      if (field === 'branchId') {
        setValue('bankAccountId', '', { shouldDirty: true });
        setValue('bankAccountName', '', { shouldDirty: true });
      }
    }

    if (isUpdating && field === 'groupId') {
      setValue('department', editableItem?.department || '', {
        shouldDirty: true
      });
      setValue('designation', editableItem?.designation || '', {
        shouldDirty: true
      });
    }

    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName, {
        shouldDirty: true
      });
  };

  const handleView = (data) => {
    setIsAdd(false);
    setIsUpdating(false);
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
    ['Group', 'groupName'],
    ['Supplier Number', 'supplierNumber'],
    ['Name', 'name'],
    ['Cheque Name', 'chequeName'],
    ['Designation', 'designation'],
    ['Department', 'department'],
    ['Status', 'status'],

    ['Recon GL Code', 'reconGlNo'],
    ['GL Name', 'reconGlName'],

    ['Address', 'address'],
    ['Mobile Number', 'mobileNumber'],
    ['Contact Person', 'contactPerson'],
    ['E-mail', 'emailAddress'],

    ['Bank', 'bankName'],
    ['Branch', 'bankBranchName'],
    ['Account', 'bankAccountNumber'],
    ['Routing Number', 'routingNumber'],
    ['Account Name', 'bankAccountName'],

    ['TIN Number', 'tinNumber'],
    ['Withholding Tax Type', 'withHoldingTaxTypeName'],
    ['Payment Terms', 'paymentTermsName'],
    ['Withholding Tax Code', 'withHoldingTaxCodeName'],
    ['BIN Number', 'binNumber'],
    ['Currency', 'currencyCode'],
    ['Supplier Code', 'supplierCode']
  ]);

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
    setSearchLayout(false);
  };

  const handleDelete = (item) => {
    // console.log(item);
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          SupplierDelete(id);
        }
      });
    }
  };

  useEffect(() => {
    setValue('routingNumber', BranchDetails?.data?.routingNumber || '', {
      shouldDirty: true
    });
  }, [BranchDetails]);

  // useEffect(() => {
  //   setValue('bankAccountName', '');
  // }, [watch('branchId')]);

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
      name: 'supplierInfo',
      title: 'Supplier Information',
      fields: [
        {
          label: 'Group',
          name: 'groupId',
          type: 'dropdown',
          placeholder: 'Select Group',
          options: GroupsDropDown,
          dataLabel: 'name',
          dataValue: 'id',
          required: true
        },
        {
          label: 'Supplier Number',
          name: 'supplierNumber',
          type: 'text',
          placeholder: 'Auto generated',
          required: false,
          disabled: true
        },
        {
          label: 'Name',
          name: 'name',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        },
        {
          label: 'Cheque Name',
          name: 'chequeName',
          type: 'text',
          placeholder: 'Enter Cheque Name'
          // required: true
        },
        {
          label: 'Designation',
          name: 'designation',
          type: 'text',
          placeholder: 'Enter Designation',
          required: false
        },
        {
          label: 'Department',
          name: 'department',
          type: 'text',
          placeholder: 'Enter Department',
          required: false
        },
        {
          label: 'Supplier Code',
          name: 'supplierCode',
          type: 'text',
          placeholder: 'Enter Supplier Code',
          required: true
        },
        {
          label: 'Status',
          name: 'status',
          type: 'status'
        },
        isUpdating && editableItem?.hasReverseEntry === true
          ? {}
          : {
              label: 'Create Customer',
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
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          dataLabel: 'name',
          dataValue: 'id',
          options: SPGLdataList
        }
        // {
        //   label: 'Recon GL Code',
        //   type: 'autocomplete',
        //   name: 'accountNo'
        //   // required: true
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
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'text',
          placeholder: 'Enter Mobile Number',
          isPhone: true
        },
        {
          label: 'Contact Person',
          name: 'contactPerson',
          type: 'text',
          placeholder: 'Enter Contact Name'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail'
          // required: true
        }
      ]
    },
    {
      id: 4,
      name: 'bankInfo',
      title: 'Bank Information',
      fields: [
        {
          label: 'Bank',
          name: 'bankId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BankDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Branch',
          name: 'branchId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Account',
          name: 'bankAccountId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchWiseAccountList,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Routing Number',
          name: 'routingNumber',
          type: 'text',
          placeholder: 'Routing Number',
          disabled: true
        },
        {
          label: 'Account Name',
          name: 'bankAccountName',
          type: 'text',
          placeholder: 'Select Account',
          disabled: true
        }
      ]
    },
    {
      id: 5,
      name: 'taxPaymentInfo',
      title: 'Tax Payment Information',
      fields: [
        //   {
        //     label: 'Amount In Words: ',
        //     name: 'amountInWords',
        //     type: 'labelText',
        //     placeholder: 'Total Amount In Words',
        //     disabled: true
        //   },
        // {
        //   label: 'Attachments:',
        //   name: 'files',
        //   type: 'attachments'
        // },
        {
          label: 'TIN Number',
          name: 'tinNumber',
          type: 'text',
          placeholder: 'Enter TIN Number'
          // required: true,
        },
        {
          label: 'Withholding Tax Type',
          name: 'withHoldingTaxType',
          type: 'dropdown',
          placeholder: 'Select One',
          options: TaxTypesDropDown,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Payment Terms',
          name: 'paymentTerms',
          type: 'dropdown',
          placeholder: 'Select One',
          options: TermsDropDown,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Withholding Tax Code',
          name: 'withHoldingTaxCode',
          type: 'dropdown',
          placeholder: 'Select One',
          options: TaxCodesDropDown,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'BIN Number',
          name: 'binNumber',
          type: 'text',
          placeholder: 'Enter BIN Number'
          // required: true,
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: CurrencyDropDown,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        }
      ]
    }
  ];

  const searchFields = [
    {
      label: 'Group',
      name: 'groupId',
      type: 'reactInputDropDown',
      dataLabel: 'name',
      dataCode: 'id',
      placeholder: 'Select Group',
      options: groupDropDown?.data || []
    },
    {
      label: 'Supplier Number',
      name: 'supplierNumber',
      type: 'text',
      placeholder: 'Enter Supplier Number'
    },
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Supplier Code',
      name: 'supplierCode',
      type: 'text',
      placeholder: 'Enter Supplier Code'
    },
    {
      label: 'Supplier Mobile',
      name: 'mobileNumber',
      type: 'text',
      placeholder: 'Enter Mobile Number'
    },
    {
      label: 'Cheque Name',
      name: 'chequeName',
      type: 'text',
      placeholder: 'Enter Cheque Name'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      placeholder: 'Select status'
    }
  ];

  const operatingSuppliers = 'Airline Suppliers';
  const otherSuppliers = 'Other Suppliers';
  const myTable = (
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
  );

  return (
    <>
      <PageTitle motherMenu={TITLE_TEXT} activeMenu={SUPPLIER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_LIST}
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
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Supplier`}</h3>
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
                              {item?.fields
                                ?.filter((field) => {
                                  const selectedGroupId = parseInt(
                                    watch('groupId')
                                  );

                                  if (selectedGroupId === 3) {
                                    return (
                                      field?.name === 'department' ||
                                      field?.name === 'designation' ||
                                      field?.name !== 'agencyCode'
                                    );
                                  } else if (selectedGroupId === 2) {
                                    return (
                                      field?.name === 'agencyCode' ||
                                      (field?.name !== 'department' &&
                                        field?.name !== 'designation')
                                    );
                                  } else {
                                    return (
                                      field?.name !== 'department' &&
                                      field?.name !== 'designation' &&
                                      field?.name !== 'agencyCode'
                                    );
                                  }
                                })
                                ?.map((field, filedIndex) => (
                                  <Col
                                    xs={12}
                                    sm={12}
                                    md={12}
                                    lg={
                                      field?.type === 'checkboxGroup' ? 12 : 6
                                    }
                                    key={field?.name + filedIndex}>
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
                                        control={control}
                                        errors={errors}
                                        {...(field?.type ===
                                          'checkboxGroup' && {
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
                                        {...(field?.type ===
                                          'searchableMultiselectDropdown' && {
                                          dataLabel: field?.dataLabel,
                                          dataValue: field?.dataValue,
                                          options: field?.options,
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
                                            `?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`,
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
                            addInProgress || isSupplierUpdating || !isDirty
                          }>
                          {FORM_TEXTS.CLEAR}
                        </button>

                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          disabled={
                            addInProgress || isSupplierUpdating || !isDirty
                          }>
                          {FORM_TEXTS.SUBMIT}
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
                  status={true}
                  customQuery="&isReconGL=true&reconGLFor=vendor"
                  //   {...(currentTab !== SUPPLIER_TAB_NAME && {
                  //     allowedTransaction: 'A'
                  //   })}
                />
              </>
            )}

            {/*...................... View Supplier ......................*/}
            {isView && (
              <CommonModal show={true} size={'lg'}>
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`Supplier Details`}</h3>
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
                        padding: '0 2% 2%'
                      }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      <Row>
                        {item?.fields
                          ?.filter((f) => f?.name !== 'isReverseEntry')
                          ?.map((field, filedIndex) => (
                            <Fragment key={filedIndex}>
                              {field?.type === 'searchableMultiselectDropdown' ? (
                                <table
                                  className="table table-responsive table-hover"
                                  style={{ marginBottom: '-2px' }}>
                                  <thead className="text-center thead-primary">
                                    <tr>
                                      <th className="p-2 text-white text-wrap w-25">
                                        Recon GL No
                                      </th>
                                      <th className="p-2 text-white w-50">
                                        Recon GL Name
                                      </th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {editableItem?.supplierMaps?.length > 0 ? (
                                      editableItem?.supplierMaps?.map(
                                        (item, index) => (
                                          <tr key={index}>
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
                <Tabs
                  defaultActiveKey={operatingSuppliers}
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(selectedTab) => {
                    selectedTab === operatingSuppliers
                      ? setIsOperatingSupplier(true)
                      : setIsOperatingSupplier(false);
                  }}>
                  <Tab eventKey={operatingSuppliers} title={operatingSuppliers}>
                    {myTable}
                  </Tab>
                  <Tab eventKey={otherSuppliers} title={otherSuppliers}>
                    {myTable}
                  </Tab>
                </Tabs>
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

export default Supplier;

