import { Fragment, useEffect, useRef, useState } from 'react';
import { Button, Form, Tab, Tabs } from 'react-bootstrap';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import Modal from 'react-bootstrap/Modal';
import { BsEye } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { useUserContext } from '../../../context/UserProvider';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import {
  formatDatewithMonth,
  getCurrentDate,
  getLastWeekDate
} from '../../../utilities/dateFormatter';
import { formatDateWithMonth } from '../../utilities/acc_dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
// import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import errorMessageHandler from '../../hooks/errorMessageHandler';
// import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import {
  bank_payment_create__path,
  bank_payment_list__path,
  customer_invoice_list__path,
  customer_journal_create__path,
  gl_journal_create__path,
  journal_invoice_list__path,
  supplier_invoice_list__path,
  supplier_journal_create__path,
  voucher_entry_route__path,
  general_entry_path,
  general_list_path,
  voucher_list_route__path
} from '../../utilities/pathName';
import {
  accountNameNumberMapOnView,
  postingKeyTypes
} from '../../utils/constants';
// import formatDate from '../../utils/formatDate';
// import TransactionReportFilter from '../../components/reports/TransactionFilter/TransactionReportFilter';
import amountFormatter, { checkForConfirmation } from '../../utils/other-text';
import axiosErrorHandler from './../../../requisition/helpers/axiosErrorHandler';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import InvoiceListFilters from '../../components/reports/TransactionFilter/InvoiceListFilters';

const unPostedTab = 'unPostedTab';
const postedTab = 'postedTab';

const {
  glModule: { CONFIG_TITLE_TXT },
  accPayable: { TITLE_TEXT, SUPPLIER_TITLE_TEXT },
  accReceivable: { TITLE_TEXT: CUSTOMER_TITLE, CUSTOMER_TITLE_TEXT },
  chequeManagement: { MOTHER_MENU },
  voucher: { VOUCHER_TITLE_TXT, VOUCHER_LIST }
} = BREADCRUMB_TEXT;
const JOURNAL = 'Journal';
const INVOICE_LIST = 'Invoice List';

const postingKeyConfig = {
  [supplier_invoice_list__path]: {
    type: postingKeyTypes?.Vendor,
    createPath: supplier_journal_create__path,
    excelFileName: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`,
    parentMenu: TITLE_TEXT,
    activeMenu: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`
  },
  [customer_invoice_list__path]: {
    type: postingKeyTypes?.Customer,
    createPath: customer_journal_create__path,
    excelFileName: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`,
    parentMenu: CUSTOMER_TITLE,
    activeMenu: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`
  },
  [bank_payment_list__path]: {
    type: postingKeyTypes?.Bank,
    createPath: bank_payment_create__path,
    excelFileName: `${MOTHER_MENU} ${INVOICE_LIST}`,
    parentMenu: MOTHER_MENU,
    activeMenu: `${MOTHER_MENU} ${INVOICE_LIST}`
  },
  [journal_invoice_list__path]: {
    type: postingKeyTypes?.GL,
    createPath: gl_journal_create__path,
    excelFileName: `${JOURNAL} ${INVOICE_LIST}`,
    parentMenu: CONFIG_TITLE_TXT,
    activeMenu: `${JOURNAL} ${INVOICE_LIST}`
  },
  [voucher_list_route__path]: {
    type: null,
    createPath: voucher_entry_route__path,
    excelFileName: `${VOUCHER_LIST}`,
    parentMenu: VOUCHER_TITLE_TXT,
    activeMenu: VOUCHER_LIST
  },
  [general_list_path]: {
    type: null,
    createPath: general_entry_path,
    excelFileName: `${VOUCHER_LIST}`,
    parentMenu: VOUCHER_TITLE_TXT,
    activeMenu: VOUCHER_LIST
  }
};

export default function InvoiceList() {
  // const {
  //   accReceivable: { TITLE_TEXT: CUST_MODULE },
  //   accPayable: { TITLE_TEXT: SUP_MODULE }
  // } = BREADCRUMB_TEXT;

  // const postingKeyCategoryTypesMap = new Map([
  //   [supplier_invoice_list__path, postingKeyTypes?.Vendor],
  //   [customer_invoice_list__path, postingKeyTypes?.Customer],
  //   [bank_payment_list__path, postingKeyTypes?.Bank],
  //   [journal_invoice_list__path, postingKeyTypes?.GL]
  // ]);

  // const postingKeyInvoiceCreateMap = new Map([
  //   [postingKeyTypes?.Vendor, supplier_journal_create__path],
  //   [postingKeyTypes?.Customer, customer_journal_create__path],
  //   [postingKeyTypes?.Bank, bank_payment_create__path],
  //   [postingKeyTypes?.GL, gl_journal_create__path],
  //   ['voucher', voucher_entry_route__path]
  // ]);

  // const parentNActiveMenuTitleMap = new Map([
  //   [
  //     supplier_invoice_list__path,
  //     { parentMenu: SUP_MODULE, activeMenu: 'Supplier Invoice List' }
  //   ],
  //   [
  //     customer_invoice_list__path,
  //     { parentMenu: CUST_MODULE, activeMenu: 'Customer Invoice List' }
  //   ],
  //   [
  //     bank_payment_list__path,
  //     { parentMenu: 'Bank', activeMenu: 'Bank Payment List' }
  //   ],
  //   [
  //     journal_invoice_list__path,
  //     { parentMenu: 'Gl Module', activeMenu: 'Journal Invoice List' }
  //   ],
  //   [
  //     voucher_list_route__path,
  //     { parentMenu: 'Voucher', activeMenu: 'Voucher List' }
  //   ]
  // ]);

  // const postingKeyWiseExcelFileNameMap = new Map([
  //   [postingKeyTypes?.GL, 'Journal Invoice List'],
  //   [postingKeyTypes?.Vendor, 'Supplier Invoice List'],
  //   [postingKeyTypes?.Customer, 'Customer Invoice List'],
  //   [postingKeyTypes?.Bank, 'Bank Invoice List']
  // ]);

  const location = useLocation();
  const { pathname } = location || {};

  const currentPostingKeyCategoryId = postingKeyConfig[pathname]?.type;

  const stringListRemover = (input) => {
    return input
      ?.toString()
      ?.replace(/\b[Ll]ist\b/g, '')
      ?.trim();
  };

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { hasPermission: hasBulkDeletePermission } = useAccessPermission(
    AccountingComponentCode.TransactionsBulkDelete
  );

  const { hasPermission: hasBulkPostingPermission } = useAccessPermission(
    AccountingComponentCode.TransactionsBulkPost
  );

  const { hasPermission: hasAllExportPermission } = useAccessPermission(
    AccountingComponentCode.ExportAllTransactions
  );
  const { hasPermission: hasPostedExportPermission } = useAccessPermission(
    AccountingComponentCode.ExportPostedTransactions
  );

  const [isAllChecked, setIsAllChecked] = useState(false);

  const handleCheckboxChange = (e) => {
    const isChecked = e.target.checked;
    setIsAllChecked(isChecked);

    if (isChecked) {
      setPostDate(
        data?.data?.data?.map((item) => ({
          transNo: item?.documentNumber?.trim()
        }))
      );
    } else {
      setPostDate([]);
    }
  };

  const uncheckCheckbox = () => {
    setIsAllChecked(false);
    setPostDate([]);
  };

  //table heading
  const headings = [
    { label: 'Document Number', key: 'documentNumber' },
    {
      label: 'Document Date',
      key: 'transDate',
      render: (value) => formatDateWithMonth(value)
    },
    { label: 'Reference No', key: 'referenceCode' },
    {
      label: 'Particular',
      key: 'accName',
      render: (value, row) => `${value} (${row?.accountNo})`
    },
    {
      label: 'Amount',
      key: 'total',
      render: (value) => amountFormatter(value)
    },
    { label: 'Entry User', key: 'entryBy' },
    { label: 'Data Source', key: 'dataSourceName' },
    {
      label: (
        <Form.Check
          label={'All'}
          checked={isAllChecked} // Bind the checkbox's checked state
          onChange={handleCheckboxChange} // Handle checkbox change
          // onChange={(e) => {
          //   if (e.target.checked) {
          //     setPostDate(
          //       data?.data?.data?.map((item) => ({
          //         transNo: item?.documentNumber?.trim()
          //       }))
          //     );
          //   } else {
          //     setPostDate([]);
          //   }
          // }}
        />
      ),
      key: 'id',
      render: (value, item) => {
        return (
          <Form.Check
            checked={postData.some(
              (post) => post?.transNo === item?.documentNumber?.trim()
            )}
            onChange={(e) => {
              if (e.target.checked) {
                // push new array
                if (
                  !postData?.some(
                    (post) => post?.transNo === item?.documentNumber
                  )
                ) {
                  setPostDate((postData) => [
                    ...postData,
                    { transNo: item?.documentNumber?.trim() }
                  ]);
                }
              } else {
                // pop from new array
                setPostDate((postData) => {
                  const newPostData = [...postData];
                  return newPostData?.filter(
                    (post) => post?.transNo !== item?.documentNumber?.trim()
                  );
                });
              }
            }}
          />
        );
      }
    }
  ];

  const reviewHeadings = [
    { label: 'Document Number', className: 'w-25', key: 'documentNumber' },
    {
      label: 'Document Date',
      className: 'w-25',
      key: 'transDate',
      render: (value) => formatDateWithMonth(value)
    },
    {
      label: 'Particular',
      key: 'accName',
      render: (value, row) => `${value} (${row?.accountNo})`
    },
    { label: 'Reference No', key: 'referenceCode' },
    {
      label: 'Amount',
      className: 'w-25',
      key: 'total',
      render: (value) => amountFormatter(value)
    },
    { label: 'Entry User', className: 'w-25', key: 'entryBy' },
    { label: 'Data Source', key: 'dataSourceName' }
  ];
  const isInitialized = useRef(false);

  const [key, setKey] = useState(unPostedTab);
  // const [isView, setIsView] = useState(false);
  const [isDownloadable, setIsDownloadable] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [cModuleWiseTransactionDetails, setCModuleWiseTransactionDetails] =
    useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [createdById, setCreatedById] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState([]);
  const [isPosted, setIsPosted] = useState(false);

  const baseURL = `${API.ModuleWiseTransactionReport}`;
  const [searchURL, setSearchURL] = useState('');

  const navigate = useNavigate();
  const { userData } = useUserContext();
  const [show, setShow] = useState(false);
  const [postalEditModal, setPostedEditModal] = useState(false);
  // const [postedInfo, setPostedInfo] = useState(false);
  const handleClose = () => setShow(false);
  const handlePostalEditModalClose = () => setPostedEditModal(false);
  // const handleShow = () => setShow(true);

  // get all voucher-ids keys
  const { data: voucherIdsData } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const voucherIdList = voucherIdsData?.data?.map((item) => item?.id);
  const allVoucherIDs = convertArrayToQueryString(
    'voucherCategoryIds',
    voucherIdList
  );

  function convertArrayToQueryString(key, array) {
    if (Array.isArray(array) && array.length > 0) {
      return array
        .map(
          (value) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join('&');
    }
    return '';
  }

  // const { data: PostedUnPostedData } = useGET(API.DOCUMENT_TYPES_DD, {
  //   typeId: currentPostingKeyCategoryId
  // });

  // const voucherIdListParams = () => {
  //   if (!voucherIdList?.length > 0) return '';

  //   let paramText = voucherIdList
  //     ?.map((id) => `voucherCategoryIds=${id}`)
  //     ?.join('&');
  //   return `${paramText}`;
  // };

  // const formatObjectParams = (obj) => {
  //   const filteredObj = Object.fromEntries(
  //     Object.entries(obj).filter(([_, value]) => value != null && value !== '')
  //   );

  //   return Object.keys(filteredObj).length > 0 ? filteredObj : null;
  // };

  //search and get all URL
  // const url =
  //   Object.values(searchValues)?.length > 0
  //     ? `${API.ModuleWiseTransactionReport}`
  //     : `${API.ModuleWiseTransactionReport}?fromDate=${getLastWeekDate()}&toDate=${getCurrentDate()}${voucherIdListParams() ? `&${voucherIdListParams()}` : ''}`;

  const { data, isLoading, refetch } = useGET(
    searchURL,
    {
      // ...formatObjectParams(searchValues),
      pageNumber: page,
      pageSize: size,
      isPosted
    },
    // null,
    !!searchURL
    // !!voucherIdListParams() || Object.values(searchValues)?.length > 0
  );

  useEffect(() => {
    if (!isInitialized.current && voucherIdList?.length > 0) {
      const initialReqURL = `${baseURL}`;
      setSearchURL(`${initialReqURL}?${allVoucherIDs}`);
      isInitialized.current = true;
    }
  }, [voucherIdList]);

  useEffect(() => {
    if (key === postedTab) {
      const initialReqURL = `${baseURL}?fromDate=${getCurrentDate()}&toDate=${getCurrentDate()}`;
      setSearchURL(`${initialReqURL}&${allVoucherIDs}`);
    } else {
      const initialReqURL = `${baseURL}`;
      setSearchURL(`${initialReqURL}?${allVoucherIDs}`);
    }
  }, [key]);

  // const { data: { data: usersData = [] } = {} } = useQuery([
  //   '/api/User/DropdownForUsers'
  // ]);

  // const searchFields = [
  //   {
  //     label: 'Document Number',
  //     name: 'TransactionNo',
  //     type: 'text',
  //     placeholder: 'Enter Document Number'
  //   },
  //   {
  //     label: 'Document Date',
  //     name: 'TransactionDate',
  //     type: 'date',
  //     placeholder: 'Enter Document Date'
  //   },
  //   {
  //     label: 'Transaction Date',
  //     name: 'ClearingDate',
  //     type: 'date',
  //     placeholder: 'Enter Transaction Date'
  //   },
  //   {
  //     label: 'Entry User',
  //     name: 'UserId',
  //     type: 'reactInputDropDown',
  //     options: usersData
  //   }
  // ];

  const allTransaction = API.AllTransactionExport;
  // const allReview = API.AllReviewExport;
  // const postedExport = API.PostedVoucherExport;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const fileName = () => {
    const baseFileNameArray =
      postingKeyConfig[pathname]?.excelFileName?.split(' ');

    baseFileNameArray?.splice(
      1,
      0,
      key === unPostedTab ? 'Unposted' : 'Posted'
    );

    const finalName = baseFileNameArray?.join(' ');
    return finalName;
  };

  const handleExport = () => {
    // console.log(searchURL);
    const queryString = searchURL.split('?')[1] || '';
    const urlParams = new URLSearchParams(queryString);

    let formData = {
      pageNumber: page,
      pageSize: size,
      isPosted: isPosted,
      isProcessCompletedYear: null,
      voucherCategoryIds: [],
      transactionNo: null,
      moduleWiseTransactionId: null,
      userId: null,
      fromDate: null,
      toDate: null,
      dataSource: null,
      referenceCode: null
    };

    urlParams.forEach((value, key) => {
      if (key === 'voucherCategoryIds') {
        formData.voucherCategoryIds.push(Number(value));
      } else if (
        key === 'userId' ||
        // key === 'transactionNo' ||
        key === 'moduleWiseTransactionId' ||
        key === 'financialyearId' ||
        key === 'dataSource'
      ) {
        formData[key] = Number(value);
      }
      // else if (
      //   key.toLowerCase() === 'isposted' ||
      //   key.toLowerCase() === 'postingstatus'
      // ) {
      //   formData.isPosted =
      //     value === 'both' ? null : value.toLowerCase() === 'true';
      // }
      else if (key.toLowerCase() === 'fromdate') {
        formData.fromDate = value;
      } else if (key.toLowerCase() === 'todate') {
        formData.toDate = value;
      } else {
        formData[key] = value;
      }
    });

    // console.log(formData);
    downloadExcel(allTransaction, formData, fileName());
    return;
  };

  function handleAddBtn() {
    navigate(postingKeyConfig[pathname]?.createPath);
  }

  // get and show view info
  async function fetchShowInfo(apiEndpoint) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      setAttachmentFiles(response?.data?.data?.voucherAttachments);

      setCModuleWiseTransactionDetails(
        response?.data?.data?.moduleWiseTransactionDetails || []
      );

      setVoucherDetails(
        response?.data?.data?.moduleWiseTransactionDetails?.map((item) => ({
          ...item,
          indicator: `${
            item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName]
          } (${item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo]})`,

          accNo: item?.chartOfAccountNo,
          // item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo],
          accName: item?.chartofAccountName,
          // item[
          //   accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName
          // ],

          drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
          crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
        }))
      );

      setVoucherInfo({
        entryUser: response?.data?.data?.entryBy,
        entryDate: response?.data?.data?.entryDate,
        postingUser: response?.data?.data?.postingBy,
        postingDate: response?.data?.data?.postedDate,
        voucherType: response?.data?.data?.voucherCategory,
        transNo: response?.data?.data?.documentNumber,
        transDate: response?.data?.data?.transDate,
        clearingDate: response?.data?.data?.clearingDate,
        voucherCategory: response?.data?.data?.voucherCategoryName,
        postingStatus: response?.data?.data?.postingStatus,
        // prePostingTransactionId: response?.data?.data?.prePostingTrnsactionId,
        // transactionMasterId: response?.data?.data?.transactionMasterId,
        genParticular: response?.data?.data?.genParticular,
        totalDrCrAmount: response?.data?.data?.total,
        postedVoucherId: response?.data?.data?.id
      });

      setCreatedById(response?.data?.data?.createdBy);
    } catch (error) {
      axiosErrorHandler(error);
    }
  }

  function editHandler(item) {
    const path = postingKeyConfig[pathname]?.createPath;
    // return navigate(`${path}/${item?.id}`);
    // return;
    // navigate()
    if (key === unPostedTab) {
      navigate(`${path}/${item?.id}`, {
        state: { id: item?.id, name: key }
      });
    } else {
      setPostedEditModal(true);
      const path2 = `${API.GetModuleWiseTransaction}/${item?.id}`;
      fetchShowInfo(path2);
    }
  }

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          handleBulkDelete([id]);
        }
      });
    }
  };

  const handleView = (id) => {
    setShow(true);
    fetchShowInfo(`${API.GetModuleWiseTransaction}/${id}`);
  };

  const actionIcons = [
    {
      // icon:
      //   key === 'postedTab' ? null : (
      //     <MdModeEditOutline color="white" size={16} />
      //   ),
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: (item) => editHandler(item),
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      isShow: (item) => {
        if (userData?.id === item?.createdBy) {
          return true;
        }
        return false;
      },
      componentCode: AccountingComponentCode.Update
    },
    {
      // icon:
      //   key === 'postedTab' ? null : (
      //     <MdModeEditOutline color="white" size={16} />
      //   ),
      icon: <MdDelete color="white" size={16} />,
      handler: (item) => handleDelete(item),
      bgColor: 'btn-primary',
      tooltip: 'Delete',
      isShow: (item) => {
        if (key === unPostedTab && userData?.id === item?.createdBy) {
          return true;
        }
        return false;
      },
      componentCode: AccountingComponentCode.Delete
    },
    {
      icon: <BsEye color="white" size={16} />,
      handler: ({ id }) => handleView(id),
      bgColor: 'btn-primary',
      tooltip: 'View',
      isShow: () => true
    }
  ];

  const { mutate: invoicePostMutate, isLoading: invoicePostLoading } = usePost(
    API.PostTransaction,
    (msg) => {
      notifySuccess(msg);
      // setPostDate([]);
      uncheckCheckbox();
      refetch();
    },
    errorMessageHandler
  );

  // bulk delete
  const { mutate: handleBulkDelete, isLoading: bulkDeleteLoading } = usePost(
    API.BulkDelete,
    (msg) => {
      notifySuccess(msg);
      // setPostDate([]);
      uncheckCheckbox();
      refetch();
    },
    errorMessageHandler
  );

  const handleBulkDeleteTransaction = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    const formData = data.data.data
      .filter((item) =>
        postData.some((post) => post.transNo === item.documentNumber)
      )
      .map((item) => item.id);
    // console.log(formData);

    const confirmation = await checkForConfirmation();
    if (confirmation) handleBulkDelete(formData);
    else return;

    // handleBulkDelete(formData);
  };

  function isUserAllowedToDelete() {
    const params = new URLSearchParams(searchValues);
    const userId = params.get('userId');
    return userData?.id === Number(userId);
  }

  const _handlePostTransaction = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    invoicePostMutate(postData);
  };

  // const hasKeyVoucherCategoryIds = (queryString) => {
  //   const urlParams = new URLSearchParams(queryString);
  //   return urlParams.has('voucherCategoryIds');
  // };

  // function parseQueryString(queryString) {
  //   if (!queryString) return;

  //   let urlQueryString = queryString;
  //   if (!hasKeyVoucherCategoryIds(queryString)) {
  //     urlQueryString = `${urlQueryString}&${voucherIdListParams()}`;
  //     // console.log(urlQueryString)
  //   }

  //   const params = urlQueryString.split('&');
  //   const result = {};

  //   params.forEach((param) => {
  //     const [key, value] = param.split('=');
  //     result[key] = value;
  //   });
  //   return result;
  // }

  // const hasOnlyInitialFromDateAndToDate = (queryString) => {
  //   const urlParams = new URLSearchParams(queryString);
  //   const allowedKeys = ['fromDate', 'toDate'];
  //   const queryKeys = Array.from(urlParams.keys());
  //   const queryValues = Array.from(urlParams.values());

  //   console.log(queryValues);
  //   console.log([getLastWeekDate(), getCurrentDate()]);
  //   return (
  //     queryKeys.length === 2 &&
  //     queryKeys.every((key) => allowedKeys.includes(key))
  //   );
  // };

  // const hasOnlyInitialFromDateAndToDate = (queryString) => {
  //   const urlParams = new URLSearchParams(queryString);
  //   const allowedKeys = ['fromDate', 'toDate'];
  //   const queryKeys = Array.from(urlParams.keys());
  //   const queryValues = Array.from(urlParams.values());

  //   const lastWeekAndCurrentDates = [getLastWeekDate(), getCurrentDate()];

  //   const areValuesEqual =
  //     queryValues.length === lastWeekAndCurrentDates.length &&
  //     queryValues.every(
  //       (value, index) => value === lastWeekAndCurrentDates[index]
  //     );

  //   if (!areValuesEqual) {
  //     return false;
  //   }

  //   return (
  //     queryKeys.length === 2 &&
  //     queryKeys.every((key) => allowedKeys.includes(key))
  //   );
  // };

  const getSearchValues = (queryString) => {
    // console.log(`${baseURL}?${queryString}`);
    setSearchValues(queryString);
    setSearchURL(`${baseURL}?${queryString}`);
    // if (hasOnlyInitialFromDateAndToDate(data)) setSearchValues({});
    // else setSearchValues(parseQueryString(data) ?? {});
  };

  const downloadPermissionResolver = () => {
    if (key === unPostedTab && hasAllExportPermission) setIsDownloadable(true);
    else if (key !== unPostedTab && hasPostedExportPermission)
      setIsDownloadable(true);
    else setIsDownloadable(false);
  };

  useEffect(() => {
    downloadPermissionResolver();
  }, [key]);

  useEffect(() => {
    if (invoicePostLoading) {
      toast.loading('Posting in progress...', {
        toastId: 'posting-toast',
        autoClose: false,
        closeButton: false
      });
    } else {
      toast.dismiss('posting-toast');
    }
  }, [invoicePostLoading]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={postingKeyConfig[pathname]?.activeMenu}
        motherMenu={postingKeyConfig[pathname]?.parentMenu}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={postingKeyConfig[pathname]?.activeMenu}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              handleExport={handleExport}
              enableExport={isDownloadable}
              excelIsLoading={excelLoading}
              handleAdd={handleAddBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              // <CommonFilterFields
              //   fields={searchFields}
              //   getSearchFieldsValue={getSearchValues}
              //   refetch={refetch}
              // />
              <div className="card-body">
                {/* <TransactionReportFilter setQuery={getSearchValues} /> */}
                <InvoiceListFilters
                  currentTab={key}
                  getSearchValues={getSearchValues}
                />
              </div>
            )}

            {/* posted-unposted-review--list */}
            <div className="card-body">
              {hasViewPermission ? (
                <div>
                  {/* {hasPostingPermission && ( */}
                  <div className="position-relative d-flex justify-content-between mb-3">
                    {key === unPostedTab && hasBulkDeletePermission && (
                      <Button
                        disabled={!isUserAllowedToDelete()}
                        // disabled={invoicePostLoading}
                        variant="danger"
                        className={'ms-2'}
                        // style={{ right: '5rem', top: -3 }}
                        onClick={handleBulkDeleteTransaction}>
                        Delete
                      </Button>
                    )}

                    {key === unPostedTab && hasBulkPostingPermission && (
                      <Button
                        disabled={invoicePostLoading}
                        variant="success"
                        // className={'position-absolute'}
                        // style={{ right: 2, top: -3 }}
                        onClick={_handlePostTransaction}>
                        Post
                      </Button>
                    )}
                  </div>
                  {/*  )} */}

                  <Tabs
                    defaultActiveKey={unPostedTab}
                    id="uncontrolled-tab-example"
                    className="mb-3"
                    style={{ fontWeight: 'bold', fontSize: '15px' }}
                    onSelect={(k) => {
                      setKey(k);
                      setIsPosted(k !== unPostedTab);
                      setVoucherInfo({});
                      setVoucherDetails([]);
                      // setIsView(false);
                    }}>
                    <Tab eventKey={unPostedTab} title="Unposted List">
                      <CommonTable
                        headings={headings}
                        customModal
                        data={data?.data}
                        isLoading={isLoading}
                        actionIcons={actionIcons}
                        page={page}
                        setPage={setPage}
                        size={size}
                        setSize={setSize}
                        refetch={refetch}
                        checkPermission={true}
                      />
                    </Tab>
                    <Tab eventKey={postedTab} title="Posted List">
                      <CommonTable
                        headings={reviewHeadings}
                        data={data?.data}
                        isLoading={isLoading}
                        actionIcons={actionIcons}
                        page={page}
                        setPage={setPage}
                        size={size}
                        setSize={setSize}
                        refetch={refetch}
                        checkPermission={true}
                        isPosted={true}
                      />
                    </Tab>
                  </Tabs>
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>

            <CommonModal
              onClose={handleClose}
              size={'xl'}
              show={show}
              className={'modal-width-2xl'}>
              <Modal.Header closeButton>
                <Modal.Title>
                  {stringListRemover(postingKeyConfig[pathname]?.activeMenu)}{' '}
                  Details
                </Modal.Title>
              </Modal.Header>

              <Modal.Body className="border rounded mt-1">
                <ViewPostedUnPostedInvoiceDetails
                  cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
                  voucherInfo={voucherInfo}
                  voucherDetails={voucherDetails}
                  refetch={refetch}
                  tabKey={key}
                  createById={createdById}
                  userData={userData}
                  attachmentFiles={attachmentFiles}
                  showPostBtn={key === unPostedTab}
                  closebtn={handleClose}
                />
              </Modal.Body>
            </CommonModal>

            <CommonModal
              onClose={handlePostalEditModalClose}
              show={postalEditModal}
              size={'xl'}
              className={'modal-width-2xl'}>
              <Modal.Header closeButton>
                <Modal.Title>Posted Voucher Details</Modal.Title>
              </Modal.Header>

              <Modal.Body className="border rounded mt-1">
                <ViewPostedUnPostedInvoiceDetails
                  voucherInfo={voucherInfo}
                  cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
                  voucherDetails={voucherDetails}
                  refetch={refetch}
                  tabKey={key}
                  createById={createdById}
                  userData={userData}
                  attachmentFiles={attachmentFiles}
                  disabledNarration={false}
                  setPostedEditModal={setPostedEditModal}
                />
              </Modal.Body>
            </CommonModal>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

