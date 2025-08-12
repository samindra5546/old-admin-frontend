import React, { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { API } from '../../api/endpoints';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useUserContext } from '../../../context/UserProvider';
import useAccessPermission from '../../hooks/useAccessPermission';
import useGET from '../../hooks/use-get.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonInputFields from '../../components/common/CommonInputFields';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { postingKeyTypes } from '../../utils/constants';
import { ErrorResponseHandler } from '../../utils/error-handler';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

// api endpoints
const {
  GetReopenFinancialYear,
  // GetSingleFiscalYear,
  CALC_YEAR_REOPEN,
  GetModuleWiseTransaction,
  CONF_YEAR_REOPEN,
  DELETE_TNX_REV_ENTRY
  // ModuleWiseTransactionReport
} = API;

const { PROCESS_TITLE_TXT, FISCAL_TXT_REOPEN } = BREADCRUMB_TEXT.process;

function FiscalYearReopen() {
  const { userData } = useUserContext();
  const { control, setValue } = useForm();

  const {
    hasViewPermission,
    hasPermission: hasPermissionPrePostingForYearClosing
  } = useAccessPermission(AccountingComponentCode.PrePostingForYearClosing);

  const [isOpenVoucher, setIsOpenVoucher] = useState(false);
  const [apiResponse, setApiResponse] = useState({});
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [fiscalYearId, setFiscalYearId] = useState(0);
  const [transactionID, setTransactionID] = useState(0);
  const [fiscalYearInfo, setFiscalYearInfo] = useState({});

  const [disableFiscalYearBtn, setDisableFiscalYearBtn] = useState(true);
  const [yearClosingMessage, setYearClosingMessage] = useState('');
  const [voucherInfo, setVoucherInfo] = useState({
    transNo: '',
    transDate: '',
    clearingDate: '',
    prePostingTransactionId: '',
    voucherCategory: ''
  });

  // get first active fiscal year
  const {
    data: fiscalYearData,
    isLoading,
    refetch: fiscalYearRefetch
  } = useGET(GetReopenFinancialYear);

  const checkForConfirmation = async ({
    title = 'Are you sure!',
    msg = 'You want to proceed? This action is irreversible and cannot be undone. Please confirm to continue.',
    isWarning = false,
    confirmButtonText = 'Yes, proceed'
  } = {}) => {
    const result = await Swal.fire({
      title: title,
      text: msg,
      icon: isWarning ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: confirmButtonText,
      reverseButtons: true
    });
    return result.isConfirmed;
  };

  // to get voucher info posting data
  const fetchPrePostingTransaction = async (transactionId) => {
    try {
      const txnResponse = await accountingAxiosInstance.get(
        `${GetModuleWiseTransaction}/` + transactionId
      );
      // console.log('all data', txnResponse?.data?.data);

      setApiResponse(txnResponse?.data?.data);
      const _voucherInfoDetails =
        txnResponse?.data?.data?.moduleWiseTransactionDetails?.map((item) => ({
          ...item,
          accNo:
            item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo],
          accName:
            item[
              accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName
            ],
          drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
          crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
        }));

      const _voucherInfo = {
        entryUser: txnResponse?.data?.data?.entryBy,
        entryDate: txnResponse?.data?.data?.entryDate,
        postingUser: txnResponse?.data?.data?.postingBy,
        postingDate: txnResponse?.data?.data?.postedDate,
        voucherType: txnResponse?.data?.data?.voucherCategory,
        transNo: txnResponse?.data?.data?.documentNumber,
        transDate: txnResponse?.data?.data?.transDate,
        clearingDate: txnResponse?.data?.data?.clearingDate,
        voucherCategory: txnResponse?.data?.data?.voucherCategoryName,
        prePostingTransactionId:
          txnResponse?.data?.data?.prePostingTrnsactionId,
        transactionMasterId: txnResponse?.data?.data?.transactionMasterId,
        genParticular: txnResponse?.data?.data?.genParticular,
        totalDrCrAmount: txnResponse?.data?.data?.total
      };

      setVoucherInfo(_voucherInfo);
      setVoucherDetails(_voucherInfoDetails);
      // setTransactionNumbers(_transactionNumber);

      if (Object.keys(txnResponse?.data?.data).length > 0) {
        setIsOpenVoucher(true);
      } else {
        setIsOpenVoucher(false);
      }
    } catch (error) {
      toast.error(ErrorResponseHandler(error));
      setIsOpenVoucher(false);
    }
  };

  const handleYearOpen = async () => {
    const confirmation = await checkForConfirmation();
    if (confirmation) {
      try {
        const prePostingYearClosingResponse =
          await accountingAxiosInstance.post(CALC_YEAR_REOPEN, {
            financialYearId: fiscalYearData?.data?.id,
            transactionId: fiscalYearData?.data?.moduleWiseTransactionId
          });

        const _transactionId =
          prePostingYearClosingResponse?.data?.data?.moduleWiseTransactionId ??
          0;

        if (_transactionId > 0) {
          await fetchPrePostingTransaction(_transactionId);
          setTransactionID(_transactionId);
          setYearClosingMessage(
            prePostingYearClosingResponse?.data?.message ?? ''
          );
        } else {
          const noTransactionConfirmation = await checkForConfirmation({
            title: 'No Transaction!',
            msg: `${prePostingYearClosingResponse?.data?.message ?? ''}`,
            isWarning: true,
            confirmButtonText: 'Continue'
          });

          if (noTransactionConfirmation) {
            const resp = await handleConfirmYearOpen();
            Swal.fire({
              title: 'Successful!',
              text: `Financial Year : ${resp?.data?.data?.name} opening successfully.`,
              icon: 'success'
            });
          }
        }
      } catch (error) {
        Swal.fire({
          text: ErrorResponseHandler(error),
          icon: 'error'
        });
      }
    }
  };

  const handleConfirmYearOpen = async () => {
    const confirmation = await checkForConfirmation({
      title: 'Fiscal Year Re-Opening!',
      confirmButtonText: 'Reopen Fiscal Year'
    });
    if (confirmation) {
      try {
        const resp = await accountingAxiosInstance.post(CONF_YEAR_REOPEN, {
          financialYearId: fiscalYearId,
          transactionId: transactionID
        });
        Swal.fire({
          title: 'Successful!',
          text: `Financial Year : ${fiscalYearInfo?.name} re-opened successfully.`,
          icon: 'success'
        });
        fiscalYearRefetch();
        setIsOpenVoucher(false);
        setYearClosingMessage('');
        setTransactionID(0);
        return resp;
      } catch (error) {
        Swal.fire({
          text: ErrorResponseHandler(error),
          icon: 'error'
        });
      }
    }
  };

  const handleCancelCalculation = async () => {
    // const confirmation = await checkForConfirmation({
    //   title: 'Fiscal Year Closing!',
    //   confirmButtonText: 'Close Fiscal Year'
    // });
    // if (confirmation) {
    try {
      await accountingAxiosInstance.post(DELETE_TNX_REV_ENTRY, {
        financialYearId: fiscalYearId,
        transactionId: transactionID,
        priodicalProcessType: PeriodicalProcess.Reopen
      });

      notifySuccess('Operation Successful');
      fiscalYearRefetch();
      setIsOpenVoucher(false);
      setYearClosingMessage('');
      setTransactionID(0);
    } catch (error) {
      Swal.fire({
        text: ErrorResponseHandler(error),
        icon: 'error'
      });
    }
    // }
  };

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

  useEffect(() => {
    setDisableFiscalYearBtn(fiscalYearData?.data?.isProcessCompleted);
    setFiscalYearId(fiscalYearData?.data?.id);
    setFiscalYearInfo({
      id: fiscalYearData?.data?.id,
      name: fiscalYearData?.data?.name,
      fromDate: fiscalYearData?.data?.fromDate,
      toDate: fiscalYearData?.data?.toDate,
      chartofAccountId: fiscalYearData?.data?.chartofAccountId,
      isEffective: fiscalYearData?.data?.isEffective,
      isYearClosing: fiscalYearData?.data?.isProcessCompleted
    });

    setValue('financialYearName', fiscalYearData?.data?.name);
    setValue('fromDate', fiscalYearData?.data?.fromDate);
    setValue('toDate', fiscalYearData?.data?.toDate);

    if (fiscalYearData?.data?.isProcessCompleted)
      fetchPrePostingTransaction(fiscalYearData?.data?.moduleWiseTransactionId);
  }, [fiscalYearData]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={FISCAL_TXT_REOPEN}
        motherMenu={PROCESS_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">{FISCAL_TXT_REOPEN}</h4>
            </div>

            <div className="card-body border-1">
              <div className="row">
                <div className="col-lg-6 col-xl-6">
                  <CommonInputFields
                    label="Financial Year Name"
                    name={'financialYearName'}
                    type={'text'}
                    control={control}
                    floatingLabel
                    disabled
                  />
                </div>

                <div className="col-lg-6 col-xl-3">
                  <CommonInputFields
                    label="Start Date"
                    name={'fromDate'}
                    type={'datePicker'}
                    control={control}
                    floatingLabel
                    readOnly
                  />
                </div>

                <div className="col-lg-6 col-xl-3">
                  <CommonInputFields
                    label="End Date"
                    name={'toDate'}
                    type={'datePicker'}
                    control={control}
                    floatingLabel
                    readOnly
                  />
                </div>

                {/* year closing button */}
                {hasPermissionPrePostingForYearClosing && (
                  <div className="col-12 text-center mt-3">
                    <button
                      disabled={disableFiscalYearBtn}
                      className="btn btn-secondary"
                      onClick={handleYearOpen}>
                      Calculate Year Reopen Balance
                    </button>
                  </div>
                )}

                <div className="col-12 mt-5 border" />

                {yearClosingMessage && (
                  <>
                    <div className="p-3 mt-5 col-12">
                      <p
                        style={{
                          border: '1px solid var(--primary)',
                          borderRadius: '.625rem'
                        }}
                        className="p-3 text-center fs-4 text-danger">
                        {yearClosingMessage}
                      </p>
                    </div>
                  </>
                )}

                {isOpenVoucher && (
                  <Fragment>
                    <div className="col-12 mt-4">
                      <ViewPostedUnPostedInvoiceDetails
                        cModuleWiseTransactionDetails={
                          apiResponse?.moduleWiseTransactionDetails
                        }
                        voucherInfo={voucherInfo}
                        voucherDetails={voucherDetails}
                        refetch={() => null}
                        tabKey={null}
                        createById={apiResponse?.createdBy}
                        userData={userData}
                        attachmentFiles={apiResponse?.voucherAttachments}
                        closebtn={() => null}
                      />
                    </div>

                    <div className="d-flex gap-3 col-12 text-center mt-4 pt-0 justify-content-end">
                      <button
                        onClick={handleCancelCalculation}
                        className="btn btn-danger"
                        disabled={isLoading}>
                        Cancel Calculation
                      </button>

                      <button
                        onClick={handleConfirmYearOpen}
                        className="btn btn-primary"
                        disabled={isLoading}>
                        Confirm Year Open
                      </button>
                    </div>
                  </Fragment>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

const PeriodicalProcess = {
  YearEnd: 1,
  Reopen: 2
};

export default FiscalYearReopen;

