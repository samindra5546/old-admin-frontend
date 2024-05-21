import React, { useCallback, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import TableDataLoader from '../../components/common/TableDataLoader';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';

import * as pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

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

const { REPORT_TITLE_TXT, FINANCE_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const FinancialReportPreview = () => {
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
    isLoading: financialDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    queryParams?.reportType === 'BS'
      ? API.GetBalanceSheetReport
      : API.GetIncomeStatementReport,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const transactionDate = formatDatewithMonth(
    data?.data?.chartofAccountTree[0]?.transactionDate
  );
  const lastYearDate = formatDatewithMonth(
    data?.data?.chartofAccountTree[0]?.lastYearDate
  );

  const renderRows = (items, level = 0) => {
    return (
      items?.length > 0 &&
      items?.map((item) => {
        return (
          <React.Fragment key={item.accountNo}>
            <tr
              style={{
                background: `${level === 0 ? '#e1e1e3' : 'none'} `
              }}>
              <td
                style={{
                  paddingLeft: `${level * 10}px`,
                  margin: '8px'
                }}>
                <span
                  className={`p-2 ${
                    item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                  }`}>
                  {item.accountName} ({item.accountNo})
                </span>
              </td>

              {/* parent ammount */}
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item?.parentAccountBalance > 0
                  ? formatter.format(item?.parentAccountBalance)
                  : `(${formatter.format(
                      Math.abs(item?.parentAccountBalance)
                    )})`}
              </td>

              {/* pre-parent ammount */}
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item?.preParentAccountBalance > 0
                  ? formatter.format(item?.preParentAccountBalance)
                  : `(${formatter.format(
                      Math.abs(item?.preParentAccountBalance)
                    )})`}
              </td>
            </tr>
            {item.trailBalanceTrees &&
              renderRows(item.trailBalanceTrees, level + 1)}
          </React.Fragment>
        );
      })
    );
  };

  // const filteredByParentGlList = useMemo(
  //   () =>
  //     data?.data?.chartofAccountTree?.filter(
  //       (item) =>
  //         item.isParent !== "C" &&
  //         (!item.trailBalanceTrees ||
  //           item.trailBalanceTrees.length === 0 ||
  //           item.trailBalanceTrees.every(
  //             (subItem) => subItem.isParent !== "C",
  //           )),
  //     ),
  //   [data?.data?.chartofAccountTree],
  // );

  const filteredByParentGlList = useCallback((arr) => {
    return (
      arr?.length > 0 &&
      arr?.filter((item) => {
        if (item.isParent !== 'C') {
          if (item.trailBalanceTrees && item.trailBalanceTrees.length > 0) {
            item.trailBalanceTrees = filteredByParentGlList(
              item.trailBalanceTrees
            );
          }
          return true;
        }
        return false;
      })
    );
  }, []);

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        'This Year':
          obj?.parentAccountBalance > 0
            ? formatter.format(obj?.parentAccountBalance)
            : `(${formatter.format(Math.abs(obj?.parentAccountBalance))})`,
        'Last Year':
          obj?.preParentAccountBalance > 0
            ? formatter.format(obj?.preParentAccountBalance)
            : `(${formatter.format(Math.abs(obj?.preParentAccountBalance))})`
      };
    };
    exportToExcel(
      data?.data?.chartofAccountTree,
      'Financial Report',
      setIsLoading,
      transformProperties
    );
  };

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
      text: `Amount(${transactionDate})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: `Amount(${lastYearDate})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const dataArr = data?.data?.chartofAccountTree || [];

  const tableRows = dataArr
    ?.filter((item) => item?.isParent.toUpperCase() !== 'C')
    ?.map(
      ({
        accountName,
        accountNo,
        parentAccountBalance,
        preParentAccountBalance
      }) => ({
        accountInfo: accountName ? `${accountName} (${accountNo})` : '',
        pAmount:
          parentAccountBalance > 0
            ? formatter.format(parentAccountBalance)
            : `(${formatter.format(Math.abs(parentAccountBalance))})`,
        preAmount:
          preParentAccountBalance > 0
            ? formatter.format(preParentAccountBalance)
            : `(${formatter.format(Math.abs(preParentAccountBalance))})`
      })
    );

  // console.log(tableRows.map((item) => Object.values(item)));

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => Object.values(item)),
    [
      {
        text: `${
          queryParams?.reportType === 'BS'
            ? 'Equity :'
            : data?.data?.difference > 0
              ? 'Net Profit :'
              : 'Net Loss :'
        }`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${
          data?.data?.presentDifference > 0
            ? formatter.format(data?.data?.presentDifference ?? 0)
            : `(${formatter.format(
                Math.abs(data?.data?.presentDifference ?? 0)
              )})`
        }`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${
          data?.data?.pastDifference > 0
            ? formatter.format(data?.data?.pastDifference ?? 0)
            : `(${formatter.format(Math.abs(data?.data?.pastDifference) ?? 0)})`
        }`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    styles: {
      header: {
        fontSize: 14,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 10,
        table: {
          widths: ['*', 70, 70],
          body: [
            [
              {
                text: `${
                  (queryParams?.reportType === 'BS'
                    ? 'Statement of Financial Position As on '
                    : 'Statement of Profit or Loss and Other Comprehensive Income for the period ended ') +
                  transactionDate
                }`,
                colSpan: 3,
                alignment: 'center',
                style: 'header'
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
        fontSize: 10,
        table: {
          headerRows: 1,
          widths: ['*', 70, 70],
          body: tableBody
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

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <div>
      <PageTitle
        activeMenu={FINANCE_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={FINANCE_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded ">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() =>
                // exportPdfAndSaveAsync(reportRef, 'Financial Report')
                printPDF(docDef, 'Financial Report')
              }
              className={`btn btn-success shadow sharp me-1`}
              disabled={isLoading || financialDataLoading}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || financialDataLoading}>
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip>
        </div>
        <div ref={reportRef} className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead className="thead-primary">
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  {(queryParams?.reportType === 'BS'
                    ? 'Statement of Financial Position As on '
                    : 'Statement of Profit or Loss and Other Comprehensive Income for the period ended ') +
                    transactionDate}
                </td>
              </tr>
              {/* <tr className="fs-4 fw-bold text-center">
              <td colSpan={3} className="text-center">
                {dateFormatter(queryParams?.fromDate)}
                &emsp; To &emsp;
                {dateFormatter(queryParams?.toDate)}
              </td>
            </tr> */}
              <tr>
                <th className="p-2">Account Information</th>
                {/* <th className=""></th> */}
                <th className="p-2 text-end">Amount ({transactionDate})</th>
                <th className="p-2 text-end">Amount ({lastYearDate})</th>
              </tr>
            </thead>

            <tbody>
              {financialDataLoading && <TableDataLoader />}
              {!financialDataLoading &&
                renderRows(
                  filteredByParentGlList(data?.data?.chartofAccountTree)
                )}
              {data?.data?.chartofAccountTree &&
                !data?.data?.chartofAccountTree.length && <TableNoDataFound />}

              {!financialDataLoading && data?.data?.chartofAccountTree && (
                <tr>
                  <td className="text-end fw-bold" colSpan={1}>
                    {queryParams?.reportType === 'BS'
                      ? 'Equity :'
                      : data?.data?.difference > 0
                        ? 'Net Profit :'
                        : 'Net Loss :'}
                  </td>
                  <td colSpan={1} className="p-2 text-end fw-bold">
                    {data?.data?.presentDifference > 0
                      ? formatter.format(data?.data?.presentDifference ?? 0)
                      : `(${formatter.format(
                          Math.abs(data?.data?.presentDifference ?? 0)
                        )})`}
                  </td>
                  <td colSpan={2} className="p-2 text-end fw-bold">
                    {data?.data?.pastDifference > 0
                      ? formatter.format(data?.data?.pastDifference ?? 0)
                      : `(${formatter.format(
                          Math.abs(data?.data?.pastDifference) ?? 0
                        )})`}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default FinancialReportPreview;

