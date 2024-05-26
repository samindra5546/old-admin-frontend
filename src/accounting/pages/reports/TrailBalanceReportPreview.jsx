import React, { useMemo, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
// import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import TableDataLoader from '../../components/common/TableDataLoader';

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

const { REPORT_TITLE_TXT, TRAILBALANCE_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const TrailBalanceReportPreview = () => {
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
    isLoading: trialBalanceDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetTrailBalance,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const renderRows = (items, level = 0) => {
    return (
      items?.length > 0 &&
      items?.map((item) => {
        return (
          <React.Fragment key={item.accountNo + Math.random()}>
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
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item?.parentAccountBalance > 0
                  ? formatter.format(item.parentAccountBalance)
                  : 0}
              </td>
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item.parentAccountBalance < 0
                  ? formatter.format(Math.abs(item.parentAccountBalance))
                  : 0}
              </td>
            </tr>
            {item.trailBalanceTrees &&
              renderRows(item.trailBalanceTrees, level + 1)}
          </React.Fragment>
        );
      })
    );
  };

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        'Dr. Amount':
          obj?.parentAccountBalance > 0
            ? formatter.format(obj?.parentAccountBalance)
            : 0,
        'Cr. Amount':
          obj?.parentAccountBalance < 0
            ? formatter.format(Math.abs(obj?.parentAccountBalance))
            : 0
      };
    };
    exportToExcel(
      data?.data?.chartofAccountTree,
      'Trial Balance Report',
      setIsLoading,
      transformProperties
    );
  };

  const filteredBySubGlList = useMemo(
    () =>
      data?.data?.chartofAccountTree?.reduce((acc, curr) => {
        if (curr.isParent === 'C') {
          acc.push(curr);
        }

        if (curr.trailBalanceTrees && curr.trailBalanceTrees.length) {
          const childArray = curr.trailBalanceTrees.filter(
            (child) => child.isParent === 'C'
          );
          acc.push(...childArray);
        }

        return acc;
      }, []),
    [data?.data?.chartofAccountTree]
  );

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

  const dataArr = data?.data?.chartofAccountTree || [];

  const tableRows = dataArr?.map(
    ({ accountName, accountNo, parentAccountBalance }) => ({
      accountInfo: accountName ? `${accountName} (${accountNo})` : '',
      drAmount:
        parentAccountBalance > 0 ? formatter.format(parentAccountBalance) : 0,
      crAmount:
        parentAccountBalance < 0
          ? formatter.format(Math.abs(parentAccountBalance))
          : 0
    })
  );

  // console.log(tableRows.map((item) => Object.values(item)));

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => Object.values(item)),
    [
      { text: `Total Amount`, alignment: 'right', bold: true },
      {
        text: `${data?.data?.crAmmount || ''}`,
        alignment: 'right',
        bold: true
      },
      { text: `${data?.data?.drAmmount || ''}`, alignment: 'right', bold: true }
    ]
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    // pageOrientation: 'landscape',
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
                text: 'Trial Balance Report',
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
        activeMenu={TRAILBALANCE_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRAILBALANCE_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded ">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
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

        <div
          // style={{ width: "210mm" }}
          ref={reportRef}
          className="bg-white rounded px-3 py-4">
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
                    Total Amount
                  </td>
                  <td className="p-2 text-end fw-bold">
                    {formatter.format(data?.data?.drAmmount ?? 0)}
                  </td>
                  <td className="p-2 text-end fw-bold">
                    {formatter.format(data?.data?.crAmmount ?? 0)}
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

export default TrailBalanceReportPreview;

