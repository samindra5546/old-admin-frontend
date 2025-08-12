import React, { useRef, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { FaList, FaRegListAlt } from 'react-icons/fa';

import { useLocation, useNavigate } from 'react-router-dom';
// import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../utilities/acc_dateFormatter';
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

import { createDocDef } from '../../utilities/pdfBaseConfiguration';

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
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../utils/commonFunc';
import { postingKeyTypes } from '../../utils/constants';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

// pdfMake.vfs = vfs_fonts;
// // eslint-disable-next-line no-import-assign
// pdfMake.fonts = {
//   poppins: {
//     normal: 'poppinsRegular',
//     bold: 'poppinsBold'
//   }
// };

const { LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

const LedgerReportSummaryPreview = ({ params, specialParams = {} }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reportRef = useRef();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  console.log(locationState);

  const [isLoading, setIsLoading] = useState(false);
  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);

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

  const getCurrentBalance = (entry) => {
    const dr = parseFloat(entry?.totalDrAmount);
    const cr = parseFloat(entry?.totalCrAmount);

    // if (dr !== 0) return dr;
    // if (cr !== 0) return cr;
    // return 0.0;

    return dr + cr;
  };

  const headingsLedgerReports = [
    {
      label: 'Document Date',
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
      label: 'Current Balance',
      className: 'w-auto text-end',
      key: 'runningBalance',
      render: (value, item) => {
        const balance = getCurrentBalance(item);

        const { amount, transactionType } = formatTransaction(
          queryParams?.['accTypeId'],
          balance
        );
        return `${amount} ${transactionType}`;
      }
    },
    {
      label: 'Cumulative Balance',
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

  const titleText = 'General Ledger Summary Report';

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType: currentType, amount: currentAmount } =
        formatTransaction(queryParams?.['accTypeId'], getCurrentBalance(obj));

      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        obj?.runningBalance
      );

      return {
        // 'TXN Date': dateFormatter(obj?.transactionDate),
        // 'Clearing Date': dateFormatter(obj?.valueDate),
        // 'TXN No.': obj?.transNo,
        // 'Account No.': obj?.accountNo,
        'Document Date': obj?.monthName,
        'Dr. Amount': amountFormatter(Math.abs(obj?.totalDrAmount)),
        'Cr. Amount': amountFormatter(Math.abs(obj?.totalCrAmount)),
        'Current Balance': `${currentAmount} ${currentType}`,
        // '': currentType,
        'Cumulative Balance': `${amount} ${transactionType}`
        // Balance: amount,
        // '': transactionType
      };
    };

    const { transactionType: currentTotType, amount: currentTotAmt } =
      formatTransaction(0, totalDr + totalCr);

    const grandTotal = {
      'Document Date': 'Total',
      'Dr. Amount': amountFormatter(totalDr),
      'Cr. Amount': amountFormatter(Math.abs(totalCr)),
      'Current Balance': `${currentTotAmt} ${currentTotType}`
    };

    exportToExcel(
      dataArr,
      titleText,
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
      text: 'Document Date',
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
      text: 'Current Balance',
      bold: true,
      alignment: 'right',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cumulative Balance',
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
      const { transactionType: currentType, amount: currentAmount } =
        formatTransaction(
          queryParams?.['accTypeId'],
          getCurrentBalance({ totalCrAmount, totalDrAmount })
        );

      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        runningBalance
      );

      return {
        monthName: monthName || '',
        drAmount: totalDrAmount > 0 ? amountFormatter(totalDrAmount) : 0,
        crAmount:
          totalCrAmount < 0 ? amountFormatter(Math.abs(totalCrAmount)) : 0,
        currentBalance: currentAmount ? `${currentAmount} ${currentType}` : '',
        runningBalance: amount ? `${amount} ${transactionType}` : ''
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
        text: `${item['currentBalance']}`,
        alignment: 'right'
      },
      {
        text: `${item['runningBalance']}`,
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
        text: amountFormatter(Math.abs(totalCr)),
        alignment: 'right',
        bold: true
      },
      {
        text: `${formatTransaction(0, totalCr + totalDr)?.amount} ${formatTransaction(0, totalCr + totalDr)?.transactionType}`,
        alignment: 'right',
        bold: true
      },
      {}
    ]
  ];

  // console.log(tableBody);

  const docDef = createDocDef({
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', '*', '*', '*', '*', '*'],
          body: [
            [
              {
                text: titleText,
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
          widths: ['*', '*', '*', '*', '*'],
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
    ]
  });

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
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

  const pathMap = new Map([
    [
      1,
      {
        routePath: '/supplier-wise-summary-report',
        dropDownListEndPoint: API.SUPPLIER_DD
      }
    ],
    [
      2,
      {
        routePath: '/customer-wise-summary-report',
        dropDownListEndPoint: API.CUSTOMER_DD
      }
    ]
    // [
    //   3,
    //   {
    //     routePath: '/bank-account-wise-summary-report',
    //     dropDownListEndPoint: API.DROPDOWN_ACCOUNT
    //   }
    // ]
  ]);

  const handleSummaryBtnClick = async (item) => {
    const whoAmI = postingKeyTypes[specialParams?.reconGLFor];

    const response = await accountingAxiosInstance.get(
      `${pathMap.get(whoAmI)?.dropDownListEndPoint}?reconGlId=${specialParams?.reconGlId}`
    );
    const allAccIds = response?.data?.data?.map((item) => item.id) || [];

    const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
      item?.year,
      item?.month - 1
    );
    const indicatorWiseReportFilter = {
      isIgnoreZero: true,
      statementType: specialParams?.statementType,
      coaName: queryParams?.accountName,
      coaNumber: queryParams?.accountNumber,
      accountIds: allAccIds,
      reconGlId: specialParams?.reconGlId,
      reconGLFor: whoAmI,
      fromDate: formatDate(firstDay),
      toDate: formatDate(lastDay),
      pageNumber: 1,
      pageSize: 20
    };

    navigate(pathMap.get(whoAmI)?.routePath, {
      state: {
        allFilters: {
          // dateFilter: queryParams?.dateFilter,
          // isIgnoreZero: queryParams?.isIgnoreZero,
          // isIgnoreClosingYear: queryParams?.isIgnoreClosingYear,

          ...allFilters,
          indicatorWiseReportFilter: indicatorWiseReportFilter,
          glSummaryReportPageFilter: queryParams
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
    });
  };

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
          navigate('/general-ledger-report', {
            // navigate('/ledger-report', {
            state: {
              allFilters: {
                // dateFilter: queryParams?.dateFilter,
                // isIgnoreZero: queryParams?.isIgnoreZero,
                // isIgnoreClosingYear: queryParams?.isIgnoreClosingYear,

                ...allFilters,
                generalLedgerReportFilter: {
                  // ledgerReportPageFilter: {
                  accountNumber: queryParams?.accountNumber,
                  accTypeId: queryParams?.accTypeId,
                  accountName: queryParams?.accountName,

                  chartOfAccountNumber: queryParams?.accountNumber,
                  chartOfAccountName: queryParams?.accountName,
                  chartOfAccountId: queryParams?.chartOfAccountId,

                  fromDate: formatDate(firstDay),
                  toDate: formatDate(lastDay),
                  glType: 'c',

                  filteringAccountType: 4,
                  dateFilter: null,
                  voucherCategoryId: null
                },
                glSummaryReportPageFilter: queryParams
              },
              stepCounter: stepCounter + 1,
              goBackRoute: [...goBackRoute, location.pathname]
            }
          });
        }
      },
      bgColor: 'btn-primary',
      tooltip: 'Ledger',
      isShow: (item) => {
        if (Number(item?.year)) {
          return true;
        }
        return false;
      }
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleSummaryBtnClick,
      bgColor: 'btn-primary',
      tooltip: 'Summary',
      isShow: (item) => !!(specialParams?.isReconGL && Number(item?.year))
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
      totalCr: -totalCr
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
                    {titleText}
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
                  <td className="text-end">
                    <strong>
                      {(() => {
                        const { amount, transactionType } =
                          formatTransaction(0, totalDr + totalCr) || {};
                        return `${amount} ${transactionType}`;
                      })()}
                    </strong>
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

