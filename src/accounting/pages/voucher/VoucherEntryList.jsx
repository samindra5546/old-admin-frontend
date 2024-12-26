import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Button, Form, Tab, Tabs } from 'react-bootstrap';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import Modal from 'react-bootstrap/Modal';
import { BsEye } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { useUserContext } from '../../../context/UserProvider';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import CreateVoucherReviewPost from '../../components/voucher/voucherReview/CreateVoucherReviewPost';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import { voucher_entry_route__path } from '../../utilities/pathName';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import formatDate from '../../utils/formatDate';
import amountFormatter from '../../utils/other-text';
import axiosErrorHandler from './../../../requisition/helpers/axiosErrorHandler';

const { VOUCHER_TITLE_TXT, VOUCHER_ENTRY_LIST_TXT, VOUCHER_LIST } =
  BREADCRUMB_TEXT.voucher;

export default function VoucherEntryList() {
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
    { label: 'Document No', className: 'w-25', key: 'transNo' },
    {
      label: 'Document Date',
      className: 'w-25',
      key: 'transDate',
      render: (value) => formatDatewithMonth(value)
    },
    {
      label: 'Clearing Date',
      className: 'w-25',
      key: 'clearingDate',
      render: (value) => formatDatewithMonth(value)
    },
    { label: 'Account Name', className: 'w-25', key: 'accountName' },
    {
      label: 'Amount',
      className: 'w-25',
      key: 'total',
      render: (value) => amountFormatter(value)
    },
    {
      label: (
        <Form.Check
          label={'All'}
          onChange={(e) => {
            if (e.target.checked) {
              setPostDate(
                data?.data?.data?.map((item) => ({
                  transNo: item?.transNo.trim()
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
              (post) => post?.transNo === item?.transNo?.trim()
            )}
            onChange={(e) => {
              if (e.target.checked) {
                // push new array
                if (
                  !postData?.some((post) => post?.transNo === item?.transNo)
                ) {
                  setPostDate((postData) => [
                    ...postData,
                    { transNo: item?.transNo?.trim() }
                  ]);
                }
              } else {
                // pop from new array
                setPostDate((postData) => {
                  const newPostData = [...postData];
                  return newPostData?.filter(
                    (post) => post?.transNo !== item?.transNo?.trim()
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
    { label: 'Document No', className: 'w-25', key: 'transNo' },
    {
      label: 'Document Date',
      className: 'w-25',
      key: 'transDate',
      render: (value) => formatDatewithMonth(value)
    },
    {
      label: 'Clearing Date',
      className: 'w-25',
      key: 'clearingDate',
      render: (value) => formatDatewithMonth(value)
    },
    { label: 'Account Name', className: 'w-25', key: 'accountName' },
    {
      label: 'Amount',
      className: 'w-25',
      key: 'total',
      render: (value) => amountFormatter(value)
    }
  ];

  const [key, setKey] = useState('unpostedTab');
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

  const navigate = useNavigate();
  const { userData } = useUserContext();
  const [show, setShow] = useState(false);
  const [postalEditModal, setPostedEditModal] = useState(false);
  // const [postedInfo, setPostedInfo] = useState(false);
  const handleClose = () => setShow(false);
  const handlePostalEditModalClose = () => setPostedEditModal(false);
  // const handleShow = () => setShow(true);

  const { data, isLoading, isError, error, refetch } = useGET(
    (key === 'unpostedTab'
      ? API.GetAllTransaction
      : key === 'postedTab'
        ? API.GetPostedList
        : API.GetAllReviewTransaction) +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=true&IsUserWise=false&IsClosingYear=false`,
    searchValues,
    hasViewPermission
  );

  const { data: { data: usersData = [] } = {} } = useQuery([
    '/api/User/DropdownForUsers'
  ]);

  const searchFields = [
    {
      label: 'Transaction Number',
      name: 'TransNo',
      type: 'text',
      placeholder: 'Enter Transaction Number'
    },
    {
      label: 'Transaction Date',
      name: 'TransDate',
      type: 'date',
      placeholder: 'Enter Transaction Date'
    },
    {
      label: 'Clearing  Date',
      name: 'ClearingDate',
      type: 'date',
      placeholder: 'Enter Clearing Date'
    },
    {
      label: 'General Particular',
      name: 'GenParticular',
      type: 'text',
      placeholder: 'Enter GenParticular '
    },
    {
      label: 'User',
      name: 'UserId',
      type: 'reactInputDropDown',
      options: usersData
    }
  ];

  const allTransaction = API.AllTransactionExport;
  const allReview = API.AllReviewExport;
  const postedExport = API.PostedVoucherExport;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const apiEndpoint =
      key === 'unpostedTab'
        ? allTransaction
        : key === 'postedTab'
          ? postedExport
          : allReview;

    const fileName =
      key === 'unpostedTab'
        ? 'UnpostedData'
        : key === 'postedTab'
          ? 'PostedData'
          : 'ReviewedData';

    const searchValue = {
      ...searchValues,
      IsBranchWise: true,
      IsUserWise: false
    };
    downloadExcel(apiEndpoint, searchValue, fileName);
  };

  function handleAddBtn() {
    navigate(voucher_entry_route__path);
  }

  // get and show view info
  async function fetchShowInfo(apiEndpoint) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      setAttachmentFiles(response?.data?.data?.voucherAttachments);

      if (key === 'postedTab') {
        setVoucherDetails(
          response?.data?.data?.transactionDetails?.map((item) => ({
            ...item,
            drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
          }))
        );
      } else {
        setVoucherDetails(
          response?.data?.data?.transactionDetailsGlobals?.map((item) => ({
            ...item,
            drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
          }))
        );
      }

      setVoucherInfo({
        voucherType: response?.data?.data?.voucherCategory,
        transNo: response?.data?.data?.transNo,
        transDate: response?.data?.data?.transDate,
        clearingDate: response?.data?.data?.clearingDate,
        voucherCategory: response?.data?.data?.voucherCategory,
        prePostingTransactionId: response?.data?.data?.id,
        genParticular: response?.data?.data?.genParticular
      });

      setCreatedById(response?.data?.data?.createdBy);
    } catch (error) {
      axiosErrorHandler(error);
    }
  }

  function editHandler(item) {
    if (key === 'unpostedTab') {
      navigate(`${voucher_entry_route__path}/${item?.id}`, {
        state: { id: item?.id, name: key }
      });
    } else {
      setPostedEditModal(true);
      const path2 = `${API.GetPostedTransactionById}/${item?.id}`;
      fetchShowInfo(path2);
    }
  }

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const deleteUnPostedVoucher = API.DeleteUnPostedVoucherById;
  const { mutate: DeleteDetail, isLoading: Loading } = useDelete(
    deleteUnPostedVoucher,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteDetail(id);
        }
      });
    }
  };

  const handleView = (item) => {
    // setIsView(true);
    setShow(true);
    if (key === 'postedTab') {
      const path2 = `${API.GetPostedTransactionById}/${item?.id}`;
      fetchShowInfo(path2);
    } else {
      const path = `${API.GetPrePostingTransactionById}/${item?.id}`;
      fetchShowInfo(path);
    }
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
        if (key === 'unpostedTab' && userData?.id === item?.createdBy) {
          return true;
        }
        return false;
      },
      componentCode: AccountingComponentCode.Delete
    },
    {
      icon: <BsEye color="white" size={16} />,
      handler: (item) => handleView(item),
      bgColor: 'btn-primary',
      tooltip: 'View',
      isShow: () => true
    }
  ];

  const _handlePostTransaction = async () => {
    if (!postData?.length) {
      notifyError('Must be select one transaction');
      return;
    }
    try {
      const response = await accountingAxiosInstance.post(
        API.PostTransaction,
        postData
      );
      notifySuccess(response?.data?.message);
      setPostDate([]);
      refetch();
    } catch (error) {
      axiosErrorHandler(error);
    }
  };

  const getSearchValues = (data) => {
    const searchQuery = {
      ...data,
      TransDate: formatDate(data?.TransDate),
      ClearingDate: formatDate(data?.ClearingDate)
    };
    setSearchValues(searchQuery);
  };

  const downloadPermissionResolver = () => {
    if (key === 'unpostedTab' && hasAllExportPermission)
      setIsDownloadable(true);
    else if (key !== 'unpostedTab' && hasPostedExportPermission)
      setIsDownloadable(true);
    else setIsDownloadable(false);
  };

  useEffect(() => {
    downloadPermissionResolver();
  }, [key]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={VOUCHER_LIST}
        motherMenu={VOUCHER_TITLE_TXT}
        pageContent={VOUCHER_ENTRY_LIST_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher List'}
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
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                refetch={refetch}
              />
            )}

            {/* posted-unposted-review--list */}
            <div className="card-body">
              {hasViewPermission ? (
                <div>
                  {hasPostingPermission && (
                    <div className="position-relative">
                      {key === 'unpostedTab' && (
                        <Button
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
                    defaultActiveKey="unpostedTab"
                    id="uncontrolled-tab-example"
                    className="mb-3"
                    style={{ fontWeight: 'bold', fontSize: '15px' }}
                    onSelect={(k) => {
                      setKey(k);
                      setVoucherInfo({});
                      setVoucherDetails([]);
                      // setIsView(false);
                    }}>
                    <Tab eventKey="unpostedTab" title="Unposted List">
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
                    <Tab eventKey="postedTab" title="Posted List">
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
                    {/* <Tab eventKey="reviewlist" title="Review List">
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
                    />
                  </Tab> */}
                  </Tabs>
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>

            <CommonModal onClose={handleClose} show={show} size={'xl'}>
              <Modal.Header closeButton>
                <Modal.Title>Voucher Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <CreateVoucherReviewPost
                  voucherInfo={voucherInfo}
                  voucherDetails={voucherDetails}
                  postData={postData}
                  refetch={refetch}
                  // tabKey={key}
                  createById={createdById}
                  userData={userData}
                  attachmentFiles={attachmentFiles}
                />
              </Modal.Body>
            </CommonModal>

            <CommonModal
              onClose={handlePostalEditModalClose}
              show={postalEditModal}
              size={'xl'}>
              <Modal.Header closeButton>
                <Modal.Title>Posted Voucher Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <CreateVoucherReviewPost
                  voucherInfo={voucherInfo}
                  voucherDetails={voucherDetails}
                  postData={postData}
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

            {/* {isView && (
              <CreateVoucherReviewPost
                voucherInfo={voucherInfo}
                voucherDetails={voucherDetails}
                postData={postData}
                refetch={refetch}
                tabKey={key}
                createById={createdById}
                userData={userData}
                attachmentFiles={attachmentFiles}
              />
            )} */}
          </div>
        </div>
      </div>
    </Fragment>
  );
}

