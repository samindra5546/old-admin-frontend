import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import TransactionReportFilter from '../../../components/reports/TransactionFilter/TransactionReportFilter';
import TransactionReportsTable from '../../../components/reports/TransactionReports/TransactionReportsTable';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';
import { useQuery } from '@tanstack/react-query';
import CommonTooltip from '../../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { vfs_fonts } from '../vfs_fonts';
import {
  dateFormatter,
  getCurrentDate
} from '../../../../utilities/dateFormatter';

// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function generateTransactionMasterDetailsReport(data, showInSinglePage) {
  const documentDefinition = {
    pageSize: 'A4',
    defaultStyle: {
      fontSize: 9,
      font: 'poppins'
    },
    styles: {
      title: {
        fontSize: 13,
        bold: true,
        alignment: 'center',
        margin: [2, 8]
      },
      tableData: {
        bold: false
      },
      header: {
        fontSize: 9,
        bold: true,
        alignment: 'center'
      },
      number: {
        alignment: 'right'
      }
    },
    content: [
      data?.map((master) => {
        const titleContent = {
          margin: [0, 20, 0, 10],
          table: {
            widths: ['47%', '53%'],
            body: [
              [
                {
                  text: 'Transaction Master Details Report',
                  style: 'title',
                  colSpan: 2
                },
                {}
              ],
              [
                `Branch Code: ${master?.branchCode}`,
                `Branch Name: ${master?.branchName}`
              ],
              [
                `Transaction No: ${master?.transactionNo}`,
                `Txn Date: ${dateFormatter(master?.transDate)} | Value Date: ${dateFormatter(master?.clearingDate)}`
              ]
            ]
          }
        };

        // calculate table content body
        const transformedData = master?.transactionDetails?.map((item) => ({
          accNo: { text: item?.accountNo, style: 'tableData' },
          accName: { text: item?.chartofAccountAccName, style: 'tableData' },
          drAmount: {
            text: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            style: 'number'
          },
          crAmount: {
            text: item?.drCrAmount < 0 ? -item?.drCrAmount : 0,
            style: 'number'
          },
          accountParticular: item?.accountParticular
        }));

        const tableBody = transformedData?.map((obj) => Object.values(obj));

        const mainContent = {
          table: {
            widths: ['*', '*', 60, 60, '*'],
            headerRows: 1,
            body: [
              [
                { text: 'Account No', style: 'header' },
                { text: 'Account Name', style: 'header' },
                { text: 'Dr.(Tk)', style: 'header' },
                { text: 'Cr.(Tk)', style: 'header' },
                { text: 'Particulars', style: 'header' }
              ],
              ...tableBody,
              [
                { text: 'Total Amount: ', style: 'number', colSpan: 2 },
                {},
                { text: master?.total ?? '', style: 'number' },
                { text: master?.total ?? '', style: 'number' },
                ''
              ]
            ],
            lineWidth: 0.2,
            lineHeight: 0.2
          }
        };

        const footerContent = {
          margin: [0, 10, 0, 0],
          table: {
            widths: ['*', '*', '*'],
            body: [
              [
                {
                  text: `General Particulars: ${master?.genParticular ?? 'N/A'}`,
                  colSpan: 3
                },
                {},
                {}
              ],
              [
                `Posting Status: ${master?.postingStatus ? 'Posted' : 'Unposted'}`,
                `Entry User: ${master?.entryBy}`,
                `Posting User: ${master?.postingBy ?? 'N/A'}`
              ],
              [
                `Print Date: ${dateFormatter(new Date())}`,
                `Entry Date : ${dateFormatter(master?.entryDate)}`,
                `Posting Date : ${dateFormatter(master?.postedDate)}`
              ]
            ]
          },
          pageBreak: showInSinglePage === 'yes' ? 'after' : 'avoid'
        };

        return [titleContent, mainContent, footerContent];
      })
    ],
    footer: function (currentPage, pageCount) {
      return {
        text: 'Page ' + currentPage.toString() + ' of ' + pageCount,
        alignment: 'right',
        margin: [0, 0, 40, 0]
      };
    }
  };

  pdfMake
    .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
    .download(`Transaction Master Details Report`);

  // pdfMake.createPdf(documentDefinition, undefined, undefined, vfs_fonts)
  // .download(`Transaction Master Details Report`);
}

const TransactionReports = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  const [query, setQuery] = useState(
    `PostingStatus=both&FromDate=${getCurrentDate()}&ToDate=${getCurrentDate()}`
  );
  const [showInSinglePage, setShowInSinglePage] = useState('yes');

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  // getting All data
  const {
    isLoading: transactionReportsLoading,
    data: transactionReportsData = {}
  } = useQuery(
    [
      `/api/Report/TransactionSummary?PageNumber=${page}&PageSize=${size}&${query}`,
      query
    ],

    {
      cacheTime: 0,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // get transaction data
  const {
    data,
    isLoading: transactionDataLoading,
    isError,
    error,
    refetch
  } = useGET(`${API.GetTransactionReport}?${query}`);

  return (
    <>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <div className="w-100 d-flex justify-content-between gap-3">
                <h4 className="card-title">Transaction Report</h4>
              </div>
            </div>
            <div className="card-body">
              <TransactionReportFilter setQuery={setQuery} />
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <div className="w-100 d-flex justify-content-between gap-3">
                <h4 className="card-title">Transaction List</h4>
                <div className="d-flex justify-content-between gap-2">
                  <select
                    className="form-select"
                    id="is-all-content-in-single-page"
                    name="is-all-content-in-single-page"
                    onChange={(e) => setShowInSinglePage(e?.target?.value)}
                    value={showInSinglePage}
                    disabled={!data?.data?.length > 0}>
                    <option value={'yes'}>One report per page</option>
                    <option value={'no'}>Multiple report per page</option>
                  </select>

                  {/* {console.log('v: ', showInSinglePage)} */}

                  <CommonTooltip text={'All'}>
                    <button
                      onClick={
                        () =>
                          generateTransactionMasterDetailsReport(
                            data?.data,
                            showInSinglePage
                          )
                        // printPDF(docDef, LEDGER_TXT)
                      }
                      className={`btn btn-success shadow sharp me-1`}
                      disabled={!data?.data?.length > 0}>
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip>
                </div>
              </div>
            </div>
            <div className="card-body">
              {transactionReportsData?.data ? (
                <TransactionReportsTable
                  data={transactionReportsData?.data}
                  dataLoading={transactionReportsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                />
              ) : (
                <div className="alert alert-info" role="alert">
                  <p className="m-0 text-success text-center fs-5">
                    Please filter to view <strong>transaction</strong> data
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionReports;

