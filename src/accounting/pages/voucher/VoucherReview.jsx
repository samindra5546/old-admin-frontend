import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { BsEye } from 'react-icons/bs';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CreateVoucherReviewPost from '../../components/voucher/voucherReview/CreateVoucherReviewPost';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const searchFields = [
  {
    label: 'Document Number',
    name: 'TransNo',
    type: 'text',
    placeholder: 'Enter Document Number'
  },
  {
    label: 'Document Date',
    name: 'TransDate',
    type: 'date',
    placeholder: 'Enter Document Date'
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

const { VOUCHER_TITLE_TXT, VOUCHER_REVIEW_TXT } = BREADCRUMB_TEXT.voucher;

function VoucherReview() {
  const [addbtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [searchValues, setSearchValues] = useState({});
  const [searchlayout, setSearchLayout] = useState(false);

  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [tabKey, setTabKey] = useState('unpostedTab');

  const handleAddBtn = () => {
    setAddBtn(true);
  };
  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const { data, isLoading, isError, error, refetch } = useGET(
    (tabKey === 'unpostedTab'
      ? API.GetAllTransaction
      : tabKey === 'postedTab'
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
      tabKey === 'unpostedTab'
        ? alltransaction
        : tabKey === 'postedTab'
          ? postedexport
          : allreview;
    const fileName =
      tabKey === 'unpostedTab'
        ? 'UnpostedData'
        : tabKey === 'postedTab'
          ? 'PostedData'
          : 'ReviewedData';

    const searchValue = {
      ...searchValues,
      IsBranchWise: true,
      IsUserWise: true
    };
    downloadExcel(apiEndpoint, searchValue, fileName);
  };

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
    { label: 'General Particular', className: 'w-25', key: 'genParticular' },
    { label: 'Review Comment', className: 'w-25', key: 'reviewComment' }
  ];

  const fetchEditData = async (apiendpoint) => {
    try {
      const response = await accountingAxiosInstance.get(apiendpoint);
      if (tabKey === 'postedTab') {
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
        transNo: response?.data?.data?.transNo,
        transDate: response?.data?.data?.transDate,
        clearingDate: response?.data?.data?.clearingDate,
        voucherCategory: response?.data?.data?.voucherCategory,
        prePostingTransactionId: response?.data?.data?.id
      });
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const handleView = (item) => {
    // console.log('Item==== posted>', item);

    setAddBtn(true);
    if (tabKey === 'postedTab') {
      const path2 = `${API.GetPostedTransactionById}/${item?.id}`;
      fetchEditData(path2);
    } else {
      const path = `${API.GetPrePostingTransactionById}/${item?.id}`;
      fetchEditData(path);
    }
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'view'
    }
  ];

  const _handlePostTransaction = async () => {
    if (!postData?.length) {
      notifyError('At least one Transaction must be selected');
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
      console.error(error?.response?.data?.message);
      notifyError(error?.response?.data?.message);
    }
  };

  return (
    <div>
      <PageTitle
        activeMenu={VOUCHER_REVIEW_TXT}
        motherMenu={VOUCHER_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_REVIEW_TXT}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              addbtn={addbtn}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              enableExport
              handleExport={handleExport}
              excelIsLoading={excelLoading}
            />
            {addbtn === true && (
              <CreateVoucherReviewPost
                closebtn={handleCloseForm}
                voucherInfo={voucherInfo}
                voucherDetails={voucherDetails}
                postData={postData}
                refetch={refetch}
                tabKey={tabKey}
              />
            )}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}
            <div className="card-body">
              <div>
                <div className="position-relative">
                  {tabKey === 'unpostedTab' && (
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
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(k) => {
                    setTabKey(k);
                    setAddBtn(false);
                    setVoucherInfo('');
                  }}>
                  <Tab eventKey="unpostedTab" title="Unposted List">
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
                    />
                  </Tab>
                  {/* <Tab eventKey="reviewedTab" title="Reviewed List">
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
                    />
                  </Tab> */}
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VoucherReview;

