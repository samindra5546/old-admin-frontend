import React, { Fragment, useCallback, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  dateFormatter,
  formatDatewithMonth
} from '../../../utilities/dateFormatter';
// import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import { FORM_TEXTS } from '../../utils/formText';
import TableDataLoader from '../../components/common/TableDataLoader';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import amountFormatter from '../../utils/other-text';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';

const { REPORT_TITLE_TXT, CASHFLOW_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const { CASHFLOW_REPORT_TXT } = FORM_TEXTS;

const CashFlowReportPreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);

  const queryParams = {
    // ToDate: "12-12-2030",
  };

  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }

  const {
    data,
    isLoading: cashFlowDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetCashFlowReport,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const tableData = data?.data?.result ?? [];

  const transactionDate = formatDatewithMonth(data?.data?.previousYear);

  const lastYearDate = formatDatewithMonth(data?.data?.presentYear);

  const fnRenderRows = (tData) => {
    const fnCheckIsHeading = (status) => {
      if (status === 'H') {
        return true;
      } else {
        return false;
      }
    };

    const fnTextStyle = (status) => {
      if (status === 'T') {
        return 'fw-bold px-4';
      } else if (status === 'H') {
        return 'fw-bold';
      } else if (status === 'N') {
        return 'fw-normal px-4';
      }
    };

    const fnAmountTextStyle = (status) => {
      if (status === 'T') {
        return 'p-2 text-end fw-bold';
      } else {
        return 'p-2 text-end';
      }
    };

    const fnReturnTableData = (item) => {
      return (
        <tr>
          {/* description */}
          <td
            colSpan={fnCheckIsHeading(item?.status) ? 3 : 1}
            className={fnTextStyle(item?.status || 'N')}
            style={{
              background: fnCheckIsHeading(item?.status) ? '#e1e1e3' : 'default'
            }}>
            {item?.description || ''}
          </td>
          {/* previous Year Amount */}
          <td
            className={`${fnAmountTextStyle(item?.status || 'N')} ${
              fnCheckIsHeading(item?.status) ? 'd-none' : 'd-inline-bloc'
            }`}>
            {item?.previousYearAmt > 0
              ? amountFormatter(item?.previousYearAmt)
              : `(${amountFormatter(Math.abs(item?.previousYearAmt))})`}
          </td>
          {/* present year amount */}
          <td
            className={`${fnAmountTextStyle(item?.status || 'N')} ${
              fnCheckIsHeading(item?.status) ? 'd-none' : 'd-inline-bloc'
            }`}>
            {item?.presentYearAmt > 0
              ? amountFormatter(item?.presentYearAmt)
              : `(${amountFormatter(Math.abs(item?.presentYearAmt))})`}
          </td>
        </tr>
      );
    };

    if (tData && tData?.length > 0) {
      return tData.map((item, index) =>
        item?.status === 'T' ? (
          <Fragment key={index}>
            {fnReturnTableData(item)}
            <tr>
              <td className="p-1" colSpan={3}>
                &nbsp;
              </td>
            </tr>
          </Fragment>
        ) : (
          <Fragment key={index}>{fnReturnTableData(item)}</Fragment>
        )
      );
    } else {
      return <TableNoDataFound />;
    }
  };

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
      if (obj?.status === 'H') {
        return {
          Details: obj?.description
        };
      } else {
        return {
          Details: obj?.description,
          'Previous Year Amount': obj?.previousYearAmt,
          'Present Year Amount': obj?.presentYearAmt
        };
      }
    };

    exportToExcel(
      tableData,
      CASHFLOW_REPORT_TXT,
      setIsLoading,
      transformProperties,
      true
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
      text: `Amount\n(${transactionDate})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: `Amount\n(${lastYearDate})`,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const tableRows = tableData.flatMap((item) => {
    const column1 = {
      text: item?.description,
      bold: item?.status === 'H' || item?.status === 'T',
      margin: item?.status === 'H' ? [0, 0, 0, 0] : [10, 0, 0, 0],
      fillColor: item?.status === 'H' && '#e1e1e3',
      colSpan: item?.status === 'H' ? 3 : 1
    };

    const column2 =
      item?.status === 'H'
        ? {}
        : {
            text: `${
              item?.previousYearAmt > 0
                ? amountFormatter(item?.previousYearAmt)
                : `(${amountFormatter(Math.abs(item?.previousYearAmt))})`
            }`,
            alignment: 'right',
            bold: item?.status === 'T',
            fillColor: item?.status === 'H' && '#e1e1e3'
          };

    const column3 =
      item?.status === 'H'
        ? {}
        : {
            text: `${
              item?.presentYearAmt > 0
                ? amountFormatter(item?.presentYearAmt)
                : `(${amountFormatter(Math.abs(item?.presentYearAmt))})`
            }`,
            alignment: 'right',
            bold: item?.status === 'T',
            fillColor: item?.status === 'H' && '#e1e1e3'
          };

    const commonRow = [column1, column2, column3];
    const extraRow = [{ text: '.', color: '#fff', colSpan: 3 }, {}, {}];

    if (item.status === 'T') return [commonRow, extraRow];
    else return [commonRow];
  });

  const tableBody = [tableColumns, ...tableRows];
  // console.log(tableBody);

  const docDef = createDocDef(
    {
      content: [
        {
          fontSize: 10,
          table: {
            widths: ['*', 70, 70],
            body: [
              [
                {
                  text: 'Statement of Cash Flow',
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
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          fontSize: 10,
          table: {
            headerRows: 1,
            widths: ['*', 80, 80],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    'Cashflow Report'
  );

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <div>
      <PageTitle
        activeMenu={CASHFLOW_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CASHFLOW_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded ">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() =>
                // exportPdfAndSaveAsync(reportRef, CASHFLOW_REPORT_TXT)
                printPDF(docDef, CASHFLOW_REPORT_TXT)
              }
              className={`btn btn-success shadow sharp me-1`}
              disabled={isLoading || cashFlowDataLoading}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || cashFlowDataLoading}>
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
                  Statement of Cash Flow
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
                <th className="p-2 text-end">Amount ({transactionDate})</th>
                <th className="p-2 text-end">Amount ({lastYearDate})</th>
              </tr>
            </thead>

            <tbody>
              {cashFlowDataLoading && <TableDataLoader />}
              {!cashFlowDataLoading && fnRenderRows(tableData)}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default CashFlowReportPreview;

