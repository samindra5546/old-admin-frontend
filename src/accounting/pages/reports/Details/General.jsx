import React, { Fragment, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import InvoiceCommonDetails from '../../../components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '../../../components/pdf/transactionPDFMaker';
import useGET from '../../../hooks/use-get.hook';
import { accountNameNumberMapOnView } from '../../../utils/constants';
import { orderTransactionDataWithSorting } from '../../ota-integration/VoucherTypeParticularMapCreate';
import PreviewInvoiceAttachments from '../../../components/invoice/PreviewInvoiceAttachments';

const General = ({ show, handleClose, id }) => {
  const reportRef = useRef();

  const { data: { data: transactionReportDetailsData = {} } = {}, isLoading } =
    useGET(`${API.GetModuleWiseTransaction}/${id}`, null, !!id);

  let {
    documentNumber,
    // clearingDate,
    // transactionMasterId,
    // prePostingTrnsactionId,
    genParticular,
    moduleWiseTransactionDetails,
    transDate,
    // branchCode,
    // branchName,
    // transactionDetails,
    // genAdditionalInfo,
    postingStatus,
    entryBy,
    postingBy,
    entryDate,
    postedDate,
    voucherCategoryName,
    total
  } = transactionReportDetailsData ?? {};

  const sortedTransactionTableData = orderTransactionDataWithSorting(
    moduleWiseTransactionDetails
  );

  const voucherDetails = sortedTransactionTableData?.map((details) => ({
    ...details,
    indicator: `${
      details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName]
    } (${details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo]})`,
    accNo: details?.chartOfAccountNo,
    // details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo],
    accName: details?.chartofAccountName,
    // details[
    //   accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName
    // ],
    drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
    crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
  }));

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails,
    totalDrCrAmount: total,
    transNo: documentNumber,
    transDate,
    genParticular,
    entryUser: entryBy,
    entryDate,
    postingBy,
    postingDate: postedDate,
    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    postingStatus,
    voucherCategory: voucherCategoryName
  });

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="xl"
      className="modal-width-2xl"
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
                onClick={() => printPDFprint(docDef)}
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={() => printPDF(docDef, 'Transaction Details')}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <Modal.Body className="pt-0" ref={reportRef}>
            <InvoiceCommonDetails
              isReport={true}
              transNo={documentNumber}
              transDate={transDate}
              // prePostingTransactionId={prePostingTrnsactionId}
              // transactionMasterId={transactionMasterId}
              cModuleWiseTransactionDetails={sortedTransactionTableData}
              postingStatus={postingStatus}
              totalDrCrAmount={total}
              entryUser={entryBy}
              entryDate={entryDate}
              postingUser={postingBy}
              postingDate={postedDate}
              genParticularValue={genParticular}
              voucherCategoryName={voucherCategoryName}
            />

            {transactionReportDetailsData?.voucherAttachments?.length > 0 && (
              <PreviewInvoiceAttachments
                hideDeleteBtn={true}
                files={transactionReportDetailsData?.voucherAttachments}
              />
            )}
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default General;

