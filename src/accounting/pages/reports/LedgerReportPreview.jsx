import React, { useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
// import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';

import * as pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';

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

// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const formatter = new Intl.NumberFormat('en-US', {
  style: 'decimal',
  currency: 'BDT'
});

const { REPORT_TITLE_TXT, LEDGER_PREVIEW_TXT, LEDGER_TXT } =
  BREADCRUMB_TEXT.report;

const LedgerReportPreview = () => {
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
    isLoading: ledgerDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetLedgerReports,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const headingsLedgerReports = [
    {
      label: 'TXN Date',
      className: 'w-auto',
      key: 'transactionDate',
      render: (value) => dateFormatter(value)
    },
    {
      label: 'Value Date',
      className: 'w-auto',
      key: 'valueDate',
      render: (value) => dateFormatter(value)
    },
    {
      label: 'TXN No',
      className: 'w-auto text-end',
      key: 'transNo'
    },
    {
      label: 'Account No',
      className: 'w-auto text-end',
      key: 'accountNo'
    },
    { label: 'Account Name', className: 'w-auto', key: 'accName' },
    {
      label: 'Dr Amount',
      className: 'w-auto',
      key: 'transactionAmount',
      render: (value) => (value > 0 ? value : 0)
    },
    {
      label: 'Cr Amount',
      className: 'w-auto',
      key: 'transactionAmount',
      render: (value) => (value < 0 ? Math.abs(value) : 0)
    },
    { label: 'Balance', className: 'w-auto', key: 'runningBalance' }
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'TXN Date': dateFormatter(obj?.transactionDate),
        'Value Date': dateFormatter(obj?.valueDate),
        'TXN No.': obj?.transNo,
        'Account No.': obj?.accountNo,
        'Account Name': obj?.accName,
        'Dr. Amount':
          obj?.transactionAmount > 0
            ? formatter.format(obj?.transactionAmount)
            : 0,
        'Cr. Amount':
          obj?.transactionAmount < 0
            ? formatter.format(Math.abs(obj?.transactionAmount))
            : 0,
        Balance: obj?.runningBalance
      };
    };
    exportToExcel(
      data?.data,
      'Ledger Report',
      setIsLoading,
      transformProperties
    );
  };

  const tableColumns = [
    {
      text: 'TNX Date',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Value Date',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'TNX No',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Account No',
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
    }
  ];

  const dataArr = data?.data || [];

  const tableRows = dataArr?.map(
    ({
      transNo,
      transactionDate,
      valueDate,
      accountNo,
      accName,
      transactionAmount,
      runningBalance
    }) => ({
      transactionDate: dateFormatter(transactionDate) || '',
      valueDate: dateFormatter(valueDate) || '',
      transNo: transNo || '',
      accountNo: accountNo || '',
      accName: accName || '',
      drAmount: transactionAmount > 0 ? transactionAmount : 0,
      crAmount: transactionAmount < 0 ? Math.abs(transactionAmount) : 0,
      runningBalance: runningBalance || ''
    })
  );

  // console.log(tableRows.map((item) => Object.values(item)));

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => Object.values(item))
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    pageOrientation: 'landscape',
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
          widths: [70, 70, '*', '*', '*', 60, 60, 60],
          body: [
            [
              {
                text: 'Subsidiary Ledger Wise Details Ledger Report',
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
                text: `Branch Code: ${data?.data[0]?.branchCode || ''}`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `Account No: ${queryParams?.['accountNumber'] || ''}`,
                alignment: 'center',
                colSpan: 3
              },
              {},
              {},
              {
                text: `Previous Amount: ${data?.data[0]?.previousAmount || ''}`,
                alignment: 'right',
                colSpan: 3
              },
              {},
              {}
            ],
            [
              {
                text: `Branch Name: ${data?.data[0]?.branchName || ''}`,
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
                text: `Date Range: ${queryParams?.fromDate || ''}-${queryParams?.toDate || ''}`,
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
          widths: [70, 70, '*', 'auto', '*', 60, 60, 60],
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
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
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
                  Subsidiary Ledger Wise Details Ledger Report
                </td>
              </tr>

              <tr className="  ">
                <td className="p-2  text-start">
                  Branch Code: {data?.data[0]?.branchCode}
                </td>
                <td className="p-2  text-center ml-2">
                  Account No: {queryParams?.['accountNumber']}{' '}
                </td>
                <td className="p-2  text-end">
                  {' '}
                  Previous Amount:{' '}
                  {data?.data[0]?.previousAmount
                    ? Math.abs(data?.data[0]?.previousAmount)
                    : 0}
                </td>
              </tr>

              <tr className=" ">
                <td className="p-2  text-start">
                  Branch Name: {data?.data[0]?.branchName}
                </td>
                <td className="p-2  text-center">
                  Account Name: {queryParams?.['accountName'] || ''}
                </td>
                <td className="p-2 text-end ">
                  Date Range: {queryParams?.fromDate}-{queryParams?.toDate}
                </td>
              </tr>
            </thead>
          </Table>
          {data?.data?.length > 0 && (
            <div>
              <CommonTable
                isLoading={ledgerDataLoading}
                headings={headingsLedgerReports}
                data={data?.data}
                page={0}
                disablePagination={true}
                size={0}></CommonTable>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LedgerReportPreview;

