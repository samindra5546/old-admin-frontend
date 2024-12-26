import React, { useMemo, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
// import { useLocation } from 'react-router-dom';
// import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
// import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
// import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
// import TableNoDataFound from '../../components/common/TableNoDataFound';
// import TableDataLoader from '../../components/common/TableDataLoader';
import amountFormatter from '../../utils/other-text';
import formatTransaction from './transactionHelper';
import ReportCustomTreeTable from '../../../requisition/pages/ReportCustomTreeTable';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';
import ReportCustomTreeTableV2 from '../../../requisition/pages/ReportCustomTreeTableV2';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

// const { REPORT_TITLE_TXT, TRAILBALANCE_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const TrailBalanceReportPreview = ({ params }) => {
  const [isLoading, setIsLoading] = useState(false);

  // const location = useLocation();
  // const reportRef = useRef();

  // Access search parameters from the location object
  // const searchParams = new URLSearchParams(location.search);
  // const queryParams = {};
  // for (const [key, value] of searchParams.entries()) {
  //   queryParams[key] = value;
  // }

  const queryParams = params;
  const { reportType } = params;
  const { accType } = params;

  const {
    data,
    isLoading: trialBalanceDataLoading
    // isError,
    // error,
    // refetch
  } = useGET(
    reportType === 'details' ? API.GetTrailBalanceDetails : API.GetTrailBalance,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  // const renderRows = (items, level = 0) => {
  //   return (
  //     items?.length > 0 &&
  //     items?.map((item) => {
  //       return (
  //         <React.Fragment key={item.accountNo + Math.random()}>
  //           <tr
  //             style={{
  //               background: `${level === 0 ? '#e1e1e3' : 'none'} `
  //             }}>
  //             <td
  //               style={{
  //                 paddingLeft: `${level * 10}px`,
  //                 margin: '8px'
  //               }}>
  //               <span
  //                 className={`p-2 ${item?.subTrees?.length ? 'fw-bold' : ''}`}>
  //                 {item.accountName} ({item.accountNo})
  //               </span>
  //             </td>
  //             <td
  //               className={`p-2 text-end ${
  //                 item?.subTrees?.length ? 'fw-bold' : ''
  //               }`}>
  //               {item?.parentAccountBalance > 0
  //                 ? amountFormatter(item.parentAccountBalance)
  //                 : 0}
  //             </td>
  //             <td
  //               className={`p-2 text-end ${
  //                 item?.subTrees?.length ? 'fw-bold' : ''
  //               }`}>
  //               {item.parentAccountBalance < 0
  //                 ? amountFormatter(Math.abs(item.parentAccountBalance))
  //                 : 0}
  //             </td>
  //           </tr>
  //           {item.subTrees && renderRows(item.subTrees, level + 1)}
  //         </React.Fragment>
  //       );
  //     })
  //   );
  // };

  const dataArr = data?.data?.chartofAccountTree || [];
  const totalCr = data?.data?.crAmmount || null;
  const totalDr = data?.data?.drAmmount || null;

  const detailDataArr = data?.data?.trialBalanceDetailsTree || [];
  const gtDrAmount = data?.data?.gtDrAmount || null;
  const gtCrAmount = data?.data?.gtCrAmount || null;
  // const gtClosingBalance = data?.data?.gtClosingBalance || null;
  // const gtOpeningBalance = data?.data?.gtOpeningBalance || null;

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        'Dr. Amount':
          obj?.parentAccountBalance >= 0
            ? amountFormatter(obj?.parentAccountBalance)
            : // ? amountFormatter(obj?.parentAccountBalance)
              amountFormatter(0),
        'Cr. Amount':
          obj?.parentAccountBalance < 0
            ? amountFormatter(Math.abs(obj?.parentAccountBalance))
            : // ? amountFormatter(Math.abs(obj?.parentAccountBalance))
              amountFormatter(0)
      };
    };

    const transformDetailProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        'Opening Balance': (() => {
          const { amount } = formatTransaction(
            obj?.accTypeId,
            obj?.openingBalance
          );
          return `${amount}`;
        })(),
        'Total Dr.': amountFormatter(Math.abs(obj?.totalDrAmount)),
        'Total Cr.': amountFormatter(Math.abs(obj?.totalCrAmount)),
        'Closing Balance': (() => {
          const { amount } = formatTransaction(
            obj?.accTypeId,
            obj?.closingBalance
          );
          return `${amount}`;
        })()
      };
    };

    const grantTotalRow = {
      'Account No': '',
      'Account Name': 'Grand Total:',
      'Dr. Amount': amountFormatter(Math.abs(data?.data?.drAmmount)),
      'Cr. Amount': amountFormatter(Math.abs(data?.data?.crAmmount))
    };

    const detailsGrantTotalRow = {
      'Account No': '',
      'Account Name': 'Grand Total:',
      'Opening Balance': amountFormatter(
        Math.abs(data?.data?.gtOpeningBalance)
      ),
      'Total Dr.': amountFormatter(Math.abs(data?.data?.gtDrAmount)),
      'Total Cr.': amountFormatter(Math.abs(data?.data?.gtCrAmount)),
      'Closing Balance': amountFormatter(Math.abs(data?.data?.gtClosingBalance))
    };

    exportToExcel(
      reportType === 'details' ? detailDataArr : dataArr,
      reportType === 'details'
        ? 'Trial Balance Detail Report'
        : 'Trial Balance Report',
      setIsLoading,
      reportType === 'details'
        ? transformDetailProperties
        : transformProperties,
      false,
      reportType === 'details' ? detailsGrantTotalRow : grantTotalRow
    );
  };

  // const filteredBySubGlList = useMemo(
  //   () =>
  //     data?.data?.chartofAccountTree?.reduce((acc, curr) => {
  //       if (curr.isParent === 'C') {
  //         acc.push(curr);
  //       }

  //       if (curr.subTrees && curr.subTrees.length) {
  //         const childArray = curr.subTrees.filter(
  //           (child) => child.isParent === 'C'
  //         );
  //         acc.push(...childArray);
  //       }

  //       return acc;
  //     }, []),
  //   [data?.data?.chartofAccountTree]
  // );

  const tableColumns = [
    {
      text: 'Account Information',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Dr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const detailTableColumns = [
    {
      text: 'Particulars',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Opening Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Total Dr.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Total Cr.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Closing Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  // const tableRows = dataArr?.map(
  //   ({ accountName, accountNo, parentAccountBalance }) => ({
  //     accountInfo: accountName ? `${accountName} (${accountNo})` : '',
  //     drAmount:
  //       parentAccountBalance > 0 ? amountFormatter(parentAccountBalance) : 0,
  //     crAmount:
  //       parentAccountBalance < 0
  //         ? amountFormatter(Math.abs(parentAccountBalance))
  //         : 0
  //   })
  // );

  // const pdfTableDataRows = (items, level) => {
  //   const dataRow = items?.map(
  //     ({
  //       accountName,
  //       accountNo,
  //       parentAccountBalance,
  //       isParent,
  //       subTrees
  //     }) => [
  //       {
  //         text: accountName ? `${accountName} (${accountNo})` : '',
  //         bold: isParent.toUpperCase() === 'P' ? true : false,
  //         alignment: '',
  //         fillColor: level === 0 ? '#e1e1e3' : ''
  //       },
  //       {
  //         text:
  //           parentAccountBalance > 0
  //             ? amountFormatter(parentAccountBalance)
  //             : 0,
  //         bold: isParent.toUpperCase() === 'P' ? true : false,
  //         alignment: 'right',
  //         fillColor: level === 0 ? '#e1e1e3' : ''
  //       },
  //       {
  //         text:
  //           parentAccountBalance < 0
  //             ? amountFormatter(Math.abs(parentAccountBalance))
  //             : 0,
  //         bold: isParent.toUpperCase() === 'P' ? true : false,
  //         alignment: 'right',
  //         fillColor: level === 0 ? '#e1e1e3' : ''
  //       }
  //     ]
  //   );
  //   return dataRow;
  // };

  // if (subTrees?.length > 0) {
  //   pdfTableDataRows(subTrees, level + 1);
  // }

  const pdfTableDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }
    const dataRow = items?.map(
      ({
        accountName,
        accountNo,
        parentAccountBalance,
        isParent,
        subTrees
      }) => {
        const currentRow = [
          {
            text: accountName ? `${accountName} (${accountNo})` : '',
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: '',
            fillColor: level === 0 ? '#e1e1e3' : '',
            margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text:
              parentAccountBalance > 0
                ? amountFormatter(Math.abs(parentAccountBalance))
                : 0,
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text:
              parentAccountBalance < 0
                ? amountFormatter(Math.abs(parentAccountBalance))
                : 0,
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          }
        ];

        // Recursive call if subTrees are present
        const subRows =
          subTrees?.length > 0 ? pdfTableDataRows(subTrees, level + 1) : [];

        // Combine the current row with the results of the recursive call
        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const pdfTableDetailDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({
        accountName,
        accountNo,
        totalDrAmount,
        totalCrAmount,
        closingBalance,
        openingBalance,
        isParent,
        accTypeId,
        subTrees
      }) => {
        const currentRow = [
          {
            text: accountName ? `${accountName} (${accountNo})` : '',
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: '',
            fillColor: level === 0 ? '#e1e1e3' : '',
            margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text: formatOpeningClosingBalance(accTypeId, openingBalance),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalDrAmount)),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalCrAmount)),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: formatOpeningClosingBalance(accTypeId, closingBalance),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          }
        ];

        // Recursive call if subTrees are present
        const subRows =
          subTrees?.length > 0
            ? pdfTableDetailDataRows(subTrees, level + 1)
            : [];

        // Combine the current row with the results of the recursive call
        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const formatOpeningClosingBalance = (type, amt) => {
    const { amount } = formatTransaction(type, amt);
    return amount;
  };

  // console.log(pdfTableDataRows(dataArr, 0));

  const tableBody = [
    tableColumns,
    ...pdfTableDataRows(dataArr, 0),
    [
      { text: `Grand Total`, alignment: 'right', bold: true },
      {
        text: `${amountFormatter(Math.abs(totalDr)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(totalCr)) || ''}`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  const detailTableBody = [
    detailTableColumns,
    ...pdfTableDetailDataRows(detailDataArr, 0),
    [
      { text: `Grand Total`, alignment: 'right', bold: true },
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtOpeningBalance)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(gtDrAmount)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(gtCrAmount)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtClosingBalance)) || ''}`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'Trial Balance Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    pageOrientation: reportType === 'details' ? 'landscape' : 'portrait',
    styles: {
      header: {
        fontSize: 12,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', 85, 85],
          body: [
            [
              {
                text:
                  reportType === 'details'
                    ? 'Trial Balance Details Report'
                    : 'Trial Balance Report',
                colSpan: 3,
                alignment: 'center',
                style: 'header'
              },
              {},
              {}
            ],
            [
              {
                text: `${dateFormatter(queryParams?.fromDate) || ''} To ${dateFormatter(queryParams?.toDate) || ''}`,
                colSpan: 3,
                alignment: 'center'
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
        fontSize: 8,
        table: {
          headerRows: 1,
          widths:
            reportType === 'details' ? ['*', 85, 85, 85, 85] : ['*', 85, 85],
          body: reportType === 'details' ? detailTableBody : tableBody
        },
        layout: {
          hLineColor: 'gray',
          vLineColor: 'gray'
        }
      }
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDFprint = (content) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
    // .download(`${fileName + Date.now()}.pdf`);
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  const expandableColumn = [
    {
      header: '',
      accessorKey: 'accNameNav'
    }
  ];

  const generalColumns = [
    // {
    //   header: 'Account Name',
    //   accessorKey: 'accountName'
    // },
    // {
    //   header: 'Account Number',
    //   accessorKey: 'accountNo'
    // },
    {
      header: 'Account Information',
      accessorKey: 'accountInfo',
      cell: (info) => {
        const { accountName, accountNo } = info.row.original;
        return `${accountName} (${accountNo})`;
      }
    },
    {
      id: 'drAmount',
      accessorKey: 'parentAccountBalance',
      header: () => 'Dr. Amount',
      // enableColumnFilter: true
      // filterFn: filterByColumn
      cell: (info) =>
        info.getValue() > 0 ? amountFormatter(info.getValue()) : 0
    },
    {
      id: 'crAmount',
      accessorKey: 'parentAccountBalance',
      header: () => 'Cr. Amount',
      // filterFn: filterByColumn
      cell: (info) =>
        info.getValue() < 0 ? amountFormatter(Math.abs(info.getValue())) : 0
    }
  ];

  const detailsGeneralColumns = [
    // {
    //   header: 'Account Name',
    //   accessorKey: 'accountName'
    // },
    // {
    //   header: 'Account Number',
    //   accessorKey: 'accountNo'
    // },
    {
      header: 'Particulars',
      accessorKey: 'accountInfo',
      cell: (info) => {
        const { accountName, accountNo } = info.row.original;
        return `${accountName} (${accountNo})`;
      }
    },
    {
      // id: 'drAmount',
      accessorKey: 'openingBalance',
      header: () => 'Opening Balance',
      // enableColumnFilter: true
      // filterFn: filterByColumn
      cell: (info) => {
        // amountFormatter(Math.abs(info.getValue()))
        const { accTypeId, openingBalance } = info.row.original;
        return formatOpeningClosingBalance(accTypeId, openingBalance);
      }
    },
    {
      // id: 'crAmount',
      accessorKey: 'totalDrAmount',
      header: () => 'Total Dr.',
      // filterFn: filterByColumn
      cell: (info) => amountFormatter(Math.abs(info.getValue()))
    },
    {
      // id: 'crAmount',
      accessorKey: 'totalCrAmount',
      header: () => 'Total Cr.',
      // filterFn: filterByColumn
      cell: (info) => amountFormatter(Math.abs(info.getValue()))
    },
    {
      // id: 'crAmount',
      accessorKey: 'closingBalance',
      header: () => 'Closing Balance',
      // filterFn: filterByColumn
      cell: (info) => {
        // amountFormatter(Math.abs(info.getValue()))
        const { accTypeId, closingBalance } = info.row.original;
        return formatOpeningClosingBalance(accTypeId, closingBalance);
      }
    }
  ];

  const columns = useMemo(() => {
    if (accType === 'c') {
      return generalColumns;
    } else return [...expandableColumn, ...generalColumns];
  }, [accType]);

  const detailColumns = useMemo(() => {
    if (accType === 'c') {
      return detailsGeneralColumns;
    } else return [...expandableColumn, ...detailsGeneralColumns];
  }, [accType]);

  const tableData = useMemo(() => dataArr, [dataArr]);
  const detailTableData = useMemo(() => detailDataArr, [detailDataArr]);

  const conditionalProps =
    reportType === 'details'
      ? {
          colSpan: 6,
          summaryText: 'Grand Total',
          columns: detailColumns,
          data: detailTableData,
          gtClosingBalance: '',
          gtOpeningBalance: '',
          // gtClosingBalance: amountFormatter(Math.abs(gtClosingBalance)),
          // gtOpeningBalance: amountFormatter(Math.abs(gtOpeningBalance)),
          gtCrAmount: amountFormatter(Math.abs(gtCrAmount)),
          gtDrAmount: amountFormatter(Math.abs(gtDrAmount)),
          summaryTextColSpan: accType === 'c' ? 1 : 2
        }
      : {
          totalCr: amountFormatter(totalCr),
          totalDr: amountFormatter(totalDr),
          summaryText: 'Grand Total',
          columns,
          data: tableData,
          summaryTextColSpan: accType === 'c' ? 1 : 2
        };

  const detailsGeneralColumns2 = [
    {
      header: '',
      accessorKey: 'accNameNav'
    },
    {
      header: 'Particulars',
      accessorKey: 'accountName',
      cell: (info) => {
        const { accountName, accountNo } = info.row.original;
        return (
          <div
          // style={{
          //   paddingLeft: `${info.row.depth * 1}rem`
          // }}
          >
            {`${accountName} (${accountNo})`}
          </div>
        );
      }
    },
    {
      accessorKey: 'openingBalance',
      header: () => 'Opening Balance',

      cell: (info) => {
        const { accTypeId, openingBalance } = info.row.original;
        return 'Test';
      }
    },
    {
      accessorKey: 'totalDrAmount',
      header: () => 'Total Dr.',
      cell: (info) => amountFormatter(Math.abs(info.getValue()))
    },
    {
      accessorKey: 'totalCrAmount',
      header: () => 'Total Cr.',
      cell: (info) => amountFormatter(Math.abs(info.getValue()))
    },
    {
      accessorKey: 'closingBalance',
      header: () => 'Closing Balance',
      cell: (info) => {
        const { accTypeId, closingBalance } = info.row.original;
        return 'Test';
      }
    }
  ];

  return (
    <div>
      {/* <PageTitle
        activeMenu={TRAILBALANCE_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRAILBALANCE_PREVIEW_TXT}
      /> */}
      {Object.values(queryParams).length > 0 ? (
        <div className="bg-white rounded ">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trail Balance Preview')
                  printPDFprint(docDef, 'Trial Balance Report')
                }
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>
            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trail Balance Preview')
                  printPDF(docDef, 'Trial Balance Report')
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          {/* <div ref={reportRef} className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead className="thead-primary">
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  Trial Balance Report
                </td>
              </tr>
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  {dateFormatter(queryParams?.fromDate)}
                  &emsp; To &emsp;
                  {dateFormatter(queryParams?.toDate)}
                </td>
              </tr>
              <tr>
                <th className="p-2">Account Information</th>
                <th className="p-2 text-end">Dr. Amount</th>
                <th className="p-2 text-end">Cr. Amount</th>
              </tr>
            </thead>

            <tbody>
              {trialBalanceDataLoading && <TableDataLoader />}
              {renderRows(
                queryParams?.accType === 'c'
                  ? filteredBySubGlList
                  : data?.data?.chartofAccountTree,
                queryParams?.accType === 'c' ? 1 : 0
              )}
              {data?.data?.chartofAccountTree &&
                !data?.data?.chartofAccountTree.length && <TableNoDataFound />}
              {!trialBalanceDataLoading && data?.data?.chartofAccountTree && (
                <tr>
                  <td className="text-end fw-bold" colSpan={1}>
                    Grand Total
                  </td>
                  <td className="p-2 text-end fw-bold">
                    {amountFormatter(data?.data?.drAmmount ?? 0)}
                  </td>
                  <td className="p-2 text-end fw-bold">
                    {amountFormatter(data?.data?.crAmmount ?? 0)}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div> */}

          <div className="bg-white rounded px-3 py-4">
            <Table className="table-hover table-responsive">
              <thead className="thead-primary">
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    Trial Balance{reportType === 'details' ? ' Details' : ''}{' '}
                    Report
                  </td>
                </tr>
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    {dateFormatter(queryParams?.fromDate)}
                    &emsp; To &emsp;
                    {dateFormatter(queryParams?.toDate)}
                  </td>
                </tr>
              </thead>
            </Table>

            <ReportCustomTreeTable
              isLoading={trialBalanceDataLoading}
              {...conditionalProps}
              isTree={accType === 'c' ? false : true}
            />

            {/* <ReportCustomTreeTableV2
              data={sampleData}
              columns={detailsGeneralColumns2}
            /> */}
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>trial balance</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default TrailBalanceReportPreview;

const sampleData = [
  {
    accountId: 0,
    accountNo: '10000',
    isParent: 'P',
    accTypeId: 1,
    accountName: 'Assets',
    parentAccountNo: null,
    totalDrAmount: '1424.00',
    totalCrAmount: '-804.00',
    closingBalance: '620.00',
    openingBalance: '0.00',
    level: '1',
    subTrees: [
      {
        accountId: 0,
        accountNo: '11000',
        isParent: 'P',
        accTypeId: 1,
        accountName: 'Current Asset',
        parentAccountNo: '10000',
        totalDrAmount: '1424.00',
        totalCrAmount: '-804.00',
        closingBalance: '620.00',
        openingBalance: '0.00',
        level: '2',
        subTrees: [
          {
            accountId: 0,
            accountNo: '11200',
            isParent: 'P',
            accTypeId: 1,
            accountName: 'Trade and Other Receivables',
            parentAccountNo: '11000',
            totalDrAmount: '1424.00',
            totalCrAmount: '-804.00',
            closingBalance: '620.00',
            openingBalance: '0.00',
            level: '3',
            subTrees: [
              {
                accountId: 0,
                accountNo: '11201',
                isParent: 'P',
                accTypeId: 1,
                accountName: 'Trade Receivables',
                parentAccountNo: '11200',
                totalDrAmount: '801.00',
                totalCrAmount: '-215.00',
                closingBalance: '586.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: [
                  {
                    accountId: 930,
                    accountNo: '11201002',
                    isParent: 'C',
                    accTypeId: 1,
                    accountName: 'Accounts Receivables-Overseas',
                    parentAccountNo: '11201',
                    totalDrAmount: '801.00',
                    totalCrAmount: '-215.00',
                    closingBalance: '586.00',
                    openingBalance: '0.00',
                    level: '5',
                    subTrees: []
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11203',
                isParent: 'P',
                accTypeId: 1,
                accountName: 'Segment & PLB Receivables',
                parentAccountNo: '11200',
                totalDrAmount: '623.00',
                totalCrAmount: '-589.00',
                closingBalance: '34.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: [
                  {
                    accountId: 938,
                    accountNo: '11203001',
                    isParent: 'C',
                    accTypeId: 1,
                    accountName: 'Segment Incentive',
                    parentAccountNo: '11203',
                    totalDrAmount: '600.00',
                    totalCrAmount: '-500.00',
                    closingBalance: '100.00',
                    openingBalance: '0.00',
                    level: '5',
                    subTrees: []
                  },
                  {
                    accountId: 940,
                    accountNo: '11203002',
                    isParent: 'C',
                    accTypeId: 1,
                    accountName: 'PLB Incentive',
                    parentAccountNo: '11203',
                    totalDrAmount: '23.00',
                    totalCrAmount: '-89.00',
                    closingBalance: '-66.00',
                    openingBalance: '0.00',
                    level: '5',
                    subTrees: []
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    accountId: 0,
    accountNo: '20000',
    isParent: 'P',
    accTypeId: 2,
    accountName: 'Liablities',
    parentAccountNo: null,
    totalDrAmount: '467.00',
    totalCrAmount: '-1087.00',
    closingBalance: '620.00',
    openingBalance: '0.00',
    level: '1',
    subTrees: [
      {
        accountId: 0,
        accountNo: '21000',
        isParent: 'P',
        accTypeId: 2,
        accountName: 'Current Liabilities',
        parentAccountNo: '20000',
        totalDrAmount: '467.00',
        totalCrAmount: '-1087.00',
        closingBalance: '620.00',
        openingBalance: '0.00',
        level: '2',
        subTrees: [
          {
            accountId: 0,
            accountNo: '21100',
            isParent: 'P',
            accTypeId: 2,
            accountName: 'Trade and Other Payables',
            parentAccountNo: '21000',
            totalDrAmount: '467.00',
            totalCrAmount: '-1087.00',
            closingBalance: '620.00',
            openingBalance: '0.00',
            level: '3',
            subTrees: [
              {
                accountId: 0,
                accountNo: '21101',
                isParent: 'P',
                accTypeId: 2,
                accountName: 'Trade Payables',
                parentAccountNo: '21100',
                totalDrAmount: '467.00',
                totalCrAmount: '-1087.00',
                closingBalance: '620.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: [
                  {
                    accountId: 1002,
                    accountNo: '21101001',
                    isParent: 'C',
                    accTypeId: 2,
                    accountName: 'Accounts Payables-Local',
                    parentAccountNo: '21101',
                    totalDrAmount: '400.00',
                    totalCrAmount: '-567.00',
                    closingBalance: '167.00',
                    openingBalance: '0.00',
                    level: '5',
                    subTrees: [
                      {
                        accountId: 1002,
                        accountNo: '21101001',
                        isParent: 'C',
                        accTypeId: 2,
                        accountName: 'Accounts Payables-Local level 6',
                        parentAccountNo: '21101',
                        totalDrAmount: '400.00',
                        totalCrAmount: '-567.00',
                        closingBalance: '167.00',
                        openingBalance: '0.00',
                        level: '6'
                      }
                    ]
                  },
                  {
                    accountId: 1006,
                    accountNo: '21101003',
                    isParent: 'C',
                    accTypeId: 2,
                    accountName: 'Advance from Customer',
                    parentAccountNo: '21101',
                    totalDrAmount: '67.00',
                    totalCrAmount: '-520.00',
                    closingBalance: '453.00',
                    openingBalance: '0.00',
                    level: '5',
                    subTrees: []
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    accountId: 0,
    accountNo: '50000',
    isParent: 'P',
    accTypeId: 5,
    accountName: 'Expenses',
    parentAccountNo: null,
    totalDrAmount: '300.00',
    totalCrAmount: '-300.00',
    closingBalance: '0.00',
    openingBalance: '0.00',
    level: '1',
    subTrees: [
      {
        accountId: 0,
        accountNo: '53000',
        isParent: 'P',
        accTypeId: 5,
        accountName: 'General & Administrative Expenses',
        parentAccountNo: '50000',
        totalDrAmount: '200.00',
        totalCrAmount: '-200.00',
        closingBalance: '0.00',
        openingBalance: '0.00',
        level: '2',
        subTrees: [
          {
            accountId: 0,
            accountNo: '53002',
            isParent: 'P',
            accTypeId: 5,
            accountName: 'Office Support Cost',
            parentAccountNo: '53000',
            totalDrAmount: '200.00',
            totalCrAmount: '-200.00',
            closingBalance: '0.00',
            openingBalance: '0.00',
            level: '3',
            subTrees: [
              {
                accountId: 1236,
                accountNo: '53002010',
                isParent: 'C',
                accTypeId: 5,
                accountName: 'Food Bill',
                parentAccountNo: '53002',
                totalDrAmount: '200.00',
                totalCrAmount: '-200.00',
                closingBalance: '0.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: []
              }
            ]
          }
        ]
      },
      {
        accountId: 0,
        accountNo: '54000',
        isParent: 'P',
        accTypeId: 5,
        accountName: 'Finance Cost',
        parentAccountNo: '50000',
        totalDrAmount: '0.00',
        totalCrAmount: '-100.00',
        closingBalance: '0.00',
        openingBalance: '0.00',
        level: '2',
        subTrees: [
          {
            accountId: 0,
            accountNo: '54001',
            isParent: 'P',
            accTypeId: 5,
            accountName: 'Finance Cost',
            parentAccountNo: '54000',
            totalDrAmount: '0.00',
            totalCrAmount: '-100.00',
            closingBalance: '0.00',
            openingBalance: '0.00',
            level: '3',
            subTrees: [
              {
                accountId: 1300,
                accountNo: '54001004',
                isParent: 'C',
                accTypeId: 5,
                accountName: 'Cash Back Expense',
                parentAccountNo: '54001',
                totalDrAmount: '0.00',
                totalCrAmount: '-100.00',
                closingBalance: '0.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: []
              }
            ]
          }
        ]
      },
      {
        accountId: 0,
        accountNo: '55000',
        isParent: 'P',
        accTypeId: 5,
        accountName: 'Depreciation & Amortization',
        parentAccountNo: '50000',
        totalDrAmount: '100.00',
        totalCrAmount: '0.00',
        closingBalance: '0.00',
        openingBalance: '0.00',
        level: '2',
        subTrees: [
          {
            accountId: 0,
            accountNo: '55002',
            isParent: 'P',
            accTypeId: 5,
            accountName: 'Amortization',
            parentAccountNo: '55000',
            totalDrAmount: '100.00',
            totalCrAmount: '0.00',
            closingBalance: '0.00',
            openingBalance: '0.00',
            level: '3',
            subTrees: [
              {
                accountId: 1312,
                accountNo: '55002003',
                isParent: 'C',
                accTypeId: 5,
                accountName: 'Amortization - OTA HR Software System',
                parentAccountNo: '55002',
                totalDrAmount: '100.00',
                totalCrAmount: '0.00',
                closingBalance: '0.00',
                openingBalance: '0.00',
                level: '4',
                subTrees: []
              }
            ]
          }
        ]
      }
    ]
  }
];

