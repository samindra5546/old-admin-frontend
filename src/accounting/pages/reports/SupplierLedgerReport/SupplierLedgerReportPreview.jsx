import React, { useEffect, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import CommonTable from '../../../components/common/CommonTable';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { FaList } from 'react-icons/fa';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
// import useGET from '../../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { exportToExcel } from '../../../utils/exportToExcel';
import amountFormatter from '../../../utils/other-text';
import General from '../Details/General';
import formatTransaction from '../transactionHelper';

import { vfs_fonts } from '../../../utilities/vfs_fonts';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import usePost from '../../../hooks/use-post.hook';
import { isEmptyObject } from '../../../utils/commonFunc';

const { SUP_LEDGER_TXT } = BREADCRUMB_TEXT.report;

const SupplierLedgerReportPreview = ({ params }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [documentId, setDocumentId] = useState('');

  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);
  const [dataArr, setDataArr] = useState([]);

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const reportRef = useRef();

  const queryParams = params;

  // const { data, isLoading: ledgerDataLoading } = useGET(
  //   API.GetSupplierLedgerReport,
  //   queryParams,
  //   // Boolean(Object.values(queryParams).length)
  //   false
  // );

  const onSuccess = (message, data) => {
    const apiData = data?.length > 0 ? data : [];

    const { totalDr, totalCr } = calculateTotals(apiData);
    setDataArr(apiData);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  };

  const { mutate: filterPageWith, isLoading: ledgerDataLoading } = usePost(
    API.GetSupplierLedgerReport,
    onSuccess
  );

  useEffect(() => {
    const formData = {
      ...queryParams,
      documentTypeIds: queryParams?.documentTypeIds?.map((item) => item?.value),
      indicatorIds: queryParams?.indicatorIds?.map((item) => item?.value)
    };

    if (!isEmptyObject(queryParams)) filterPageWith(formData);
  }, [queryParams]);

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

  // useEffect(() => {
  //   const { totalDr, totalCr } = calculateTotals(dataArr);
  //   setTotalCr(totalCr);
  //   setTotalDr(totalDr);
  // }, [dataArr]);

  const headingsLedgerReports = [
    {
      label: 'Document Date',
      className: 'w-auto',
      key: 'valueDate',
      render: (value) => dateFormatter(value)
    },
    {
      label: 'Document No',
      className: 'w-auto',
      key: 'documentNumber'
    },
    {
      label: 'SPGL',
      className: 'w-auto',
      key: 'spgl'
    },
    {
      label: 'Document Type',
      className: 'w-auto',
      key: 'docTypeName'
    },

    {
      label: 'Dr. Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
      render: (value) => (value > 0 ? amountFormatter(value) : 0)
    },
    {
      label: 'Cr. Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
      render: (value) => (value < 0 ? amountFormatter(Math.abs(value)) : 0)
    },
    {
      label: 'Balance',
      className: 'w-auto text-end',
      key: 'runningBalance',
      render: (value, item) => {
        const { amount, transactionType } = formatTransaction(
          item?.['accTypeId'],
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
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType, amount } = formatTransaction(
        obj?.['accTypeId'],
        obj?.runningBalance
      );

      return {
        'Document Date': obj?.valueDate ? dateFormatter(obj?.valueDate) : '',
        'Document No': obj?.documentNumber ?? '',
        SPGL: obj?.spgl ?? '',
        'Document Type': obj?.docTypeName ?? '',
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
        // Balance: amountFormatter(obj?.runningBalance),
        Balance: amount,
        Currency: obj?.currency ?? '',
        Narration: obj?.narration ?? ''
      };
    };

    const grandTotal = {
      'Document Date': '',
      'Document No': '',
      SPGL: '',
      'Document Type': 'Total',
      'Dr. Amount': amountFormatter(Math.abs(totalDr)),
      'Cr. Amount': amountFormatter(Math.abs(totalCr))
    };

    exportToExcel(
      dataArr,
      SUP_LEDGER_TXT,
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
    {
      text: 'Document No',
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
      text: 'Document Type',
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
  ];

  const tableRows = dataArr?.map(
    ({
      valueDate,
      documentNumber,
      spgl,
      docTypeName,
      transactionAmount,
      runningBalance,
      accTypeId,
      currency,
      narration
    }) => {
      const { transactionType, amount } = formatTransaction(
        accTypeId,
        runningBalance
      );
      return {
        valueDate: dateFormatter(valueDate) || '',
        documentNumber: documentNumber || '',
        docTypeName: docTypeName || '',
        spgl: spgl || '',
        drAmount:
          transactionAmount > 0 ? amountFormatter(transactionAmount) : 0,
        crAmount:
          transactionAmount < 0
            ? amountFormatter(Math.abs(transactionAmount))
            : 0,
        runningBalance: amount ? `${amount} ${transactionType}` : '',
        // runningBalance: amount || '',
        currency: currency || '',
        narration: narration || ''
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...tableRows?.map((item) => [
      {
        text: item['valueDate'],
        alignment: ''
      },
      {
        text: item['documentNumber'],
        alignment: ''
      },
      {
        text: item['spgl'],
        alignment: ''
      },
      {
        text: item['docTypeName'],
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
        text: `${item['runningBalance']}`,
        alignment: 'right'
      },
      {
        text: item['currency'],
        alignment: 'center'
      },
      {
        text: item['narration'],
        alignment: 'center'
      }
    ]),
    [
      {},
      {},
      {},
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
      {},
      {},
      {}
    ]
  ];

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
                  text: 'Supplier Ledger Report Details',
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
                  text: `Supplier No: ${queryParams?.['accountNumber'] || ''}`,
                  alignment: 'left',
                  colSpan: 2
                },
                {},
                {
                  text: `Supplier Name: ${queryParams?.['supplierName'] || ''}`,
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
            widths: [50, 70, 20, 100, 70, 70, 70, 40, '*'],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    SUP_LEDGER_TXT
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName}.pdf`);
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />, // Details icon
      handler: (item) => {
        // console.log({ ...item, ...queryParams });
        setDocumentId(item?.documentId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: (item) => {
        if (Number(item?.documentId)) {
          return true;
        }
        return false;
      }
    }
  ];

  return (
    <div>
      {!isEmptyObject(queryParams) ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trail Balance Preview')
                  printPDFprint(docDef, SUP_LEDGER_TXT)
                }
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, SUP_LEDGER_TXT)
                  printPDF(docDef, SUP_LEDGER_TXT)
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
                  <td colSpan={3} className="text-center">
                    Supplier Ledger Report Details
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

                <tr>
                  <td className="p-2 text-start" style={{ width: '33.33%' }}>
                    Supplier No: {queryParams?.['accountNumber']}
                  </td>
                  <td className="p-2 text-center" style={{ width: '33.33%' }}>
                    Supplier Name: {queryParams?.['supplierName'] || ''}
                  </td>
                  <td className="p-2 text-end" style={{ width: '33.33%' }}>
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
                  <td colSpan={5} className="text-end">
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
            Please filter to view <strong>report</strong> data
          </p>
        </div>
      )}
      {!!documentId && (
        <General
          show={show}
          handleClose={handleClose}
          id={documentId}
          status={'Supplier'}
        />
      )}
    </div>
  );
};

export default SupplierLedgerReportPreview;

