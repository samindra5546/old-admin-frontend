import React, { useRef, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { FaList } from 'react-icons/fa';
// import { useLocation } from 'react-router-dom';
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

import General from './Details/General';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../utils/commonFunc';

const { LEDGER_TXT } = BREADCRUMB_TEXT.report;

const LedgerReportPreview = ({ params = {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  // const location = useLocation();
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
    // refetch,
    // isSuccess
  } = useGET(
    API.GetLedgerReports,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const dataArr =
    data?.data?.length > 0
      ? [
          // ...[
          //   {
          //     transNo: '',
          //     transactionDate: '',
          //     valueDate: '',
          //     accountNo: '',
          //     accName: 'Forwarded Balance',
          //     branchCode: '',
          //     branchName: '',
          //     previousAmount: '',
          //     transactionAmount: '',
          //     runningBalance: data?.data[0]?.previousAmount
          //     // ? Math.abs(data?.data[0]?.previousAmount)
          //     // : 0
          //   }
          // ],
          ...data?.data
        ]
      : [];

  // console.log(dataArr[0]?.branchCode );

  const calculateTotals = (data) => {
    let totalDr = 0;
    let totalCr = 0;

    data?.forEach((transaction) => {
      const amt = Number(transaction.transactionAmount) ?? 0;
      if (amt > 0) {
        totalDr += amt;
      } else if (amt < 0) {
        totalCr += amt * -1;
      }
    });

    return {
      totalDr,
      totalCr: -totalCr // Adding '-' to totalCr
    };
  };

  useEffect(() => {
    const { totalDr, totalCr } = calculateTotals(data?.data);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  }, [data]);

  const headingsLedgerReports = [
    {
      label: 'Document Date',
      className: 'w-auto',
      key: 'transactionDate',
      render: (value) => dateFormatter(value)
    },
    // {
    //   label: 'Clearing Date',
    //   className: 'w-auto',
    //   key: 'valueDate',
    //   render: (value) => dateFormatter(value)
    // },
    {
      label: 'Document No',
      className: 'w-auto',
      key: 'transNo'
    },
    // {
    //   label: 'Account No',
    //   className: 'w-auto',
    //   key: 'accountNo'
    // },
    // { label: 'Account Name', className: 'w-auto', key: 'accName' },
    {
      label: 'Document Type',
      className: 'w-auto',
      key: 'docTypeName'
    },
    {
      label: 'Dr Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
      render: (value) => (value > 0 ? amountFormatter(value) : 0)
    },
    {
      label: 'Cr Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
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
    },
    {
      label: 'Currency',
      className: 'w-auto',
      key: 'currency'
    },
    {
      label: 'Narration',
      className: 'w-auto',
      key: 'narration'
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

  const titleText = 'General Ledger Details Report';

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        obj?.runningBalance
      );
      return {
        'Document Date': dateFormatter(obj?.transactionDate)
          ? dateFormatter(obj?.transactionDate)
          : '',
        // 'Clearing Date': dateFormatter(obj?.valueDate)
        //   ? dateFormatter(obj?.valueDate)
        //   : '',
        'Document No.': obj?.transNo,
        'Document Type': obj?.docTypeName,
        // 'Account No.': obj?.accountNo,
        // 'Account Name': obj?.accName,
        'Dr. Amount':
          obj?.transactionAmount > 0
            ? amountFormatter(obj?.transactionAmount)
            : // ? amountFormatter(obj?.transactionAmount)
              0,
        'Cr. Amount':
          obj?.transactionAmount < 0
            ? amountFormatter(Math.abs(obj?.transactionAmount))
            : // ? amountFormatter(Math.abs(obj?.transactionAmount))
              0,
        Balance: amountFormatter(obj?.runningBalance),
        // Balance: amount,
        '': transactionType,
        Currency: obj?.currency,
        Narration: obj?.narration
      };
    };

    const grandTotal = {
      'Document Date': '',
      // 'Clearing Date': '',
      'Document No.': '',
      'Document Type': 'Total',
      // 'Account No.': '',
      // 'Account Name': 'Total',
      'Dr. Amount': amountFormatter(Math.abs(totalDr)),
      'Cr. Amount': amountFormatter(Math.abs(totalCr)),
      Currency: '',
      Narration: ''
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
    {
      text: 'Document Date',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    // {
    //   text: 'Clearing Date',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    {
      text: 'Document No',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Document Type',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    // {
    //   text: 'Account No',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    // {
    //   text: 'Account Name',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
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
    },
    {
      text: 'Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Currency',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Narration',
      bold: true,
      alignment: 'center',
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

  const tableRows = dataArr?.map(
    ({
      transNo,
      transactionDate,
      // valueDate,
      // accountNo,
      // accName,
      transactionAmount,
      runningBalance,
      docTypeName = '',
      narration = '',
      currency = ''
      // accTypeId
    }) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        runningBalance
      );
      return {
        transactionDate: dateFormatter(transactionDate) || '',
        // valueDate: dateFormatter(valueDate) || '',
        transNo: transNo || '',
        // accountNo: accountNo || '',
        docTypeName: docTypeName || '',
        narration: narration || '',
        currency: currency || '',
        // accName: accName || '',
        drAmount:
          transactionAmount > 0 ? amountFormatter(transactionAmount) : 0,
        crAmount:
          transactionAmount < 0
            ? amountFormatter(Math.abs(transactionAmount))
            : 0,
        runningBalance: amount || '',
        // runningBalance: amountFormatter(Math.abs(runningBalance)) || '',
        transactionType
      };
    }
  );

  // console.log(tableRows);

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => [
      {
        text: item['transactionDate'],
        alignment: ''
      },
      // {
      //   text: item['valueDate'],
      //   alignment: ''
      // },
      {
        text: item['transNo'],
        alignment: ''
      },

      {
        text: item['docTypeName'],
        alignment: ''
      },
      // {
      //   text: item['accountNo'],
      //   alignment: ''
      // },
      // {
      //   text: item['accName'],
      //   alignment: ''
      // },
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
      },
      {
        text: item['currency'],
        alignment: ''
      },
      {
        text: item['narration'],
        alignment: ''
      }
      // {
      //   text: item['transactionType'],
      //   alignment: 'center'
      // }
    ]),
    [
      {},
      {},
      {
        text: 'Total',
        alignment: 'right',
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
      {},
      {},
      {}
    ]
  ];

  // console.log(tableBody);

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: [70, 70, '*', '*', '*', 60, 60, 60],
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
              // [
              //   {
              //     text: `Branch Code: ${dataArr[1]?.branchCode || ''}`,
              //     alignment: 'left',
              //     colSpan: 2
              //   },
              //   {},
              //   {
              //     text: `Branch Name: ${dataArr[1]?.branchName || ''}`,
              //     alignment: 'center',
              //     colSpan: 3
              //   },
              //   {},
              //   {},
              //   {
              //     text: `Previous Amount: ${dataArr[0]?.previousAmount || ''}`,
              //     alignment: 'right',
              //     colSpan: 3,
              //     color: '#fff'
              //   },
              //   {},
              //   {}
              // ],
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
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          // layout: 'lightHorizontalLines', // optional
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [55, 55, '*', 70, 70, 70, 55, '*'],
            // heights: [20, 50, 70],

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
    },
    titleText
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />, // Edit icon
      handler: (item) => {
        // console.log({ ...item, ...queryParams });
        setTransactionId(item?.moduleWiseTransactionId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: (item) => {
        if (Number(item?.transactionId)) {
          return true;
        }
        return false;
      }
    }
  ];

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
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trial Balance Preview')
                  printPDFprint(docDef, LEDGER_TXT)
                }
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, LEDGER_TXT)
                  printPDF(docDef, LEDGER_TXT)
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
                  </td>{' '}
                </tr> */}
                {/* <td className="p-2  text-end">
                    Previous Amount:{' '}
                    {dataArr[0]?.previousAmount
                      ? Math.abs(dataArr[0]?.previousAmount)
                      : 0}
                  </td> */}

                <tr className=" ">
                  <td className="p-2 text-start">
                    Account No: {queryParams?.['accountNumber']}
                  </td>
                  <td className="p-2 text-center">
                    Account Name: {queryParams?.['accountName'] || ''}
                  </td>
                  <td className="p-2 text-end">
                    Date Range:{' '}
                    {`${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`}
                  </td>
                </tr>
              </thead>
            </Table>

            <CommonTable
              isLoading={ledgerDataLoading}
              headings={headingsLedgerReports}
              data={dataArr}
              page={0}
              disablePagination={true}
              size={0}
              checkPermission={true}
              actionIcons={actionIcons}
              isActionSticky>
              {dataArr?.length > 0 && (
                <tr>
                  <td colSpan={4} className="text-end">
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
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>GL</strong> data
          </p>
        </div>
      )}
      {!!transactionId && (
        <General
          show={show}
          handleClose={handleClose}
          id={transactionId}
          status={'both'}
        />
      )}
    </div>
  );
};

export default LedgerReportPreview;

