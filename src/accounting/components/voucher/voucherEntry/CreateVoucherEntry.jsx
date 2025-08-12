import { yupResolver } from '@hookform/resolvers/yup';
// import { format } from 'date-fns';
import { Fragment, useEffect, useState } from 'react';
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
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { toast } from 'react-toastify';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import RequisitionUseGet from './../../../../requisition/hooks/useGet';
// import usePost from '../../../hooks/use-post.hook';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import { API as ReqAPI } from '../../../../requisition/api/endpoints';
import CustomAttachment from '../../../../requisition/components/custom/CustomAttachment';
import axiosErrorHandler from '../../../../requisition/helpers/axiosErrorHandler';
import errorMessageHandler from '../../../hooks/errorMessageHandler';
import formatTransaction from '../../../pages/reports/transactionHelper';
import { voucher_list_route__path } from '../../../utilities/pathName';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { allowOnlyNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import formatDate from '../../../utils/formatDate';
import toWords from '../../../utils/numberToWordsBD';
import VoucherEnterSchema from '../../centralconfiguration/validation/VocherEnterSchema';
import AccDatePickerController from '../../common/AccDatePickerController';
import CommonInputFields, { Label } from '../../common/CommonInputFields';
import AccReactSelectInputController from '../../common/FormController/AccReactSelectInputController';
import SearchModal from '../../common/SearchModal';
import PreviewFiles from '../../ui/PreviewFiles';

// main component
function CreateVoucherEntry({
  // closebtn,
  editItem
  // gotoVoucherList
}) {
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState('');
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const [tempId, setTempId] = useState();
  // const [reqNo, setRequisitionNo] = useState('');
  const [reqID, setReqID] = useState('');
  // const [templateId, setTemplateId] = useState('');
  const [selectedVoucherCategoryCode, setSelectedVoucherCategoryCode] =
    useState('');
  const [isMutationLoading, setIsMutationLoading] = useState(false);
  const [deletedIds, setDeletedIds] = useState(['']);
  const [reqAttachments, setReqAttachments] = useState([]);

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

  const {
    data: { data: tempDropOptions } = {},
    refetch: tempDropOptionsRefetch
  } = useGET(API.DropDownListAccountingTemplate) ?? {};
  const { data: transDate } = useGET(API.GetValidTransactionDate);

  const { data: { data: allGL } = {}, isSuccess: coaLoaded } =
    useGET(`${API.GlCode}?allowedTransaction=M&getAll=true`) ?? {};
  // const temp = allGL?.map((item) => ({ ...item }));

  //  console.log(allGL)

  useEffect(() => {
    const temp = allGL?.map((item) => ({ ...item }));
    setAllGlFiltered(temp);
  }, [coaLoaded]);

  const reqForAddCheque = async (data, trNo) => {
    const payload = {
      bankId: data?.bankId,
      bankBranchId: data?.bankBranchId,
      bankAccountId: data?.bankAccountId,
      party: data?.party,
      chequeNo: data?.chequeNo,
      chequeType: data?.chequeType,
      passDate: formatDate(data?.passDate),
      expireDate: formatDate(data?.expireDate),
      transactionNo: trNo,
      chequeAmount: parseFloat(data?.totalAmount?.totalCrAmount) || 0
    };

    try {
      const {
        bankId,
        bankBranchId,
        bankAccountId,
        party,
        chequeNo,
        passDate,
        expireDate,
        chequeType
      } = payload;

      if (
        (bankId &&
          bankBranchId &&
          bankAccountId &&
          party &&
          chequeNo &&
          passDate &&
          expireDate,
        chequeType)
      ) {
        await accountingAxiosInstance.post(API.ADD_CHEQUE, payload);
      } else {
        sectionsToShow.some((item) => item.name === 'chequeInfo')
          ? notifyError('Cheque not added - Missing Information !')
          : '';
      }
    } catch (error) {
      axiosErrorHandler(error);
    }
  };

  const { data: { data: requisitionList } = {} } = RequisitionUseGet({
    apiEndpoint: API.get_requisition_dropdown__url
  });

  const _requisitionList = requisitionList?.map((data) => ({
    name: `${data?.code} (${data?.name})`,
    id: data?.code
  }));

  const navigate = useNavigate();

  const {
    handleSubmit,
    control,
    reset,
    register,
    trigger,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(VoucherEnterSchema),
    defaultValues: {
      transNo: null,
      clearingDate: null,
      requisitionNo: '',
      transactionDetailsGlobals: [
        {
          serialNo: 1,
          accountNo: '',
          accName: '',
          drAmount: '',
          crAmount: '',
          accountParticular: '',
          chartofAccountId: 0,
          currentBalance: '',
          remainingCrAmount: 0,
          remainingDrAmount: 0
        },
        {
          serialNo: 2,
          accountNo: '',
          accName: '',
          drAmount: '',
          crAmount: '',
          accountParticular: '',
          chartofAccountId: 0,
          currentBalance: '',
          remainingCrAmount: 0,
          remainingDrAmount: 0
        }
      ],
      amountInWords: ''
    },
    values:
      Object.keys(editItem).length > 0
        ? {
            ...editItem,
            transactionDetailsGlobals: editItem?.transactionDetailsGlobals?.map(
              (item) => ({
                ...item,
                drAmount:
                  parseFloat(item?.drCrAmount) > 0
                    ? parseFloat(item?.drCrAmount)
                    : 0,
                crAmount:
                  parseFloat(item?.drCrAmount) < 0
                    ? parseFloat(Math.abs(item?.drCrAmount))
                    : 0
              })
            )
          }
        : {
            transactionDetailsGlobals: [
              {
                serialNo: 1,
                accountNo: '',
                accName: '',
                drAmount: '',
                crAmount: '',
                accountParticular: '',
                chartofAccountId: 0,
                currentBalance: '',
                remainingCrAmount: 0,
                remainingDrAmount: 0
              },
              {
                serialNo: 2,
                accountNo: '',
                accName: '',
                drAmount: '',
                crAmount: '',
                accountParticular: '',
                chartofAccountId: 0,
                currentBalance: '',
                remainingCrAmount: 0,
                remainingDrAmount: 0
              }
            ]
          }
  });

  const bankVoucherCategoryCode = ['BP', 'BR', 'BC'].includes(
    selectedVoucherCategoryCode
  );

  //bank dropdown
  const { data: { data: bankDropOptions } = {} } = useGET(
    API.DROPDOWN_BANK,
    {},
    bankVoucherCategoryCode
  );

  //branch dropdown
  const { data: { data: branchDropOptions } = {} } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}` ?? {},
    {},
    bankVoucherCategoryCode
  );

  //account dropdown
  const { data: { data: accountDropOptions } = {} } =
    useGET(
      `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('bankBranchId') ?? ''}`,
      {},
      bankVoucherCategoryCode
    ) ?? {};

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const files = watch('files');
  const fileChecks = (data) => {
    if (!files && !Array.isArray(editItem?.voucherAttachments)) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You have not uploaded any file yet',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes,proceed'
      }).then((result) => {
        if (result.isConfirmed) {
          _handleSubmit(data);
        }
      });
    } else {
      _handleSubmit(data);
    }
  };

  const _handleSubmit = async (data) => {
    setIsMutationLoading(true);

    const total = totalDrCrAmount();
    if (total?.totalDrAmount <= 0 || total?.totalCrAmount <= 0) {
      toast.error('Total of Dr. or Cr. amount must be greater than zero');
      setIsMutationLoading(false);
      return;
    }

    if (total?.totalDrAmount !== total?.totalCrAmount) {
      toast.error('Error! Dr and Cr amount must be equal.');
      setIsMutationLoading(false);
      return;
    }

    // if (bankVoucherCategoryCode) {
    //   if (
    //     !data.bankId ||
    //     !data.bankBranchId ||
    //     !data.bankAccountId ||
    //     !data.party ||
    //     !data.chequeNo ||
    //     !data.chequeType ||
    //     !data.passDate ||
    //     !data.expireDate
    //   ) {
    //     toast.error('Error! Provide all the required data in cheque info');
    //     setIsMutationLoading(false);
    //     return;
    //   }
    // }

    const transformtransactionDetails = data?.transactionDetailsGlobals?.map(
      (item, index) => ({
        serialNo: index + 1,
        accountNo: item?.accountNo,
        chartofAccountId: item?.chartofAccountId,
        drCrAmount:
          parseFloat(item?.drAmount) > 0
            ? parseFloat(item?.drAmount)
            : parseFloat(item?.crAmount) > 0
              ? -item?.crAmount
              : null,
        accountParticular: item?.accountParticular
      })
    );

    const payload = {
      ...data,
      totalAmount: total,
      transDate: formatDate(data?.transDate),
      clearingDate: formatDate(data?.clearingDate),
      transactionDetailsGlobals: transformtransactionDetails
    };

    // creating
    try {
      const voucherEntryResponse = await accountingAxiosInstance.post(
        API.AddTransaction,
        payload
      );

      //if bank info are given request to add cheque
      await reqForAddCheque(payload, voucherEntryResponse?.data?.data?.refNo);

      //if no files are uploaded
      if (!(_deletedIds?.length > 0) && !(payload?.files?.length > 0)) {
        Swal.fire({
          title: voucherEntryResponse?.data?.message,
          text: `Document No: ${voucherEntryResponse?.data?.data?.refNo ?? '-0-'}`,
          icon: 'success'
        }).then(() => navigate(voucher_list_route__path));
      }

      //if file upload then create or modify request
      if (voucherEntryResponse?.data?.data?.refNo) {
        // common form-data
        const formData = new FormData();

        //-- files
        for (let i = 0; i < payload?.files?.length; i++) {
          formData.append('Files', payload?.files?.[i]);
        }
        //-- deleted id's
        for (let i = 0; i < _deletedIds?.length; i++) {
          formData.append('DeletedId', String(_deletedIds[i]));
        }

        //-- transaction no
        formData.append(
          'TransactionNo',
          String(voucherEntryResponse?.data?.data?.refNo)
        );

        // deleted and new attachments
        if (_deletedIds?.length > 0 || payload?.files?.length > 0) {
          try {
            await accountingAxiosInstance.post(
              editItem?.voucherAttachments?.length > 0
                ? API.update_voucher_attachment__url
                : API.create_voucher_attachment__url,
              formData,
              {
                headers: {
                  'Content-Type': 'multipart/form-data'
                }
              }
            );

            Swal.fire({
              title: voucherEntryResponse?.data?.message,
              text: `Document No: ${voucherEntryResponse?.data?.data?.refNo ?? '-0-'}`,
              icon: 'success'
            }).then(() => navigate(voucher_list_route__path));
            // .then((res) => {
            //   if (res.isConfirmed) {
            //     // reset();
            //     // closebtn();
            //     setIsMutationLoading(false);
            //     navigate(voucher_list_route__path);
            //   }
            // });
          } catch (error) {
            setIsMutationLoading(false);
            axiosErrorHandler(error);
          }
        }
      }
    } catch (error) {
      setIsMutationLoading(false);
      errorMessageHandler(error);
    }
  };

  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');

  // const totalDrCrAmount = () => {
  //   let totalDrAmount = 0;
  //   let totalCrAmount = 0;

  //   transactionDetailsGlobalsList?.map((item) => {
  //     if (!item?.drAmount && !item?.crAmount) {
  //       return;
  //     }
  //     totalDrAmount += parseFloat(item?.drAmount ? item?.drAmount : 0);
  //     totalCrAmount += parseFloat(item?.crAmount ? item?.crAmount : 0);
  //   });

  //   if (totalDrAmount || totalCrAmount) {
  //     return {
  //       totalDrAmount,
  //       totalCrAmount
  //     };
  //   }

  //   return {
  //     totalDrAmount: 0,
  //     totalCrAmount: 0
  //   };
  // };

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

  function totalDrCrAmountInWords() {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();

    if (totalDrAmount || totalCrAmount) {
      return toWords.convert(
        totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
      );
    }

    return '';
  }

  function remainingCrDrAmount() {
    const remainingCrDrAmount =
      totalDrCrAmount()?.totalDrAmount - totalDrCrAmount()?.totalCrAmount;

    if (remainingCrDrAmount === 0) {
      return {
        remainingCrAmount: 0,
        remainingDrAmount: 0
      };
    } else if (remainingCrDrAmount > 0) {
      return {
        remainingCrAmount: remainingCrDrAmount,
        remainingDrAmount: 0
      };
    } else {
      return {
        remainingCrAmount: 0,
        remainingDrAmount: Math.abs(remainingCrDrAmount)
      };
    }
  }

  function getCurrentBalance(index) {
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

    // if (currAccTypeId === 1 || currAccTypeId === 4) {
    //   if (_currentBalance >= 0) {
    //     return <span>C.B. : {_currentBalance ?? 0}</span>;
    //   }
    //   return (
    //     <span className="text-danger">
    //       C.B. : ({Math.abs(_currentBalance) ?? 0})
    //     </span>
    //   );
    // } else {
    //   if (_currentBalance >= 0) {
    //     return (
    //       <span className="text-danger">
    //         C.B. : {Math.abs(_currentBalance ?? 0)}
    //       </span>
    //     );
    //   }
    //   return <span>C.B. : ({Math.abs(_currentBalance ?? 0)})</span>;
    // }
  }

  const getItemFromParentGlTable = (item) => {
    // item.id = Date.now();
    // console.log(item)
    // console.log(allGlFiltered)

    const accountExists = allGlFiltered.some(
      (account) => account.accountNo === item.accountNo
    );

    if (!accountExists) {
      const keys = Object.keys(allGlFiltered[0]);
      const newAccountConsistent = keys.reduce((acc, key) => {
        acc[key] = item[key] !== undefined ? item[key] : '';
        return acc;
      }, {});

      // console.log([...allGlFiltered, newAccountConsistent])
      setAllGlFiltered([...allGlFiltered, newAccountConsistent]);
    }

    setValue(`${modalName}.accountNo`, item?.accountNo);
    setValue(`${modalName}.accName`, item?.accName);
    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
  };

  const getSelectedValueGlName = (obj, index) => {
    if (!obj) return;
    setValue(`${index}.accountNo`, obj?.accountNo);
    setValue(`${index}.accName`, obj?.accName);
    setValue(`${index}.chartofAccountId`, obj?.id);
    setValue(`${index}.currentBalance`, obj?.currentBalance);
    setValue(`${index}.currentAccTypeId`, obj?.accTypeId);
  };

  // ********* template operation -- start *********
  const selectedTempId = watch('template');

  const fetchTempData = async (id) => {
    if (!id) return;
    // setTemplateId(id);
    try {
      const response = await accountingAxiosInstance.get(
        API.GetAccountingTemplateById + `Id=${id}`
      );
      const temp = response?.data?.data;

      setValue('templateName', temp?.templateName);
      setValue('genParticular', temp?.genParticular);
      setValue('additionalInfo', temp?.additionalInfo);

      const transformAccountingTemplateDetails =
        temp?.accountingTemplateDetails?.map((item) => ({
          serialNo: item?.serialNo,
          accountNo: item?.accountNo,
          accName: item?.accName,
          chartofAccountId: item?.chartofAccountId,
          drAmount:
            parseFloat(item?.drCrAmount) > 0
              ? parseFloat(item?.drCrAmount)
              : '',
          crAmount:
            parseFloat(item?.drCrAmount) < 0
              ? parseFloat(item?.drCrAmount)
              : '',
          accountParticular: item?.accParticular,
          currentAccTypeId: item?.currentAccTypeId
        }));

      setValue('transactionDetailsGlobals', transformAccountingTemplateDetails);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const _handleChangeTemplate = (tempInfo) => {
    setTempId(tempInfo?.id);
    tempInfo?.id ? fetchTempData(tempInfo?.id) : setValue('templateName', '');
  };

  useEffect(() => {
    fetchTempData(selectedTempId);
  }, [selectedTempId]);

  const _handleSaveTemplate = async () => {
    const templateName = watch('templateName');
    if (!templateName) {
      toast.error('Enter Template Name');
      return;
    }
    const genParticular = watch('genParticular');
    const additionalInfo = watch('additionalInfo');
    const transformTransactionDetails = watch('transactionDetailsGlobals')?.map(
      (item, index) => ({
        serialNo: item?.serialNo,
        accountNo: item?.accountNo,
        chartofAccountId: item?.chartofAccountId,
        accParticular: item?.accountParticular,
        accName: item?.accName
      })
    );

    let checkEmptyAccNo = false;
    transformTransactionDetails.filter((item) => {
      if (!item.accountNo) {
        checkEmptyAccNo = true;
        return;
      }
    });

    if (checkEmptyAccNo) {
      toast.error(`Enter Account No`);
      return;
    }

    try {
      const res = tempId
        ? await accountingAxiosInstance.put(API.UpdateAccountingTemplate, {
            id: tempId,
            templateName,
            genParticular,
            additionalInfo,
            accountingTemplateDetails: transformTransactionDetails
          })
        : await accountingAxiosInstance.post(API.AddAccountingTemplate, {
            templateName,
            genParticular,
            additionalInfo,
            accountingTemplateDetails: transformTransactionDetails
          });

      res?.data && toast.success('Successfully save template.');
      //refetch updated list
      tempDropOptionsRefetch();
    } catch (error) {
      toast.error('Something went wrong! Try again.');
    }
  };
  // ********* template operation -- end *********

  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // clear form state
  const fnClear = () => {
    // setTemplateId(null);
    setReqAttachments([]);
    if (editItem?.id) {
      reset({
        ...editItem,
        transactionDetailsGlobals: editItem?.transactionDetailsGlobals?.map(
          (item) => ({
            ...item,
            drAmount:
              parseFloat(item?.drCrAmount) > 0
                ? parseFloat(item?.drCrAmount)
                : '',
            crAmount:
              parseFloat(item?.drCrAmount) < 0
                ? parseFloat(Math.abs(item?.drCrAmount))
                : ''
          })
        )
      }),
        _handleChangeTemplate();
    } else {
      reset({
        transDate: transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : '',
        clearingDate: transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : '',
        accountNo: '',
        accName: '',
        transactionDetailsGlobals: [
          {
            serialNo: 1,
            accountNo: '',
            accName: '',
            drAmount: '',
            crAmount: '',
            accountParticular: '',
            chartofAccountId: 0
          },
          {
            serialNo: 2,
            accountNo: '',
            accName: '',
            drAmount: '',
            crAmount: '',
            accountParticular: '',
            chartofAccountId: 0
          }
        ]
      });
    }
  };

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
    const transactionDate = getValues('transDate');

    if (transactionDate) {
      return new Date(transactionDate);
    } else {
      return new Date();
    }
  };

  // Function to check if a date is weekend
  // const isWeekend = (date, weekend) => {
  //   const abbreviatedDayName = format(date, 'EEE');
  //   return !weekend?.includes(abbreviatedDayName);
  // };

  useEffect(() => {
    !editItem?.id &&
      setValue(
        'transDate',
        transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : ''
      );
    !editItem?.id &&
      setValue(
        'clearingDate',
        transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : ''
      );
  }, [transDate?.data?.lastOpenDate]);

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError
  } = useGET(API.FinancialDateTransaction);

  const { data: voucherTypeDropdown } = useGET(API.DOCUMENT_TYPES_DD);

  const voucherCategoryType = voucherTypeDropdown?.data?.map((voucherType) => ({
    label: voucherType?.name,
    value: voucherType?.id,
    code: voucherType?.code
  }));

  const sections = [
    {
      id: 1,
      name: 'voucher',
      title: 'Voucher',
      fields: [
        {
          label: 'Voucher Type',
          name: 'voucherCategoryId',
          type: 'dropdown',
          placeholder: 'Select Voucher Type',
          options: voucherCategoryType,
          dataLabel: 'label',
          dataValue: 'value',
          required: true
        },
        {
          label: 'Document No',
          name: 'transNo',
          type: 'text',
          placeholder: 'Enter Document code',
          required: false,
          disabled: true
        },
        {
          label: 'Document Date',
          name: 'transDate',
          type: 'date',
          placeholder: 'Enter Document Date',
          disabled: true,
          required: true
        },
        {
          label: 'Clearing Date',
          name: 'clearingDate',
          type: 'date',
          placeholder: 'Enter Clearing Date',
          required: true
        }
      ]
    },
    {
      id: 6,
      name: 'selectTemplateInfo',
      title: 'Template Selection',
      fields: [
        {
          label: 'Select Template',
          name: 'template',
          type: 'dropdown',
          placeholder: 'Select Template',
          options: tempDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        }
      ]
    },
    {
      id: 2,
      name: 'voucherDetails',
      title: 'Voucher Details',
      fields: []
    },
    {
      id: 4,
      name: 'generalInfo',
      title: 'General Info',
      fields: [
        {
          label: 'Amount In Words: ',
          name: 'amountInWords',
          type: 'labelText',
          placeholder: 'Total Amount In Words',
          disabled: true
        },
        {
          label: 'Narration',
          name: 'genParticular',
          type: 'textarea',
          placeholder: 'Enter Narration',
          // style: { minHeight: '100px' },
          required: true
        },
        {
          label: 'Attachments:',
          name: 'files',
          type: 'attachments'
        },
        {
          label: 'Requisition No ',
          name: 'requisitionNo',
          options: _requisitionList,
          type: 'searchableDropdown',
          placeholder: 'Select Requisition No',
          disabled: false
        }

        // {
        //   label: 'Additional Info',
        //   name: 'additionalInfo',
        //   type: 'textarea',
        //   rows: 4,
        //   cols: 4,
        //   style: { minHeight: '200px' },
        //   placeholder: 'Enter Additional Info'
        // }
      ]
    },
    {
      id: 3,
      name: 'templateInfo',
      title: 'Save Template Info',
      fields: [
        // {
        //   label: 'Select Template',
        //   name: 'template',
        //   type: 'dropdown',
        //   placeholder: 'Select Template',
        //   options: tempDropOptions,
        //   dataLabel: 'name',
        //   dataValue: 'id'
        // },
        {
          label: 'Template Name',
          name: 'templateName',
          type: 'text',
          placeholder: 'Enter Template Name'
        },
        {
          label: 'Save Template',
          type: 'templateSaveButton'
        }
      ]
    },
    {
      id: 5,
      name: 'chequeInfo',
      title: 'Cheque Info',
      fields: [
        {
          label: 'Select Bank',
          name: 'bankId',
          type: 'dropdown',
          placeholder: 'Choose a Bank',
          options: bankDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Select Branch',
          name: 'bankBranchId',
          type: 'dropdown',
          placeholder: 'Choose a Branch',
          options: branchDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Select Account',
          name: 'bankAccountId',
          type: 'dropdown',
          placeholder: 'Choose a Bank',
          options: accountDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Party',
          name: 'party',
          type: 'text',
          placeholder: 'Enter Party Name',
          required: true
        },
        {
          label: 'Cheque Number',
          name: 'chequeNo',
          type: 'text',
          placeholder: 'Enter Cheque Number',
          required: true
        },
        {
          label: 'Cheque Type',
          name: 'chequeType',
          type: 'dropdown',
          placeholder: 'Select Cheque Type',
          options: [
            { label: 'Receive', value: 1 },
            { label: 'Payment', value: 2 }
          ],
          dataLabel: 'label',
          dataValue: 'value',
          required: true
        },
        {
          label: 'Cheque Pass Date',
          name: 'passDate',
          type: 'date',
          placeholder: 'Enter Pass Date'
          // required: true
        },
        {
          label: 'Cheque Expired Date',
          name: 'expireDate',
          type: 'date',
          placeholder: 'Enter Expired Date'
          // required: true
        }
      ]
    }
    // Add more field objects for other types (daterange, select, radio, checkbox) here
  ];

  // const templateID = watch('template');

  // const extractAcronym = (inputString) => {
  //   const startIndex = inputString.lastIndexOf('(');
  //   const endIndex = inputString.lastIndexOf(')');

  //   if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
  //     return inputString.substring(startIndex + 1, endIndex).trim();
  //   } else {
  //     return null; // Parentheses not found or invalid format
  //   }
  // };

  const fnSetTemplatePlaceholder = (field) => {
    if (field?.type === 'dropdown') {
      const placeholder =
        tempDropOptions?.length > 0 ? field?.placeholder : 'No template found!';
      return placeholder;
    } else {
      return 'Enter Template Name';
    }
  };

  useEffect(() => {
    if (watch('voucherCategoryId')) {
      const filtered = voucherCategoryType?.filter(
        (item) => parseInt(item.value) === parseInt(watch('voucherCategoryId'))
      );
      const selectedVoucherCategoryCode = filtered[0].code.toUpperCase();

      setSelectedVoucherCategoryCode(selectedVoucherCategoryCode);
    }
  }, [watch('voucherCategoryId')]);

  useEffect(() => {
    if (watch('requisitionNo')) {
      const ReqID = requisitionList?.filter(
        (item) => item.code === getValues('requisitionNo')
      )[0].id;

      setReqID(ReqID);
    }
  }, [watch('requisitionNo')]);

  const { data: ReqAttachments } = RequisitionUseGet({
    apiEndpoint: `${ReqAPI.GET_ATTACHMENT_BY_ID}/${reqID}`,
    isEnable: reqID ? true : false
  });

  useEffect(() => {
    setReqAttachments(ReqAttachments?.data);
  }, [ReqAttachments]);

  // console.log(ReqAttachments?.data);

  // const clearChequeRelatedFields = () => {
  //   setValue('bankId', '');
  //   setValue('bankBranchId', '');
  //   setValue('bankAccountId', '');
  //   setValue('chequeNo', '');
  //   setValue('passDate', '');
  //   setValue('expireDate', '');
  //   setValue('party', '');
  //   setValue('chequeType', '');
  // };

  const sectionsToShow = sections.filter((section) => {
    if (section.id === 5) {
      // Show section with id 5 only if voucherCategoryId is 7, 8, or 9
      // return [7, 8, 9].includes(parseInt(watch('voucherCategoryId')));
      return bankVoucherCategoryCode;
    }
    return true;
  });

  return (
    <div className="card-body" style={{ paddingTop: '1rem' }}>
      <div className="form-validation">
        <form onSubmit={handleSubmit(fileChecks)}>
          {sectionsToShow?.map((item, index) => (
            <fieldset
              key={index}
              className="border rounded"
              style={{ paddingLeft: '2%', paddingRight: '2%' }}
              // style={{ marginBottom: '2%', paddingLeft: '2%' }}
            >
              <legend className="float-none w-auto fs-4 fw-bold">
                {item?.title}
              </legend>

              {item?.name === 'voucherDetails' && (
                <>
                  <div
                  // style={{ border: '1px solid red', paddingRight: '2rem' }}
                  // className="pe-4"
                  >
                    <Table responsive>
                      <thead className="thead-primary">
                        <tr>
                          <th className="text-center">SL</th>
                          <th className="text-center">Account Number</th>
                          <th className="text-center">Account Name</th>
                          <th className="text-center">Dr. Amount</th>
                          <th className="text-center">Cr. Amount</th>
                          <th className="text-center">Remarks / Note</th>
                          <th
                            // scope="col"
                            style={{
                              position: 'sticky',
                              right: '0',
                              zIndex: '1'
                            }}
                            className="text-center">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map((item, index) => {
                          return (
                            <tr key={item.id}>
                              <td>
                                <div style={{ maxWidth: '100px' }}>
                                  {index + 1}
                                </div>
                              </td>

                              <td>
                                <div
                                  className=""
                                  style={{
                                    minWidth: '11rem'
                                    // border: '1px solid red'
                                  }}>
                                  <div className="position-relative ">
                                    <CommonInputFields
                                      errors={errors}
                                      type={'autocomplete'}
                                      name={`transactionDetailsGlobals.${index}.accountNo`}
                                      // asyncOptionsUrl={API.GlCode + '?glCode='}
                                      options={allGlFiltered}
                                      dataLabel="accountNo"
                                      dataValue="accountNo"
                                      control={control}
                                      // inputDisable={true}
                                      getSelectedValue={(obj) => {
                                        obj
                                          ? getSelectedValueGlName(
                                              obj,
                                              `transactionDetailsGlobals.${index}`
                                            )
                                          : setValue(
                                              `transactionDetailsGlobals.${index}.accName`,
                                              ''
                                            );
                                      }}
                                      onPasteAutoFill
                                      noBottomMargin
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

                                  {/* current balance information */}
                                  <div
                                    // style={{ transform: 'translateY(-5px)' }}
                                    className=""
                                    style={{
                                      fontSize: '0.75rem',
                                      paddingLeft: '0.875rem'
                                    }}>
                                    {transactionDetailsGlobalsList?.[index]
                                      ?.currentAccTypeId &&
                                      getCurrentBalance(index)}
                                  </div>

                                  {errors?.transactionDetailsGlobals && (
                                    <div
                                      className="text-danger"
                                      style={{ marginTop: -15 }}>
                                      {
                                        errors?.transactionDetailsGlobals[index]
                                          ?.accountNo?.message
                                      }
                                    </div>
                                  )}
                                </div>
                              </td>

                              <td>
                                <div
                                  // className="pt-1"
                                  style={{
                                    minWidth: '16rem'
                                  }}>
                                  <CommonInputFields
                                    errors={errors}
                                    type={'text'}
                                    name={`transactionDetailsGlobals.${index}.accName`}
                                    control={control}
                                    disabled={true}
                                    noBottomMargin
                                  />{' '}
                                </div>
                              </td>

                              <td>
                                <div
                                  // className="pt-1"
                                  style={{ minWidth: '7rem' }}>
                                  <CommonInputFields
                                    noBottomMargin
                                    errors={errors}
                                    type={'text'}
                                    style={{ textAlign: 'right' }}
                                    name={`transactionDetailsGlobals.${index}.drAmount`}
                                    disabled={watch(
                                      `transactionDetailsGlobals.${index}.crAmount`
                                    )}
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

                                      // Limit the decimal part to two characters
                                      if (parts[1] && parts[1].length > 2) {
                                        parts[1] = parts[1].slice(0, 2);
                                      }

                                      // Rejoin the parts with a decimal point and update the input value
                                      e.target.value = parts.join('.');
                                    }}
                                  />{' '}
                                </div>
                              </td>

                              <td>
                                <div
                                  // className="pt-1"
                                  style={{ minWidth: '7rem' }}>
                                  <CommonInputFields
                                    noBottomMargin
                                    errors={errors}
                                    type={'text'}
                                    style={{ textAlign: 'right' }}
                                    name={`transactionDetailsGlobals.${index}.crAmount`}
                                    disabled={watch(
                                      `transactionDetailsGlobals.${index}.drAmount`
                                    )}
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

                                      // Limit the decimal part to two characters
                                      if (parts[1] && parts[1].length > 2) {
                                        parts[1] = parts[1].slice(0, 2);
                                      }

                                      // Rejoin the parts with a decimal point and update the input value
                                      e.target.value = parts.join('.');
                                    }}
                                  />{' '}
                                </div>
                              </td>

                              <td>
                                {/* <div className="pt-1"> */}
                                <CommonInputFields
                                  errors={errors}
                                  type={'text'}
                                  name={`transactionDetailsGlobals.${index}.accountParticular`}
                                  control={control}
                                  noBottomMargin
                                />
                                {/* </div> */}
                              </td>

                              <td
                                style={{
                                  position: 'sticky',
                                  right: '0',
                                  zIndex: '1',
                                  background: '#fff',
                                  maxWidth: '100px'
                                }}>
                                {/* <div className="position-relative">
                                  <div
                                    className={`${styles.removeBtnPositionStyle} position-absolute`}> */}
                                <Button
                                  onClick={() => remove(index)}
                                  style={{
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    display: 'flex'
                                  }}
                                  variant="none"
                                  disabled={fields.length < 3}>
                                  <MdRemoveCircle
                                    style={{
                                      fontSize: '30px',
                                      color: fields.length < 3 ? 'gray' : 'red'
                                    }}
                                  />
                                </Button>
                                {/* </div>
                                </div> */}
                              </td>
                            </tr>
                          );
                        })}

                        {/* total amount */}
                        <tr>
                          <td colSpan={3}>
                            <div className="text-end fs-4 fw-bold">
                              Total Amount:
                            </div>
                          </td>
                          <td>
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

                          <td>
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

                        {/* remaining amount */}
                        <tr>
                          <td colSpan={3}>
                            <div className="text-end fs-4 fw-bold">
                              Remaining Amount:
                            </div>
                          </td>

                          <td>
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

                          <td>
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

                          <td></td>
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
                                // setTemplateId(null);
                                append({
                                  serialNo: fields?.length + 1,
                                  accountNo: '',
                                  accName: '',
                                  drAmount: '',
                                  crAmount: '',
                                  accountParticular: '',
                                  chartofAccountId: 0
                                  // type: 'autocomplete'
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
                      </tbody>
                    </Table>
                  </div>
                </>
              )}

              {item?.name === 'templateInfo' ? (
                <Row>
                  {item?.fields?.map((field) => (
                    <Fragment key={field?.type}>
                      {field?.name === 'template' ? (
                        <Col
                          xs={12}
                          sm={5}
                          // sm={field?.type === 'templateSaveButton' ? 2 : 5}
                        >
                          {/* {field?.type === 'templateSaveButton' && (
                            <Button onClick={_handleSaveTemplate}>
                              {tempId ? 'Update Template' : field?.label}
                            </Button>
                          )} */}

                          <div className="row">
                            <div className="col-12 col-lg-4 col-xl-4">
                              <Label label={'Select Template: '} />
                            </div>

                            <div className="col-12 col-lg-8 col-xl-8">
                              <AccReactSelectInputController
                                control={control}
                                options={tempDropOptions}
                                name={'template'}
                                isClearable
                                // onInputChange={setTemplateId}
                              />
                            </div>
                          </div>
                        </Col>
                      ) : (
                        <Col
                          xs={12}
                          sm={field?.type === 'templateSaveButton' ? 2 : 5}>
                          {field?.type === 'templateSaveButton' && (
                            <Button
                              onClick={_handleSaveTemplate}
                              // disabled={selectedTempId}
                            >
                              {tempId ? 'Update Template' : field?.label}
                            </Button>
                          )}
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                            // getSelectedValue={_handleChangeTemplate}
                            placeholder={fnSetTemplatePlaceholder(field)}
                            disabled={selectedTempId}
                            // {...(field?.name === 'template' && {
                            //   getSelectedValue: _handleChangeTemplate,
                            // })}
                          />
                        </Col>
                      )}
                    </Fragment>
                  ))}
                </Row>
              ) : item?.name === 'generalInfo' ? (
                <Row>
                  {item?.fields?.map((field) => (
                    <Col
                      xs={
                        field?.type === 'attachments' ||
                        field?.type === 'searchableDropdown'
                          ? 6
                          : 12
                      }
                      // className={
                      //   field?.type === 'attachments' ||
                      //   field?.type === 'searchableDropdown'
                      //     ? 'mt-3'
                      //     : null
                      // }
                      // lg={
                      //   field?.name === 'amountInWords'
                      //     ? 9
                      //     : field?.name === 'requisitionNo'
                      //       ? 3
                      //       : 12
                      // }
                      // xxl={
                      //   field?.name === 'amountInWords'
                      //     ? 10
                      //     : field?.name === 'requisitionNo'
                      //       ? 2
                      //       : 12
                      // }
                      key={field?.name}>
                      {field?.name === 'amountInWords' ? (
                        <Row>
                          <Col xs={12} lg={2}>
                            <Label
                              label={field?.label}
                              required={field?.required}
                              className={'w-auto mb-3'}
                              style={{ transform: 'translateY(10px)' }}
                            />
                          </Col>

                          <Col xs={12} lg={10}>
                            <Controller
                              name={field?.name}
                              control={control}
                              disabled={true}
                              render={({ field: rField }) => (
                                <input
                                  type={field?.type}
                                  className="form-control"
                                  placeholder={field?.placeholder}
                                  autoComplete="off"
                                  {...rField}
                                  value={totalDrCrAmountInWords()}
                                />
                              )}
                            />
                          </Col>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.field?.name?.message}
                            </p>
                          )}
                        </Row>
                      ) : field?.type === 'attachments' ? (
                        <div className="row">
                          <div className="col-xs-12 col-sm-4 col-md-3 col-lg-1">
                            <Label
                              label={field?.label}
                              required={field?.required}
                            />
                          </div>
                          <div className="col-xs-12 col-sm-8 col-md-9 col-lg-12">
                            <CustomAttachment
                              control={control}
                              multiple={true}
                              lenghtInfo={`(Width: 250px X Height: 250px)`}
                              aspectRatioInfo={'100/100'}
                              registerName={'files'}
                              registerpath={(v) =>
                                setValue(`files.path`, v?.path)
                              }
                            />

                            {/* previews_files */}
                            <PreviewFiles
                              deletedIds={deletedIds}
                              setDeletedIds={storeDeletedIds}
                              files={editItem?.voucherAttachments}
                            />

                            {reqAttachments?.length > 0 && (
                              <PreviewFiles
                                deletedIds={deletedIds}
                                setDeletedIds={storeDeletedIds}
                                files={reqAttachments}
                                hideDeleteBtn
                              />
                            )}
                          </div>
                        </div>
                      ) : field?.type === 'searchableDropdown' ? (
                        <div className="row mb-3">
                          <label
                            className="col-form-label mt-0 fs-5"
                            htmlFor={field?.name}>
                            {field?.label}
                          </label>

                          <AccReactSelectInputController
                            control={control}
                            options={_requisitionList}
                            name="requisitionNo"
                            // onInputChange={setRequisitionNo}
                          />
                        </div>
                      ) : (
                        <Fragment>
                          <Label
                            label={field?.label}
                            required={field?.required}
                            className="fs-5"
                            style={{ fontWeight: 'bold' }}
                          />
                          <CommonInputFields
                            // label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...(item?.name === 'generalInfo' && {
                              ...field,
                              label: ''
                            })}
                          />
                        </Fragment>
                      )}
                    </Col>
                  ))}
                </Row>
              ) : item?.name === 'chequeInfo' ? (
                <Accordion>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Enter Cheque and Bank Details Here
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <Row key={item?.name} className="mt-3">
                        <p className="text-center text-danger mb-5">
                          <strong>Warning:</strong> If you don&#39;
                          t fill up the
                          required(*) fields your cheque information will not be
                          saved, but voucher will be submitted
                        </p>
                        {item?.fields?.map((field) => (
                          <Fragment key={field?.name}>
                            {field?.name === 'bankId' ||
                            field?.name === 'bankBranchId' ||
                            field?.name === 'bankAccountId' ? (
                              <Col lg={6} md={12} xs={12} className="mb-3">
                                <div className="row">
                                  <div className="col-12 col-lg-4 col-xl-4">
                                    <Label label={field?.label} required />
                                  </div>

                                  <div className="col-12 col-lg-8 col-xl-8">
                                    <AccReactSelectInputController
                                      control={control}
                                      options={field?.options}
                                      name={field?.name}
                                      // onInputChange={setTemplateId}
                                    />
                                  </div>
                                </div>
                              </Col>
                            ) : (
                              <Col lg={6} md={12} xs={12}>
                                {field?.type === 'date' ? (
                                  <div className="form-group mb-3 row">
                                    <label
                                      className="col-lg-4 col-form-label fs-5"
                                      htmlFor="val-validFrom">
                                      {field?.label}
                                      <span className="text-danger">
                                        &nbsp;*
                                      </span>
                                    </label>
                                    <div className="col-lg-8">
                                      <AccDatePickerController
                                        control={control}
                                        name={field?.name}
                                        // onDateSelect={(data) => console.log(data)}
                                        dateOnly
                                        canEdit
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <CommonInputFields
                                    type={field?.type}
                                    name={field?.name}
                                    label={field?.label}
                                    errors={errors}
                                    control={control}
                                    {...field}
                                  />
                                )}
                              </Col>
                            )}
                          </Fragment>
                        ))}
                      </Row>
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              ) : item?.name === 'selectTemplateInfo' ? (
                <Row>
                  {item?.fields?.map((field, index) => (
                    <Col key={index} xs={6}>
                      <div className="row mb-3">
                        <div className="col-12 col-lg-4 col-xl-4">
                          <Label label={'Select Template: '} />
                        </div>

                        <div className="col-12 col-lg-8 col-xl-8">
                          <AccReactSelectInputController
                            control={control}
                            options={tempDropOptions}
                            name={'template'}
                            isClearable
                            // onInputChange={setTemplateId}
                          />
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Row>
                  {item?.fields?.map((field) => (
                    <Col
                      xs={12}
                      sm={item?.name === 'generalInfo' ? 12 : 6}
                      key={field?.name}>
                      {field?.type === 'templateSaveButton' && (
                        <Button>{field?.label}</Button>
                      )}
                      {field?.type === 'date' ? (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label fs-5"
                            htmlFor="val-validFrom">
                            {field?.label}
                            <span className="text-danger">&nbsp;*</span>
                          </label>

                          <div className="col-lg-8">
                            <AccDatePickerController
                              control={control}
                              name={field?.name}
                              // onDateSelect={(data) => console.log(data)}
                              dateOnly
                              canEdit
                              weekEnds={
                                !transectiondate?.data?.weekendTransAllowed
                                  ? transectiondate?.data?.weekends
                                  : ''
                              }
                              holidays={
                                !transectiondate?.data?.holidayTransAllowed
                                  ? transectiondate?.data?.holidays
                                  : ''
                              }
                              min={fnMinValueDate(transectiondate?.data)}
                              max={fnMaxValueDate()}
                              {...(field?.name === 'transDate'
                                ? { readOnly: true }
                                : { readOnly: false })}
                            />
                          </div>
                        </div>
                      ) : (
                        <CommonInputFields
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          errors={errors}
                          control={control}
                          {...field}
                          // {...(field?.name === 'clearingDate' && {
                          //   minDate: fnMinValueDate(transectiondate?.data),
                          //   maxDate: fnMaxValueDate(),
                          //   filterDate: (date) =>
                          //     !transectiondate?.data?.weekendTransAllowed
                          //       ? isWeekend(
                          //           date,
                          //           transectiondate?.data?.weekends.split(',')
                          //         )
                          //       : true
                          // })}
                        />
                      )}
                    </Col>
                  ))}
                  {/* clearingDate */}

                  {/* <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-validFrom">
                          Test Date
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <AccDatePickerController
                            control={control}
                            name="validFrom"
                            onDateSelect={(data) => console.log(data)}
                            dateOnly
                            canEdit
                            weekEnds={
                              !transectiondate?.data?.weekendTransAllowed
                                ? transectiondate?.data?.weekends
                                : ''
                            }
                            min={fnMinValueDate(transectiondate?.data)}
                            max={fnMaxValueDate()}
                          />
                        </div>
                      </div>
                    </div>
                  </div> */}
                </Row>
              )}
            </fieldset>
          ))}

          <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={fnClear}
              disabled={isMutationLoading}>
              {CLEAR}
            </button>

            {/* <button
              type="button"
              onClick={gotoVoucherList}
              className="btn btn-secondary mt-2"
              disabled={isMutationLoading}>
              Back
            </button> */}

            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={isMutationLoading}>
              {editItem?.id ? UPDATE : SUBMIT}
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
        />
      </div>
    </div>
  );
}

export default CreateVoucherEntry;
