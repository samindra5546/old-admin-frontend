import { Fragment, useState } from 'react';
import { Button, Form, Tabs, Tab } from 'react-bootstrap';
import { MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { BsEye } from 'react-icons/bs';
import CreateVoucherReviewPost from '../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { useNavigate } from 'react-router-dom';
import { voucher_entry_route__path } from '../../utilities/pathName';
import { notifyError, notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import axiosErrorHandler from './../../../requisition/helpers/axiosErrorHandler';
import { useUserContext } from '../../../context/UserProvider';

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
  }
];

const { VOUCHER_TITLE_TXT, VOUCHER_ENTRY_LIST_TXT,VOUCHER_LIST } = BREADCRUMB_TEXT.voucher;

export default function VoucherEntryList() {
    //table heading 
    const headings = [
      { label: 'TXN No', className: 'w-25', key: 'transNo' },
      {
        label: 'TXN Date',
        className: 'w-25',
        key: 'transDate',
        render: (value) => formatDatewithMonth(value)
      },
      {
        label: 'Value Date',
        className: 'w-25',
        key: 'clearingDate',
        render: (value) => formatDatewithMonth(value)
      },
      { label: 'General Particular', className: 'w-25', key: 'genParticular' },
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
      { label: 'TXN No', className: 'w-25', key: 'transNo' },
      {
        label: 'TXN Date',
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
      { label: 'General Particular', className: 'w-25', key: 'genParticular' },
      { label: 'Review Comment', className: 'w-25', key: 'reviewComment' }
    ];

  const [key, setKey] = useState('unpostedTab');
  const [isView, setIsView] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [searchlayout, setSearchLayout] = useState(false);
  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [createdById, setCreatedById] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState([]);

  const navigate = useNavigate();
  const { userData } = useUserContext();

  const { data, isLoading, isError, error, refetch } = useGET(
    (key === 'unpostedTab'
      ? API.GetAllTransaction
      : key === 'postedTab'
        ? API.GetPostedList
        : API.GetAllReviewTransaction) +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=true&IsUserWise=false&IsClosingYear=false`,
    searchValues
  );

  const alltransaction = API.AllTransactionExport;
  const allreview = API.AllReviewExport;
  const postedexport = API.PostedVoucherExport;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const apiEndpoint =
      key === 'unpostedTab'
        ? alltransaction
        : key === 'postedTab'
          ? postedexport
          : allreview;
    const fileName =
      key === 'unpostedTab'
        ? 'UnpostedData'
        : key === 'postedTab'
          ? 'PostedData'
          : 'ReviewedData';
    const searchValue = {
      ...searchValues,
      IsBranchWise: true,
      IsUserWise: true
    };
    downloadExcel(apiEndpoint, searchValue, fileName);
  };

  function handleAddBtn() {
    navigate(voucher_entry_route__path)
  }

  // get and show view info
  async function fetchShowInfo(apiEndpoint) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      setAttachmentFiles(response?.data?.data?.voucherAttachments)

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
        prePostingTransactionId: response?.data?.data?.id
      });

      setCreatedById(response?.data?.data?.createdBy)
    } catch (error) {
      axiosErrorHandler(error)
    }
  }

  function editHandler(item) {
    navigate(`${voucher_entry_route__path}/${item?.id}`,
      { state: { id: item?.id, name: key } })
  }

  const handleView = (item) => {
    setIsView(true);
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
      icon: key === 'postedTab' ? null : <MdModeEditOutline color="white" size={16} />,
      handler: (item) => editHandler(item),
      bgColor: 'btn-primary',
      tooltip: 'View',
      isShow: (item) => {
        if (userData?.id === item?.createdBy) {
          return true
        }

        return false;
      },
    },
    {
      icon: <BsEye color="white" size={16} />,
      handler: (item) => handleView(item),
      bgColor: 'btn-primary',
      tooltip: 'View',
      isShow: () => true,
    },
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
      axiosErrorHandler(error)
    }
  };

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
              searchlayout={searchlayout}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
              handleAdd={handleAddBtn}
            />

            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            {/* posted-unposted-review--list */}
            <div className="card-body">
              <div>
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

                <Tabs
                  defaultActiveKey="unpostedTab"
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(k) => {
                    setKey(k);
                    setVoucherInfo({});
                    setVoucherDetails([])
                    setIsView(false);
                  }}>
                  <Tab eventKey="unpostedTab" title="Unposted List"
                   >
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
            </div>

            {isView && <CreateVoucherReviewPost
              voucherInfo={voucherInfo}
              voucherDetails={voucherDetails}
              postData={postData}
              refetch={refetch}
              tabKey={key}
              createById={createdById}
              userData={userData}
              attachmentFiles={attachmentFiles}
            /> }
          </div>
        </div>
      </div>
    </Fragment>
  );
}
