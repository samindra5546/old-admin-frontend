import React, { Fragment, useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import { useForm } from 'react-hook-form';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonInputFields from '../../components/common/CommonInputFields';
import { API } from './../../api/endpoints';
import CommonTable from './../../components/common/CommonTable';
import useGET from './../../hooks/use-get.hook';
// import { formatDatewithMonth } from '$utilities/dateFormatter';
import { BsEye } from 'react-icons/bs';
import { toast } from 'react-toastify';
import accountingAxiosInstance from '../../../accounting/utils/accountingAxiosInstance';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import CreateVoucherReviewPost from './../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { ErrorResponseHandler } from './../../utils/error-handler';
import { INVALID_TRANSACTION_NUMBER_TEXT } from './../../utils/other-text';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import Swal from 'sweetalert2';

// api endpoints
const {
  fiscaldropdownyear,
  GetSingleFiscalYear,
  POST_PREPOSTING_YEAR_CLOSING_API,
  GET_PREPOSTING_TRANSACTION_BY_ID_API,
  UpdateFiscalYear,
  PostTransaction,
  GetAllTransaction
} = API;

const { PPROCESS_TITLE_TXT, FISCAL_TXT } = BREADCRUMB_TEXT.pprocess;

function FiscalYearClosing() {
  const [isOpenVoucher, setIsOpenVoucher] = useState(false);
  const [voucherInfo, setVoucherInfo] = useState({
    transNo: '',
    transDate: '',
    clearingDate: '',
    prePostingTransactionId: ''
  });
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [fiscalYearId, setFiscalYearId] = useState(0);
  const [fiscalYearInfo, setFiscalYearInfo] = useState({
    name: '',
    startDate: null,
    endDate: null,
    chartOfAccountId: 0
  });
  const [calStartDate, setCalStartDate] = useState(null);
  const [calEndDate, setCalEndDate] = useState(null);
  const [disableFiscalYearBtn, setDisableFiscalYearBtn] = useState(true);
  const [transactionNumbers, setTransactionNumbers] = useState([]);

  // get fiscal year dropdown data
  const {
    data: fiscaldata,
    isLoading: fiscalLoading,
    refetch: fiscalYearRefetch
  } = useGET(fiscaldropdownyear + '?isActive=true');

  // get all transactions data [table data]
  const { data, isLoading, refetch } = useGET(
    GetAllTransaction +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=false&IsUserWise=false&IsClosingYear=true`,
    searchValues
  );

  // to get voucher info posting data
  const fetchPrePostingTransaction = async (transactionId) => {
    try {
      const txnResponse = await accountingAxiosInstance.get(
        GET_PREPOSTING_TRANSACTION_BY_ID_API + transactionId
      );

      const txnNumber = txnResponse?.data?.data?.transNo ?? 0;
      const txnNumberList = [txnNumber];
      const _transactionNumber = txnNumberList.map((txn) => ({
        transNo: txn.toString()
      }));

      const _voucherInfoDetails =
        txnResponse?.data?.data?.transactionDetailsGlobals?.map((item) => ({
          ...item,
          drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
          crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
        }));

      const _voucherInfo = {
        transNo: txnResponse?.data?.data?.transNo,
        transDate: txnResponse?.data?.data?.transDate,
        clearingDate: txnResponse?.data?.data?.clearingDate,
        prePostingTransactionId: txnResponse?.data?.data?.id
      };

      setVoucherInfo(_voucherInfo);
      setVoucherDetails(_voucherInfoDetails);
      setTransactionNumbers(_transactionNumber);

      if (Object.keys(txnResponse?.data?.data).length > 0) {
        setIsOpenVoucher(true);
      } else {
        setIsOpenVoucher(false);
      }
      // refetch transaction table data
      refetch();
    } catch (error) {
      toast.error(ErrorResponseHandler(error));
      setIsOpenVoucher(false);
    }
  };

  const {
    handleSubmit,
    control,
    formState: { errors }
  } = useForm();

  const handleYearClose = async () => {
    try {
      const inputData = {
        id: fiscalYearId,
        name: fiscalYearInfo?.name ?? '',
        fromDate: fiscalYearInfo?.startDate,
        toDate: fiscalYearInfo?.endDate,
        chartofAccountId: fiscalYearInfo?.chartOfAccountId,
        isEffective: false,
        isYearClosing: true
      };

      const prePostingYearClosingResponse = await accountingAxiosInstance.post(
        POST_PREPOSTING_YEAR_CLOSING_API,
        inputData
      );

      const _transactionId =
        prePostingYearClosingResponse?.data?.data?.transactionId ?? 0;

      if (_transactionId > 0) {
        fetchPrePostingTransaction(_transactionId);
      } else {
        toast.error('Invalid transaction number found!');
      }
    } catch (error) {
      toast.error(ErrorResponseHandler(error));
    }
  };

  const handleConfirmYearClose = async () => {
    if (transactionNumbers?.length > 0) {
      // calling voucher transaction post
      try {
        await accountingAxiosInstance.post(PostTransaction, transactionNumbers);
        // update fiscal year data
        try {
          const inputData = {
            id: fiscalYearId,
            name: fiscalYearInfo?.name ?? '',
            fromDate: fiscalYearInfo?.startDate,
            toDate: fiscalYearInfo?.endDate,
            chartofAccountId: fiscalYearInfo?.chartOfAccountId,
            isEffective: false,
            isYearClosing: true
          };

          await accountingAxiosInstance.put(UpdateFiscalYear, inputData);
          refetch();
          fiscalYearRefetch();
          setIsOpenVoucher(false);
          Swal.fire({
            title: 'Successful',
            text: 'Successfully saved data',
            icon: 'success'
          });
        } catch (error) {
          toast.error(ErrorResponseHandler(error));
        }
      } catch (error) {
        toast.error(ErrorResponseHandler(error));
      }
    } else {
      toast.error(INVALID_TRANSACTION_NUMBER_TEXT);
    }
  };

  // table heading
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
    { label: 'General Particular', className: 'w-25', key: 'genParticular' }
  ];

  // table actions
  const handleView = async (item) => {
    fetchPrePostingTransaction(item?.id);
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'view'
    }
  ];

  // side effects
  async function getFiscalYearData(id) {
    const singleFiscalYearResponse = await accountingAxiosInstance.get(
      GetSingleFiscalYear + id
    );

    const { data } = singleFiscalYearResponse?.data ?? {};

    setCalStartDate(new Date(data?.fromDate || null));
    setCalEndDate(new Date(data?.toDate || null));
    setFiscalYearInfo(data);
    setDisableFiscalYearBtn(false);

    if (Object.keys(data)?.length > 0) {
      Object.keys(data).map(() => {
        const _fiscalYearInfo = {
          name: data?.['name'],
          startDate: data?.['fromDate'],
          endDate: data?.['toDate'],
          chartOfAccountId: data?.chartofAccountId
        };

        setFiscalYearInfo(_fiscalYearInfo);
      });
    }
  }

  // useEffect(() => {
  //   if (fiscaldata) {
  //     const _fiscalYearId = fiscaldata?.data?.[0]?.id ?? 0;

  //     if (_fiscalYearId > 0) {
  //       setFiscalYearId(_fiscalYearId);
  //       getFiscalYearData(_fiscalYearId);
  //     } else {
  //       setFiscalYearId(0);
  //       setDisableFiscalYearBtn(true);
  //     }
  //   }
  // }, [fiscaldata, fiscalYearId]);

  useEffect(() => {
    if (fiscaldata) {
      const _fiscalYearId = fiscaldata?.data?.[0]?.id ?? 0;

      if (_fiscalYearId > 0) {
        setFiscalYearId(_fiscalYearId);
      } else {
        setFiscalYearId(0);
        setDisableFiscalYearBtn(true);
      }
    }
  }, [fiscaldata]);

  useEffect(() => {
    if (fiscalYearId > 0) {
      getFiscalYearData(fiscalYearId);
    }
  }, [fiscalYearId]);

  return (
    <Fragment>
      <PageTitle activeMenu={FISCAL_TXT} motherMenu={PPROCESS_TITLE_TXT} />

      <div className="row">
        <div className="ool-lg-12">
          <div className="card">
            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">{FISCAL_TXT}</h4>
            </div>

            <div className="card-body border-1">
              <div className="row">
                {/* fiscal year dropdown */}
                <div className="col-lg-6 col-xl-6">
                  <CommonInputFields
                    label="Financial Year Name"
                    name={'financialYearName'}
                    placeholder={
                      fiscalYearInfo?.name || 'No financial year is available'
                    }
                    required={true}
                    disabled={true}
                    type={'text'}
                    control={control}
                    errors={errors}
                  />
                </div>

                {/* start date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex w-100 align-items-start">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        Start date
                        <span className="text-danger"> *</span>
                      </span>
                    </div>
                    <DatePicker
                      selected={calStartDate}
                      disabled={true}
                      selectsStart
                      startDate={calStartDate}
                      className="form-control input-datepicker cursor-pointer"
                      placeholderText="DD-MM-YYYY"
                      dateFormat={'dd MMM, yyyy'}
                    />
                  </div>
                </div>

                {/* end date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex align-items-start w-100">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        End date
                        <span className="text-danger"> *</span>
                      </span>
                    </div>
                    <DatePicker
                      selected={calEndDate}
                      disabled={true}
                      selectsStart
                      startDate={calEndDate}
                      className="form-control input-datepicker cursor-pointer"
                      placeholderText="DD-MM-YYYY"
                      dateFormat={'dd MMM, yyyy'}
                    />
                  </div>
                </div>

                {/* year closing button */}
                <div className="col-12 text-center mt-3">
                  <button
                    disabled={disableFiscalYearBtn}
                    className="btn btn-secondary"
                    onClick={handleYearClose}>
                    Calculate Year Closing Balance
                  </button>
                </div>

                <div className="col-12 mt-5 border" />

                {/* view review components */}
                {isOpenVoucher && (
                  <Fragment>
                    <div className="col-12 mt-4">
                      <CreateVoucherReviewPost
                        // closebtn={handleCloseForm}
                        voucherInfo={voucherInfo}
                        voucherDetails={voucherDetails}
                        tabKey={'postedTab'}
                      />
                    </div>

                    <div className="col-12 text-center mt-0 pt-0">
                      <button
                        onClick={handleConfirmYearClose}
                        className="btn btn-primary"
                        disabled={isLoading || fiscalLoading}>
                        Confirm Year Close
                      </button>
                    </div>

                    <div className="col-12 mt-5 border" />
                  </Fragment>
                )}

                <div className="col-12 mt-5">
                  <h4>Year Closing Transactions: </h4>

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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default FiscalYearClosing;

