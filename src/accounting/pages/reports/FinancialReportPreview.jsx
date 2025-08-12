import React, { useCallback, useRef, useState, useMemo } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useNavigate, useLocation } from 'react-router-dom';

import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
// import TableDataLoader from '../../components/common/TableDataLoader';
// import TableNoDataFound from '../../components/common/TableNoDataFound';
import useGET from '../../hooks/use-get.hook';
import { exportToExcel } from '../../utils/exportToExcel';
import amountFormatter from '../../utils/other-text';

import ReportCustomTreeTable from '../../../requisition/pages/ReportCustomTreeTable';
import formatTransaction from './transactionHelper';
import { FaList } from 'react-icons/fa';
import formatDate from '../../utils/formatDate';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../utils/commonFunc';
import { gl_summary_report_path } from '../../utilities/pathName';
import { formatDateWithMonth } from '../../utilities/acc_dateFormatter';

// const { REPORT_TITLE_TXT, FINANCE_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const FinancialReportPreview = ({ params = {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  console.log(locationState);

  // const reportRef = useRef();
  const queryParams = params;
  // for (const [key, value] of searchParams.entries()) {
  //   queryParams[key] = value;
  // }

  const {
    data,
    isLoading: financialDataLoading
    // isError,
    // error,
    // refetch
  } = useGET(
    queryParams?.reportType === 'BS'
      ? API.GetBalanceSheetReport
      : API.GetIncomeStatementReport,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const formatRange = (fromDate, toDate) => {
    if (fromDate && toDate) {
      return `${formatDateWithMonth(fromDate)} to ${formatDateWithMonth(toDate)}`;
    } else if (fromDate) {
      return `As on ${formatDateWithMonth(fromDate)}`;
    } else if (toDate) {
      return `As on ${formatDateWithMonth(toDate)}`;
    }
    return '';
  };

  const currentYearDateRange = formatRange(
    queryParams?.currentFromDate,
    queryParams?.currentToDate
  );
  const previousYearDateRange = formatRange(
    queryParams?.previousFromDate,
    queryParams?.previousToDate
  );

  // const currentYearDateRange = `${formatDateWithMonth(queryParams?.currentFromDate)} to ${formatDateWithMonth(queryParams?.currentToDate)}`;
  // const previousYearDateRange = `${formatDateWithMonth(queryParams?.previousFromDate)} to ${formatDateWithMonth(queryParams?.previousToDate)}`;

  // const transactionDate = formatDateWithMonth(
  //   data?.data?.chartofAccountTree[0]?.transactionDate
  // );

  // const lastYearDate = formatDateWithMonth(
  //   data?.data?.chartofAccountTree[0]?.lastYearDate
  // );

  const renderRows = (items, level = 0) => {
    return (
      items?.length > 0 &&
      items?.map((item, ind) => {
        return (
          <React.Fragment key={item.accountNo + ind}>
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
                  className={`p-2 ${item?.subTrees?.length ? 'fw-bold' : ''}`}>
                  {item.accountName} ({item.accountNo})
                </span>
              </td>

              {/* parent amount */}
              <td
                className={`p-2 text-end ${
                  item?.subTrees?.length ? 'fw-bold' : ''
                }`}>
                {/* {item?.parentAccountBalance > 0
                  ? amountFormatter(item?.parentAccountBalance)
                  : `(${amountFormatter(
                      Math.abs(item?.parentAccountBalance)
                    )})`} */}

                {(() => {
                  const { amount, transactionType } = formatTransaction(
                    item.accTypeId,
                    item?.parentAccountBalance
                  );
                  return `${amount} - ${transactionType}`;
                })()}
              </td>

              {/* pre-parent amount */}
              <td
                className={`p-2 text-end ${
                  item?.subTrees?.length ? 'fw-bold' : ''
                }`}>
                {/* {item?.preParentAccountBalance > 0
                  ? amountFormatter(item?.preParentAccountBalance)
                  : `(${amountFormatter(
                      Math.abs(item?.preParentAccountBalance)
                    )})`} */}

                {(() => {
                  const { amount, transactionType } = formatTransaction(
                    item.accTypeId,
                    item?.preParentAccountBalance
                  );
                  return `${amount} - ${transactionType}`;
                })()}
              </td>
            </tr>
            {item.subTrees && renderRows(item.subTrees, level + 1)}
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
  //         (!item.subTrees ||
  //           item.subTrees.length === 0 ||
  //           item.subTrees.every(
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
          if (item.subTrees && item.subTrees.length > 0) {
            item.subTrees = filteredByParentGlList(item.subTrees);
          }
          return true;
        }
        return false;
      })
    );
  }, []);

  const titleText = 'Financial Report';

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        [`Amount ${currentYearDateRange}`]:
          // obj?.parentAccountBalance,

          // obj?.parentAccountBalance > 0
          //   ? amountFormatter(obj?.parentAccountBalance)
          //   : `(${amountFormatter(Math.abs(obj?.parentAccountBalance))})`,

          (() => {
            const { amount, transactionType } = formatTransaction(
              obj?.accTypeId,
              obj?.parentAccountBalance
            );
            return `${amount} ${transactionType}`;
          })(),
        [`Amount ${previousYearDateRange}`]:
          // obj?.preParentAccountBalance

          // obj?.preParentAccountBalance > 0
          //   ? amountFormatter(obj?.preParentAccountBalance)
          //   : `(${amountFormatter(Math.abs(obj?.preParentAccountBalance))})`

          (() => {
            const { amount, transactionType } = formatTransaction(
              obj?.accTypeId,
              obj?.preParentAccountBalance
            );
            return `${amount} ${transactionType}`;
          })()
      };
    };

    const grantTotalRow = {
      'Account No': '',
      'Account Name': 'Net Profit / Loss :',
      [`Amount ${currentYearDateRange}`]:
        data?.data?.presentDifference >= 0
          ? amountFormatter(data?.data?.presentDifference ?? 0)
          : `(${amountFormatter(
              Math.abs(data?.data?.presentDifference ?? 0)
            )})`,
      [`Amount ${previousYearDateRange}`]:
        data?.data?.pastDifference >= 0
          ? amountFormatter(data?.data?.pastDifference ?? 0)
          : `(${amountFormatter(Math.abs(data?.data?.pastDifference) ?? 0)})`
    };

    exportToExcel(
      data?.data?.chartofAccountTree,
      titleText,
      setIsLoading,
      transformProperties,
      false,
      queryParams?.reportType === 'IS' ? grantTotalRow : null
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
      text: `Amount(${currentYearDateRange})`,
      // text: `Amount(${transactionDate})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      // text: `Amount(${lastYearDate})`,
      text: `Amount(${previousYearDateRange})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const dataArr = data?.data?.chartofAccountTree || [];

  // const tableRows = dataArr
  //   ?.filter((item) => item?.isParent.toUpperCase() !== 'C')
  //   ?.map(
  //     ({
  //       accountName,
  //       accountNo,
  //       parentAccountBalance,
  //       preParentAccountBalance
  //     }) => ({
  //       accountInfo: accountName ? `${accountName} (${accountNo})` : '',
  //       pAmount:
  //         parentAccountBalance > 0
  //           ? amountFormatter(parentAccountBalance)
  //           : `(${amountFormatter(Math.abs(parentAccountBalance))})`,
  //       preAmount:
  //         preParentAccountBalance > 0
  //           ? amountFormatter(preParentAccountBalance)
  //           : `(${amountFormatter(Math.abs(preParentAccountBalance))})`
  //     })
  //   );

  // console.log(tableRows.map((item) => Object.values(item)));

  const pdfTableDataRows = (items, level) => {
    const dataRow = items?.map(
      ({
        accountName,
        accountNo,
        parentAccountBalance,
        preParentAccountBalance,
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
            text:
              // parentAccountBalance > 0
              //   ? amountFormatter(parentAccountBalance)
              //   : `(${amountFormatter(Math.abs(parentAccountBalance))})`,

              (() => {
                const { amount, transactionType } = formatTransaction(
                  accTypeId,
                  parentAccountBalance
                );
                return `${amount} ${transactionType}`;
              })(),

            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text:
              // preParentAccountBalance > 0
              //   ? amountFormatter(preParentAccountBalance)
              //   : `(${amountFormatter(Math.abs(preParentAccountBalance))})`,
              (() => {
                const { amount, transactionType } = formatTransaction(
                  accTypeId,
                  preParentAccountBalance
                );
                return `${amount} ${transactionType}`;
              })(),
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

  let tableBody = [
    tableColumns,
    // ...tableRows.map((item) => Object.values(item)),
    ...pdfTableDataRows(dataArr, 0)
  ];

  if (queryParams?.reportType === 'IS') {
    tableBody.push([
      {
        text: `Net Profit / Loss :`,
        // text: `${data?.data?.difference > 0 ? 'Net Profit :' : 'Net Loss :'}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${
          data?.data?.presentDifference >= 0
            ? `${amountFormatter(data?.data?.presentDifference ?? 0)} Dr.`
            : `${amountFormatter(
                Math.abs(data?.data?.presentDifference ?? 0)
              )} Cr.`
        }`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${
          data?.data?.pastDifference >= 0
            ? `${amountFormatter(data?.data?.pastDifference ?? 0)} Dr.`
            : `${amountFormatter(Math.abs(data?.data?.pastDifference) ?? 0)} Cr.`
        }`,
        alignment: 'right',
        bold: true
      }
    ]);
  }

  // console.log(tableBody);

  const docDef = createDocDef(
    {
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: `${
                    (queryParams?.reportType === 'BS'
                      ? 'Statement of Financial Position '
                      : 'Statement of Profit or Loss and Other Comprehensive Income for the period from ') +
                    currentYearDateRange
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
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: ['*', 85, 85],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    titleText
  );

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const columns = [
    {
      header: '',
      accessorKey: 'accNameNav'
    },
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
      header: () => `Amount(${currentYearDateRange})`,
      cell: (info) => {
        const { accTypeId, parentAccountBalance } = info.row.original;
        const { amount, transactionType } = formatTransaction(
          accTypeId,
          parentAccountBalance
        );
        return `${amount} ${transactionType}`;
      }
      // info.getValue() > 0
      //   ? amountFormatter(info.getValue())
      //   : `(${amountFormatter(Math.abs(info.getValue()))})`
    },
    {
      id: 'crAmount',
      accessorKey: 'preParentAccountBalance',
      header: () => `Amount(${previousYearDateRange})`,
      cell: (info) => {
        const { accTypeId, preParentAccountBalance } = info.row.original;
        const { amount, transactionType } = formatTransaction(
          accTypeId,
          preParentAccountBalance
        );
        return `${amount} ${transactionType}`;
      }
      // info.getValue() > 0
      //   ? amountFormatter(info.getValue())
      //   : `(${amountFormatter(Math.abs(info.getValue()))})`
    }
  ];

  const tableData = dataArr;

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />, // Edit icon
      handler: (item) => {
        // setTransactionId(item?.id);
        // setStatus(item?.postingStatus ? 'pv' : 'uv');
        // handleShow();
        // console.log(item);
        navigate(gl_summary_report_path, {
          state: {
            allFilters: {
              ...allFilters,
              glSummaryReportPageFilter: {
                // dateFilter: queryParams?.dateFilter,
                isIgnoreZero: queryParams?.isIgnoreZero,
                IsIgnoreClosingYear: queryParams?.isIgnoreClosingYear,
                accountNumber: item?.accountNo,
                accTypeId: item?.accTypeId,
                accountName: item?.accountName,
                chartOfAccountId: item?.accountId,
                fromDate: formatDate(item?.previousStartDate),
                toDate: formatDate(item?.transactionDate)
              },
              financialReportPageFilter: queryParams
            },
            stepCounter: stepCounter + 1,
            goBackRoute: [...goBackRoute, location.pathname]
          }
        });
      },
      bgColor: 'btn-primary',
      tooltip: 'Summary'
    }
  ];

  return (
    <div>
      {/* <PageTitle
        activeMenu={FINANCE_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={FINANCE_PREVIEW_TXT}
      /> */}
      {Object.values(queryParams).length > 0 ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trial Balance Preview')
                  printPDFprint(docDef, titleText)
                }
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || financialDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, titleText)
                  printPDF(docDef, titleText)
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

          {/* <div ref={reportRef} className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead className="thead-primary">
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  {(queryParams?.reportType === 'BS'
                    ? 'Statement of Financial Position '
                    : 'Statement of Profit or Loss and Other Comprehensive Income for the period from ') +
                    transactionDate}
                </td>
              </tr>

              <tr>
                <th className="p-2">Account Information</th>

                <th className="p-2 text-end">Amount ({transactionDate})</th>
                <th className="p-2 text-end">Amount ({lastYearDate})</th>
              </tr>
            </thead>

            <tbody>
              {financialDataLoading && <TableDataLoader />}
              {!financialDataLoading &&
                renderRows(data?.data?.chartofAccountTree, 0)}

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
                      ? amountFormatter(data?.data?.presentDifference ?? 0)
                      : `(${amountFormatter(
                          Math.abs(data?.data?.presentDifference ?? 0)
                        )})`}
                  </td>
                  <td colSpan={2} className="p-2 text-end fw-bold">
                    {data?.data?.pastDifference > 0
                      ? amountFormatter(data?.data?.pastDifference ?? 0)
                      : `(${amountFormatter(
                          Math.abs(data?.data?.pastDifference) ?? 0
                        )})`}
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
                    {(queryParams?.reportType === 'BS'
                      ? 'Statement of Financial Position '
                      : 'Statement of Profit or Loss and Other Comprehensive Income for the period from ') +
                      currentYearDateRange}
                  </td>
                </tr>
              </thead>
            </Table>

            <ReportCustomTreeTable
              columns={columns}
              data={tableData}
              summaryText={
                queryParams?.reportType === 'BS' ? '' : 'Net Profit / Loss :'
              }
              totalDr={
                queryParams?.reportType === 'BS'
                  ? ''
                  : data?.data?.presentDifference >= 0
                    ? `${amountFormatter(data?.data?.presentDifference ?? 0)} Dr.`
                    : `${amountFormatter(
                        Math.abs(data?.data?.presentDifference ?? 0)
                      )} Cr.`
              }
              totalCr={
                queryParams?.reportType === 'BS'
                  ? ''
                  : data?.data?.pastDifference >= 0
                    ? `${amountFormatter(data?.data?.pastDifference ?? 0)} Dr.`
                    : `${amountFormatter(
                        Math.abs(data?.data?.pastDifference) ?? 0
                      )} Cr.`
              }
              isLoading={financialDataLoading}
              actionIcons={actionIcons}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>financial</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default FinancialReportPreview;

