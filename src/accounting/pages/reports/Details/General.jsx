import pdfMake from 'pdfmake/build/pdfmake';
import React, { Fragment, useRef } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { dateFormatterUTC } from '../../../../utilities/dateFormatter';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import TableNoDataFound from '../../../components/common/TableNoDataFound';
import useGET from '../../../hooks/use-get.hook';
import { postingKeyTypesMap } from '../../../utils/constants';
import amountFormatter from '../../../utils/other-text';
import { vfs_fonts } from '../vfs_fonts';

// eslint-disable-next-line no-import-assign
pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function transactionDetailsPDF({
  // transactionNo,
  // branchCode,
  // branchName,
  transDate,
  // transactionDetails,
  // genParticular,
  // genAdditionalInfo,
  // postingStatus,
  entryBy,
  postingBy,
  entryDate,
  postedDate,

  documentNumber,
  // clearingDate,
  transactionMasterId,
  prePostingTrnsactionId,
  genParticular,
  moduleWiseTransactionDetails,
  total,
  isPrint = false
  // status
}) {
  const tableColumns = [
    {
      text: 'Posting Key',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Account Number',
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
      text: 'SPGL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Dr. Amount (Tk)',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr. Amount (Tk)',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Remarks/Note',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const transformedData = moduleWiseTransactionDetails?.map((item) => ({
    postingKey: { text: item?.postingKeyName ?? '', style: 'tableData' },
    accNo: {
      text:
        postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank'
          ? item?.bankAccountNo
          : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
            ? item?.customerCode
            : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
              ? item?.supplierCode
              : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                ? item?.chartOfAccountNo
                : '',
      style: 'tableData'
    },
    accName: {
      text:
        postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank'
          ? item?.bankAccountName
          : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
            ? item?.customerName
            : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
              ? item?.supplierName
              : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                ? item?.chartofAccountName
                : '',
      style: 'tableData'
    },
    spgl: {
      text: item?.indicator ? `${item?.indicator}` : '',
      style: 'tableData',
      alignment: 'center'
    },
    drAmount: {
      text: item?.drCrAmount > 0 ? amountFormatter(item?.drCrAmount) : 0,
      style: 'number'
    },
    crAmount: {
      text: item?.drCrAmount < 0 ? amountFormatter(-item?.drCrAmount) : 0,
      style: 'number'
    },
    accountParticular: item?.accountParticular ?? ''
  }));

  const tableBody = transformedData.map((obj) => Object.values(obj));

  const documentDefinition = {
    pageSize: 'A4',
    info: {
      title: 'Transaction Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    pageOrientation: 'landscape',
    defaultStyle: {
      font: 'poppins'
    },
    styles: {
      title: {
        fontSize: 14,
        bold: true,
        alignment: 'center',
        margin: [2, 8]
      },
      tableData: {
        bold: false
      },
      number: {
        alignment: 'right'
      }
    },
    content: [
      {
        margin: [0, 20],
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', '*', '*', '*', '*'],
          body: [
            [
              { text: 'Transaction Details', style: 'title', colSpan: 7 },
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Document No: ${documentNumber || ''} `,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `Document Date: ${transDate ? dateFormatterUTC(transDate) : ''} `,
                alignment: 'center',
                colSpan: 3
              },
              {},
              {},
              {
                text: `Posting Status: ${
                  prePostingTrnsactionId > 0
                    ? ' Un Posted'
                    : transactionMasterId > 0
                      ? ' Posted'
                      : ''
                }`,
                alignment: 'right',
                colSpan: 2
              },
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
      {
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', 20, 65, 65, '*'],
          headerRows: 1,
          body: [tableColumns, ...tableBody]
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
      },
      {
        margin: [0, 20, 0, 0],
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', '*', '*', '*'],
          body: [
            [
              {
                text: `Narration: ${genParticular ?? ''}`,
                colSpan: 6
              },
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Entry User: ${entryBy ?? ''}`,
                colSpan: 3
              },
              {},
              {},
              {
                text: `Posting User: ${postingBy ?? ''}`,
                colSpan: 3
              },
              {},
              {}
            ],
            [
              {
                text: `Entry Date: ${entryDate ? dateFormatterUTC(entryDate) : ''}`,
                colSpan: 3
              },
              {},
              {},
              {
                text: `Posting Date: ${postedDate ? dateFormatterUTC(postedDate) : ''}`,
                colSpan: 3
              },
              {},
              {}
            ]
            // [
            //   `Posting Status: ${postingStatus ? 'Posted' : 'Unposted'}`,
            //   `Entry User: ${entryBy}`,
            //   `Posting User: ${postingBy ?? ''}`
            // ],
            // [
            //   `Print Date: ${dateFormatterUTC(new Date())}`,
            //   `Entry Date : ${dateFormatterUTC(entryDate)}`,
            //   `Posting Date : ${dateFormatterUTC(postedDate)}`
            // ]
          ]
        },
        layout: {
          hLineColor: 'gray',
          vLineColor: 'gray'
        }
      }
    ]
  };

  if (isPrint) {
    // pdfMake.createPdf(documentDefinition).download('Transaction Report');
    pdfMake
      .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
      .print();
  } else {
    // pdfMake.createPdf(documentDefinition).download('Transaction Report');
    pdfMake
      .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
      .download('Transaction Report');
  }
}

const General = ({ show, handleClose, id, status, isTotal = false }) => {
  const reportRef = useRef();

  const { data: { data: transactionReportDetailsData = {} } = {}, isLoading } =
    useGET(`${API.GetModuleWiseTransaction}/${id}`, null, !!id);

  let {
    documentNumber,
    // clearingDate,
    transactionMasterId,
    prePostingTrnsactionId,
    genParticular,
    moduleWiseTransactionDetails,

    // transactionNo,
    // branchCode,
    // branchName,
    transDate,
    // transactionDetails,
    // genAdditionalInfo,
    // postingStatus,
    entryBy,
    postingBy,
    entryDate,
    postedDate,

    total
  } = transactionReportDetailsData ?? {};

  total = amountFormatter(total);

  // console.log(transactionDetails?.map((obj) => Object.values(obj)));
  // console.log('d: ', transactionDetails);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="xl"
      backdrop="static"
      keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Transaction Details</Modal.Title>
      </Modal.Header>
      {isLoading ? (
        <Modal.Body>
          <div className="d-flex justify-content-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </Modal.Body>
      ) : (
        <Fragment>
          <div className="d-flex justify-content-end my-3 mx-4 gap-2">
            <CommonTooltip text={'Print'}>
              <button
                type="button"
                onClick={() =>
                  transactionDetailsPDF({
                    // transactionNo,
                    // branchCode,
                    // branchName,
                    transDate,
                    // clearingDate,
                    // transactionDetails,
                    // genParticular,
                    // genAdditionalInfo,
                    // postingStatus,
                    entryBy,
                    postingBy,
                    entryDate,
                    postedDate,
                    documentNumber,
                    // clearingDate,
                    transactionMasterId,
                    prePostingTrnsactionId,
                    genParticular,
                    moduleWiseTransactionDetails,
                    total,
                    isPrint: true
                    // status
                  })
                }
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={() =>
                  transactionDetailsPDF({
                    // transactionNo,
                    // branchCode,
                    // branchName,
                    transDate,
                    // clearingDate,
                    // transactionDetails,
                    // genParticular,
                    // genAdditionalInfo,
                    // postingStatus,
                    entryBy,
                    postingBy,
                    entryDate,
                    postedDate,
                    documentNumber,
                    // clearingDate,
                    transactionMasterId,
                    prePostingTrnsactionId,
                    genParticular,
                    moduleWiseTransactionDetails,
                    total,
                    isPrint: false
                    // status
                  })
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <Modal.Body className="pt-0" ref={reportRef}>
            {/* pdf */}

            {/* Modal Top  */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                {/* <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Branch Code :</span>{' '}
                    {branchCode}
                  </td>
                  <td className="p-2 text-end">
                    <span className="fw-bolder">Branch Name :</span>{' '}
                    {branchName}
                  </td>
                </tr> */}
                <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Document No.: </span>
                    {documentNumber}
                  </td>
                  <td className="p-2  text-end">
                    <span className="fw-bolder">Document Date:</span>
                    {transDate ? dateFormatterUTC(transDate) : ''} &emsp;
                    <span className="fw-bolder">Posting Status:</span>
                    {prePostingTrnsactionId > 0
                      ? ' Un Posted'
                      : transactionMasterId > 0
                        ? ' Posted'
                        : ''}
                  </td>
                </tr>
              </thead>
            </Table>
            {/* Modal Middle  */}
            <Table responsive className="table-bordered table-container">
              <thead className="thead-primary">
                <tr>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Posting Key
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account Number
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account Name
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    SPGL
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1 text-end">
                    Dr. Amount
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1 text-end">
                    Cr. Amount
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Remarks / Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {moduleWiseTransactionDetails?.length === 0 ? (
                  <TableNoDataFound colSpan={7} />
                ) : (
                  moduleWiseTransactionDetails?.map((item = {}, index) => {
                    return (
                      <Fragment key={index}>
                        <tr key={item.id}>
                          <td className="">{item?.postingKeyName ?? ''}</td>
                          <td className="">
                            {postingKeyTypesMap?.get(item?.postingKeyType) ===
                            'Bank'
                              ? item?.bankAccountNo
                              : postingKeyTypesMap?.get(
                                    item?.postingKeyType
                                  ) === 'Customer'
                                ? item?.customerCode
                                : postingKeyTypesMap?.get(
                                      item?.postingKeyType
                                    ) === 'Vendor'
                                  ? item?.supplierCode
                                  : postingKeyTypesMap?.get(
                                        item?.postingKeyType
                                      ) === 'GL'
                                    ? item?.chartOfAccountNo
                                    : ''}
                          </td>
                          <td className="">
                            {postingKeyTypesMap?.get(item?.postingKeyType) ===
                            'Bank'
                              ? item?.bankAccountName
                              : postingKeyTypesMap?.get(
                                    item?.postingKeyType
                                  ) === 'Customer'
                                ? item?.customerName
                                : postingKeyTypesMap?.get(
                                      item?.postingKeyType
                                    ) === 'Vendor'
                                  ? item?.supplierName
                                  : postingKeyTypesMap?.get(
                                        item?.postingKeyType
                                      ) === 'GL'
                                    ? item?.chartofAccountName
                                    : ''}
                          </td>
                          <td className="">
                            {item?.indicator ? `${item?.indicator}` : ''}
                          </td>
                          <td className="text-end">
                            {item?.drCrAmount > 0
                              ? amountFormatter(item?.drCrAmount)
                              : 0}
                          </td>
                          <td className="text-end">
                            {item?.drCrAmount < 0
                              ? amountFormatter(-item?.drCrAmount)
                              : 0}
                          </td>
                          <td className="">{item?.accountParticular ?? ''}</td>
                        </tr>
                      </Fragment>
                    );
                  })
                )}
                <tr>
                  <td colSpan="3"></td>
                  <td className="text-end">Total Amount :</td>
                  <td className="text-end">{total || ''}</td>
                  <td className="text-end">{total || ''}</td>
                </tr>
              </tbody>
            </Table>

            {/* Modal bottom */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                <tr>
                  <td className="p-2" colSpan={4}>
                    Narration : {genParticular ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    Entry User : {entryBy ?? ''}
                  </td>
                  <td className="p-2" colSpan={2}>
                    Posting User : {postingBy ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    Entry Date : {entryDate ? dateFormatterUTC(entryDate) : ''}
                  </td>
                  <td className="p-2" colSpan={2}>
                    Posting Date :{' '}
                    {postedDate ? dateFormatterUTC(postedDate) : ''}
                  </td>
                </tr>

                {/* <tr>
                  <td className="p-2">
                    Posting Status : {postingStatus ? 'Posted' : 'Unposted'}
                  </td>
                  <td className="p-2 text-center">Entry User: {entryBy}</td>
                  <td className="p-2 text-end">
                    Posting User: {postingBy ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2"></td>
                  <td className="p-2 text-center">
                    Entry Date : {dateFormatterUTC(entryDate)}
                  </td>
                  <td className="p-2 text-end">
                    Posting Date : {dateFormatterUTC(postedDate)}
                  </td>
                </tr> */}
              </thead>
            </Table>
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default General;
