// import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { dateFormatterUTC } from '../../../../utilities/dateFormatter';
import CommonTooltip from '../../common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import useGET from '../../../hooks/use-get.hook';
import amountFormatter from '../../../utils/other-text';
import TableNoDataFound from '../../common/TableNoDataFound';

import pdfMake from 'pdfmake/build/pdfmake';
import { vfs_fonts } from '../../../pages/reports/vfs_fonts';
import { API } from '../../../api/endpoints';

// eslint-disable-next-line no-import-assign
pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function transactionDetailsPDF({
  transactionNo,
  branchCode,
  branchName,
  transDate,
  clearingDate,
  transactionDetails,
  genParticular,
  genAdditionalInfo,
  postingStatus,
  entryBy,
  postingBy,
  entryDate,
  postedDate,
  total,
  isPrint = false
}) {
  const tableColumns = [
    { text: 'Account No', style: 'header' },
    { text: 'Account Name', style: 'header' },
    { text: 'Dr. Amount (Tk)', style: 'header' },
    { text: 'Cr. Amount (Tk)', style: 'header' },
    { text: 'Remarks/Note', style: 'header' }
  ];

  const transformedData = transactionDetails?.map((item) => ({
    accNo: { text: item?.accountNo, style: 'tableData' },
    accName: { text: item?.chartofAccountAccName, style: 'tableData' },
    drAmount: {
      text: item?.drCrAmount > 0 ? amountFormatter(item?.drCrAmount) : 0,
      style: 'number'
    },
    crAmount: {
      text: item?.drCrAmount < 0 ? amountFormatter(-item?.drCrAmount) : 0,
      style: 'number'
    },
    accountParticular: item?.accountParticular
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
    defaultStyle: {
      fontSize: 10,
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
      header: {
        fontSize: 11,
        bold: true,
        alignment: 'center'
      },
      number: {
        alignment: 'right'
      }
    },
    content: [
      {
        margin: [0, 20],
        table: {
          widths: ['47%', '53%'],
          body: [
            [{ text: 'Transaction Summary', style: 'title', colSpan: 2 }, {}],
            // [`Branch Code: ${branchCode}`, `Branch Name: ${branchName}`],
            [
              `Document No: ${transactionNo}`,
              `Document Date: ${dateFormatterUTC(transDate)} | Clearing Date: ${dateFormatterUTC(clearingDate)}`
            ]
          ]
        }
      },
      {
        table: {
          widths: ['*', '*', '*', '*', '*'],
          headerRows: 1,
          body: [
            tableColumns,
            ...tableBody,
            [
              { text: 'Total Amount: ', style: 'number', colSpan: 2 },
              {},
              { text: total ?? '', style: 'number' },
              { text: total ?? '', style: 'number' },
              ''
            ]
          ]
        }
      },
      {
        margin: [0, 20, 0, 0],
        table: {
          widths: ['*', '*', '*'],
          body: [
            [
              {
                text: `Narration: ${genParticular ?? 'N/A'}`,
                colSpan: 3
              },
              {},
              {}
            ],
            [
              `Posting Status: ${postingStatus ? 'Posted' : 'Unposted'}`,
              `Entry User: ${entryBy}`,
              `Posting User: ${postingBy ?? 'N/A'}`
            ],
            [
              `Print Date: ${dateFormatterUTC(new Date())}`,
              `Entry Date : ${dateFormatterUTC(entryDate)}`,
              `Posting Date : ${dateFormatterUTC(postedDate)}`
            ]
          ]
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
      .download(`Transaction Report ${Date.now()}`);
  }
}

const TransactionReportModal = ({ show, handleClose, id, status }) => {
  const reportRef = useRef();

  //.........getting Transaction report details data.........//
  // const { data: { data: transactionReportDetailsData = [] } = {}, isLoading } =
  //   useQuery(
  //     [
  //       `/api/Report/Transaction?TransactionId=${id}&PostingStatus=${status}`,
  //       id
  //     ],
  //     {
  //       cacheTime: 0,
  //       enabled: !!id
  //     }
  //   );

  const { data: { data: transactionReportDetailsData = [] } = {}, isLoading } =
    useGET(`${API.GetModuleWiseTransaction}/${id}`, null, !!id);

  let {
    transactionNo,
    branchCode,
    branchName,
    transDate,
    clearingDate,
    transactionDetails,
    genParticular,
    genAdditionalInfo,
    postingStatus,
    entryBy,
    postingBy,
    entryDate,
    postedDate,
    total
  } = transactionReportDetailsData[0] ?? {};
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
        <Modal.Title>Transaction Summary</Modal.Title>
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
                    transactionNo,
                    branchCode,
                    branchName,
                    transDate,
                    clearingDate,
                    transactionDetails,
                    genParticular,
                    genAdditionalInfo,
                    postingStatus,
                    entryBy,
                    postingBy,
                    entryDate,
                    postedDate,
                    total,
                    isPrint: true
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
                    transactionNo,
                    branchCode,
                    branchName,
                    transDate,
                    clearingDate,
                    transactionDetails,
                    genParticular,
                    genAdditionalInfo,
                    postingStatus,
                    entryBy,
                    postingBy,
                    entryDate,
                    postedDate,
                    total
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
                    {transactionNo}
                  </td>
                  <td className="p-2  text-end">
                    <span className="fw-bolder">Document Date :</span>
                    {' ' + dateFormatterUTC(transDate)} &emsp;
                    <span className="fw-bolder">Clearing Date :</span>
                    {' ' + dateFormatterUTC(clearingDate)}
                  </td>
                </tr>
              </thead>
            </Table>
            {/* Modal Middle  */}
            <Table responsive className="table-bordered table-container">
              <thead className="thead-primary">
                <tr>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account No
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account Name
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
                {transactionDetails?.length === 0 ? (
                  <TableNoDataFound colSpan={5} />
                ) : (
                  transactionDetails?.map((item = {}, index) => {
                    return (
                      <Fragment key={index}>
                        <tr key={item.serialNo}>
                          <td className="">{item?.accountNo ?? 'N/A'}</td>
                          <td className="">
                            {item?.chartofAccountAccName ?? 'N/A'}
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
                          <td className="">
                            {item?.accountParticular ?? 'N/A'}
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })
                )}
                <tr>
                  <td colSpan="1"></td>
                  <td className="text-end">
                    {' '}
                    <strong>Total Amount :</strong>
                  </td>
                  <td className="text-end">
                    {' '}
                    <strong>{total ?? 'N/A'}</strong>
                  </td>
                  <td className="text-end">
                    <strong> {total ?? 'N/A'}</strong>
                  </td>
                </tr>
              </tbody>
            </Table>

            {/* Modal bottom */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                <tr>
                  <td className="p-2" colSpan={3}>
                    Narration : {genParticular ?? 'N/A'}
                  </td>
                </tr>

                <tr>
                  <td className="p-2">
                    Posting Status : {postingStatus ? 'Posted' : 'Unposted'}
                  </td>
                  <td className="p-2 text-center">Entry User: {entryBy}</td>
                  <td className="p-2 text-end">
                    Posting User: {postingBy ?? 'N/A'}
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
                </tr>
              </thead>
            </Table>
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default TransactionReportModal;

