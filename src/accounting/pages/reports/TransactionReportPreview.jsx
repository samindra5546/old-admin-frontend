import React, { Fragment, useCallback, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import TableDataLoader from '../../components/common/TableDataLoader';

const formatter = new Intl.NumberFormat('en-US', {
  style: 'decimal',
  currency: 'BDT'
});

const { REPORT_TITLE_TXT, TRANSACTION_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const TransactionReportPreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const {
    data,
    isLoading: transactionDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetTransactionReport,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const totalReportCount = Object.keys(data?.data ?? {})?.length ?? 0;

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.chartofAccountAccName,
        'Dr. Amount':
          obj?.drCrAmount > 0
            ? formatter.format(obj?.drCrAmount)
            : formatter.format(0),
        'Cr. Amount':
          obj?.drCrAmount < 0
            ? formatter.format(Math.abs(obj?.drCrAmount))
            : formatter.format(0),
        'Account Particular': obj?.accountParticular,
        'Branch Name': obj?.branchName,
        'Branch Code': obj?.branchCode,
        'Transaction No.': obj?.transactionNo,
        'Transaction Date': dateFormatter(obj?.transDate),
        'Value Date': dateFormatter(obj?.clearingDate)
      };
    };
    exportToExcel(
      data?.data,
      'Transaction Report',
      setIsLoading,
      transformProperties,
      true
    );
  };
  const headingsVoucherDetails = [
    { label: 'Account No', className: 'w-25', key: 'accountNo' },
    { label: 'Account Name', className: 'w-25', key: 'chartofAccountAccName' },
    {
      label: 'Dr. Amount',
      className: 'w-25 text-end',
      key: 'drCrAmount',
      render: (value) => (value > 0 ? value : 0)
    },
    {
      label: 'Cr. Amount',
      className: 'w-25 text-end',
      key: 'drCrAmount',
      render: (value) => (value < 0 ? Math.abs(value) : 0)
    },
    { label: 'Particulars', className: 'w-25', key: 'accountParticular' }
  ];

  const totalDrCrAmount = useCallback((data) => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;
    data?.map((item) => {
      if (!item?.drCrAmount) {
        return;
      }
      totalDrAmount += item?.drCrAmount > 0 ? item?.drCrAmount : 0;
      totalCrAmount += item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0;
    });

    return {
      totalDrAmount,
      totalCrAmount
    };
  }, []);
  return (
    <div>
      <PageTitle
        activeMenu={TRANSACTION_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded">
        <div className="d-flex justify-content-between gap-2 mb-2 me-3 align-items-center">
          <span className="px-3 h6">Total Report: {totalReportCount}</span>

          <div
            id="info-action"
            className="d-flex justify-content-end gap-2 mb-2">
            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  exportPdfAndSaveAsync(reportRef, 'Transaction Report')
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || transactionDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || transactionDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>
        </div>

        <div ref={reportRef} className="bg-white rounded px-3 py-4">
          {transactionDataLoading && (
            <Table className=" table-hover table-responsive">
              <thead className="thead-white "></thead>
              <thead>
                <tr className="fs-4 fw-bold text-center">
                  <td colSpan={3} className="text-center">
                    Transaction Report
                  </td>
                </tr>
                <tr className="fs-4 fw-bold text-center">
                  <td colSpan={3} className="text-center">
                    {dateFormatter(queryParams?.fromDate)}
                    &emsp; To &emsp;
                    {dateFormatter(queryParams?.toDate)}
                  </td>
                </tr>
              </thead>

              <tbody>
                <TableDataLoader />
              </tbody>
            </Table>
          )}

          {(!transactionDataLoading &&
            (data?.data?.length > 0)) &&

            <Fragment>
              <Table className={`table-hover table-responsive`}>
                <thead className="thead-white "></thead>
                <thead>
                  <tr className="fs-4 fw-bold text-center">
                    <td colSpan={3} className="text-center">
                      Transaction Report
                    </td>
                  </tr>
                  <tr className="fs-4 fw-bold text-center">
                    <td colSpan={3} className="text-center">
                      {dateFormatter(queryParams?.fromDate)}
                      &emsp; To &emsp;
                      {dateFormatter(queryParams?.toDate)}
                    </td>
                  </tr>
                </thead>
              </Table>

              {data?.data?.map((voucher, index) => {
              const { totalDrAmount, totalCrAmount } = totalDrCrAmount(
                voucher?.transactionDetails
              );

                return (
                  <div
                    key={index}
                    className={`
                      ${queryParams?.pageWiseVoucher ? 'afterClass' : ''} border border-2 mb-5
                      `
                    }>
                    <Table className={`table-hover table-responsive`}>
                      <thead className="thead-white "></thead>
                      <thead>
                        <tr>
                          <td className="p-2">
                            Branch Code : {voucher?.branchCode}
                          </td>
                          <td className="p-2 text-end">
                            Branch Name : {voucher?.branchName}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2">
                            Transaction No. : {voucher?.transactionNo}
                          </td>
                          <td className="p-2  text-end">
                            TXN Date : {' ' + dateFormatter(voucher?.transDate)}{' '}
                            &emsp; Value Date :
                            {' ' + dateFormatter(voucher?.clearingDate)}
                          </td>
                        </tr>
                      </thead>
                    </Table>

                    <CommonTable
                      isLoading={transactionDataLoading}
                      headings={headingsVoucherDetails}
                      data={voucher?.transactionDetails}
                      page={0}
                      disablePagination={true}
                      size={0}>
                      <tr>
                        <td colSpan="2"></td>
                        <td className="text-end">Total Amount :</td>
                        <td className="text-end">{totalDrAmount}</td>
                        <td className="text-end">{totalCrAmount}</td>
                      </tr>
                    </CommonTable>

                    <Table className="table-hover table-responsive border-0 mb-0">
                      <thead className="thead-white "></thead>
                      <thead>
                        <tr>
                          <td colSpan={3}>
                            General Particulars :{' '}
                            {voucher?.genParticular ?? 'N/A'}
                          </td>
                        </tr>
                        
                        <tr>
                          <td className="p-2">
                            Posting Status :{' '}
                            {voucher?.postingStatus ? 'Posted' : 'Unposted'}
                          </td>
                          <td className="p-2 text-center">
                            Entry User: {voucher?.entryBy}
                          </td>
                          <td className="p-2 text-end">
                            Posting User: {voucher?.postingBy ?? 'N/A'}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2"></td>
                          <td className="p-2 text-center">
                            Entry Date : {dateFormatter(voucher?.entryDate)}
                          </td>
                          <td className="p-2 text-end">
                            Posting Date : {dateFormatter(voucher?.postedDate)}
                          </td>
                        </tr>
                      </thead>
                    </Table>
                  </div>
                );
            }

            )}
            </Fragment>
          }

          {(!transactionDataLoading && !(data?.data?.length > 0)) &&
            (
              <Table className=" table-hover table-responsive">
                <thead className="thead-white "></thead>
                <thead>
                  <tr className="fs-4 fw-bold text-center">
                    <td colSpan={3} className="text-center">
                      Transaction Report
                    </td>
                  </tr>

                  <tr className="fs-4 fw-bold text-center">
                    <td colSpan={3} className="text-center">
                      {dateFormatter(queryParams?.fromDate)}
                      &emsp; To &emsp;
                      {dateFormatter(queryParams?.toDate)}
                    </td>
                  </tr>
                </thead>

                <tbody>
                  <TableNoDataFound />
                </tbody>
              </Table>
            )
          }
        </div>
      </div>
    </div>
  );
};

export default TransactionReportPreview;
