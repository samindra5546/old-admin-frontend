import React, { useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import TransactionReportFilter from '../../components/reports/TransactionFilter/TransactionReportFilter';
import TransactionReportsTable from '../../components/reports/TransactionReports/TransactionReportsTable';
import useAccUrlPagination from '../../hooks/useAccUrlPagination';
// import { useQuery } from '@tanstack/react-query';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';

import {
  dateFormatterUTC,
  getCurrentDate,
  getLastWeekDate
} from '../../../utilities/dateFormatter';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import toWords from '../../utils/numberToWordsBD';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

import { postingKeyTypesMap } from '../../utils/constants';
import useExcelDownload from '../../hooks/use-download-excel';
import { SiMicrosoftexcel } from 'react-icons/si';

import pdfMake from 'pdfmake/build/pdfmake';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

function generateTransactionMasterDetailsReport(data, showInSinglePage) {
  function totalDrCrAmountInWords(totalDrCrAmount) {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  const documentDefinition = createDocDef(
    {
      pageOrientation: 'landscape',
      styles: {
        title: {
          fontSize: 14,
          bold: true,
          alignment: 'center',
          margin: [2, 8]
        },
        tableData: {
          bold: false
        },
        // header: {
        //   fontSize: 9,
        //   bold: true,
        //   alignment: 'center'
        // },
        number: {
          alignment: 'right'
        }
      },
      content: [
        data?.map((master, index) => {
          const titleContent = {
            margin: [0, 20],
            table: {
              widths: ['*', '*', '*', '*', '*', '*', '*'],
              body: [
                [
                  {
                    text: 'Transaction Details',
                    style: 'title',
                    colSpan: 7
                  },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Document No: ${master?.documentNumber || ''} `,
                    alignment: 'left',
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Document Date: ${dateFormatterUTC(master?.transDate) || ''} `,
                    alignment: 'right',
                    colSpan: 4
                  },
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Document Type: ${master?.voucherCategoryName || ''} `,
                    alignment: 'left',
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting Status: ${
                      master?.prePostingTrnsactionId > 0
                        ? ' Unposted'
                        : master?.transactionMasterId > 0
                          ? ' Posted'
                          : ''
                    }`,
                    alignment: 'right',
                    colSpan: 4
                  },
                  {},
                  {},
                  {}
                ]
              ]
            },
            layout: {
              hLineColor: function (i, node) {
                return i === 0 || i === node.table.body.length
                  ? 'black'
                  : 'gray';
              },
              vLineColor: function (i, node) {
                return i === 0 || i === node.table.widths.length
                  ? 'black'
                  : 'gray';
              }
            }
          };

          // calculate table content body
          const transformedData =
            master?.moduleWiseTransactionResponseDetailsDto?.map((item) => ({
              postingKey: {
                text: item?.postingKeyName ?? '',
                style: 'tableData'
              },
              accNo: {
                text:
                  postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank'
                    ? item?.bankAccountNo
                    : postingKeyTypesMap?.get(item?.postingKeyType) ===
                        'Customer'
                      ? item?.customerCode
                      : postingKeyTypesMap?.get(item?.postingKeyType) ===
                          'Vendor'
                        ? item?.supplierCode
                        : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                          ? item?.chartOfAccountNo
                          : '',
                style: 'tableData'
              },
              accName: {
                text:
                  postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank'
                    ? item?.bankAccountName
                    : postingKeyTypesMap?.get(item?.postingKeyType) ===
                        'Customer'
                      ? item?.customerName
                      : postingKeyTypesMap?.get(item?.postingKeyType) ===
                          'Vendor'
                        ? item?.supplierName
                        : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                          ? item?.chartofAccountName
                          : '',
                style: 'tableData'
              },
              spgl: {
                text: item?.indicator ? `${item?.indicator}` : '',
                style: 'tableData'
              },
              drAmount: {
                text:
                  item?.drCrAmount > 0 ? amountFormatter(item?.drCrAmount) : 0,
                style: 'number'
              },
              crAmount: {
                text:
                  item?.drCrAmount < 0 ? amountFormatter(-item?.drCrAmount) : 0,
                style: 'number'
              },
              accountParticular: item?.accountParticular
            }));

          const tableBody = transformedData?.map((obj) => Object.values(obj));

          const mainContent = {
            table: {
              widths: ['*', 65, '*', 20, 65, 65, '*'],
              headerRows: 1,
              body: [
                [
                  {
                    text: 'Posting Key',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Number',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Name',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'SPGL',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Dr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Cr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Remarks/Note',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  }
                ],
                ...tableBody,
                [
                  { text: 'Total Amount: ', style: 'number', colSpan: 4 },
                  {},
                  {},
                  {},
                  {
                    text: amountFormatter(master?.total) ?? '',
                    style: 'number'
                  },
                  {
                    text: amountFormatter(master?.total) ?? '',
                    style: 'number'
                  },
                  {}
                ]
              ],
              lineWidth: 0.2,
              lineHeight: 0.2
            },
            layout: {
              hLineColor: 'gray',
              vLineColor: 'gray'
            }
          };

          const footerContent = {
            margin: [0, 20, 0, 0],
            table: {
              widths: ['*', '*', '*', '*', '*', '*'],
              body: [
                [
                  {
                    text: `${totalDrCrAmountInWords(master?.total)}`,
                    colSpan: 6,
                    alignment: 'center',
                    bold: true
                  },
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Narration: ${master?.genParticular ?? ''}`,
                    colSpan: 6
                  },
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Entry User: ${master?.entryBy ?? ''}`,
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting User: ${master?.postingBy ?? ''}`,
                    colSpan: 3
                  },
                  {},
                  {}
                ],
                [
                  {
                    text: `Entry Date: ${master?.entryDate ? dateFormatterUTC(master?.entryDate) : ''}`,
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting Date: ${master?.postedDate ? dateFormatterUTC(master?.postedDate) : ''}`,
                    colSpan: 3
                  },
                  {},
                  {}
                ]
                // [
                //   `Posting Status: ${postingStatus ? 'Posted' : 'Unposted'}`,
                //   `Entry User: ${entryBy}`,
                //   `Posting User: ${postingBy ?? ''}`
                // ],
                // [
                //   `Print Date: ${dateFormatterUTC(new Date())}`,
                //   `Entry Date : ${dateFormatterUTC(entryDate)}`,
                //   `Posting Date : ${dateFormatterUTC(postedDate)}`
                // ]
              ]
            },
            layout: {
              hLineColor: 'gray',
              vLineColor: 'gray'
            },
            pageBreak:
              showInSinglePage === 'yes'
                ? data?.length === index + 1
                  ? 'avoid'
                  : 'after'
                : 'avoid'
          };

          return [titleContent, mainContent, footerContent];
        })
      ]
    },
    `Transaction Report`
  );

  pdfMake
    .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
    .download(`Transaction Master Details Report_${Date.now()}`);

  // pdfMake.createPdf(documentDefinition, undefined, undefined, vfs_fonts)
  // .download(`Transaction Master Details Report`);
}

const TransactionReports = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  const [query, setQuery] = useState(
    `PostingStatus=both&FromDate=${getLastWeekDate()}&ToDate=${getCurrentDate()}&PostingType=both`
    // `PostingStatus=both&FromDate=${getLastWeekDate()}&ToDate=${getCurrentDate()}&PostingType=both&DateFilter=vd`
  );
  const [showInSinglePage, setShowInSinglePage] = useState('yes');
  const [isTransactionReportEnabled, setIsTransactionReportEnabled] =
    useState(true);
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  function mapQueryStringToFormData(queryString) {
    const params = new URLSearchParams(queryString);

    let formData = {
      isPosted: null,
      voucherCategoryIds: [],
      transactionNo: null,
      moduleWiseTransactionId: null,
      financialyearId: null,
      userId: null,
      fromDate: null,
      toDate: null,
      postingStatus: null,
      bookingCode: null,
      referenceCode: null,
      paymentGatewayTrackingId: null,
      dataSource: null
    };

    params.forEach((value, key) => {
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
      } else if (
        key.toLowerCase() === 'isposted' ||
        key.toLowerCase() === 'postingstatus'
      ) {
        formData.isPosted =
          value === 'both' ? null : value.toLowerCase() === 'true';
      } else if (key.toLowerCase() === 'fromdate') {
        formData.fromDate = value;
      } else if (key.toLowerCase() === 'todate') {
        formData.toDate = value;
      } else {
        formData[key] = value;
      }
    });

    return formData;
  }

  const handleExport = () => {
    // console.log(mapQueryStringToFormData(query));
    const fileName = 'Transaction Report';
    downloadExcel(
      API.TransactionReport,
      mapQueryStringToFormData(query),
      fileName
    );
  };

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const handleSetQuery = (newQuery) => {
    setQuery(newQuery);
  };

  const handleSetIsTransactionReportEnabled = (newState) => {
    setIsTransactionReportEnabled(newState);
  };

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  // getting summary table data
  const {
    data: transactionReportsData = {},
    isLoading: transactionReportsLoading,
    isSuccess
  } = useGET(
    `${API.ModuleWiseTransactionReport}?PageNumber=${page}&PageSize=${size}&${query}`
  );

  useEffect(() => {
    rollbackPageByRecords(transactionReportsData?.totalRecords);
  }, [isSuccess]);

  // const {
  //   isLoading: transactionReportsLoading,
  //   data: transactionReportsData = {}
  // } = useQuery(
  //   [
  //     `/api/Report/TransactionSummary?PageNumber=${page}&PageSize=${size}&${query}`,
  //     query
  //   ],

  //   {
  //     cacheTime: 0,
  //     onSuccess: ({ data = {} }) => {
  //       rollbackPageByRecords(data?.totalRecords);
  //     }
  //   }
  // );

  // get transaction data
  const { data, isLoading: transactionDataLoading } = useGET(
    `${API.GetTransactionReport}?${query}`,
    null,
    isTransactionReportEnabled
  );

  useEffect(() => {
    if (isTransactionReportEnabled) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [isTransactionReportEnabled]);

  return (
    <>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">
                    Transaction Report Filters
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <TransactionReportFilter
                    setQuery={handleSetQuery}
                    isEnabled={handleSetIsTransactionReportEnabled}
                  />{' '}
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">Transaction Report</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    <CommonTooltip text={'Excel'}>
                      <button
                        onClick={handleExport}
                        className={`btn btn-info shadow sharp me-1`}
                        disabled={excelLoading}>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip>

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

                    <select
                      className="form-select"
                      style={{ maxWidth: '230px' }}
                      id="is-all-content-in-single-page"
                      name="is-all-content-in-single-page"
                      onChange={(e) => setShowInSinglePage(e?.target?.value)}
                      value={showInSinglePage}
                      disabled={!data?.data?.length > 0}>
                      <option value={'yes'}>One report per page</option>
                      <option value={'no'}>Multiple report per page</option>
                    </select>
                  </div>

                  <div className="card">
                    <TransactionReportsTable
                      data={transactionReportsData?.data}
                      dataLoading={transactionReportsLoading}
                      page={page}
                      setPage={setPage}
                      size={size}
                      setSize={setSize}
                    />
                  </div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionReports;

