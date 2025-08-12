import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row,
  Table
} from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API as ReqAPI } from '../../../requisition/api/endpoints';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
import RequisitionUseGet from '../../../requisition/hooks/useGet';
import { API } from '../../api/endpoints';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import formatTransaction from '../../pages/reports/transactionHelper';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { allowOnlyNumber } from '../../utils/commonFunc';
import formatDate from '../../utils/formatDate';
import toWords from '../../utils/numberToWordsBD';
import CommonInputFields, { Label } from '../common/CommonInputFields';
import CommonModal from '../common/CommonModal';
import SearchModal from '../common/SearchModal';
import PreviewInvoiceAttachments from '../invoice/PreviewInvoiceAttachments';
import styles from './Journals.module.css';
import { postingKeyTypes as postingKeyCategoryTypes } from '../../utils/constants';

//add more props to reuse this component in other places like in customer, vendor etc
const Journals = ({
  invoiceDataRefetch = () => {},
  invoiceEditData = {},
  invoiceEditDataLoading = false,
  hasInvoiceId = false,
  documentTypeFilter = '',
  getMenuName = () => {},
  resetInvoiceEditData = async () => {}
}) => {
  const [deletedIds, setDeletedIds] = useState(['']);
  const [reqID, setReqID] = useState('');
  const [reqAttachments, setReqAttachments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [saveTempModal, setSaveTempModal] = useState(false);
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const [modalName, setModalName] = useState('');
  const [tempName, setTempName] = useState('');
  const [includeChequeInfo, setIncludeChequeInfo] = useState(false);
  const [shouldResetForm, setShouldResetForm] = useState(false);

  const [isResponsive, setIsResponsive] = useState(window.innerWidth <= 1980);

  useEffect(() => {
    const handleResize = () => {
      setIsResponsive(window.innerWidth <= 1980);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const postingKeyCategoryTypesMap = new Map([
    ['/supplier-invoice', 1],
    ['/customer-invoice', 2],
    ['/bank-payment', 3],
    ['/jv-entry', 4]
  ]);

  const location = useLocation();
  const { pathname } = location || {};

  const currentPostingKeyCategoryId = getMenuName({
    pathname,
    MapToCheck: postingKeyCategoryTypesMap
  });

  const isBankPath =
    currentPostingKeyCategoryId === postingKeyCategoryTypes?.Bank;

  const journalDetailSingleRow = {
    postingKeyId: '',
    reconGlId: '',
    cpc: '',
    drAmount: '',
    crAmount: '',
    accParticular: '',

    currentBalance: '',
    remainingCrAmount: 0,
    remainingDrAmount: 0,

    serialNo: 0,
    accountNo: '',
    accName: '',
    chartofAccountId: '',

    customerNumber: '',
    customerName: '',
    customerId: '',

    supplierCode: '',
    supplierName: '',
    supplierId: '',

    bankAccountCode: '',
    bankAccountName: '',
    bankAccountId: ''
  };

  //valid transaction date
  // const { data: transDate } = useGET(API.GetValidTransactionDate);
  //financial year info
  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);
  const PostingKeyOptions = postingKeyList?.data?.map((item) => ({
    ...item,
    name: `${item?.name} (${item?.code})`
  }));

  // const { data: SPGLlist } = useGET(API.SP_CODE_DD);
  const { data: documentTypeList } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const initialValues = {
    currencyInformationId: 1,
    transactionDetailsGlobals: [
      { ...journalDetailSingleRow, serialNo: 1 },
      { ...journalDetailSingleRow, serialNo: 2 }
    ],
    checkDetailsForm: '',
    amountInWords: '',
    documentNumber: '',
    remainingCrAmount: '',
    remainingDrAmount: '',
    files: [],
    genParticular: '',
    // periodId: periodData?.data?.id || '',
    // periodIdName: periodData?.data?.name || '',
    totalCrAmount: 0,
    totalDrAmount: 0,
    requisitionId: '',
    templateId: '',
    voucherCategoryId: '',
    transDate: formatDate(new Date())
    // !!transDate?.data?.lastOpenDate && new Date(transDate?.data?.lastOpenDate)
  };

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
    trigger
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          transDate: yup
            .date()
            // .nullable()
            .transform((value) => (isNaN(value) ? undefined : value))
            .required('Document Date is required'),
          voucherCategoryId: yup.string().required('Document type is required'),
          genParticular: yup.string().required('Narration is required'),
          periodIdName: yup.string().required('Period is required.'),

          // currencyInformationId: yup.string().required('Currency is required'),
          // valueDate: yup
          //   .date()
          //   .nullable()
          //   .transform((value) => (isNaN(value) ? undefined : value))
          //   .required('Clearing Date is required'),

          // purchaseOrderNumber: yup.string().when('voucherCategoryId', {
          //   is: (val) =>
          //     Boolean(val) &&
          //     (currentPostingKeyCategoryId === 1 ||
          //       currentPostingKeyCategoryId === 2),
          //   then: (schema) =>
          //     schema.required('Purchase order number is required.'),
          //   otherwise: (schema) => schema.notRequired()
          // }),

          bankId: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          bankBranchId: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          bankAccountNo: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          party: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          chequeNo: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          chequeType: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          passDate: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),
          expireDate: yup.string().when('checkDetailsForm', {
            is: (val) => !!val,
            then: (schema) => schema.required('Required Field'),
            otherwise: (schema) => schema.notRequired()
          }),

          transactionDetailsGlobals: yup.array().of(
            yup.object().shape({
              postingKeyId: yup.string().required('Required Field'),
              accountNo: yup.string().when('type', {
                is: (val) => parseInt(val) === postingKeyCategoryTypes?.GL,
                then: (schema) => schema.required('Required Field'),
                otherwise: (schema) => schema.notRequired()
              }),
              chartofAccountId: yup.string().when('type', {
                is: (val) => parseInt(val) !== postingKeyCategoryTypes?.GL,
                then: (schema) => schema.required('Required Field'),
                otherwise: (schema) => schema.notRequired()
              }),
              reconGlId: yup.string().when('isSPGL', {
                is: (val) => Boolean(val),
                then: (schema) => schema.required('Required field'),
                otherwise: (schema) => schema.notRequired()
              }),
              drAmount: yup.string().when('isDebit', {
                is: (val) => Boolean(val),
                then: (schema) => schema.required('Required field'),
                otherwise: (schema) => schema.notRequired()
              }),
              crAmount: yup.string().when('isDebit', {
                is: (val) => !val,
                then: (schema) => schema.required('Required field'),
                otherwise: (schema) => schema.notRequired()
              })
            })
          )
        })
        .required()
    ),
    defaultValues: initialValues,
    values: hasInvoiceId
      ? {
          ...invoiceEditData,
          voucherCategoryCode: documentTypeList?.data?.find(
            (item) => item?.id === invoiceEditData?.voucherCategoryId
          )?.code,
          transactionDetailsGlobals:
            invoiceEditData?.moduleWiseTransactionDetails?.map((item) => ({
              ...item,
              accountNo:
                item?.chartOfAccountNo ||
                item?.customerCode ||
                item?.supplierCode ||
                item?.bankAccountNo,
              accName:
                item?.chartofAccountName ||
                item?.customerName ||
                item?.supplierName ||
                item?.bankAccountName,

              type: item?.postingKeyType || '',
              reconGlId: item?.reconGlId || '',
              isSPGL: !!(item?.reconGlId && item?.indicator),
              // isSPGL: false,

              isDebit: postingKeyList?.data?.find(
                (p) => p?.id === parseInt(item?.postingKeyId)
              )?.isDebit,
              chartofAccountId:
                item?.customerId || item?.supplierId || item?.bankAccountId,
              drAmount:
                parseFloat(item?.drCrAmount) > 0
                  ? parseFloat(item?.drCrAmount)
                  : 0,
              crAmount:
                parseFloat(item?.drCrAmount) < 0
                  ? parseFloat(Math.abs(item?.drCrAmount))
                  : 0,
              accParticular: item?.accountParticular
            })),
          // valueDate: invoiceEditData?.clearingDate,
          requisitionId: invoiceEditData?.requisitionNo || null,
          bankId: invoiceEditData?.bankCheque?.bankId || '',
          bankBranchId: invoiceEditData?.bankCheque?.bankBranchId || '',
          bankAccountNo: invoiceEditData?.bankCheque?.bankAccountNo || '',
          party: invoiceEditData?.bankCheque?.party || '',
          chequeNo: invoiceEditData?.bankCheque?.chequeNo || '',
          chequeType: invoiceEditData?.bankCheque?.chequeType || '',
          passDate: invoiceEditData?.bankCheque?.passDate,
          expireDate: invoiceEditData?.bankCheque?.expireDate
        }
      : initialValues
  });

  const { data: periodData } = useGET(
    `${API.GetPeriodID}?transactionDate=${formatDate(watch('transDate'))}`,
    null,
    !!formatDate(watch('transDate'))
  );

  // const { data: periodData } = useGET(
  //   `${API.GetPeriodID}?transactionDate=${formatDate(new Date(transDate?.data?.lastOpenDate))}`,
  //   null,
  //   !!formatDate(new Date(transDate?.data?.lastOpenDate))
  // );

  const fetchAccountDetails = async (invoiceEditData) => {
    if (invoiceEditData?.moduleWiseTransactionDetails?.length) {
      const promises = invoiceEditData.moduleWiseTransactionDetails.map(
        async (item, index) => {
          if (
            item?.postingKeyId &&
            item?.postingKeyType !== postingKeyCategoryTypes.GL
          ) {
            // if (item?.postingKeyId) {

            await getAccountsBasedOnPostingKey(item?.postingKeyId, index);

            const selectedAccountId =
              item?.customerId || item?.supplierId || item?.bankAccountId;
            const allAccounts = getValues(
              `transactionDetailsGlobals.${index}.accountDropDown`
            );
            const selectedAccount =
              allAccounts?.length > 0 &&
              allAccounts?.find((item) => item?.id === selectedAccountId);

            await getSPGLbasedOnPostingKey(selectedAccount, index);
          }
        }
      );

      await Promise.all(promises);
    }
  };

  useEffect(() => {
    if (!hasInvoiceId) return;

    if (invoiceEditData?.bankCheque?.id) {
      setValue('checkDetailsForm', 'yes');
      setIncludeChequeInfo(true);
    } else {
      setValue('checkDetailsForm', '');
      setIncludeChequeInfo(false);
    }
    fetchAccountDetails(invoiceEditData);
  }, [hasInvoiceId, invoiceEditData, shouldResetForm]);

  const {
    fields: transactionRow,
    append,
    remove
  } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');
  const selectedDocumentType = watch('voucherCategoryCode');

  // -------------------- All Dropdowns --------------------
  const { data: { data: allGL } = {}, isSuccess: coaLoaded } =
    useGET(
      `${API.GlCode}?allowedTransaction=M&getAll=true&isActive=true&isReconGL=false`
    ) ?? {};

  useEffect(() => {
    const temp = allGL?.map((item) => ({ ...item }));
    setAllGlFiltered(temp);
  }, [coaLoaded]);

  // const { data: periodsList } = useGET(API.PERIODS_DD);

  // const { data: CustomersList } = useGET(API.CUSTOMER_DD);
  // const CustomersListDD = CustomersList?.data?.map((item) => ({
  //   code: `${item?.code} ${item?.name}`,
  //   name: `${item?.name}`,
  //   id: item?.id
  // }));

  // const { data: SuppliersList } = useGET(API.SUPPLIER_DD);
  // const SuppliersListDD = SuppliersList?.data?.map((item) => ({
  //   code: `${item?.code} ${item?.name}`,
  //   name: `${item?.name}`,
  //   id: item?.id
  // }));

  const { data: currencyList } = useGET(`${API.currencydropdownyear}`);

  //bank dropdown
  const { data: bankDropOptions } = useGET(API.DROPDOWN_BANK, null, isBankPath);

  //branch dropdown
  const branchURL = !!watch('bankId')
    ? `${API.DROPDOWN_BANK_BRANCH}?bankId=${watch('bankId')}`
    : `${API.DROPDOWN_BANK_BRANCH}`;

  const { data: branchDropOptions } = useGET(
    branchURL,
    null,
    isBankPath && !!watch('bankId')
  );

  //account dropdown
  // const { data: accountDropOptions } = useGET(
  //   `${API.DROPDOWN_ACCOUNT}`,
  //   null,
  //   isBankPath
  // );

  // const BankAccountsListDD = accountDropOptions?.data?.map((item) => ({
  //   code: `${item?.code} ${item?.name}`,
  //   name: `${item?.name}`,
  //   id: item?.id
  // }));

  //template
  const { data: templateDropOptions, refetch: refetchTemplateDD } = useGET(
    `${API.DropDownListAccountingTemplate}?voucherCategoryId=${watch('voucherCategoryId')}`,
    null,
    !!watch('voucherCategoryId'),
    true
  );

  //requisition
  const { data: requisitionList } = RequisitionUseGet({
    apiEndpoint: API.get_requisition_dropdown__url
  });
  const requisitionListDD = requisitionList?.data?.map((item) => ({
    code: `${item?.code} (${item?.name})`,
    id: `${item?.code}`
  }));

  const { data: ReqAttachments } = RequisitionUseGet({
    apiEndpoint: `${ReqAPI.GET_ATTACHMENT_BY_ID}/${reqID}`,
    isEnable: reqID ? true : false
  });

  // #endregion

  // -------------------- Helper Functions --------------------
  // #region
  const files = useWatch({ control, name: 'files' });

  // const accountNameListMap = new Map([
  //   [postingKeyCategoryTypes?.Vendor, SuppliersListDD],
  //   [postingKeyCategoryTypes?.Customer, CustomersListDD],
  //   [postingKeyCategoryTypes?.Bank, BankAccountsListDD]
  // ]);

  // function getAccountNameDropdown({ fieldName, index }) {
  //   const getCurrentTypeId = watch(fieldName);

  //   if (hasInvoiceId) {
  //     return accountNameListMap?.get(
  //       getCurrentTypeId ||
  //         invoiceEditData?.moduleWiseTransactionDetails?.[index]?.postingKeyType
  //     );
  //   } else {
  //     return accountNameListMap?.get(getCurrentTypeId);
  //   }
  // }

  const resetForm = () => {
    // setTemplateId(null);
    setReqAttachments([]);
    setTempName('');
    if (hasInvoiceId) {
      reset();
      setValue('periodId', periodData?.data?.id);
      setValue('periodIdName', periodData?.data?.name);
      setShouldResetForm((prev) => !prev);
    } else {
      reset({
        transDate: formatDate(new Date()),
        // transDate: transDate?.data?.lastOpenDate
        //   ? new Date(transDate?.data?.lastOpenDate)
        //   : '',
        transactionDetailsGlobals: [
          {
            ...journalDetailSingleRow,
            serialNo: 1
          },
          {
            ...journalDetailSingleRow,
            serialNo: 2
          }
        ]
      });
      setValue('periodId', periodData?.data?.id);
      setValue('periodIdName', periodData?.data?.name);
    }
  };

  const cleanForm = async () => {
    await resetInvoiceEditData();

    // setTemplateId(null);
    setReqAttachments([]);
    setTempName('');
    reset({
      transDate: formatDate(new Date()),
      // transDate: transDate?.data?.lastOpenDate
      //   ? new Date(transDate?.data?.lastOpenDate)
      //   : '',
      transactionDetailsGlobals: [
        {
          ...journalDetailSingleRow,
          serialNo: 1
        },
        {
          ...journalDetailSingleRow,
          serialNo: 2
        }
      ]
    });
    setValue('periodId', periodData?.data?.id);
    setValue('periodIdName', periodData?.data?.name);
  };

  const totalDrCrAmount = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount);
      const crAmount = parseFloat(item?.crAmount);

      if (!isNaN(drAmount)) {
        totalDrAmount += drAmount;
      }

      if (!isNaN(crAmount)) {
        totalCrAmount += crAmount;
      }
    });

    totalDrAmount = totalDrAmount.toFixed(2);
    totalCrAmount = totalCrAmount.toFixed(2);

    return {
      totalDrAmount,
      totalCrAmount
    };
  };

  const remainingCrDrAmount = () => {
    const remainingCrDrAmount =
      totalDrCrAmount()?.totalDrAmount - totalDrCrAmount()?.totalCrAmount;

    if (remainingCrDrAmount === 0) {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: '0.00'
      };
    } else if (remainingCrDrAmount > 0) {
      return {
        remainingCrAmount: remainingCrDrAmount.toFixed(2),
        remainingDrAmount: '0.00'
      };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(remainingCrDrAmount).toFixed(2)
      };
    }
  };

  const totalDrCrAmountInWords = () => {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();

    if (totalDrAmount === totalCrAmount) {
      return toWords.convert(
        totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
      );
    }

    // if (totalDrAmount || totalCrAmount) {
    //   return toWords.convert(
    //     totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
    //   );
    // }

    return '';
  };

  const getCurrentBalance = (index) => {
    const currentDrAmount =
      transactionDetailsGlobalsList?.[index]?.drAmount ?? 0;
    const currentCrAmount =
      transactionDetailsGlobalsList?.[index]?.crAmount ?? 0;
    const currentBalance =
      transactionDetailsGlobalsList?.[index]?.currentBalance ?? 0;
    const currAccTypeId = parseInt(
      transactionDetailsGlobalsList?.[index]?.currentAccTypeId
    );

    const _currentBalance =
      parseFloat(currentBalance || 0) +
      (parseFloat(currentDrAmount || 0) - parseFloat(currentCrAmount || 0));

    const { amount } = formatTransaction(currAccTypeId, _currentBalance);

    return amount.startsWith('(') ? (
      <span className="text-danger">C.B. : {amount ?? 0}</span>
    ) : (
      <span>C.B. : {amount ?? 0}</span>
    );
  };

  const prepareData = (formData) => {
    let data = formData;
    // here intentionally sending validationID for validation of account number and account name
    const detailsArr = data?.transactionDetailsGlobals?.map((row) => {
      if (row?.type === postingKeyCategoryTypes.Vendor) {
        return {
          ...row,
          supplierCode: row?.accountNo,
          supplierName: row?.accName,
          supplierId: row?.chartofAccountId,

          validationID: row?.chartofAccountId,

          accountNo: null,
          accName: null,
          chartofAccountId: null,

          postingKeyId: parseInt(row?.postingKeyId),
          reconGlId: parseInt(row?.reconGlId),
          postingKeyTypeId: row?.type
        };
      } else if (row?.type === postingKeyCategoryTypes.Customer) {
        return {
          ...row,
          customerNumber: row?.accountNo,
          customerName: row?.accName,
          customerId: row?.chartofAccountId,

          validationID: row?.chartofAccountId,

          accountNo: null,
          accName: null,
          chartofAccountId: null,

          postingKeyId: parseInt(row?.postingKeyId),
          reconGlId: parseInt(row?.reconGlId),
          postingKeyTypeId: row?.type
        };
      } else if (row?.type === postingKeyCategoryTypes.Bank) {
        return {
          ...row,
          bankAccountCode: row?.accountNo,
          bankAccountName: row?.accName,
          bankAccountId: row?.chartofAccountId,

          validationID: row?.chartofAccountId,

          accountNo: null,
          accName: null,
          chartofAccountId: null,

          postingKeyId: parseInt(row?.postingKeyId),
          reconGlId: null,
          postingKeyTypeId: row?.type
        };
      } else
        return {
          ...row,
          validationID: row?.chartofAccountId,
          postingKeyId: parseInt(row?.postingKeyId),
          reconGlId: parseInt(row?.reconGlId),
          postingKeyTypeId: row?.type
        };
    });

    return { ...data, accountingTemplateDetails: detailsArr };
  };

  function checkCrDrAmount({ drAmount, crAmount }) {
    const _drAmount = parseFloat(drAmount);
    const _crAmount = parseFloat(crAmount);

    if (_drAmount > 0) return parseFloat(drAmount);
    else if (_crAmount > 0) return -crAmount;
    else return null;
  }

  const value = watch([
    'bankId',
    'bankBranchId',
    'bankAccountNo',
    'party',
    'chequeNo',
    'chequeType',
    'passDate',
    'expireDate'
  ]);

  const keys = [
    'bankId',
    'bankBranchId',
    'bankAccountNo',
    'party',
    'chequeNo',
    'chequeType',
    'passDate',
    'expireDate'
  ];

  const bankInfo = keys.reduce((acc, key, index) => {
    acc[key] = value[index] ?? null;
    return acc;
  }, {});

  const bankInfoPayload = {
    ...bankInfo,
    id: invoiceEditData?.bankCheque?.id,
    chequeType: parseInt(bankInfo?.chequeType),
    passDate: formatDate(bankInfo?.passDate),
    expireDate: formatDate(bankInfo?.expireDate)
  };

  // attachment upload mutation
  const { mutate: attachmentMutation, isLoading: attachmentLoading } = usePost(
    API.create_voucher_attachment__url,
    (msg) => {
      notifySuccess(msg);
    },
    errorMessageHandler,
    true
  );

  const {
    mutate: attachmentUpdateMutation,
    isLoading: attachmentUpdateLoading
  } = usePost(
    API.update_voucher_attachment__url,
    (msg) => {
      notifySuccess(msg);
      invoiceDataRefetch();
      setDeletedIds([]);
    },
    errorMessageHandler,
    true
  );

  // create journal transaction
  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      'api/Transaction/ModuleWiseTransactionAdd',
      (msg, res) => {
        setValue('submit-txno', res?.documentNumber || '', {
          shouldDirty: true
        });

        Swal.fire({
          title: msg,
          text: `Document No: ${res?.documentNumber ?? '-0-'}`,
          icon: 'success'
        }).then(() => {
          if (res?.documentNumber) {
            if (files?.length > 0) {
              // common form-data
              const formData = new FormData();

              //-- files
              for (let i = 0; i < files?.length; i++) {
                formData.append('Files', files?.[i]);
              }

              //-- transaction no
              formData.append('TransactionNo', String(res?.documentNumber));

              attachmentMutation(formData);
            }
            cleanForm();
          }
        });
      },
      errorMessageHandler
    );

  // update journal transaction
  const { mutate: journalUpdateMutation, loading: journalUpdateLoading } =
    usePost(
      API.ModuleWiseTransactionUpdate,
      (msg, res) => {
        setValue('submit-txno', res?.documentNumber || '', {
          shouldDirty: true
        });
        invoiceDataRefetch();
        Swal.fire({
          title: msg,
          text: `Document No: ${res?.documentNumber ?? '-0-'}`,
          icon: 'success'
        }).then(() => {
          if (
            res?.documentNumber &&
            (files?.length > 0 || _deletedIds?.length > 0)
          ) {
            // common form-data
            const formData = new FormData();

            //-- files
            for (let i = 0; i < files?.length; i++) {
              formData.append('Files', files?.[i]);
            }

            //-- deleted id's
            for (let i = 0; i < _deletedIds?.length; i++) {
              formData.append('DeletedId', String(_deletedIds[i]));
            }

            //-- transaction no
            formData.append('TransactionNo', String(res?.documentNumber));

            // update attachment mutation
            attachmentUpdateMutation(formData);

            // check if the page have bank info or not.
            if (isBankPath) {
              invoiceDataRefetch();
              cleanForm();
            }
          }
          cleanForm();
        });
      },
      errorMessageHandler
    );

  function setActualId({ postKeyId, checkVal, actualId }) {
    if (postKeyId === checkVal) return parseInt(actualId);
    else return null;
  }

  const checkAccountNames = (data) => {
    const missingNames = [];

    data?.transactionDetailsGlobals?.forEach((details, index) => {
      if (details?.accName == null) {
        missingNames.push(index + 1);
      }
    });

    if (missingNames.length > 0) {
      const message = `Select a valid Account at row(s): ${missingNames.join(', ')}`;
      toast.error(message);
      return false;
    }

    return true;
  };

  const submitJournal = (data) => {
    console.log("data-->", data);
    function submitHandler(data) {
      console.log("data-->",data);
      if (!checkAccountNames(data)) return;

      const total = totalDrCrAmount();
      if (total?.totalDrAmount <= 0 || total?.totalCrAmount <= 0) {
        toast.error('Total of Dr. or Cr. amount must be greater than zero');
        return;
      }

      if (total?.totalDrAmount !== total?.totalCrAmount) {
        toast.error('Error! Dr and Cr amount must be equal.');
        return;
      }

      const payload = {
        id: invoiceEditData?.id,
        transDate: formatDate(data?.transDate),
        // clearingDate: formatDate(data?.valueDate),
        genParticular: data?.genParticular,
        purchaseOrderNumber: data?.purchaseOrderNumber,
        voucherCategoryId: parseInt(data?.voucherCategoryId),
        currencyInformationId: 1,
        periodId: parseInt(data?.periodId),
        requisitionNo: data?.requisitionId ? data?.requisitionId : null,
        paymentMode: data?.paymentMode,
        referenceCode: data?.referenceCode,
        moduleWiseTransactionDetails: data?.transactionDetailsGlobals?.map(
          (details) => ({
            serialNo: details?.serialNo,
            postingKeyId: parseInt(details?.postingKeyId),
            chartofAccountId: setActualId({
              postKeyId: details?.type,
              checkVal: postingKeyCategoryTypes?.GL,
              actualId: details?.chartofAccountId
            }),
            customerId: setActualId({
              postKeyId: details?.type,
              checkVal: postingKeyCategoryTypes?.Customer,
              actualId: details?.chartofAccountId
            }),
            supplierId: setActualId({
              postKeyId: details?.type,
              checkVal: postingKeyCategoryTypes?.Vendor,
              actualId: details?.chartofAccountId
            }),
            bankAccountId: setActualId({
              postKeyId: details?.type,
              checkVal: postingKeyCategoryTypes?.Bank,
              actualId: details?.chartofAccountId
            }),
            // reconGlId: null,
            reconGlId:
              details?.reconGlId &&
              !isNaN(parseInt(details?.reconGlId)) &&
              parseInt(details?.reconGlId) >= 1
                ? parseInt(details?.reconGlId)
                : null,
            cpc: details?.cpc,
            drCrAmount: checkCrDrAmount({
              drAmount: details?.drAmount,
              crAmount: details?.crAmount
            }),
            accountParticular: details?.accParticular,
            conversionRate: 0
          })
        ),
        bankCheque: isBankPath
          ? {
              ...bankInfoPayload,
              chequeAmount: parseFloat(totalDrCrAmount()?.totalCrAmount) || 0
            }
          : null
      };

      const { bankCheque, ...rest } = payload;
      let formattedPayload = null;
      includeChequeInfo
        ? (formattedPayload = payload)
        : (formattedPayload = rest);

      // console.log(formattedPayload);
      if (hasInvoiceId) return journalUpdateMutation(formattedPayload);
      else return journalSubmitMutation(formattedPayload);
    }
    // ------------------ checker mechanisms --------------------
    // if (
    //   isBankPath &&
    //   !(
    //     bankInfoPayload?.bankId &&
    //     bankInfoPayload?.bankBranchId &&
    //     bankInfoPayload?.bankAccountNo &&
    //     bankInfoPayload?.party &&
    //     bankInfoPayload?.chequeNo &&
    //     bankInfoPayload?.passDate &&
    //     bankInfoPayload?.expireDate &&
    //     bankInfoPayload?.chequeType
    //   )
    // )
    //   return notifyError(
    //     "Please provide all Cheque Information, some information's are missing!"
    //   );

    const noFilesUploaded = !(files?.length > 0);
    const noVoucherAttachments = !(
      invoiceEditData?.voucherAttachments?.length > 0
    );

    if (
      (!hasInvoiceId && noFilesUploaded) ||
      (hasInvoiceId && noVoucherAttachments && noFilesUploaded)
    ) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You have not uploaded any file yet',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, proceed'
      }).then((result) => {
        if (result.isConfirmed) {
          return submitHandler(data);
        }
      });
    } else return submitHandler(data);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const storeDeletedIds = (newDeletId) => {
    setDeletedIds((prevState) => {
      if (prevState?.includes(newDeletId)) {
        return [...prevState];
      } else {
        return [...prevState, newDeletId];
      }
    });
  };

  const _deletedIds = deletedIds?.filter((id) => id !== '');

  //#endregion

  // -------------------- Page Configuration --------------------
  //#region

  const { data: allRefList } = useGET(API.REF_DD);
  const allRefOptions =
    allRefList?.data?.map((item) => ({
      label: `${item?.name}`,
      value: `${item?.name}`
    })) || [];

  const [refOptions, setRefOptions] = useState(allRefOptions);

  const generalSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Information',
      showLegend: true,
      fields: [
        {
          label: 'Document Type',
          name: 'voucherCategoryId',
          type: 'searchableDropdown',
          options: documentTypeList?.data,
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true
        },
        {
          label: 'Document Number',
          name: 'documentNumber',
          type: 'text',
          placeholder: 'Auto Generated',
          disabled: true,
          floatingLabel: true
        },
        {
          label: 'Document Date',
          name: 'transDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true
        },
        // {
        //   label: 'Document Date',
        //   name: 'valueDate',
        //   type: 'datePicker',
        //   // disabled: true,
        //   required: true,
        //   floatingLabel: true,
        //   noBottomMargin: true
        // },
        {
          label: 'Period',
          name: 'periodIdName',
          type: 'text',
          required: true,
          placeholder: 'Auto Fill',
          disabled: true,
          floatingLabel: true
        },
        // {
        //   label: 'Period',
        //   name: 'periodId',
        //   type: 'dropdown',
        //   placeholder: 'Auto Select',
        //   options: periodsList?.data,
        //   dataLabel: 'name',
        //   dataValue: 'id',
        //   required: true,
        //   floatingLabel: true,
        //   disabled: true
        // },
        {
          label: 'PO Number',
          name: 'purchaseOrderNumber',
          type: 'text',
          placeholder: 'Enter Purchase Order',
          required: false,
          disabled: false,
          floatingLabel: true
        },
        {
          label: 'Reference Number',
          name: 'referenceCode',
          type: 'creatableSearchableDropdown',
          required: false,
          floatingLabel: true
        },
        {
          label: 'Payment Mode',
          name: 'paymentMode',
          type: 'text',
          placeholder: 'Enter Payment Mode',
          // required: true,
          disabled: false,
          floatingLabel: true
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          options: currencyList?.data,
          dataLabel: 'code',
          dataValue: 'id',
          required: true,
          disabled: true,
          floatingLabel: true
        }
      ]
    }
  ];

  const chequeSection = [
    {
      id: 5,
      name: 'chequeInfo',
      title: 'Cheque Info',
      showLegend: true,
      fields: [
        {
          label: 'Select Bank',
          name: 'bankId',
          type: 'searchableDropdown',
          options: bankDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true,
          required: true,
          isClearable: true
          // noBottomMargin: true
        },
        {
          label: 'Select Branch',
          name: 'bankBranchId',
          type: 'searchableDropdown',
          options: branchDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true,
          required: true,
          isClearable: true
          // noBottomMargin: true
        },
        {
          label: 'Account Number',
          name: 'bankAccountNo',
          type: 'text',
          placeholder: 'Enter Account Number',
          // options: accountDropOptions?.data,
          // dataLabel: 'name',
          // dataValue: 'id',
          floatingLabel: true,
          required: true
          // noBottomMargin: true
        },
        {
          label: 'Party',
          name: 'party',
          type: 'text',
          placeholder: 'Enter Party Name',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Number',
          name: 'chequeNo',
          type: 'text',
          placeholder: 'Enter Cheque Number',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Type',
          name: 'chequeType',
          type: 'dropdown',
          placeholder: 'Select One',
          options: [
            { label: 'Receive', value: 1 },
            { label: 'Payment', value: 2 }
          ],
          dataLabel: 'label',
          dataValue: 'value',
          required: true,
          floatingLabel: true,
          disabled: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Pass Date',
          name: 'passDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Expired Date',
          name: 'expireDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true,
          noBottomMargin: true
        }
      ]
    }
  ];

  const commonSections = [
    ...generalSection,
    {
      id: 2,
      name: 'templateSelection',
      title: 'Template Selection',
      showLegend: true,
      fields: [
        {
          label: 'Select Template',
          name: 'templateId',
          type: 'searchableDropdown',
          options: templateDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          required: false,
          disabled: false,
          floatingLabel: false,
          noBottomMargin: true
        }
      ]
    },
    {
      id: 3,
      name: 'journalDetails',
      title: 'Details',
      showLegend: true,
      fields: []
    },
    {
      id: 4,
      name: 'attachmentInfo',
      title: 'Attachments',
      showLegend: true,
      fields: []
    },
    ...chequeSection
  ];
  // -------------------- helper for form searchable dropdown component --------------------

  //#endregion

  // -------------------- form management functions --------------------
  //#region
  useEffect(() => {
    setReqAttachments(ReqAttachments?.data);
  }, [ReqAttachments]);

  // console.log(getValues());

  useEffect(() => {
    if (watch('requisitionId')) {
      const ReqID = requisitionList?.data?.find(
        (item) => item.code === getValues('requisitionId')
      )?.id;
      setReqID(ReqID);
    }
  }, [watch('requisitionId')]);

  useEffect(() => {
    if (!!periodData?.data?.id) {
      setValue('periodId', periodData?.data?.id);
      setValue('periodIdName', periodData?.data?.name);
    } else {
      setValue('periodId', '');
      setValue('periodIdName', '');
    }
  }, [periodData?.data, hasInvoiceId]);

  const passDate = watch('passDate');
  const expireDate = watch('expireDate');

  const handleDateChange = useCallback(() => {
    if (new Date(passDate) > new Date(expireDate)) {
      setValue('expireDate', passDate, { shouldDirty: true });
      clearErrors('expireDate');
    }
  }, [passDate, expireDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [passDate, handleDateChange]);

  const fnMinValueDate = (transactionData) => {
    const { backdateTransAllowed, activeYearFromDate } = transactionData ?? {};

    if (backdateTransAllowed) {
      return new Date(activeYearFromDate);
    } else if (activeYearFromDate) {
      return new Date(getValues('transDate'));
    } else {
      return new Date();
    }
  };

  const fnMaxValueDate = () => {
    // if (transDate?.data?.lastOpenDate) {
    //   return new Date(transDate?.data?.lastOpenDate);
    // }
    return new Date();
  };

  const getSelectedValueGlName = (obj, index) => {
    if (!obj) {
      // setValue(`${index}.accountNo`, null);
      setValue(`${index}.accName`, '', { shouldDirty: true });
      setValue(`${index}.chartofAccountId`, '', { shouldDirty: true });
      setValue(`${index}.currentBalance`, '', { shouldDirty: true });
      setValue(`${index}.currentAccTypeId`, '', { shouldDirty: true });
      return;
    }

    setValue(`${index}.accountNo`, obj?.accountNo || '', { shouldDirty: true });
    setValue(`${index}.accName`, obj?.accName || '', { shouldDirty: true });
    setValue(`${index}.chartofAccountId`, obj?.id || '', { shouldDirty: true });
    setValue(`${index}.currentBalance`, obj?.currentBalance || '', {
      shouldDirty: true
    });
    setValue(`${index}.currentAccTypeId`, obj?.accTypeId || '', {
      shouldDirty: true
    });
  };

  const getItemFromParentGlTable = (item) => {
    const accountExists = allGlFiltered.some(
      (account) => account.accountNo === item.accountNo
    );

    if (!accountExists) {
      const keys = Object.keys(allGlFiltered[0]);
      const newAccountConsistent = keys.reduce((acc, key) => {
        acc[key] = item[key] !== undefined ? item[key] : '';
        return acc;
      }, {});

      setAllGlFiltered([...allGlFiltered, newAccountConsistent]);
    }

    setValue(`${modalName}.accountNo`, item?.accountNo || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.accName`, item?.accName || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.chartofAccountId`, item?.id || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentBalance`, item?.currentBalance || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentAccTypeId`, item?.accTypeId || '', {
      shouldDirty: true
    });

    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
  };

  // const getAccountsBasedOnPostingKey = async (selectedKey, index) => {
  //   if (!selectedKey?.id) return;

  //   clearErrors([
  //     `transactionDetailsGlobals.${index}.drAmount`,
  //     `transactionDetailsGlobals.${index}.crAmount`
  //   ]);

  //   const __TYPE = parseInt(selectedKey?.type);
  //   let reqURL = '';

  //   if (__TYPE === postingKeyCategoryTypes?.Bank) {
  //     reqURL = `${API.DROPDOWN_ACCOUNT}`;
  //   }
  //   if (__TYPE === postingKeyCategoryTypes?.Vendor) {
  //     reqURL = `${API.SUPPLIER_INDICATOR_LIST}?isSpgl=${selectedKey?.isSPGL}&type=${selectedKey?.type}`;
  //   }
  //   if (__TYPE === postingKeyCategoryTypes?.Customer) {
  //     reqURL = `${API.CUSTOMER_INDICATOR_LIST}?isSpgl=${selectedKey?.isSPGL}&type=${selectedKey?.type}`;
  //   }

  //   try {
  //     const response = await accountingAxiosInstance.get(reqURL);
  //     const respData = response?.data?.data;

  //     const dynamicAccountList =
  //       respData.length > 0
  //         ? respData?.map((item) => {
  //             if (__TYPE === postingKeyCategoryTypes?.Vendor) {
  //               return {
  //                 code: `${item?.supplierNumber} ${item?.supplierName}`,
  //                 name: `${item?.supplierName}`,
  //                 id: item?.id,
  //                 indicatorDropdown: item?.indicatorDropdown,
  //                 type: __TYPE
  //               };
  //             }

  //             if (__TYPE === postingKeyCategoryTypes?.Customer) {
  //               return {
  //                 code: `${item?.customerNumber} ${item?.customerName}`,
  //                 name: `${item?.customerName}`,
  //                 id: item?.id,
  //                 indicatorDropdown: item?.indicatorDropdown,
  //                 type: __TYPE
  //               };
  //             }

  //             if (__TYPE === postingKeyCategoryTypes?.Bank) {
  //               return {
  //                 code: `${item?.code} ${item?.name}`,
  //                 name: `${item?.name}`,
  //                 id: item?.id,
  //                 indicatorDropdown: [],
  //                 type: __TYPE
  //               };
  //             }
  //           })
  //         : [];

  //     setValue(
  //       `transactionDetailsGlobals.${index}.accountDropDown`,
  //       dynamicAccountList
  //     );
  //   } catch (error) {
  //     throw new Error('Error from API');
  //   }
  // };

  const [apiCache, setApiCache] = useState(new Map());

  const getAccountsBasedOnPostingKey = async (selectedKeyId, index) => {
    const selectedKey = postingKeyList?.data?.find(
      (item) => selectedKeyId === item?.id
    );

    if (!Object.keys(selectedKey || {})?.length > 0) return;

    clearErrors([
      `transactionDetailsGlobals.${index}.drAmount`,
      `transactionDetailsGlobals.${index}.crAmount`
    ]);

    const __TYPE = parseInt(selectedKey?.type);
    let reqURL = '';

    if (__TYPE === postingKeyCategoryTypes?.Bank) {
      reqURL = `${API.DROPDOWN_ACCOUNT}`;
    }
    if (__TYPE === postingKeyCategoryTypes?.Gateway) {
      reqURL = `${API.GATEWAY_DD}`;
    }
    if (__TYPE === postingKeyCategoryTypes?.Vendor) {
      reqURL = `${API.SUPPLIER_INDICATOR_LIST}`;
    }
    if (__TYPE === postingKeyCategoryTypes?.Customer) {
      reqURL = `${API.CUSTOMER_INDICATOR_LIST}`;
    }

    if (apiCache.has(reqURL)) {
      const cachedData = apiCache.get(reqURL);
      setDynamicAccountList(cachedData, index, __TYPE);
      return;
    }

    try {
      const response = await accountingAxiosInstance.get(reqURL);
      const respData = response?.data?.data;

      setApiCache((prevCache) => {
        const newCache = new Map(prevCache);
        newCache.set(reqURL, respData);
        return newCache;
      });

      setDynamicAccountList(respData, index, __TYPE);
    } catch (error) {
      console.error('Error from API:', error);
      throw new Error('Error from API');
    }
  };

  const setDynamicAccountList = (respData, index, __TYPE) => {
    const dynamicAccountList =
      respData?.length > 0
        ? respData.map((item) => {
            if (__TYPE === postingKeyCategoryTypes?.Vendor) {
              return {
                code: `(${item?.supplierNumber}) ${item?.supplierName}`,
                name: `${item?.supplierName}`,
                id: item?.id,
                reconGlDropdown: item?.reconGlDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyCategoryTypes?.Customer) {
              return {
                code: `(${item?.customerNumber}) ${item?.customerName}`,
                name: `${item?.customerName}`,
                id: item?.id,
                reconGlDropdown: item?.reconGlDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyCategoryTypes?.Bank) {
              return {
                code: `(${item?.code}) ${item?.name}`,
                name: `${item?.name}`,
                id: item?.id,
                reconGlDropdown: [],
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyCategoryTypes?.Gateway) {
              return {
                code: `(${item?.code}) ${item?.name}`,
                name: `${item?.name}`,
                id: item?.id,
                reconGlDropdown: [],
                type: __TYPE
              };
            }
          })
        : [];

    setValue(
      `transactionDetailsGlobals.${index}.accountDropDown`,
      dynamicAccountList
    );
    // setValue(
    //   `transactionDetailsGlobals.${index}.spglDropDown`,
    //   dynamicAccountList
    // );
  };

  const getSPGLbasedOnPostingKey = async (selectedAccount, index) => {
    const dynamicSPGLlist =
      selectedAccount?.reconGlDropdown?.length > 0
        ? selectedAccount?.reconGlDropdown
        : [];
    setValue(
      `transactionDetailsGlobals.${index}.reconGlDropdown`,
      dynamicSPGLlist || [],
      { shouldDirty: true }
    );
  };

  const handlePostingKey = async (data = {}, index) => {

    setValue(`transactionDetailsGlobals.${index}.accountDropDown`, [], {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.spglDropDown`, [], {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.reconGlDropdown`, [], {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.type`, data?.type || '', {
      shouldDirty: true
    });
    setValue(
      `transactionDetailsGlobals.${index}.isDebit`,
      data?.isDebit || '',
      { shouldDirty: true }
    );
    setValue(`transactionDetailsGlobals.${index}.isSPGL`, data?.isSPGL || '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.accountNo`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.accName`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.chartofAccountId`, '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.currentBalance`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.currentAccTypeId`, '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.customerCode`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.customerName`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.customerId`, '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.supplierCode`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.supplierName`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.supplierId`, '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.bankCode`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.bankName`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.bankId`, '', {
      shouldDirty: true
    });

    setValue(`transactionDetailsGlobals.${index}.reconGlId`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.cpc`, '', {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.drAmount`, null, {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.crAmount`, null, {
      shouldDirty: true
    });
    setValue(`transactionDetailsGlobals.${index}.accParticular`, '', {
      shouldDirty: true
    });

    if (parseInt(data?.type) !== postingKeyCategoryTypes.GL)
      await getAccountsBasedOnPostingKey(data?.id, index);
  };

  const handleAccountNumber = async (data, index) => {
    if (parseInt(data?.type) !== postingKeyCategoryTypes.GL)
      await getSPGLbasedOnPostingKey(data, index);

    setValue(`transactionDetailsGlobals.${index}.accName`, data?.name || '', {
      shouldDirty: true
    });
    setValue(
      `transactionDetailsGlobals.${index}.chartofAccountId`,
      data?.id || '',
      { shouldDirty: true }
    );
    setValue(`transactionDetailsGlobals.${index}.reconGlId`, '', {
      shouldDirty: true
    });
  };

  const resetChequeFromDataInformation = () => {
    setValue('bankId', '', { shouldDirty: true });
    setValue('bankBranchId', '', { shouldDirty: true });
    setValue('bankAccountNo', '', { shouldDirty: true });
    setValue('party', '', { shouldDirty: true });
    setValue('chequeNo', '', { shouldDirty: true });
    setValue('chequeType', '', { shouldDirty: true });
    setValue('passDate', '', { shouldDirty: true });
    setValue('expireDate', '', { shouldDirty: true });
  };

  const handleVoucherCategoryChange = (data, field) => {
    if (field?.name === 'voucherCategoryId') {
      //chequeInfo
      resetChequeFromDataInformation();
      setIncludeChequeInfo(false);

      //generalInfo
      setValue('voucherCategoryCode', data?.code || '', { shouldDirty: true });
      setValue('referenceCode', '', { shouldDirty: true });
      setValue('paymentMode', '', { shouldDirty: true });
      setValue('templateId', '', { shouldDirty: true });
      setValue(
        'transactionDetailsGlobals',
        [
          {
            ...journalDetailSingleRow,
            serialNo: 1
          },
          {
            ...journalDetailSingleRow,
            serialNo: 2
          }
        ],
        { shouldDirty: true }
      );
    }
  };

  const fetchTemplateData = async (id) => {
    if (!id) return;
    try {
      const response = await accountingAxiosInstance.get(
        API.GetAccountingTemplateById + `Id=${id}`
      );
      const savedTemplateData = response?.data?.data;

      const transformAccountingTemplateDetails =
        savedTemplateData?.accountingTemplateDetails?.map((item, index) => {
          let accountNo, accName, chartofAccountId;

          // Conditional assignment based on postingKeyType
          if (item?.postingKeyType === postingKeyCategoryTypes.Vendor) {
            accountNo = item?.supplierCode;
            accName = item?.supplierName;
            chartofAccountId = item?.supplierId;
          } else if (
            item?.postingKeyType === postingKeyCategoryTypes.Customer
          ) {
            accountNo = item?.customerNumber;
            accName = item?.customerName;
            chartofAccountId = item?.customerId;
          } else if (item?.postingKeyType === postingKeyCategoryTypes.Bank) {
            accountNo = item?.bankAccountCode;
            accName = item?.bankAccountName;
            chartofAccountId = item?.bankAccountId;
          } else {
            // Default values for other types
            accountNo = item?.accountNo;
            accName = item?.accName;
            chartofAccountId = item?.chartofAccountId;
          }

          return {
            ...item,
            type: item?.postingKeyType,
            serialNo: index + 1,

            accountNo,
            accName,
            chartofAccountId,

            postingKeyId: item?.postingKeyId,
            reconGlId: item?.reconGlId,
            cpc: item?.cpc,
            accParticular: item?.accParticular,
            currentAccTypeId: item?.currentAccTypeId,
            isSPGL: item?.isSPGL,
            isDebit: item?.isDebit,
            drAmount:
              parseFloat(item?.drCrAmount) > 0
                ? parseFloat(item?.drCrAmount)
                : '',
            crAmount:
              parseFloat(item?.drCrAmount) < 0
                ? parseFloat(Math.abs(item?.drCrAmount))
                : ''
          };
        });

      const invoiceData = {
        moduleWiseTransactionDetails: transformAccountingTemplateDetails
      };

      setValue('templateId', id, { shouldDirty: true });
      setValue('currencyInformationId', 1, { shouldDirty: true });
      setValue('genParticular', savedTemplateData?.genParticular || '', {
        shouldDirty: true
      });
      setValue(
        'transactionDetailsGlobals',
        transformAccountingTemplateDetails || [],
        { shouldDirty: true }
      );

      await fetchAccountDetails(invoiceData);
    } catch (error) {
      throw new Error('Error fetching template data from API');
    }
  };

  const handleTemplateChange = async (data) => {
    await fetchTemplateData(data?.id);
    setTempName(data?.name);
  };

  const validateField = (
    templateDetails,
    field,
    errorMessage,
    spglCondition = false
  ) => {
    const hasInvalidField = templateDetails.some((item) => {
      if (spglCondition && !item?.isSPGL) {
        // If isSPGL is true, ensure reconGlId field is not null
        return (
          item?.reconGlId === '' ||
          item?.reconGlId === null ||
          item?.reconGlId === undefined
        );
      }

      return (
        item[field] === '' ||
        item[field] === null ||
        item[field] === undefined ||
        isNaN(item[field])
      );
    });

    if (hasInvalidField) {
      toast.error(errorMessage);
      return false;
    }

    return true;
  };

  const onTemplateAddSuccess = (message, respData) => {
    notifySuccess(message);
    setSaveTempModal(false);
    // setTempName('');
    setValue('templateId', respData?.id, { shouldDirty: true });
    refetchTemplateDD();

    // reset({accParent: ''});
    // refetch();
    // closebtn();
  };

  const { mutate: saveTemplate, isLoading: templateLoading } = usePost(
    API.AddAccountingTemplate,
    onTemplateAddSuccess
  );

  const { mutate: updateTemplate, isLoading: templateUpdateInProgress } =
    usePut(API.UpdateAccountingTemplate, onTemplateAddSuccess);

  const handleTemplateValidation = async () => {
    const isValid = await trigger();
    if (!isValid) return;
    setSaveTempModal(true);
  };

  const handleTemplateAdd = () => {
    let toSubmit = prepareData(getValues());
    toSubmit = { ...toSubmit, templateName: tempName };

    // if (!tempName) {
    //   toast.error('Enter a template name!');
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'postingKeyId',
    //     'Each row should have a posting key'
    //   )
    // ) {
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'validationID',
    //     'Each row should have an account number'
    //   )
    // ) {
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'reconGlId',
    //     'SPGL cannot be empty',
    //     true
    //   )
    // ) {
    //   return;
    // }

    const {
      templateName,
      genParticular,
      voucherCategoryId,
      currencyInformationId,
      accountingTemplateDetails
    } = toSubmit;

    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        serialNo,
        accParticular,
        drAmount,
        crAmount,
        cpc
      }) => ({
        chartofAccountId: chartofAccountId ? parseInt(chartofAccountId) : null,
        postingKeyId: postingKeyId ? parseInt(postingKeyId) : null,
        reconGlId: reconGlId ? parseInt(reconGlId) : null,
        customerId: customerId ? parseInt(customerId) : null,
        supplierId: supplierId ? parseInt(supplierId) : null,
        bankAccountId: bankAccountId ? parseInt(bankAccountId) : null,
        serialNo,
        accParticular,
        cpc,
        drCrAmount:
          parseFloat(drAmount) > 0
            ? parseFloat(drAmount)
            : parseFloat(crAmount) > 0
              ? -crAmount
              : null
      })
    );

    const formData = {
      templateName,
      genParticular,
      voucherCategoryId: voucherCategoryId ? parseInt(voucherCategoryId) : null,
      currencyInformationId: 1,
      accountingTemplateDetails: detailsArr
    };

    saveTemplate(formData);
  };

  const handleTemplateUpdate = async () => {
    const isValid = await trigger();
    if (!isValid) return;

    let toSubmit = prepareData(getValues());
    toSubmit = {
      ...toSubmit,
      id: toSubmit?.templateId,
      templateName: tempName
    };

    // if (!toSubmit?.voucherCategoryId) {
    //   toast.error('Template must have a Document Type!');
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'postingKeyId',
    //     'Each row should have a posting key'
    //   )
    // ) {
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'validationID',
    //     'Each row should have an account number'
    //   )
    // ) {
    //   return;
    // }
    // if (
    //   !validateField(
    //     toSubmit?.accountingTemplateDetails,
    //     'reconGlId',
    //     'SPGL cannot be empty',
    //     true
    //   )
    // ) {
    //   return;
    // }

    const {
      id,
      templateName,
      genParticular,
      voucherCategoryId,
      // currencyInformationId,
      accountingTemplateDetails
    } = toSubmit;
    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        serialNo,
        accParticular,
        cpc,
        drAmount,
        crAmount
      }) => ({
        chartofAccountId: chartofAccountId ? parseInt(chartofAccountId) : null,
        postingKeyId: postingKeyId ? parseInt(postingKeyId) : null,
        reconGlId: reconGlId ? parseInt(reconGlId) : null,
        customerId: customerId ? parseInt(customerId) : null,
        supplierId: supplierId ? parseInt(supplierId) : null,
        bankAccountId: bankAccountId ? parseInt(bankAccountId) : null,
        serialNo,
        accParticular,
        cpc,
        drCrAmount: checkCrDrAmount({ drAmount, crAmount })
      })
    );

    const formData = {
      templateName,
      genParticular,
      id: id ? parseInt(id) : null,
      voucherCategoryId: voucherCategoryId ? parseInt(voucherCategoryId) : null,
      currencyInformationId: 1,
      accountingTemplateDetails: detailsArr
    };

    updateTemplate(formData);
  };

  const handleChequeBox = (ev) => {
    if (!!ev?.target?.checked) {
      setValue('checkDetailsForm', 'yes', { shouldDirty: true });
      if (selectedDocumentType === 'KZ')
        setValue('chequeType', 2, { shouldDirty: true });
      if (selectedDocumentType === 'KB')
        setValue('chequeType', 1, { shouldDirty: true });
    } else {
      setValue('checkDetailsForm', '', { shouldDirty: true });
      resetChequeFromDataInformation();
    }

    setIncludeChequeInfo(ev?.target?.checked);
  };

  //#endregion

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitJournal)}>
        {commonSections
          ?.filter((field) => {
            if (
              selectedDocumentType === 'KZ' ||
              selectedDocumentType === 'KB'
            ) {
              return field?.name === 'chequeInfo' || true;
            } else {
              return field?.name !== 'chequeInfo';
            }
          })
          ?.map((section) => (
            <fieldset
              key={section?.name}
              className="border rounded"
              style={{
                padding: '0.25rem',
                marginBottom: '0.25rem'
              }}>
              {/*{section?.showLegend && (
                <legend className="float-none w-auto fs-4 fw-bold">
                  {section?.title}
                </legend>
              )}*/}

              {section?.name === 'generalInfo' && (
                // <Accordion defaultActiveKey={['0']} alwaysOpen>
                //   <AccordionItem eventKey="0">
                //     <AccordionHeader>
                //       <span className="fs-5">
                //         Collapse or Expand this section
                //       </span>
                //     </AccordionHeader>
                    // <AccordionBody>
                      <Row>
                        {section?.fields
                          ?.filter((field) => {
                            if(field.name === "periodIdName") return false;
                            if(field.name === "currencyInformationId") return false;
                            if (selectedDocumentType === 'KZ') {
                              // Show paymentMode, referenceCode, and common fields for KZ
                              return (
                                field?.name === 'paymentMode' ||
                                // field?.name === 'referenceCode' ||
                                !['purchaseOrderNumber'].includes(field?.name)
                              );
                            } else if (
                              selectedDocumentType === 'KA' ||
                              selectedDocumentType === 'KR'
                            ) {
                              // Show purchaseOrderNumber and common fields for KA or KR
                              return (
                                field?.name === 'purchaseOrderNumber' ||
                                !['paymentMode'].includes(
                                  // !['paymentMode', 'referenceCode'].includes(
                                  field?.name
                                )
                              );
                            } else {
                              // Show only common fields for other document types
                              return ![
                                'paymentMode',
                                // 'referenceCode',
                                'purchaseOrderNumber'
                              ].includes(field?.name);
                            }
                          })
                          ?.map((field) => (
                            <Col
                              key={field?.name}
                              xs={12}
                              sm={6}
                              lg={4}
                              xl={3}
                              xxl={2}>
                              <CommonInputFields
                                errors={errors}
                                control={control}
                                type={field?.type}
                                name={field?.name}
                                label={field?.label}
                                placeholder={field?.placeholder}
                                disabled={field?.disabled}
                                // {...(field?.type === 'datePicker' && {
                                //   readOnly: field?.disabled,
                                //   canEdit: true
                                //   // onDateSelect: (data) =>
                                //   //   console.log(formatDate(data))
                                // })}
                                {...(field?.name === 'transDate' && {
                                  weekEnds: !yearInfo?.data?.weekendTransAllowed
                                    ? yearInfo?.data?.weekends
                                    : '',
                                  canEdit: true, // allow keyboard input
                                  holidays: !yearInfo?.data?.holidayTransAllowed
                                    ? yearInfo?.data?.holidays
                                    : '',
                                  min: fnMinValueDate(yearInfo?.data),
                                  max: fnMaxValueDate()
                                })}
                                // {...(field?.name === 'valueDate' && {
                                //   weekEnds: !yearInfo?.data?.weekendTransAllowed
                                //     ? yearInfo?.data?.weekends
                                //     : '',

                                //   holidays: !yearInfo?.data?.holidayTransAllowed
                                //     ? yearInfo?.data?.holidays
                                //     : '',
                                //   min: () => fnMinValueDate(yearInfo?.data),
                                //   max: () => fnMaxValueDate()
                                // })}
                                required={field?.required}
                                floatingLabel={field?.floatingLabel}
                                noBottomMargin={field?.noBottomMargin}
                                {...(field?.type === 'dropdown' && {
                                  dataLabel: field?.dataLabel,
                                  dataValue: field?.dataValue,
                                  options: field?.options
                                })}
                                {...(field?.type === 'searchableDropdown' && {
                                  labelKey: field?.dataLabel,
                                  valueKey: field?.dataValue,
                                  options: field?.options,
                                  onChangeHandler: (data) =>
                                    handleVoucherCategoryChange(data, field)
                                })}
                                {...(field?.type ===
                                  'creatableSearchableDropdown' && {
                                  options: refOptions,
                                  // onChangeHandler: (data) => {
                                  //   console.log(data);
                                  // },
                                  onCreateOption: (data) => {
                                    const newOption = {
                                      value: data,
                                      label: data
                                    };
                                    setRefOptions((prev) => [
                                      ...prev,
                                      newOption
                                    ]);
                                    // console.log(data);
                                    setValue(field?.name, data);
                                  }
                                })}
                              />
                            </Col>
                          ))}
                      </Row>
                //     </AccordionBody>
                //   </AccordionItem>
                // </Accordion>
              )}

              {section?.name === 'templateSelection' && (
                <div className='d-flex p-0'>
                  {section?.fields?.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={12}
                      xl={12}
                      xxl={6}>
                      <CommonInputFields
                        control={control}
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        disabled={field?.disabled}
                        required={field?.required}
                        floatingLabel={field?.floatingLabel}
                        noBottomMargin={field?.noBottomMargin}
                        errors={errors}
                        {...(field?.type === 'searchableDropdown' && {
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options: field?.options,
                          onChangeHandler: (data) => handleTemplateChange(data)
                        })}
                      />
                    </Col>
                  ))}
                </div>
              )}
              {/* ${watch('voucherCategoryId') ? styles['blur'] : ''} */}
              {section?.name === 'journalDetails' && (
                <div
                  className={`${styles['table-container']} ${
                    watch('voucherCategoryId') ? '' : styles['blur']
                  }`}>
                  <Table responsive={isResponsive} style={{tableLayout: "fixed"}}>
                    <thead className="thead-primary">
                      <tr>
                        <th className="text-center" style={{ width: '2%' }}>
                          SL
                        </th>
                        <th className="text-center" style={{ width: '15%' }}>
                          Posting Key
                        </th>
                        <th className="text-center" style={{ width: '15%' }}>
                          Account Number
                        </th>
                        <th className="text-center" style={{ width: '15%' }}>
                          Account Name
                        </th>
                        <th className="text-center" style={{ width: '10%' }}>
                          Recon GL
                        </th>
                        <th className="text-center d-none">CPC</th>
                        <th className="text-center" style={{ width: '10%' }}>
                          Dr. Amount
                        </th>
                        <th className="text-center" style={{ width: '10%' }}>
                          Cr. Amount
                        </th>
                        <th className="text-center" style={{ width: '15%' }}>
                          Remarks / Note
                        </th>
                        <th className="text-center"  style={{
                          width: "2%"
                        }}>
                             
                          </th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactionRow.map((item, index) => {
                        return (
                          <tr key={item.id}>
                            {/*------------- SL Number -------------*/}
                            <td>
                              {index + 1}
                              {/* </div> */}
                            </td>

                            {/*------------- Posting Key -------------*/}
                            <td style={{padding: "2px"}}>
                              <CommonInputFields
                                control={control}
                                type={'searchableDropdown'}
                                name={`transactionDetailsGlobals.${index}.postingKeyId`}
                                noBottomMargin
                                labelKey={'name'}
                                valueKey={'id'}
                                options={PostingKeyOptions}
                                errors={errors}
                                onChangeHandler={(data) =>
                                  handlePostingKey(data, index)
                                }
                                nestedData
                              />
                              {/* {errors?.transactionDetailsGlobals && (
                              <div className="text-danger">
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.postingKeyId?.message
                                }
                              </div>
                            )} */}
                              {/* </div> */}
                            </td>

                            {/*------------- Account Number -------------*/}
                            <td style={{padding: "2px"}}>
                              {/*----- COA information -----*/}
                              {watch(
                                `transactionDetailsGlobals.${index}.type`
                              ) === postingKeyCategoryTypes.GL ? (
                                <>
                                  <div className="position-relative">
                                    <CommonInputFields
                                      errors={errors}
                                      type={'autocomplete'}
                                      name={`transactionDetailsGlobals.${index}.accountNo`}
                                      options={allGlFiltered}
                                      dataLabel="accountNo"
                                      dataValue="accountNo"
                                      control={control}
                                      getSelectedValue={(obj) => {
                                      
                                        getSelectedValueGlName(
                                          obj,
                                          `transactionDetailsGlobals.${index}`
                                        );
                                      }}
                                      onPasteAutoFill
                                      noBottomMargin
                                      nestedData
                                    />
                                    <Button
                                      className="position-absolute top-0 p-2"
                                      variant="outline-primary"
                                      style={{ right: 0 }}>
                                      <BiSearch
                                        size={25}
                                        onClick={() => {
                                          setShowModal(true);
                                          setModalName(
                                            `transactionDetailsGlobals.${index}`
                                          );
                                        }}
                                      />
                                    </Button>
                                  </div>

                                  {/*----- current balance information -----*/}
                                  <div
                                    style={{
                                      fontSize: '0.65rem',
                                      paddingLeft: '0.875rem'
                                    }}>
                                    {transactionDetailsGlobalsList?.[index]
                                      ?.currentAccTypeId &&
                                      getCurrentBalance(index)}
                                  </div>

                                  {/* {errors?.transactionDetailsGlobals && (
                                  <div
                                    className="text-danger"
                                    // style={{ marginTop: -15 }}
                                  >
                                    {
                                      errors?.transactionDetailsGlobals?.[index]
                                        ?.accountNo?.message
                                    }
                                  </div>
                                )} */}
                                </>
                              ) : (
                                // ----- Customers / Suppliers / Bank Accounts information -----}
                                <>
                                  <CommonInputFields
                                    control={control}
                                    type={'searchableDropdown'}
                                    name={`transactionDetailsGlobals.${index}.chartofAccountId`}
                                    noBottomMargin
                                    labelKey={'code'}
                                    valueKey={'id'}
                                    // options={getAccountNameDropdown({
                                    //   fieldName: `transactionDetailsGlobals.${index}.type`,
                                    //   index
                                    // })}
                                    errors={errors}
                                    nestedData
                                    options={getValues(
                                      `transactionDetailsGlobals.${index}.accountDropDown`
                                    )}
                                    onChangeHandler={(data) =>
                                      handleAccountNumber(data, index)
                                    }
                                  />

                                  {/*<CommonInputFields
                                    type="autocomplete"
                                    control={control}
                                    name={`transactionDetailsGlobals.${index}.chartofAccountId`}
                                    options={getValues(`transactionDetailsGlobals.${index}.accountDropDown`)}
                                    dataLabel="code"      // field to display as label
                                    dataValue="code"        // field to use as value in form
                                    accName="name"
                                    onPasteAutoFill
                                    noBottomMargin
                                    nestedData
                                  />*/}

                                  {/* {errors?.transactionDetailsGlobals && (
                                  <div
                                    className="text-danger"
                                    // style={{ marginTop: -15 }}
                                  >
                                    {
                                      errors?.transactionDetailsGlobals?.[index]
                                        ?.chartofAccountId?.message
                                    }
                                  </div>
                                )} */}
                                </>
                              )}

                              {/* </div> */}
                            </td>

                            {/*------------- Account Name -------------*/}
                            <td style={{padding: "2px"}}>
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accName`}
                                control={control}
                                disabled={true}
                                noBottomMargin
                                nestedData
                              />
                            </td>

                            {/*------------- SPGL -------------*/}
                            <td style={{padding: "2px"}}>
                              <CommonInputFields
                                control={control}
                                type={'searchableDropdown'}
                                name={`transactionDetailsGlobals.${index}.reconGlId`}
                                errors={errors}
                                placeholder={'Any'}
                                showToolTip
                                toolTipKey="indicatorName"
                                // options={SPGLlist?.data?.filter(
                                //   (item) =>
                                //     item?.type ===
                                //     getValues(
                                //       `transactionDetailsGlobals.${index}.type`
                                //     )
                                // )}
                                options={getValues(
                                  `transactionDetailsGlobals.${index}.reconGlDropdown`
                                )}
                                dataLabel="name"
                                dataValue="id"
                                customMinWidth="5rem"
                                disabled={watch(
                                  `transactionDetailsGlobals.${index}.type`
                                ) === postingKeyCategoryTypes.GL}
                                nestedData
                                noBottomMargin
                                getSelectedValue={(data) => {
                                  // console.log(data);
                                  return;
                                }}
                              />
                              {/* {errors?.transactionDetailsGlobals && (
                              <div className="text-danger">
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.reconGlId?.message
                                }
                              </div>
                            )} */}
                              {/* </div> */}
                            </td>

                            {/*------------- CPC -------------*/}
                            <td className="d-none" style={{padding: "2px"}}>
                              <CommonInputFields
                                // errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.cpc`}
                                control={control}
                                disabled={true}
                                noBottomMargin
                                style={{
                                  maxWidth: '3rem'
                                }}
                              />
                              {/* </div> */}
                            </td>

                            {/*------------- Dr. amount -------------*/}
                            <td style={{padding: "2px"}}>
                              <CommonInputFields
                                noBottomMargin
                                errors={errors}
                                nestedData
                                type={'text'}
                                style={{ textAlign: 'right' }}
                                name={`transactionDetailsGlobals.${index}.drAmount`}
                                disabled={
                                  !watch(
                                    `transactionDetailsGlobals.${index}.isDebit`
                                  )
                                }
                                // placeholder={'Dr. amount'}
                                control={control}
                                onKeyPress={allowOnlyNumber}
                                onChangeCustom={(e) => {
                                  let input = e.target.value;
                                  input = input
                                    .replace(/[^\d.]/g, '')
                                    .replace(
                                      /^(\d*\.)(.*)$/,
                                      (_, g1, g2) =>
                                        `${g1}${g2.replace(/\./g, '')}`
                                    );

                                  // Split the input by the decimal point
                                  const parts = input.split('.');

                                  // Limit the integer part to 13 digits
                                  if (parts[0].length > 13) {
                                    parts[0] = parts[0].slice(0, 13);
                                  }

                                  // Limit the decimal part to two characters
                                  if (parts[1] && parts[1].length > 2) {
                                    parts[1] = parts[1].slice(0, 2);
                                  }

                                  // Rejoin the parts with a decimal point and update the input value
                                  e.target.value = parts.join('.');
                                }}
                              />
                              {/* {errors?.transactionDetailsGlobals && (
                              <div
                                className="text-danger"
                                // style={{ marginTop: -15 }}
                              >
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.drAmount?.message
                                }
                              </div>
                            )} */}
                              {/* </div> */}
                            </td>

                            {/*------------- Cr. amount -------------*/}
                            <td style={{padding: "2px"}}>
                              {/* <div style={{ minWidth: '7rem' }}> */}
                              <CommonInputFields
                                noBottomMargin
                                errors={errors}
                                nestedData
                                type={'text'}
                                style={{ textAlign: 'right' }}
                                name={`transactionDetailsGlobals.${index}.crAmount`}
                                disabled={watch(
                                  `transactionDetailsGlobals.${index}.isDebit`
                                )}
                                // placeholder={'Cr. amount'}
                                control={control}
                                onKeyPress={allowOnlyNumber}
                                onChangeCustom={(e) => {
                                  let input = e.target.value;
                                  input = input
                                    .replace(/[^\d.]/g, '')
                                    .replace(
                                      /^(\d*\.)(.*)$/,
                                      (_, g1, g2) =>
                                        `${g1}${g2.replace(/\./g, '')}`
                                    );

                                  // Split the input by the decimal point
                                  const parts = input.split('.');

                                  // Limit the integer part to 13 digits
                                  if (parts[0].length > 13) {
                                    parts[0] = parts[0].slice(0, 13);
                                  }

                                  // Limit the decimal part to two characters
                                  if (parts[1] && parts[1].length > 2) {
                                    parts[1] = parts[1].slice(0, 2);
                                  }

                                  // Rejoin the parts with a decimal point and update the input value
                                  e.target.value = parts.join('.');
                                }}
                              />

                              {/* {errors?.transactionDetailsGlobals && (
                              <div className="text-danger">
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.crAmount?.message
                                }
                              </div>
                            )} */}
                            </td>

                            {/*------------- Remarks/Note -------------*/}
                            <td style={{padding: "2px"}}>
                              <CommonInputFields
                                // errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accParticular`}
                                control={control}
                                noBottomMargin
                              />

                              {errors?.transactionDetailsGlobals && (
                                <div className="text-danger">
                                  {
                                    errors?.transactionDetailsGlobals?.[index]
                                      ?.accParticular?.message
                                  }
                                </div>
                              )}
                            </td>

                            {/*------------- Action Button -------------*/}
                            <td
                                style={{
                                  zIndex: 1,
                                  background: '#fff',
                                  padding: '0', // remove extra padding
                                  textAlign: 'center',
                                  whiteSpace: 'nowrap', // prevents cell from expanding
                                  width: '0%', // hint to browser to shrink
                                }}
                              >
                                <MdRemoveCircle
                                  onClick={() => remove(index)}
                                  style={{
                                    fontSize: '25px',
                                    color: transactionRow?.length < 3 ? 'gray' : 'red',
                                    cursor: 'pointer',
                                  }}
                                />
                              </td>
                          </tr>
                        );
                      })}

                      {/*------------- total amount -------------*/}
                      <tr>
                        <td colSpan={5}>
                          <div className="text-end fs-4 fw-bold">
                            Total Amount:
                          </div>
                        </td>
                        <td style={{padding: "2px"}}>
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`totalDrAmount`}
                            control={control}
                            disabled={true}
                            value={totalDrCrAmount()?.totalDrAmount}
                            noBottomMargin
                          />
                        </td>

                        <td style={{padding: "2px"}}>
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`totalCrAmount`}
                            control={control}
                            disabled={true}
                            value={totalDrCrAmount()?.totalCrAmount}
                            noBottomMargin
                          />
                        </td>
                        <td></td>
                        <td></td>
                      </tr>

                      {/*------------- remaining amount -------------*/}
                      <tr>
                        <td colSpan={5}>
                          <div className="text-end fs-4 fw-bold">
                            Remaining Amount:
                          </div>
                        </td>
                        <td style={{padding: "2px"}}>
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`remainingDrAmount`}
                            control={control}
                            disabled={true}
                            value={remainingCrDrAmount()?.remainingDrAmount}
                            noBottomMargin
                          />
                        </td>

                        <td style={{padding: "2px"}}>
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`remainingCrAmount`}
                            control={control}
                            disabled={true}
                            value={remainingCrDrAmount()?.remainingCrAmount}
                            noBottomMargin
                          />
                        </td>

                        <td
                          style={{
                            position: 'sticky',
                            right: '0',
                            zIndex: '1',
                            background: '#fff',
                            maxWidth: '100px'
                          }}>
                          <Button
                            type="button"
                            style={{
                              justifyContent: 'center',
                              alignItems: 'center',
                              display: 'flex'
                            }}
                            variant="none"
                            onClick={() => {
                              append({
                                ...journalDetailSingleRow,
                                serialNo: transactionRow?.length + 1
                              });
                            }}>
                            <MdAddCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: 'green'
                              }}
                            />
                          </Button>
                        </td>
                      </tr>

                      {/*------------- amount in words -------------*/}
                      <tr>
                        <td colSpan={2}>
                          <div className="text-end fs-4 fw-bold">
                            Amount In Words:
                          </div>
                        </td>
                        <td colSpan={7}>
                          <div
                            style={{
                              overflow: 'hidden'
                            }}>
                            <CommonInputFields
                              errors={errors}
                              type={'htmlTextarea'}
                              name={`amountInWords`}
                              style={{ maxHeight: '3.5rem' }}
                              control={control}
                              disabled={true}
                              placeholder={'Amount in Words'}
                              value={totalDrCrAmountInWords()}
                              noBottomMargin
                            />{' '}
                          </div>
                        </td>
                      </tr>

                      {/*------------- narration -------------*/}
                      <tr>
                        <td colSpan={2}>
                          <div className="text-end fs-4 fw-bold">
                            Narration:
                            <span className="text-danger">&nbsp;*</span>
                          </div>
                        </td>
                        <td colSpan={7}>
                          <div
                            style={{
                              overflow: 'hidden'
                            }}>
                            <CommonInputFields
                              required={true}
                              errors={errors}
                              type="htmlTextarea"
                              name="genParticular"
                              control={control}
                              placeholder="Narration"
                              noBottomMargin
                           />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              )}

              {section?.name === 'attachmentInfo' && (
                <Accordion defaultActiveKey={hasInvoiceId && '1'}>
                  <AccordionItem eventKey="1">
                    <AccordionHeader>
                      <span className="fs-5">
                        Upload Files or Attach Requisition Details
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <Row>
                        <Col xs={12} sm={12} md={12} lg={6}>
                          <div className="row">
                            <div className="col-xs-12 col-sm-4 col-md-3 col-lg-1">
                              <Label label={'Attachments'} required={false} />
                            </div>
                            <div className="col-xs-12 col-sm-8 col-md-9 col-lg-12">
                              <CustomAttachment
                                control={control}
                                multiple={true}
                                lengthInfo={`(Width: 250px X Height: 250px)`}
                                aspectRatioInfo={'100/100'}
                                registerName={'files'}
                              />

                              {/* previews_files */}
                              <PreviewInvoiceAttachments
                                deletedIds={deletedIds}
                                setDeletedIds={storeDeletedIds}
                                files={invoiceEditData?.voucherAttachments?.filter(
                                  (item) => !!item?.transactionNo
                                )}
                              />

                              {reqAttachments?.length > 0 && (
                                <PreviewInvoiceAttachments
                                  deletedIds={deletedIds}
                                  setDeletedIds={storeDeletedIds}
                                  files={reqAttachments}
                                  hideDeleteBtn
                                />
                              )}
                            </div>
                          </div>
                        </Col>
                        <Col xs={12} sm={12} md={12} lg={6}>
                          <CommonInputFields
                            control={control}
                            type={'searchableDropdown'}
                            name={'requisitionId'}
                            label={'Requisition'}
                            disabled={false}
                            required={false}
                            floatingLabel={true}
                            noBottomMargin={true}
                            errors={errors}
                            labelKey={'code'}
                            valueKey={'id'}
                            options={requisitionListDD}
                          />
                        </Col>
                      </Row>
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              )}

              {section?.name === 'chequeInfo' && (
                <>
                  <div
                    className="d-flex pe-3 align-items-center justify-content-end"
                    // style={{ border: '1px solid red' }}
                  >
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="val-includeChequeInfo"
                      name="val-includeChequeInfo"
                      checked={includeChequeInfo}
                      onChange={handleChequeBox}
                    />
                    <label
                      className="col-form-label ps-3"
                      htmlFor="val-includeChequeInfo">
                      Include Cheque Information
                    </label>
                  </div>
                  {includeChequeInfo && (
                    <Row>
                      {section?.fields?.map((field) => (
                        <Col
                          key={field?.name}
                          xs={12}
                          sm={6}
                          lg={4}
                          xl={3}
                          xxl={2}>
                          <CommonInputFields
                            control={control}
                            type={field?.type}
                            name={field?.name}
                            label={field?.label}
                            placeholder={field?.placeholder}
                            disabled={field?.disabled}
                            required={field?.required}
                            floatingLabel={field?.floatingLabel}
                            noBottomMargin={field?.noBottomMargin}
                            errors={errors}
                            {...(field?.type === 'datePicker' && {
                              readOnly: field?.disabled,
                              canEdit: true,
                              min:
                                field?.name === 'expireDate'
                                  ? new Date(passDate)
                                  : ''
                            })}
                            {...(field?.type === 'dropdown' && {
                              dataLabel: field?.dataLabel,
                              dataValue: field?.dataValue,
                              options: field?.options,
                              getSelectedValue: (data) => {
                                // console.log(data);
                                return;
                              }
                            })}
                            {...(field?.type === 'searchableDropdown' && {
                              labelKey: field?.dataLabel,
                              valueKey: field?.dataValue,
                              options: field?.options,
                              isClearable: field?.isClearable,
                              onChangeHandler: (data) => {
                                if (field?.name === 'bankId') {
                                  setValue('bankBranchId', '', {
                                    shouldDirty: true
                                  });
                                }
                                return;
                              }
                            })}
                          />
                        </Col>
                      ))}
                    </Row>
                  )}
                </>

                // <Accordion
                //   defaultActiveKey={(hasInvoiceId || isBankPath) && '3'}>
                //   <AccordionItem eventKey="3">
                //     <AccordionHeader>
                //       <span className="fs-5 fw-bold">
                //         Enter Cheque and Bank Details Here
                //       </span>
                //     </AccordionHeader>
                //     <AccordionBody>

                //     </AccordionBody>
                //   </AccordionItem>
                // </Accordion>
              )}
            </fieldset>
          ))}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          {watch('templateId') && (
            <button
              type="button"
              className="btn btn-secondary mt-2"
              onClick={handleTemplateUpdate}
              disabled={
                templateUpdateInProgress ||
                journalSubmitLoading ||
                attachmentLoading
              }>
              Update Template
            </button>
          )}

          {!watch('templateId') && (
            <button
              type="button"
              className="btn btn-secondary mt-2"
              onClick={handleTemplateValidation}
              disabled={
                templateUpdateInProgress ||
                journalSubmitLoading ||
                attachmentLoading ||
                attachmentUpdateLoading ||
                journalUpdateLoading ||
                !isDirty
              }>
              Save Template
            </button>
          )}

          <button
            type="reset"
            className="btn btn-danger mt-2"
            onClick={resetForm}
            disabled={
              templateUpdateInProgress ||
              journalSubmitLoading ||
              attachmentLoading ||
              attachmentUpdateLoading ||
              journalUpdateLoading ||
              !isDirty
            }>
            {hasInvoiceId ? 'Reset' : 'Clear'}
          </button>

          <Button
            type="submit"
            variant="primary"
            className="mt-2"
            disabled={
              templateUpdateInProgress ||
              journalSubmitLoading ||
              attachmentLoading ||
              attachmentUpdateLoading ||
              journalUpdateLoading ||
              !isDirty
            }>
            {hasInvoiceId ? 'Update' : 'Submit'}
          </Button>
        </div>
      </form>

      <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        criteria={'c'}
        size={'lg'}
        getItemFromParentGlTable={getItemFromParentGlTable}
        status={true}
        hasScrollAnimation={false}
        allowedTransaction="M"
        customQuery="&isReconGL=false"
      />

      <CommonModal
        show={saveTempModal}
        // onClose={() => setSaveTempModal(false)}
      >
        <label className="col-4 col-form-label" htmlFor="val-templateName">
          Template Name
          <span className="text-danger">&nbsp;*</span>
        </label>
        <div className="col-12">
          <input
            type="text"
            className="form-control"
            id="val-templateName"
            name="val-templateName"
            placeholder="Enter Template Name"
            onChange={(e) => setTempName(e.target.value)}
          />
        </div>
        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="button"
            className="btn btn-danger mt-2"
            onClick={() => {
              setTempName('');
              setSaveTempModal(false);
            }}
            disabled={templateLoading}>
            Cancel
          </button>

          <Button
            type="button"
            variant="primary"
            className="mt-2"
            onClick={handleTemplateAdd}
            disabled={templateLoading}>
            Save
          </Button>
        </div>
      </CommonModal>
    </div>
  );
};

export default Journals;

// const postingKeyCategoryTypes = {
//   Vendor: 1,
//   Customer: 2,
//   Bank: 3,
//   GL: 4
// };

