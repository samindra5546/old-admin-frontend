import React, { useState, useEffect } from 'react';
import {
  Button,
  Form,
  Table,
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import Select from 'react-select';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import CommonTable from '../../components/common/CommonTable';
import { MdDelete } from 'react-icons/md';
import { API } from '../../api/endpoints';
import CommonInputFields from '../../components/common/CommonInputFields';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { isEmptyObject } from '../../utils/commonFunc';
import { parseToIntOrNull } from '../../utils/other-text';
import {
  accountNameNumberMapOnView,
  postingKeyTypes
} from '../../utils/constants';
// import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import InvoiceCommonDetails from '../../components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '../../components/pdf/transactionPDFMaker';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useAccessPermission from '../../hooks/useAccessPermission';

const VoucherTypeParticularMapCreate = () => {
  const { hasAddPermission } = useAccessPermission();

  const initialInvoiceProps = {
    isReport: true,
    transNo: 'XXXX-XXXX',
    transDate: new Date(),
    // transactionMasterId: null,
    cModuleWiseTransactionDetails: [],
    totalDrCrAmount: 0,
    entryUser: 'XXXX XXXX',
    postingUser: 'XXXX XXXX',
    entryDate: new Date(),
    postingDate: new Date(),
    genParticularValue: 'XXXX XXXXX XXXXX XX XXXXXXXX',
    voucherCategoryName: 'XXXX',
    // prePostingTransactionId: 1
    postingStatus: false
  };

  // const navigate = useNavigate();

  const [previewNarration, setPreviewNarration] = useState('');
  const [existingMap, setExistingMap] = useState([]);
  const [
    mappedCModuleWiseTransactionDetails,
    setMappedCModuleWiseTransactionDetails
  ] = useState([]);

  // const [isAllChecked, setIsAllChecked] = useState(false);
  const [deletableData, setDeletableData] = useState([]);

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup
    .object()
    .shape({
      voucherParticularId: yup
        .string()
        .trim()
        .required('Select a voucher particular'),
      reconGlId: yup
        .string()
        .trim()
        .when('isSPGL', {
          is: true,
          then: (schema) => schema.required('Select a SPGL'),
          otherwise: (schema) => schema.notRequired()
        }),
      postingKeyId: yup.string().trim().required('Select a posting key'),
      isSPGL: yup.boolean().required(),
      isUsingDefault: yup.boolean().required(),
      isReceivedFromPayload: yup.boolean().required(),

      defaultValue: yup
        .string()
        .trim()
        .when(
          ['isUsingDefault', 'spglTypeId'],
          ([isUsingDefault, spglTypeId], schema) => {
            // if (spglTypeId === 4) {
            //   return schema.notRequired();
            // }
            return isUsingDefault
              ? schema.required('Select Default')
              : schema.notRequired();
          }
        )

      // defaultValue: yup
      //   .string()
      //   .trim()
      //   .when('isUsingDefault', {
      //     is: true,
      //     then: (schema) => schema.required('Select Default'),
      //     otherwise: (schema) => schema.notRequired()
      //   })
    })
    .test(
      'isReceivedFromPayload-or-isUsingDefault',
      'Either "Received From Payload" or "Using Default" must be selected',
      (values) => values.isReceivedFromPayload || values.isUsingDefault
    );

  const voucherTypeParticularSchema = yup
    .object({
      operationId: yup.string().trim().required('Select an operation'),
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularListDtos: yup
        .array()
        .of(voucherTypeParticularItemSchema)
        .required()
    })
    .required();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    watch,
    formState: { errors, isDirty },
    clearErrors
  } = useForm({
    resolver: yupResolver(voucherTypeParticularSchema)
    // defaultValues: {
    //   voucherTypeId: '',
    //   operationId: '',
    //   voucherParticularListDtos: [
    //     {
    //       voucherParticularId: '',
    //       reconGlId: '',
    //       postingKeyId: '',
    //       spglTypeId: '',
    //       isSPGL: false,
    //       reconGlOptions: [],
    //       particularOptions: [],
    //       defaultValueOptions: [],
    //       isReceivedFromPayload: false,
    //       isUsingDefault: false,
    //       defaultValue: ''
    //     }
    //   ]
    // }
  });

  const handleNewRow = () => {
    append({
      voucherParticularId: '',
      reconGlId: '',
      postingKeyId: '',
      spglTypeId: '',
      isSPGL: false,
      reconGlOptions: [],
      particularOptions: [],
      defaultValueOptions: [],
      isReceivedFromPayload: false,
      isUsingDefault: false,
      defaultValue: ''
    });
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'voucherParticularListDtos'
  });

  // Get operation voucher type map list //
  const {
    data: operationVoucherTypeList,
    isLoading: isLoadingMap,
    refetch: getExistingMap
  } = useGET(
    `${API.GET_OPERATION_TYPE_MAP}?operationId=${watch('operationId')}&voucherTypeId=${watch('voucherTypeId')}`,
    null,
    watch('operationId') > 0 && watch('voucherTypeId') > 0
  );

  const accountInfo = (str) => {
    const match = str?.match(/^\((\d+)\)\s*(.+)$/);
    return {
      accNumber: match?.[1]?.trim() || null,
      accName: match?.[2]?.trim() || null
    };
  };

  const postingKeyTypeFallbackMap = new Map([
    [1, 'supplier'],
    [2, 'customer'],
    [3, 'bank'],
    [4, 'coa'],
    [5, 'gateway']
  ]);

  const transactionDataTransform = (data) => {
    if (!Array.isArray(data)) return [];

    const orderedData = orderTransactionDataWithSorting(
      data,
      'voucherParticularName'
    );

    return (
      orderedData?.map((item) => {
        const isDebitAmount = item?.isDebit;
        // ||item?.postingKeyName?.toLowerCase()?.includes('debit');

        const account = item?.isUsingDefault
          ? accountInfo(item?.defaultAccount)
          : {};

        const fallback = (type) => type.toUpperCase();

        return {
          ...item,
          accName:
            account.accName ||
            fallback(
              `${postingKeyTypeFallbackMap.get(item?.postingKeyType)} account name`
            ),
          accNo:
            account.accNumber ||
            fallback(
              `${postingKeyTypeFallbackMap.get(item?.postingKeyType)} account number`
            ),

          isDebitAmount,
          accountParticular: `${item?.voucherParticularName} (${item?.voucherParticularCode})`,

          bankAccountName: account.accName || fallback('bank account name'),
          bankAccountNo: account.accNumber || fallback('bank account number'),

          customerName: account.accName || fallback('customer account name'),
          customerCode:
            account.accNumber || fallback('customer account number'),

          supplierName: account.accName || fallback('supplier account name'),
          supplierCode:
            account.accNumber || fallback('supplier account number'),

          chartofAccountName: account.accName || fallback('gl account name'),
          chartOfAccountNo: account.accNumber || fallback('gl account number')
        };
      }) || []
    );
  };

  useEffect(() => {
    // setExistingMap(operationVoucherTypeList?.data);
    const temp = transactionDataTransform(operationVoucherTypeList?.data);
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  }, [operationVoucherTypeList]);

  // Get operation dropdown list //
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item?.name} - (${item?.code})`
    })) ?? [];

  // Get voucher type dropdown list //
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}?operationId=${watch('operationId')}`,
    null,
    !!watch('operationId')
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // Get posting keys dropdown list //
  const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);

  const fnClear = () => {
    reset({
      voucherParticularListDtos: []
    });
    setDeletableData([]);
    setExistingMap([]);
    setMappedCModuleWiseTransactionDetails([]);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    // navigate(-1);
    // uncheckCheckbox();
    setDeletableData([]);
    setExistingMap([]);
    setMappedCModuleWiseTransactionDetails([]);
  };

  // console.log(errors);
  // const sanitizeFormData = (formData) => {
  //   return {
  //     voucherTypeId: parseToIntOrNull(formData.voucherTypeId),
  //     operationId: parseToIntOrNull(formData.operationId),
  //     voucherParticularListDtos: formData.voucherParticularListDtos.map(
  //       (item) => ({
  //         voucherParticularId: parseToIntOrNull(item.voucherParticularId),
  //         reconGlId: parseToIntOrNull(item.reconGlId),
  //         postingKeyId: parseToIntOrNull(item.postingKeyId),
  //         isReceivedFromPayload: item.isReceivedFromPayload,
  //         isUsingDefault: item.isUsingDefault,
  //         defaultValue: parseToIntOrNull(item.defaultValue)
  //       })
  //     ),
  //     deletedItems: []
  //   };
  // };

  const sanitizeParticularItem = (item) => ({
    voucherParticularId: parseToIntOrNull(item?.voucherParticularId),
    reconGlId: parseToIntOrNull(item?.reconGlId),
    postingKeyId: parseToIntOrNull(item?.postingKeyId),
    isReceivedFromPayload: item?.isReceivedFromPayload,
    isUsingDefault: item?.isUsingDefault,
    defaultValue: parseToIntOrNull(item?.defaultValue),
    id: parseToIntOrNull(item?.id) || 0
  });

  const sanitizeFormData = (formData, mode = 'add') => {
    return {
      voucherTypeId: parseToIntOrNull(formData?.voucherTypeId),
      operationId: parseToIntOrNull(formData?.operationId),
      voucherParticularListDtos:
        // mode === 'add'
        //   ? (formData?.voucherParticularListDtos || []).map(
        //       sanitizeParticularItem
        //     )
        //   : []
        (formData?.voucherParticularListDtos || []).map(sanitizeParticularItem),
      deletedItems:
        // mode === 'delete'
        //   ? (formData?.deletedItems || []).map(sanitizeParticularItem)
        //   : []
        (formData?.deletedItems || []).map(sanitizeParticularItem)
    };
  };

  const onSubmit = (data) => {
    data.deletedItems = deletableData;
    const formData = sanitizeFormData(data);

    if (
      formData?.deletedItems?.length > 0 ||
      formData?.voucherParticularListDtos?.length > 0
    ) {
      mutate(sanitizeFormData(data));
      // console.log(sanitizeFormData(data, 'add'));
    } else notifyError('At least one row must be selected!');
  };

  const addEndPint = API.ADD_VOUCHER_TYPE_PARTICULAR;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  const fieldsOutsideTable = [
    {
      label: 'Select Operation',
      name: 'operationId',
      options: OperationOptions
    },
    {
      label: 'Select Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  const fieldsInsideTable = [
    {
      name: 'postingKeyId',
      options: postingKeyList?.data,
      type: 'searchableDropdown'
    },
    {
      name: 'voucherParticularId',
      type: 'searchableDropdown'
      // options: ParticularTypeOptions
    },
    {
      name: 'reconGlId',
      type: 'searchableDropdown'
      // options: SPGLoptions
    },
    {
      name: 'isReceivedFromPayload',
      type: 'checkbox'
    },
    {
      name: 'isUsingDefault',
      type: 'checkbox'
    },
    {
      name: 'defaultValue',
      type: 'searchableDropdown',
      options: []
    }
  ];

  const handleChange = async (data, field, index = null) => {
    // reset empty values //

    const selectedPostingKey = postingKeyList?.data?.find(
      (item) =>
        parseInt(item?.id) ===
        parseInt(getValues(`voucherParticularListDtos[${index}].postingKeyId`))
    );
    const fieldsToReset = {
      voucherTypeId: `voucherTypeId`,
      operationId: `operationId`,
      voucherParticularId: `voucherParticularListDtos[${index}].voucherParticularId`,
      reconGlId: `voucherParticularListDtos[${index}].reconGlId`,
      postingKeyId: `voucherParticularListDtos[${index}].postingKeyId`,
      spglTypeId: `voucherParticularListDtos[${index}].spglTypeId`,
      isSPGL: `voucherParticularListDtos[${index}].isSPGL`,
      reconGlOptions: `voucherParticularListDtos[${index}].reconGlOptions`,
      particularOptions: `voucherParticularListDtos[${index}].particularOptions`,
      defaultValueOptions: `voucherParticularListDtos[${index}].defaultValueOptions`,
      isReceivedFromPayload: `voucherParticularListDtos[${index}].isReceivedFromPayload`,
      isUsingDefault: `voucherParticularListDtos[${index}].isUsingDefault`,
      defaultValue: `voucherParticularListDtos[${index}].defaultValue`
    };

    if (isEmptyObject(data)) {
      const fieldName = fieldsToReset[field?.name];

      if (fieldName) {
        if (
          fieldName === 'postingKeyId' ||
          fieldName === 'isSPGL' ||
          fieldName === 'reconGlOptions' ||
          fieldName === 'particularOptions' ||
          fieldName === 'spglTypeId'
        ) {
          setValue('postingKeyId', '', { shouldDirty: true });
          setValue('isSPGL', false, { shouldDirty: true });
          setValue('spglTypeId', '', { shouldDirty: true });
          setValue('reconGlOptions', [], { shouldDirty: true });
          setValue('particularOptions', [], { shouldDirty: true });
          return;
        } else {
          setValue(fieldName, '', { shouldDirty: true });
          return;
        }
      }
    }
    // end | reset empty values //

    if (field?.name === 'operationId') {
      setValue(`voucherTypeId`, '', { shouldDirty: true });
      setPreviewNarration('');
    }

    if (field?.name === 'voucherTypeId') {
      setPreviewNarration(data?.name);
    }

    if (field?.name === 'voucherParticularId') {
      setValue(`voucherParticularListDtos[${index}].reconGlId`, '', {
        shouldDirty: true
      });
      // setValue(`voucherParticularListDtos[${index}].postingKeyId`, '', {
      //   shouldDirty: true
      // });
    }

    if (field?.name === 'postingKeyId') {
      setValue(`voucherParticularListDtos[${index}].voucherParticularId`, '', {
        shouldDirty: true
      });

      setValue(`voucherParticularListDtos[${index}].reconGlId`, '', {
        shouldDirty: true
      });
      setValue(
        `voucherParticularListDtos[${index}].spglTypeId`,
        data?.type || '',
        { shouldDirty: true }
      );
      setValue(
        `voucherParticularListDtos[${index}].isSPGL`,
        data?.isSPGL ?? false,
        { shouldDirty: true }
      );

      setValue(`voucherParticularListDtos[${index}].defaultValue`, '', {
        shouldDirty: true
      });
      setValue(
        `voucherParticularListDtos[${index}].isReceivedFromPayload`,
        false,
        { shouldDirty: true }
      );
      setValue(`voucherParticularListDtos[${index}].isUsingDefault`, false, {
        shouldDirty: true
      });
      setValue(`voucherParticularListDtos[${index}].defaultValueOptions`, [], {
        shouldDirty: true
      });

      // ============== Particular Lists ==============
      const voucherParticularDropdownList = await accountingAxiosInstance.get(
        `${API.DROPDOWN_VOUCHER_PARTICULAR}?type=${data?.type}`
      );
      const particularList = voucherParticularDropdownList?.data ?? '';

      const particularOptions =
        particularList?.data?.map((item) => ({
          id: item.id,
          name: `${item.name} - (${item?.code})`
        })) ?? [];

      setValue(
        `voucherParticularListDtos[${index}].particularOptions`,
        particularOptions,
        {
          shouldDirty: true
        }
      );
      // ============== Particular Lists ==============
      console.log("data-->", data);
     // if (data?.isSPGL) {
        const reconDropDownResp = await accountingAxiosInstance.get(
          `${API.SP_CODE_DD}?reconGLFor=${selectedPostingKey?.type}`
        );
        const SPGLlist = reconDropDownResp?.data ?? '';

        const SPGLoptions =
          SPGLlist?.data?.map((item) => ({
            id: item.id,
            name: `${item.code} - (${item?.name})`
          })) ?? [];

        setValue(
          `voucherParticularListDtos[${index}].reconGlOptions`,
          SPGLoptions || [],
          { shouldDirty: true }
        );
      //} else {
      //  setValue(`voucherParticularListDtos[${index}].reconGlOptions`, [], {
      //    shouldDirty: true
      //  });
     // }
    }
  };

  const [apiCache, setApiCache] = useState(new Map());

  const setDynamicAccountList = (respData, index, __TYPE) => {
    const dynamicAccountList =
      respData?.length > 0
        ? respData.map((item) => {
            if (__TYPE === postingKeyTypes?.Vendor) {
              return {
                code: `${item?.supplierNumber} ${item?.supplierName}`,
                name: `${item?.supplierNumber} ${item?.supplierName}`,
                id: item?.id,
                indicatorDropdown: item?.indicatorDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Customer) {
              return {
                code: `${item?.customerNumber} ${item?.customerName}`,
                name: `${item?.customerNumber} ${item?.customerName}`,
                id: item?.id,
                indicatorDropdown: item?.indicatorDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Bank) {
              return {
                code: `${item?.code} ${item?.name}`,
                name: `${item?.code} ${item?.name}`,
                id: item?.id,
                indicatorDropdown: [],
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Gateway) {
              return {
                code: `${item?.code} ${item?.name}`,
                name: `${item?.code} ${item?.name}`,
                id: item?.id,
                indicatorDropdown: [],
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.GL) {
              return {
                code: `${item?.accountNo} ${item?.accName}`,
                name: `${item?.accountNo} ${item?.accName}`,
                id: item?.id,
                indicatorDropdown: [],
                type: __TYPE
              };
            }
          })
        : [];

    setValue(
      `voucherParticularListDtos[${index}].defaultValueOptions`,
      dynamicAccountList
    );
  };

  const handleCheckboxField = async (data, field, index = null) => {
    clearErrors(`voucherParticularListDtos[${index}]`);
    setValue(`voucherParticularListDtos[${index}].defaultValue`, null);

    if (field !== 'isUsingDefault' || !data) return;

    const selectedPostingKey = postingKeyList?.data?.find(
      (item) =>
        parseInt(item?.id) ===
        parseInt(getValues(`voucherParticularListDtos[${index}].postingKeyId`))
    );

    if (
      selectedPostingKey
      // && selectedPostingKey?.type !== postingKeyTypes?.GL
    ) {
      let reqURL = '';

      if (selectedPostingKey?.type === postingKeyTypes?.GL) {
        reqURL = `${API.GlCode}?allowedTransaction=A&getAll=true&isActive=true&isReconGL=false`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Bank) {
        reqURL = `${API.DROPDOWN_ACCOUNT}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Gateway) {
        reqURL = `${API.GATEWAY_DD}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Vendor) {
        reqURL = `${API.SUPPLIER_INDICATOR_LIST}?isSpgl=${selectedPostingKey?.isSPGL}&type=${selectedPostingKey?.type}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Customer) {
        reqURL = `${API.CUSTOMER_INDICATOR_LIST}?isSpgl=${selectedPostingKey?.isSPGL}&type=${selectedPostingKey?.type}`;
      }

      if (apiCache.has(reqURL)) {
        const cachedData = apiCache.get(reqURL);
        setDynamicAccountList(cachedData, index, selectedPostingKey?.type);
        return;
      }

      try {
        const response = await accountingAxiosInstance.get(reqURL);
        const respData = response?.data?.data || [];

        setApiCache((prevCache) => {
          const newCache = new Map(prevCache);
          newCache.set(reqURL, respData);
          return newCache;
        });

        setDynamicAccountList(respData, index, selectedPostingKey?.type);
      } catch (error) {
        console.error('Error from API:', error);
        throw new Error('Error from API');
      }
    }
  };

  // const handleAllCheckboxChange = (e) => {
  //   const isChecked = e.target.checked;
  //   setIsAllChecked(isChecked);

  //   if (isChecked) {
  //     setDeletableData(
  //       existingMap?.map((item) => ({
  //         id: item?.id
  //       }))
  //     );
  //   } else {
  //     setDeletableData([]);
  //   }
  // };

  // const uncheckCheckbox = () => {
  //   setIsAllChecked(false);
  //   setDeletableData([]);
  // };

  // const handleSingleSelection = (e, item) => {
  //   if (e.target.checked) {
  //     if (!deletableData?.some((post) => post?.id === item?.id)) {
  //       setDeletableData((deletableData) => [
  //         ...deletableData,
  //         { id: item?.id }
  //       ]);
  //     }
  //   } else {
  //     setDeletableData((deletableData) => {
  //       const newPostData = [...deletableData];
  //       return newPostData?.filter((post) => post?.id !== item?.id);
  //     });
  //   }
  // };

  // useEffect(() => {
  //   if (deletableData?.length === existingMap?.length) setIsAllChecked(true);
  //   else setIsAllChecked(false);
  // }, [deletableData, existingMap]);

  // const handleBulkDelete = async () => {
  //   if (!deletableData?.length) {
  //     notifyError('At least one row must be selected!');
  //     return;
  //   }

  //   const deletableIds = new Set(deletableData.map((item) => item?.id));
  //   const deletableItems = existingMap.filter((item) =>
  //     deletableIds.has(item?.id)
  //   );

  //   handleDelete({
  //     voucherTypeId: deletableItems[0]?.voucherTypeId,
  //     operationId: deletableItems[0]?.operationId,
  //     deletedItems: deletableItems
  //   });
  // };

  // const handleDelete = (data) => {
  //   if (data?.deletedItems?.length > 0) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         console.log(sanitizeFormData(data, 'delete'));
  //         // mutate(sanitizeFormData(data, 'delete'));
  //       }
  //     });
  //   }
  // };

  const handleIndividualDelete = (data) => {
    setDeletableData((prev) => [...prev, ...[data]]);
    const remainingMap = existingMap?.filter((item) => item?.id !== data?.id);
    // setExistingMap(remainingMap);
    const temp = transactionDataTransform(remainingMap);
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  };

  const headings = [
    // { label: 'Service Name', className: '', key: 'serviceName' },
    // { label: 'Operation', className: '', key: 'operationName' },
    // { label: 'Type Code', className: '', key: 'voucherTypeCode' },
    // { label: 'Voucher Type', className: '', key: 'voucherType' },
    // { label: 'Particular Code', className: '', key: 'voucherParticularCode' },
    { label: 'Posting Key', className: '', key: 'postingKeyName' },
    {
      label: 'Voucher Particular',
      className: '',
      key: 'voucherParticularName',
      render: (value, item) => {
        return value ? `${value} (${item?.voucherParticularCode})` : '';
      }
    },

    {
      label: 'Recon GL',
      className: '',
      key: 'reconGlName',
      render: (value, item) => {
        return value ? `${item?.reconGlName}(${item?.reconGlAccNo})` : '';
      }
    },
    {
      label: 'From Payload',
      className: '',
      key: 'isReceivedFromPayload',
      render: (value) => {
        if (value) {
          return '🟢 Yes';
        } else {
          return '🟤 No';
        }
      }
    },
    {
      label: 'Is Default',
      className: '',
      key: 'isUsingDefault',
      render: (value) => {
        if (value) {
          return '🟢 Yes';
        } else {
          return '🟤 No';
        }
      }
    },
    { label: 'Default Value', className: '', key: 'defaultAccount' }
    // {
    //   label: (
    //     <Form.Check
    //       label={'All'}
    //       checked={isAllChecked}
    //       onChange={handleAllCheckboxChange}
    //     />
    //   ),
    //   key: 'id',
    //   render: (value, item) => {
    //     return (
    //       <Form.Check
    //         checked={deletableData.some((post) => post?.id === item?.id)}
    //         onChange={(e) => handleSingleSelection(e, item)}
    //       />
    //     );
    //   }
    // }
  ];

  const actionIcons = [
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleIndividualDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const [accordionKey, setAccordionKey] = useState(null);
  const [accordionPreview, setAccordionPreview] = useState(null);

  // Optionally auto-open when conditions are met
  useEffect(() => {
    if (watch('operationId') > 0 && watch('voucherTypeId') > 0) {
      setAccordionKey('0');
    } else {
      setAccordionKey(null);
      setAccordionPreview(null);
    }
  }, [watch('operationId'), watch('voucherTypeId')]);

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    ...initialInvoiceProps,
    voucherDetails:
      mappedCModuleWiseTransactionDetails?.map((item) => ({
        ...item,
        accName: item?.chartofAccountName,
        accNo: item?.chartOfAccountNo,
        indicator: `${
          item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName]
        } (${item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo]})`
      })) || [],
    genParticular: previewNarration || initialInvoiceProps.genParticularValue,
    postingBy: initialInvoiceProps.postingUser,
    voucherCategory: initialInvoiceProps.voucherCategoryName
  });

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
        subMenus={['Create']}
      />

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <>
              <div className="row ps-2 pe-2">
                {fieldsOutsideTable.map((field, index) => (
                  <div className="col-6" key={index}>
                    <CommonInputFields
                      name={field?.name}
                      label={field?.label}
                      options={field?.options}
                      onChangeHandler={(data) => handleChange(data, field)}
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      labelKey={'name'}
                      valueKey={'id'}
                      floatingLabel={true}
                      required={true}
                      isClearable={true}
                      optionMaxWidth={'400px'}
                    />
                  </div>
                ))}
              </div>
              <div className="row p-2">
                <Accordion
                  activeKey={accordionKey}
                  onSelect={(key) => setAccordionKey(key)}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Existing Voucher Type Wise Particular Map
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      {watch('operationId') > 0 &&
                        watch('voucherTypeId') > 0 && (
                          <CommonTable
                            headings={headings}
                            data={existingMap || []}
                            isLoading={isLoadingMap}
                            page={1}
                            size={20}
                            actionIcons={actionIcons}
                            // setPage={setPage}
                            // setSize={setSize}
                            // refetch={refetch}
                            isActionSticky={true}
                            disablePagination={true}
                          />
                        )}
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              </div>

              <div className="row p-2">
                <Accordion
                  activeKey={accordionPreview}
                  onSelect={(key) => setAccordionPreview(key)}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Existing Invoice Preview
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <div
                        className="p-3"
                        style={{
                          border: '1px dashed var(--primary)',
                          borderRadius: '0.65rem',
                          backgroundColor: 'rgba(190, 183, 176, 0.05)'
                        }}>
                        <div className="d-flex justify-content-end my-3 mx-4 gap-2">
                          <CommonTooltip text={'Print'}>
                            <button
                              type="button"
                              onClick={() => printPDFprint(docDef)}
                              className={`btn btn-primary shadow sharp me-1`}
                              disabled={isLoading}>
                              <BsPrinter className="fs-3" />
                            </button>
                          </CommonTooltip>

                          <CommonTooltip text={'PDF'}>
                            <button
                              type="button"
                              onClick={() =>
                                printPDF(docDef, 'Preview Invoice')
                              }
                              className={`btn btn-success shadow sharp me-1`}
                              disabled={isLoading}>
                              <BsFiletypePdf className="fs-3" />
                            </button>
                          </CommonTooltip>
                        </div>
                        <InvoiceCommonDetails
                          {...initialInvoiceProps}
                          genParticularValue={
                            previewNarration ||
                            initialInvoiceProps.genParticularValue
                          }
                          cModuleWiseTransactionDetails={
                            mappedCModuleWiseTransactionDetails
                          }
                        />
                      </div>
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              </div>

              {hasAddPermission && (
                <>
                  <div className="row ps-2 pe-2">
                    <h4 className="card-title">New Map</h4>
                    <Table
                      responsive
                      className="primary-table-bordered table-bordered">
                      <thead className="thead-primary">
                        <tr className="bg-primary">
                          <th className="text-wrap">SL</th>
                          <th className="text-wrap">Posting Key</th>
                          <th className="text-wrap">Particular</th>
                          <th className="text-wrap">Recon GL</th>
                          <th className="text-wrap">From Payload</th>
                          <th className="text-wrap">Is Default</th>
                          <th className="text-wrap">Default Value</th>
                          <th
                            className="text-wrap text-center"
                            style={{ width: '40px' }}>
                            Remove
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map((item, index) => (
                          <React.Fragment key={item.id}>
                            <tr>
                              {/* ----------------- SL ----------------- */}
                              <td>{index + 1}</td>

                              {/* ----------------- Particular / Posting Key / SPGL / Default Value ----------------- */}
                              {fieldsInsideTable.map((field, locIndex) => (
                                <td key={locIndex}>
                                  <CommonInputFields
                                    name={`voucherParticularListDtos[${index}].${field?.name}`}
                                    nestedData
                                    errors={errors}
                                    control={control}
                                    type={field?.type}
                                    noBottomMargin
                                    {...(field?.type === 'searchableDropdown'
                                      ? {
                                          options:
                                            field?.name === 'reconGlId'
                                              ? watch(
                                                  `voucherParticularListDtos[${index}].reconGlOptions`
                                                )
                                              : field?.name ===
                                                  'voucherParticularId'
                                                ? watch(
                                                    `voucherParticularListDtos[${index}].particularOptions`
                                                  )
                                                : field?.name === 'defaultValue'
                                                  ? watch(
                                                      `voucherParticularListDtos[${index}].defaultValueOptions`
                                                    )
                                                  : field?.options,
                                          onChangeHandler: (data) =>
                                            handleChange(data, field, index),
                                          labelKey: 'name',
                                          valueKey: 'id',
                                          isClearable: true,
                                          optionMaxWidth: '400px',
                                          ...(field?.name === 'defaultValue'
                                            ? {
                                                readOnly: !watch(
                                                  `voucherParticularListDtos[${index}].isUsingDefault`
                                                )
                                                // ||
                                                // watch(
                                                //   `voucherParticularListDtos[${index}].spglTypeId`
                                                // ) === 4
                                              }
                                            : {})
                                        }
                                      : {
                                          disabled: !watch(
                                            `voucherParticularListDtos[${index}].postingKeyId`
                                          ),
                                          onChange: (fieldValue) =>
                                            handleCheckboxField(
                                              fieldValue,
                                              field?.name,
                                              index
                                            ),
                                          text:
                                            field?.name === 'isUsingDefault'
                                              ? watch(
                                                  `voucherParticularListDtos[${index}].isUsingDefault`
                                                )
                                                ? 'Yes'
                                                : 'No'
                                              : watch(
                                                    `voucherParticularListDtos[${index}].isReceivedFromPayload`
                                                  )
                                                ? 'Yes'
                                                : 'No'
                                        })}
                                  />
                                </td>
                              ))}

                              {/* ----------------- Remove Button ----------------- */}
                              <td className="d-flex justify-content-center">
                                <Button
                                  onClick={() => remove(index)}
                                  style={{
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    display: 'flex'
                                  }}
                                  variant="none"
                                  // disabled={fields.length < 2}
                                >
                                  <MdRemoveCircle
                                    style={{
                                      fontSize: '30px',
                                      color: 'red'
                                      // color: fields.length < 2 ? 'gray' : 'red'
                                    }}
                                  />
                                </Button>
                              </td>
                            </tr>

                            {/* -------- Error Row (only appears if there is an error for this row) -------- */}
                            {errors?.voucherParticularListDtos?.[index]
                              ?.root && (
                              <tr>
                                <td colSpan={8}>
                                  <p className="text-danger m-0 ps-2">
                                    {
                                      errors.voucherParticularListDtos[index]
                                        .root.message
                                    }
                                  </p>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </Table>

                    {/* ----------------- Add Button ----------------- */}
                    <div className="row mt-2">
                      {/* {errors.voucherParticularListDtos?.map(
                    (error, index) =>
                      error?.root && (
                        <p key={index} className="text-danger m-0">
                          Error in row {index + 1}: {error.root.message}
                        </p>
                      )
                  )} */}
                      <div className="d-flex justify-content-end">
                        <Button
                          type="button"
                          style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            display: 'flex',
                            border: '1px solid green'
                          }}
                          variant="none"
                          onClick={handleNewRow}>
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
                  </div>

                  <div className="row">
                    <div className="d-flex justify-content-center gap-3 mt-4">
                      <button
                        type="reset"
                        className="btn btn-danger"
                        onClick={fnClear}
                        disabled={isLoading || !isDirty}>
                        Reset
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading || !isDirty}>
                        Save
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          </form>
        </div>
      </div>
    </>
  );
};

export const orderTransactionDataWithSorting = (
  data = [],
  sortBy = 'accountParticular'
) => {
  if (!Array.isArray(data)) return [];

  const debitItems = [];
  const creditItems = [];
  for (const item of data) {
    if (item?.isDebit) {
      debitItems.push(item);
    } else {
      creditItems.push(item);
    }
  }

  const sortByVoucherCode = (a, b) =>
    (a?.[sortBy] || '')?.localeCompare(b?.[sortBy] || '');

  const orderedDebitItems = debitItems?.sort(sortByVoucherCode);
  const orderedCreditItems = creditItems?.sort(sortByVoucherCode);

  const orderedData = [...orderedDebitItems, ...orderedCreditItems];
  return orderedData;
};

export default VoucherTypeParticularMapCreate;

