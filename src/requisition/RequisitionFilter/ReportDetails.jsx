import React from 'react';
import { useLocation } from 'react-router-dom';
import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import { dateFormatter } from '../../utilities/dateFormatter';
import { Table } from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import PageTitle from '../components/PageTitle';
import getDefinition, {
  getMultipleDefinition
} from '../helpers/pdfDocumentDefinition';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../helpers/vfs_fonts';
import { getFormattedFileName } from '../../accounting/utils/commonFunc';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const ReportDetails = () => {
  const { REQUISITION_TITLE__TXT, REQUISITION_REPORTS_TXT } = BREADCRUMB_TEXT;

  const location = useLocation();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const searchQuery = Object.entries(queryParams)
    .filter((query = []) => Boolean(query[1]))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  // GET Requisition Report
  const { data, isLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_REPORT}?${searchQuery}`
  });

  // add custom attribute on elements
  function addCustomAttributeToTd(htmlString, customAttribute) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');

    const tdElements = doc.querySelectorAll('td');

    tdElements.forEach((td) => {
      const existingStyle = td.getAttribute('style') || '';

      td.setAttribute('style', existingStyle + ';' + customAttribute);
    });

    const modifiedHtmlString = new XMLSerializer().serializeToString(doc);

    return modifiedHtmlString;
  }

  function renderHTMLContent(remarks) {
    if (remarks) {
      if (remarks?.includes('<td')) {
        const originalHtmlString = remarks;

        const modifiedHtmlString = addCustomAttributeToTd(
          originalHtmlString,
          'border: 1px solid rgba(0, 0, 0, 0.1)'
        );

        return (
          <div
            dangerouslySetInnerHTML={{
              __html: modifiedHtmlString
            }}></div>
        );
      }

      return (
        <div
          dangerouslySetInnerHTML={{
            __html: remarks
          }}></div>
      );
    }

    return <p className="text-center">No Details</p>;
  }

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const downloadMultiplePdf = (isSinglePagePerReport) => {
    // console.log(data?.data);

    pdfMake
      .createPdf(
        getMultipleDefinition(data?.data ?? [], isSinglePagePerReport),
        undefined,
        undefined,
        vfs_fonts
      )
      .download(`${getFormattedFileName('Bulk Requisition Report')}.pdf`);

    // console.log();
  };

  return (
    <>
      <PageTitle
        activeMenu={`${REQUISITION_REPORTS_TXT}`}
        motherMenu={REQUISITION_TITLE__TXT}
        subMenus={['Results']}
        isPdf
        downloadPdf={downloadMultiplePdf}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="">
            <div className="d-flex gap-3 flex-column">
              {isLoading ? (
                // <Modal.Body>
                <div className="d-flex justify-content-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <>
                  {data?.data?.length > 0 &&
                    data?.data?.map((item) => (
                      <div className="card-body bg-white rounded" key={item.id}>
                        {/* pdf button  */}
                        <div className="d-flex justify-content-end p-3">
                          <CommonTooltip text={'PDF'}>
                            <button
                              onClick={
                                () =>
                                  printPDF(
                                    getDefinition(item),
                                    `Requisition Report_${item.requisitionCode ?? ''}`
                                  )
                                // console.log('Working')
                              }
                              className={`btn btn-success shadow sharp me-1`}
                              // disabled={isLoading || ledgerDataLoading}
                            >
                              <BsFiletypePdf className="fs-3" />
                            </button>
                          </CommonTooltip>
                        </div>
                        {/* table */}
                        <Table className={`table-responsive table-bordered`}>
                          <thead className="thead-white "></thead>
                          <thead>
                            <tr>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Code :
                                </span>{' '}
                                {item.requisitionCode ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">Priority :</span>{' '}
                                {item.priorityName ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">Status :</span>{' '}
                                {item.statusName ?? ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={3}>
                                <span className="fw-bolder">Subject :</span>{' '}
                                {item.subject ?? ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={2}>
                                <span className="fw-bolder">Raised By :</span>{' '}
                                {item.requestedUser ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Date :
                                </span>{' '}
                                {'' + dateFormatter(item.requisitionDate)}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={2}>
                                <span className="fw-bolder">Approved By :</span>{' '}
                                {item.requisitionApproverRemarks?.length > 0
                                  ? item.requisitionApproverRemarks
                                      .map(
                                        (approver) =>
                                          `${approver.approverName} <${approver.approverMail}>`
                                      )
                                      .join(', ')
                                  : ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Approval Date :
                                </span>{' '}
                                {'' + dateFormatter(item.approvedDate)
                                  ? dateFormatter(item.approvedDate)
                                  : ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Type :
                                </span>{' '}
                                {item.requisitionTypeName ?? ''}
                              </td>
                              <td className="p-2 ">
                                <span className="fw-bolder">Department :</span>{' '}
                                {item.department ?? ''}
                              </td>
                              <td className="p-2 ">
                                <span className="fw-bolder">
                                  Total Amount :
                                </span>{' '}
                                {item.totalAmount}
                              </td>
                            </tr>
                          </thead>
                        </Table>
                        <Table className={`table-responsive table-bordered`}>
                          <thead>
                            <tr>
                              <td className="fw-bolder">Details</td>
                            </tr>
                          </thead>
                          <thead>
                            <tr>
                              <td className="p-2">
                                {renderHTMLContent(item?.remarks ?? '')}
                              </td>
                            </tr>
                          </thead>
                        </Table>
                      </div>
                    ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportDetails;

