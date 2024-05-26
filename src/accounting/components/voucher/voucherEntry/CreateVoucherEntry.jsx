import { yupResolver } from '@hookform/resolvers/yup';
import { format } from 'date-fns';
import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Row,
  Table,
  Accordion,
  AccordionItem,
  AccordionBody,
  AccordionHeader
} from 'react-bootstrap';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { toast } from 'react-toastify';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { allowOnlyNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import formatDate from '../../../utils/formatDate';
import toWords from '../../../utils/numberToWordsBD';
import VoucherEnterSchema from '../../centralconfiguration/validation/VocherEnterSchema';
import CommonInputFields, { Label } from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import Swal from 'sweetalert2';
import errorMessageHandler from '../../../hooks/errorMessageHandler';
import styles from './CreateVoucherEntry.module.css';
import { useNavigate } from 'react-router-dom';
import { voucher_list_route__path } from '../../../utilities/pathName';
import CustomAttachment from '../../../../requisition/components/custom/CustomAttachment';
import useGETRe from './../../../../requisition/hooks/useGet';
import AccReactSelectInputController from '../../common/FormController/AccReactSelectInputController';
import axiosErrorHandler from '../../../../requisition/helpers/axiosErrorHandler';
import PreviewFiles from '../../ui/PreviewFiles';

// main component
function CreateVoucherEntry({ closebtn, editItem, gotoVoucherList }) {
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState('');
  const [tempId, setTempId] = useState();
  const [reqNo, setRequisitionNo] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [selectedVoucherCategoryCode, setSelectedVoucherCategoryCode] =
    useState('');
  const [isMutationLoading, setIsMutationLoading] = useState(false);
  const [deletedIds, setDeletedIds] = useState(['']);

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
  const { data: transDate, isLoading: isLoadingTransDate } = useGET(
    API.GetSetupDateOfParentGL
  );

  const { data: { data: allGL } = {}, refetch: allGlRefetch } =
    useGET(`${API.GlCode}?getAll=true`) ?? {};

  //  console.log(allGL)

  const allGlFiltered = allGL?.map((item) => ({ ...item }));

  const reqForAddCheque = async (data, trNo) => {
    const payload = {
      bankId: data?.bankId,
      bankBranchId: data?.bankBranchId,
      banKAccountId: data?.banKAccountId,
      party: data?.party,
      chequeNo: data?.chequeNo,
      chequeType: data?.chequeType,
      passDate: data?.passDate,
      expireDate: data?.expireDate,
      transactionNo: trNo,
      chequeAmount: data?.totalAmount?.totalCrAmount
    };

    try {
      const {
        bankId,
        bankBranchId,
        banKAccountId,
        party,
        chequeNo,
        passDate,
        expireDate
      } = payload;

      if (
        bankId &&
        bankBranchId &&
        banKAccountId &&
        party &&
        chequeNo &&
        passDate &&
        expireDate
      ) {
        await accountingAxiosInstance.post(API.ADD_CHEQUE, payload);
      }
    } catch (error) {
      axiosErrorHandler(error);
    }
  };

  const { data: { data: requisitionList } = {} } = useGETRe({
    apiEndpoint: API.get_requisition_dropdown__url
  });

  const _requisitionList = requisitionList?.map((data) => ({
    name: data?.code,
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
  const {
    data: { data: bankDropOptions } = {},
    refetch: bankDropOptionsRefetch
  } = useGET(API.DROPDOWN_BANK, {}, bankVoucherCategoryCode);

  //branch dropdown
  const {
    data: { data: branchDropOptions } = {},
    refetch: branchDropOptionsRefetch
  } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}` ?? {},
    {},
    bankVoucherCategoryCode
  );

  //account dropdown
  const {
    data: { data: accountDropOptions } = {},
    refetch: accountDropOptionsRefetch
  } =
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
    if (!files) {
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
      toast.error('Error! Total amount must be same.');
      setIsMutationLoading(false);
      return;
    }

    // if (bankVoucherCategoryCode) {
    //   if (
    //     !data.bankId ||
    //     !data.bankBranchId ||
    //     !data.banKAccountId ||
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
          text: `Transaction No: ${voucherEntryResponse?.data?.data?.refNo ?? '-0-'}`,
          icon: 'success'
        }).then((res) => {
          if (res.isConfirmed) navigate(voucher_list_route__path);
        });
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
              text: `Transaction No: ${voucherEntryResponse?.data?.data?.refNo ?? '-0-'}`,
              icon: 'success'
            }).then((res) => {
              if (res.isConfirmed) {
                // reset();
                // closebtn();
                setIsMutationLoading(false);
                navigate(voucher_list_route__path);
              }
            });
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

    if (currAccTypeId === 1 || currAccTypeId === 4) {
      if (_currentBalance >= 0) {
        return <span>C.B. : {_currentBalance ?? 0}</span>;
      }
      return (
        <span className="text-danger">
          C.B. : ({Math.abs(_currentBalance) ?? 0})
        </span>
      );
    } else {
      if (_currentBalance >= 0) {
        return (
          <span className="text-danger">
            C.B. : {Math.abs(_currentBalance ?? 0)}
          </span>
        );
      }
      return <span>C.B. : ({Math.abs(_currentBalance ?? 0)})</span>;
    }
  }

  const getItemFromParentGlTable = (item) => {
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
    setTemplateId(id);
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
    setTemplateId(null);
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
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, 'EEE');
    return !weekend?.includes(abbreviatedDayName);
  };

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
  } = useGET(API.FinancialDateTransection);

  const { data: voucherTypeDropdown } = useGET(
    API.get_dropdown_for_voucher_category
  );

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
          label: 'TXN No',
          name: 'transNo',
          type: 'text',
          placeholder: 'Enter TXN code',
          required: false,
          disabled: true
        },
        {
          label: 'TXN Date',
          name: 'transDate',
          type: 'date',
          placeholder: 'Enter TXN Date',
          disabled: true,
          required: true
        },
        {
          label: 'Value Date',
          name: 'clearingDate',
          type: 'date',
          placeholder: 'Enter Value Date',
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
        },

        {
          label: 'Narration',
          name: 'genParticular',
          type: 'textarea',
          placeholder: 'Enter Narration',
          style: { minHeight: '100px' },
          required: true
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
      title: 'Template Info',
      fields: [
        {
          label: 'Select Template',
          name: 'template',
          type: 'dropdown',
          placeholder: 'Select Template',
          options: tempDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        },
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
          name: 'banKAccountId',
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
          placeholder: 'Enter Party Name'
          // required: true
        },
        {
          label: 'Cheque Number',
          name: 'chequeNo',
          type: 'text',
          placeholder: 'Enter Cheque Number'
          // required: true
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
          dataValue: 'value'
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

  const templateID = watch('template');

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

  const clearChequeRelatedFields = () => {
    setValue('bankId', '');
    setValue('bankBranchId', '');
    setValue('banKAccountId', '');
    setValue('chequeNo', '');
    setValue('passDate', '');
    setValue('expireDate', '');
    setValue('party', '');
    setValue('chequeType', '');
  };

  const sectionsToShow = sections.filter((section) => {
    if (section.id === 5) {
      // Show section with id 5 only if voucherCategoryId is 7, 8, or 9
      // return [7, 8, 9].includes(parseInt(watch('voucherCategoryId')));
      return bankVoucherCategoryCode;
    }
    return true;
  });

  const dynamicStyles = {
    minWidth: templateID && 'auto'
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(fileChecks)}>
          {sectionsToShow?.map((item, index) => (
            <fieldset
              key={index}
              className="border rounded"
              style={{ marginBottom: '2%', paddingLeft: '2%' }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                {item?.title}
              </legend>

              {item?.name === 'voucherDetails' && (
                <>
                  <div className="row">
                    <Table
                      responsive
                      className="primary-table-bordered table-bordered row">
                      <thead className="thead-primary">
                        <tr className="row bg-primary">
                          <th className="" style={{ maxWidth: '3rem' }}>
                            SL
                          </th>
                          <th className="col-md-2">Account No. </th>
                          <th className="col-md-4">Account Name</th>
                          <th
                            className="col-md-1"
                            style={{ minWidth: '140px' }}>
                            Dr. Amount
                          </th>
                          <th
                            className="col-md-1"
                            style={{ minWidth: '140px' }}>
                            Cr. Amount
                          </th>
                          <th className="col-md-2" style={dynamicStyles}>
                            Remarks / Note
                          </th>
                        </tr>
                      </thead>
                    </Table>

                    <div className="row">
                      {fields.map((item, index) => {
                        return (
                          <div key={item.id} className="row mt-2">
                            <div
                              className=""
                              style={{
                                maxWidth: '3rem',
                                transform: 'translateY(10px)',
                                whiteSpace: 'nowrap'
                              }}>
                              {index + 1}
                            </div>

                            <div className="col-md-2 col-xxxl- p-0 ms-1">
                              <div className="position-relative">
                                {/*  
                                {templateId ? (
                                  item?.type === 'autocomplete' ? (
                                    <>
                                      <CommonInputFields
                                        errors={errors}
                                        type={'autocomplete'}
                                        name={`transactionDetailsGlobals.${index}.accountNo`}
                                        // asyncOptionsUrl={
                                        //   API.GlCode + '?glCode='
                                        // }
                                        options={allGlFiltered}
                                        dataLabel="accountNo"
                                        dataValue="accountNo"
                                        control={control}
                                        inputDisable={true}
                                        getSelectedValue={(obj) =>
                                          getSelectedValueGlName(
                                            obj,
                                            `transactionDetailsGlobals.${index}`
                                          )
                                        }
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
                                    </>
                                  ) : (
                                    <CommonInputFields
                                      errors={errors}
                                      type={'text'}
                                      name={`transactionDetailsGlobals.${index}.accountNo`}
                                      control={control}
                                      disabled
                                    />
                                  )
                                ) : (
                                  <>
                                    <CommonInputFields
                                      errors={errors}
                                      type={'autocomplete'}
                                      name={`transactionDetailsGlobals.${index}.accountNo`}
                                      // asyncOptionsUrl={API.GlCode + '?glCode='}
                                      options={allGlFiltered}
                                      dataLabel="accountNo"
                                      dataValue="accountNo"
                                      control={control}
                                      inputDisable={true}
                                      getSelectedValue={(obj) =>
                                        getSelectedValueGlName(
                                          obj,
                                          `transactionDetailsGlobals.${index}`
                                        )
                                      }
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
                                  </>
                                )} */}

                                <>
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
                                </>
                              </div>

                              {/* current balance information */}
                              <div
                                style={{ transform: 'translateY(-15px)' }}
                                className="mt-4">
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

                            <div className="col-md-4 p-0 ms-1">
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accName`}
                                control={control}
                                disabled={true}
                              />
                            </div>

                            <div
                              className="col-md-1 p-0 ms-1"
                              style={{ minWidth: '140px' }}>
                              <CommonInputFields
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
                              />
                            </div>

                            <div
                              className="col-md-1 p-0 ms-1"
                              style={{ minWidth: '140px' }}>
                              <CommonInputFields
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
                              />
                            </div>

                            <div className="col-md-2 p-0 ms-1">
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accountParticular`}
                                control={control}
                              />
                            </div>

                            {/* {!templateId && ( */}
                            <div className="position-relative">
                              <div
                                className={`${styles.removeBtnPositionStyle} position-absolute`}>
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
                              </div>
                            </div>
                            {/* )} */}
                          </div>
                        );
                      })}
                    </div>

                    {/* total amount */}
                    <div className="row">
                      <div
                        className="col-xl-6 text-xl-end fs-4 fw-bold p-1  "
                        style={{ marginLeft: '2.55rem' }}>
                        Total Amount:
                      </div>
                      <div className="col-1 p-0 " style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`totalDrAmount`}
                          control={control}
                          disabled={true}
                          value={totalDrCrAmount()?.totalDrAmount}
                        />
                      </div>

                      <div
                        className="col-1 p-0 ms-2"
                        style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`totalCrAmount`}
                          control={control}
                          disabled={true}
                          value={totalDrCrAmount()?.totalCrAmount}
                        />
                      </div>
                    </div>

                    {/* remaining amount */}
                    <div className="row">
                      <div
                        className="col-xl-6 text-xl-end fs-4 fw-bold p-1  "
                        style={{ marginLeft: '2.55rem' }}>
                        Remaining Amount:
                      </div>

                      <div className="col-1 p-0 " style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`remainingDrAmount`}
                          control={control}
                          disabled={true}
                          value={remainingCrDrAmount()?.remainingDrAmount}
                        />
                      </div>

                      <div
                        className="col-1 p-0 ms-2"
                        style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`remainingCrAmount`}
                          control={control}
                          disabled={true}
                          value={remainingCrDrAmount()?.remainingCrAmount}
                        />
                      </div>

                      {/* {!templateId && ( */}
                      <div className="position-relative">
                        <div
                          className={`${styles.createBtnPositionStyle} position-absolute`}>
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
                        </div>
                      </div>
                      {/* )} */}
                    </div>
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
                              disabled={selectedTempId}>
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
                      className={
                        field?.type === 'attachments' ||
                        field?.type === 'searchableDropdown'
                          ? 'mt-3'
                          : null
                      }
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
                        <div className="row mb-3">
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
                            onInputChange={setRequisitionNo}
                          />
                        </div>
                      ) : (
                        <Fragment>
                          <Label
                            label={field?.label}
                            required={field?.required}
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
                      <span className="fs-5">
                        Enter Cheque and Bank Details Here
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <Row key={item?.name} className="mt-3">
                        {item?.fields?.map((field) => (
                          <Fragment key={field?.name}>
                            {field?.name === 'bankId' ||
                            field?.name === 'bankBranchId' ||
                            field?.name === 'banKAccountId' ? (
                              <Col lg={6} md={12} xs={12} className="mb-3">
                                <div className="row">
                                  <div className="col-12 col-lg-4 col-xl-4">
                                    <Label label={field?.label} />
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
                                <CommonInputFields
                                  type={field?.type}
                                  name={field?.name}
                                  label={field?.label}
                                  errors={errors}
                                  control={control}
                                  {...field}
                                />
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
                  {item?.fields?.map((field) => (
                    <Col>
                      <div className="row mb-3">
                        <div className="col-12 col-lg-4 col-xl-4">
                          <Label label={'Select Template: '} />
                        </div>

                        <div className="col-12 col-lg-8 col-xl-8">
                          <AccReactSelectInputController
                            control={control}
                            options={tempDropOptions}
                            name={'template'}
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
                      <CommonInputFields
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        errors={errors}
                        control={control}
                        {...field}
                        {...(field?.name === 'clearingDate' && {
                          minDate: fnMinValueDate(transectiondate?.data),
                          maxDate: fnMaxValueDate(),
                          filterDate: (date) =>
                            !transectiondate?.data?.weekendTransAllowed
                              ? isWeekend(
                                  date,
                                  transectiondate?.data?.weekends.split(',')
                                )
                              : true
                        })}
                      />
                    </Col>
                  ))}
                </Row>
              )}
            </fieldset>
          ))}

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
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
        />
      </div>
    </div>
  );
}

export default CreateVoucherEntry;

