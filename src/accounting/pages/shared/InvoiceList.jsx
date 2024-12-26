import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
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
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
// import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import useDelete from '../../hooks/use-delete';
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
  supplier_journal_create__path
} from '../../utilities/pathName';
import { postingKeyTypes } from '../../utils/constants';
// import formatDate from '../../utils/formatDate';
import TransactionReportFilter from '../../components/reports/TransactionFilter/TransactionReportFilter';
import amountFormatter from '../../utils/other-text';
import axiosErrorHandler from './../../../requisition/helpers/axiosErrorHandler';

const unPostedTab = 'unPostedTab';
const postedTab = 'postedTab';

export default function InvoiceList() {
  const postingKeyCategoryTypesMap = new Map([
    [supplier_invoice_list__path, postingKeyTypes?.Vendor],
    [customer_invoice_list__path, postingKeyTypes?.Customer],
    [bank_payment_list__path, postingKeyTypes?.Bank],
    [journal_invoice_list__path, postingKeyTypes?.GL]
  ]);

  const postingKeyInvoiceCreateMap = new Map([
    [postingKeyTypes?.Vendor, supplier_journal_create__path],
    [postingKeyTypes?.Customer, customer_journal_create__path],
    [postingKeyTypes?.Bank, bank_payment_create__path],
    [postingKeyTypes?.GL, gl_journal_create__path]
  ]);

  const parentNActiveMenuTitleMap = new Map([
    [
      supplier_invoice_list__path,
      { parentMenu: 'Account Payable', activeMenu: 'Supplier Invoice List' }
    ],
    [
      customer_invoice_list__path,
      { parentMenu: 'Account Receivable', activeMenu: 'Customer Invoice List' }
    ],
    [
      bank_payment_list__path,
      { parentMenu: 'Bank', activeMenu: 'Bank Payment List' }
    ],
    [
      journal_invoice_list__path,
      { parentMenu: 'Gl Module', activeMenu: 'Journal Invoice List' }
    ]
  ]);

  const accountNameNumberMapOnView = new Map([
    [
      postingKeyTypes?.Bank,
      { accNo: 'bankAccountNo', accName: 'bankAccountName' }
    ],
    [
      postingKeyTypes?.Customer,
      { accNo: 'customerCode', accName: 'customerName' }
    ],
    [
      postingKeyTypes?.GL,
      { accNo: 'chartOfAccountNo', accName: 'chartofAccountName' }
    ],
    [
      postingKeyTypes?.Vendor,
      { accNo: 'supplierCode', accName: 'supplierName' }
    ]
  ]);

  const postingKeyWiseExcelFileNameMap = new Map([
    [postingKeyTypes?.GL, 'Journal Invoice List'],
    [postingKeyTypes?.Vendor, 'Supplier Invoice List'],
    [postingKeyTypes?.Customer, 'Customer Invoice List'],
    [postingKeyTypes?.Bank, 'Bank Invoice List']
  ]);

  const location = useLocation();
  const { pathname } = location || {};

  const currentPostingKeyCategoryId = postingKeyCategoryTypesMap?.get(pathname);
  const { parentMenu, activeMenu } =
    parentNActiveMenuTitleMap?.get(pathname) || {};

  const stringListRemover = (input) => {
    return input
      .toString()
      .replace(/\b[Ll]ist\b/g, '')
      .trim();
  };

  const {
    hasViewPermission,
    hasPermission: hasPostingPermission,
    hasAddPermission
  } = useAccessPermission(AccountingComponentCode.VoucherPosting);

  const { hasPermission: hasAllExportPermission } = useAccessPermission(
    AccountingComponentCode.ExportAllTransactions
  );
  const { hasPermission: hasPostedExportPermission } = useAccessPermission(
    AccountingComponentCode.ExportPostedTransactions
  );

  //table heading
  const headings = [
    { label: 'Document Number', className: 'w-25', key: 'documentNumber' },
    {
      label: 'Document Date',
      className: 'w-25',
      key: 'transDate',
      render: (value) => formatDatewithMonth(value)
    },
    // {
    //   label: 'TXN Date',
    //   className: 'w-25',
    //   key: 'clearingDate',
    //   render: (value) => formatDatewithMonth(value)
    // },
    {
      label: 'Amount',
      className: 'w-25',
      key: 'total',
      render: (value) => amountFormatter(value)
    },
    { label: 'Entry User', className: 'w-25', key: 'entryBy' },
    {
      label: (
        <Form.Check
          label={'All'}
          onChange={(e) => {
            if (e.target.checked) {
              setPostDate(
                data?.data?.data?.map((item) => ({
                  transNo: item?.documentNumber?.trim()
                }))
              );
            } else {
              setPostDate([]);
            }
          }}
        />
      ),
      className: 'w-25',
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
      render: (value) => formatDatewithMonth(value)
    },
    // {
    //   label: 'Document Date',
    //   className: 'w-25',
    //   key: 'clearingDate',
    //   render: (value) => formatDatewithMonth(value)
    // },
    {
      label: 'Amount',
      className: 'w-25',
      key: 'total',
      render: (value) => amountFormatter(value)
    },
    { label: 'Entry User', className: 'w-25', key: 'entryBy' }
  ];

  const [key, setKey] = useState(unPostedTab);
  // const [isView, setIsView] = useState(false);
  const [isDownloadable, setIsDownloadable] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [createdById, setCreatedById] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState([]);
  const [isPosted, setIsPosted] = useState(false);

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

  const { data: PostedUnPostedData } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const voucherIdListParams = () => {
    if (!voucherIdList?.length > 0) return '';

    let paramText = voucherIdList
      ?.map((id) => `voucherCategoryIds=${id}`)
      ?.join('&');
    return `${paramText}`;
  };

  const formatObjectParams = (obj) => {
    const filteredObj = Object.fromEntries(
      Object.entries(obj).filter(([_, value]) => value != null && value !== '')
    );

    return Object.keys(filteredObj).length > 0 ? filteredObj : null;
  };

  //search and get all URL
  const url =
    Object.values(searchValues)?.length > 0
      ? `${API.ModuleWiseTransactionReport}`
      : `${API.ModuleWiseTransactionReport}?fromDate=${getLastWeekDate()}&toDate=${getCurrentDate()}${voucherIdListParams() ? `&${voucherIdListParams()}` : ''}`;

  const { data, isLoading, isError, error, refetch } = useGET(
    url,
    {
      ...formatObjectParams(searchValues),
      pageNumber: page,
      pageSize: size,
      isPosted
    },
    !!(voucherIdList?.length > 0)
    // !!voucherIdListParams() || Object.values(searchValues)?.length > 0
  );

  const { data: { data: usersData = [] } = {} } = useQuery([
    '/api/User/DropdownForUsers'
  ]);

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
    const baseFileNameArray = postingKeyWiseExcelFileNameMap
      ?.get(currentPostingKeyCategoryId)
      ?.split(' ');

    baseFileNameArray?.splice(
      1,
      0,
      key === unPostedTab ? 'Unposted' : 'Posted'
    );

    const finalName = baseFileNameArray?.join(' ');
    return finalName;
  };

  function ensureArrayForKey(body, key) {
    if (body[key]) {
      body[key] = Array.isArray(body[key]) ? body[key] : [body[key]];
    }
    return body;
  }

  const handleExport = () => {
    const netValues =
      Object.values(searchValues)?.length > 0
        ? searchValues
        : { voucherCategoryIds: voucherIdList };

    const searchValue = {
      ...netValues,
      isBranchWise: true,
      isUserWise: false,
      isPosted
    };

    downloadExcel(
      allTransaction,
      ensureArrayForKey(searchValue, 'voucherCategoryIds'),
      fileName()
    );
  };

  function handleAddBtn() {
    navigate(postingKeyInvoiceCreateMap?.get(currentPostingKeyCategoryId));
  }

  // get and show view info
  async function fetchShowInfo(apiEndpoint) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      setAttachmentFiles(response?.data?.data?.voucherAttachments);

      setVoucherDetails(
        response?.data?.data?.moduleWiseTransactionDetails?.map((item) => ({
          ...item,
          accNo:
            item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo],
          accName:
            item[
              accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName
            ],
          drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
          crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
        }))
      );

      setVoucherInfo({
        entryUser: response?.data?.data?.entryBy,
        voucherType: response?.data?.data?.voucherCategory,
        transNo: response?.data?.data?.documentNumber,
        transDate: response?.data?.data?.transDate,
        clearingDate: response?.data?.data?.clearingDate,
        voucherCategory: response?.data?.data?.voucherCategoryName,
        prePostingTransactionId: response?.data?.data?.id,
        genParticular: response?.data?.data?.genParticular,
        totalDrCrAmount: response?.data?.data?.total,
      });

      setCreatedById(response?.data?.data?.createdBy);
    } catch (error) {
      axiosErrorHandler(error);
    }
  }

  function editHandler(item) {
    const path = postingKeyInvoiceCreateMap.get(currentPostingKeyCategoryId);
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

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: deleteInvoiceMutation, isLoading: deleteInvoiceLoading } =
    useDelete(API.delete_transaction_by_id__url, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteInvoiceMutation(id);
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

  const { mutate: invoicePostMutate, loading: invoicePostLoading } = usePost(
    API.PostTransaction,
    (msg) => {
      notifySuccess(msg);
      setPostDate([]);
      refetch();
    },
    errorMessageHandler
  );

  const _handlePostTransaction = async () => {
    if (!postData?.length) {
      notifyError('Must be select one transaction');
      return;
    }

    invoicePostMutate(postData);
  };

  const hasKeyVoucherCategoryIds = (queryString) => {
    const urlParams = new URLSearchParams(queryString);
    return urlParams.has('voucherCategoryIds');
  };

  function parseQueryString(queryString) {
    if (!queryString) return;

    let urlQueryString = queryString;
    if (!hasKeyVoucherCategoryIds(queryString)) {
      urlQueryString = `${urlQueryString}&${voucherIdListParams()}`;
      // console.log(urlQueryString)
    }

    const params = urlQueryString.split('&');
    const result = {};

    params.forEach((param) => {
      const [key, value] = param.split('=');
      result[key] = value;
    });
    return result;
  }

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

  const hasOnlyInitialFromDateAndToDate = (queryString) => {
    const urlParams = new URLSearchParams(queryString);
    const allowedKeys = ['fromDate', 'toDate'];
    const queryKeys = Array.from(urlParams.keys());
    const queryValues = Array.from(urlParams.values());

    const lastWeekAndCurrentDates = [getLastWeekDate(), getCurrentDate()];

    const areValuesEqual =
      queryValues.length === lastWeekAndCurrentDates.length &&
      queryValues.every(
        (value, index) => value === lastWeekAndCurrentDates[index]
      );

    if (!areValuesEqual) {
      return false;
    }

    return (
      queryKeys.length === 2 &&
      queryKeys.every((key) => allowedKeys.includes(key))
    );
  };

  const getSearchValues = (data) => {
    if (hasOnlyInitialFromDateAndToDate(data)) setSearchValues({});
    else setSearchValues(parseQueryString(data) ?? {});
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

  return (
    <Fragment>
      <PageTitle activeMenu={activeMenu} motherMenu={parentMenu} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={activeMenu}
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
                <TransactionReportFilter setQuery={getSearchValues} />
              </div>
            )}

            {/* posted-unposted-review--list */}
            <div className="card-body">
              {hasViewPermission ? (
                <div>
                  {hasPostingPermission && (
                    <div className="position-relative">
                      {key === unPostedTab && (
                        <Button
                          disabled={invoicePostLoading}
                          variant="success"
                          className={'position-absolute'}
                          style={{ right: 2, top: -3 }}
                          onClick={_handlePostTransaction}>
                          Post
                        </Button>
                      )}
                    </div>
                  )}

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
                  {stringListRemover(activeMenu)} Details
                </Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <ViewPostedUnPostedInvoiceDetails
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
              <Modal.Body>
                <ViewPostedUnPostedInvoiceDetails
                  voucherInfo={voucherInfo}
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
