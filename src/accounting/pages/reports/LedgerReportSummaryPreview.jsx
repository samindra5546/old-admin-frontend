import React, { useRef, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { FaList } from 'react-icons/fa';

import { useNavigate } from 'react-router-dom';
// import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
// import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import amountFormatter from '../../utils/other-text';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';

import formatTransaction from './transactionHelper';
import formatDate from '../../utils/formatDate';
// import { render } from 'nprogress';

//pdfMake
//importing pdfmake to generate our PDF file
// import pdfMake from 'pdfmake/build/pdfmake';
//importing the fonts whichever present inside vfs_fonts file
// import pdfFonts from 'pdfmake/build/vfs_fonts';
//importing custom fonts
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;

// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';

pdfMake.vfs = vfs_fonts;
// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const { REPORT_TITLE_TXT, LEDGER_PREVIEW_TXT, LEDGER_SUM_TXT } =
  BREADCRUMB_TEXT.report;

const LedgerReportSummaryPreview = ({ params, financialReportPageFilter }) => {
  const [isLoading, setIsLoading] = useState(false);

  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);

  const navigate = useNavigate();
  const reportRef = useRef();

  // Access search parameters from the location object
  // const searchParams = new URLSearchParams(location.search);
  // const queryParams = {};
  // for (const [key, value] of searchParams.entries()) {
  //   queryParams[key] = value;
  // }

  const queryParams = params;

  const {
    data,
    isLoading: ledgerDataLoading
    // isError,
    // error,
    // refetch
  } = useGET(
    API.GetLedgerReportSummary,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const dataArr =
    data?.data?.length > 0
      ? [
          ...[
            // {
            //   transNo: '',
            //   transactionDate: '',
            //   valueDate: '',
            //   accountNo: '',
            //   accName: 'Forwarded Balance',
            //   branchCode: '',
            //   branchName: '',
            //   previousAmount: '',
            //   transactionAmount: '',
            //   runningBalance: data?.data[0]?.previousAmount
            //   // ? Math.abs(data?.data[0]?.previousAmount)
            //   // : 0
            // }
            {
              previousAmount: '',
              year: '',
              month: '',
              monthName: 'Opening Balance',
              totalDrAmount: '',
              totalCrAmount: '',
              runningBalance: data?.data[0]?.previousAmount
            }
          ],
          ...data?.data
        ]
      : [];

  // console.log(dataArr[0]?.branchCode );

  const headingsLedgerReports = [
    {
      label: 'Particular',
      className: 'w-auto',
      key: 'monthName'
    },

    {
      label: 'Dr Amount',
      className: 'w-auto text-end',
      key: 'totalDrAmount',
      render: (value) => (value > 0 ? amountFormatter(value) : 0)
    },
    {
      label: 'Cr Amount',
      className: 'w-auto text-end',
      key: 'totalCrAmount',
      render: (value) => (value < 0 ? amountFormatter(Math.abs(value)) : 0)
    },
    {
      label: 'Balance',
      className: 'w-auto text-end',
      key: 'runningBalance',
      render: (value) => {
        const { amount, transactionType } = formatTransaction(
          queryParams?.['accTypeId'],
          value
        );
        return `${amount} ${transactionType}`;
      }
      // render: (value) => amountFormatter(value)
    }
    // {
    //   label: 'TNX Type',
    //   className: 'w-auto text-center',
    //   key: 'accTypeId',
    //   render: (value, row) => {
    //     const { transactionType } = formatTransaction(
    //       queryParams?.['accTypeId'],
    //       row?.runningBalance
    //     );
    //     return transactionType;
    //   }
    // }
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        obj?.runningBalance
      );
      return {
        // 'TXN Date': dateFormatter(obj?.transactionDate),
        // 'Clearing Date': dateFormatter(obj?.valueDate),
        // 'TXN No.': obj?.transNo,
        // 'Account No.': obj?.accountNo,
        Particular: obj?.monthName,
        'Dr. Amount': obj?.totalDrAmount,
        'Cr. Amount': obj?.totalCrAmount,
        Balance: obj?.runningBalance,
        // Balance: amount,
        '': transactionType
      };
    };

    const grandTotal = {
      Particular: 'Total',
      'Dr. Amount': amountFormatter(totalDr),
      'Cr. Amount': amountFormatter(totalCr)
    };

    exportToExcel(
      dataArr,
      'General Ledger Summary Report',
      setIsLoading,
      transformProperties,
      true,
      grandTotal
    );
  };

  const tableColumns = [
    // {
    //   text: 'TNX Date',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    // {
    //   text: 'Clearing Date',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    // {
    //   text: 'TNX No',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    // {
    //   text: 'Account No',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    {
      text: 'Particular',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Dr Amount',
      bold: true,
      alignment: 'right',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr Amount',
      bold: true,
      alignment: 'right',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Balance',
      bold: true,
      alignment: 'right',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
    // {
    //   text: 'TNX Type',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // }
  ];

  // {
  //   previousAmount: '',
  //   year: '',
  //   month: '',
  //   monthName: 'Opening Balance',
  //   totalDrAmount: '',
  //   totalCrAmount: '',
  //   runningBalance: data?.data[0]?.previousAmount
  // }

  const tableRows = dataArr?.map(
    ({ monthName, runningBalance, totalCrAmount, totalDrAmount }) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        runningBalance
      );
      return {
        monthName: monthName || '',
        drAmount: totalDrAmount > 0 ? amountFormatter(totalDrAmount) : 0,
        crAmount:
          totalCrAmount < 0 ? amountFormatter(Math.abs(totalCrAmount)) : 0,
        runningBalance: amount || '',
        transactionType
      };
    }
  );

  // console.log(tableRows);

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => [
      {
        text: item['monthName'],
        alignment: ''
      },
      {
        text: item['drAmount'],
        alignment: 'right'
      },
      {
        text: item['crAmount'],
        alignment: 'right'
      },
      {
        text: `${item['runningBalance']} ${item['transactionType']}`,
        alignment: 'right'
      }
    ]),
    [
      {
        text: 'Total',
        alignment: '',
        bold: true
      },
      {
        text: amountFormatter(totalDr),
        alignment: 'right',
        bold: true
      },
      {
        text: amountFormatter(totalCr),
        alignment: 'right',
        bold: true
      },
      {}
    ]
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'General Ledger Summary Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    pageOrientation: 'portrait',
    styles: {
      header: {
        fontSize: 14,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', '*', '*', '*', '*', '*'],
          body: [
            [
              {
                text: 'General Ledger Summary Report',
                colSpan: 8,
                alignment: 'center',
                style: 'header'
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Account No: ${queryParams?.['accountNumber'] || ''}`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `Account Name: ${queryParams?.['accountName'] || ''}`,
                alignment: 'center',
                colSpan: 3
              },
              {},
              {},
              {
                text: `Date Range: ${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`,
                alignment: 'right',
                colSpan: 3
              },
              {},
              {}
            ]
          ]
        },
        layout: {
          hLineColor: function (i, node) {
            return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          },
          vLineColor: function (i, node) {
            return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          }
        }
      },
      { text: '.', color: '#fff' },
      {
        // layout: 'lightHorizontalLines', // optional
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: ['*', '*', '*', '*'],
          body: tableBody
        },
        layout: {
          // hLineWidth: function (i, node) {
          //   return i === 0 || i === node.table.body.length ? 2 : 1;
          // },
          // vLineWidth: function (i, node) {
          //   return i === 0 || i === node.table.widths.length ? 2 : 1;
          // },
          // hLineColor: function (i, node) {
          //   return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          // },
          // vLineColor: function (i, node) {
          //   return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          // },
          hLineColor: 'gray',
          vLineColor: 'gray'
          // hLineStyle: function (i, node) { return {dash: { length: 10, space: 4 }}; },
          // vLineStyle: function (i, node) { return {dash: { length: 10, space: 4 }}; },
          // paddingLeft: function(i, node) { return 4; },
          // paddingRight: function(i, node) { return 4; },
          // paddingTop: function(i, node) { return 2; },
          // paddingBottom: function(i, node) { return 2; },
          // fillColor: function (rowIndex, node, columnIndex) { return null; }
        }
      }
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  const getFirstAndLastDayOfMonth = (year, month) => {
    let firstDay = new Date(year, month, 1);
    let lastDay = new Date(year, month + 1, 0);

    const fromDate = queryParams?.fromDate
      ? new Date(queryParams.fromDate)
      : null;
    const toDate = queryParams?.toDate ? new Date(queryParams.toDate) : null;

    if (fromDate && firstDay < fromDate) firstDay = fromDate;
    if (toDate && lastDay > toDate) lastDay = toDate;

    return { firstDay, lastDay };
  };

  // // Usage
  // const year = 2024;
  // const month = 4; // May (month index starts from 0)
  // const { firstDay, lastDay } = getFirstAndLastDayOfMonth(year, month);

  // console.log(`First day: ${firstDay.toDateString()}`); // Output: "First day: Wed May 01 2024"
  // console.log(`Last day: ${lastDay.toDateString()}`); // Output: "Last day: Fri May 31 2024"

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />, // Edit icon
      handler: (item) => {
        // console.log({ ...item });
        const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
          item?.year,
          item?.month - 1
        );
        if (item?.monthName !== 'Opening Balance') {
          navigate('/ledger-report', {
            state: {
              filtering: {
                dateFilter: queryParams?.dateFilter,
                // isIgnoreZero: queryParams?.isIgnoreZero,
                // isIgnoreClosingYear: queryParams?.isIgnoreClosingYear,

                accountNumber: queryParams?.accountNumber,
                accTypeId: queryParams?.accTypeId,
                accountName: queryParams?.accountName,
                chartOfAccountId: queryParams?.chartOfAccountId,

                fromDate: formatDate(firstDay),
                toDate: formatDate(lastDay),
                glType: 'c'
              },
              summaryPageFilter: queryParams,
              financialReportPageFilter
            }
          });
        }
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: (item) => {
        if (Number(item?.year)) {
          return true;
        }
        return false;
      }
    }
  ];

  const calculateTotals = (data) => {
    let totalDr = 0;
    let totalCr = 0;

    data?.forEach((transaction) => {
      totalDr += Math.abs(Number(transaction.totalDrAmount) ?? 0);
      totalCr += Math.abs(Number(transaction.totalCrAmount) ?? 0);
    });

    return {
      totalDr,
      totalCr // Adding '-' to totalCr
    };
  };

  useEffect(() => {
    const { totalDr, totalCr } = calculateTotals(data?.data);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  }, [data]);

  return (
    <div>
      {/* <PageTitle
        activeMenu={LEDGER_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_PREVIEW_TXT}
      /> */}

      {Object.values(queryParams).length > 0 ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() => printPDFprint(docDef, LEDGER_SUM_TXT)}
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, LEDGER_SUM_TXT)
                  printPDF(docDef, LEDGER_SUM_TXT)
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div ref={reportRef} className="bg-white rounded px-3 py-4">
            <Table className=" table-hover table-responsive">
              <thead className="thead-white "></thead>
              <thead>
                <tr className="fs-4 fw-bold text-center">
                  <td colSpan={6} className="text-center">
                    General Ledger Summary Report
                  </td>
                </tr>

                {/* <tr className="  ">
                  <td className="p-2  text-start">
                    Branch Code: {dataArr[1]?.branchCode}
                  </td>
                  <td className="p-2  text-center ml-2">
                    Branch Name: {dataArr[1]?.branchName}
                  </td>
                  <td className="p-2  text-end"></td>
                </tr> */}

                <tr className=" ">
                  <td className="p-2  text-start">
                    Account No: {queryParams?.['accountNumber']}{' '}
                  </td>
                  <td className="p-2  text-center">
                    Account Name: {queryParams?.['accountName'] || ''}
                  </td>
                  <td className="p-2 text-end ">
                    Date Range:{' '}
                    {`${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`}
                  </td>
                </tr>
              </thead>
            </Table>

            {/* {dataArr?.length > 0 && (
  <div> */}
            <CommonTable
              isLoading={ledgerDataLoading}
              headings={headingsLedgerReports}
              data={dataArr}
              page={0}
              disablePagination={true}
              checkPermission={true}
              size={0}
              actionIcons={actionIcons}
              isActionSticky>
              {dataArr?.length > 0 && (
                <tr>
                  <td colSpan={2} className="text-end">
                    <strong>Total</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(totalDr)}</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(Math.abs(totalCr))}</strong>
                  </td>
                </tr>
              )}
            </CommonTable>

            {/* </div>
)} */}
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>GL summary</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default LedgerReportSummaryPreview;

