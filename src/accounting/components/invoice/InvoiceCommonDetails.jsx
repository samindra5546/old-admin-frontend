import React, { Fragment } from 'react';
import { Table } from 'react-bootstrap';
// import { dateFormatterUTC } from '../../../utilities/dateFormatter';
import { postingKeyTypesMap } from '../../utils/constants';
import toWords from '../../utils/numberToWordsBD';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import TableNoDataFound from '../common/TableNoDataFound';
import { orderTransactionDataWithSorting } from '../../pages/ota-integration/VoucherTypeParticularMapCreate';
import { dateFormatter } from '../../utilities/acc_dateFormatter';

const InvoiceCommonDetails = ({
  isReport = false,
  postingStatus = false,
  transNo,
  transDate,
  // prePostingTransactionId,
  // transactionMasterId,
  cModuleWiseTransactionDetails,
  totalDrCrAmount,
  entryUser,
  postingUser,
  entryDate,
  postingDate,
  disabledNarration,
  register,
  genParticularValue = '',
  voucherCategoryName = ''
}) => {
  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  function getAccountNameNumberByPostingKey({
    currentPostingKeyType,
    transaction,
    type = 'number'
  }) {
    const isNumberType = type === 'number' ? true : false;

    const {
      bankAccountNo,
      bankAccountName,
      customerCode,
      customerName,
      supplierCode,
      supplierName,
      chartOfAccountNo,
      chartofAccountName
    } = transaction || {};

    if (currentPostingKeyType === 'Bank' || currentPostingKeyType === 'Gateway')
      return isNumberType ? bankAccountNo : bankAccountName;
    else if (currentPostingKeyType === 'Customer')
      return isNumberType ? customerCode : customerName;
    else if (currentPostingKeyType === 'Vendor')
      return isNumberType ? supplierCode : supplierName;
    else if (currentPostingKeyType === 'GL')
      return isNumberType ? chartOfAccountNo : chartofAccountName;
    return '';
  }

  return (
    <Fragment>
      <Table className={`table-responsive table-bordered`}>
        <thead className="thead-white "></thead>
        <thead>
          <tr>
            <td className="p-2">
              <span className="fw-bolder">Document No.: </span>
              {transNo}
            </td>

            <td className="p-2  text-end">
              <span className="fw-bolder">Document Date: </span>
              {transDate ? dateFormatter(transDate) : ''}
            </td>
          </tr>
          <tr>
            <td className="p-2">
              <span className="fw-bolder">Document Type: </span>
              {voucherCategoryName}
            </td>

            <td className="p-2  text-end">
              <span className="fw-bolder">Posting Status:</span>
              {postingStatus ? ' Posted' : ' Unposted'}
            </td>
          </tr>
        </thead>
      </Table>

      <Table responsive className="table-bordered table-container">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="fs-6 fw-normal py-1">
              SL
            </th>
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
              S / C / B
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
          {cModuleWiseTransactionDetails?.length === 0 ? (
            <TableNoDataFound colSpan={7} />
          ) : (
            orderTransactionDataWithSorting(cModuleWiseTransactionDetails)?.map(
              (item = {}, index) => {
                return (
                  <Fragment key={index}>
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="">{item?.postingKeyName ?? ''}</td>
                      <td className="">
                        {/* {getAccountNameNumberByPostingKey({
                          currentPostingKeyType: postingKeyTypesMap?.get(
                            item?.postingKeyType
                          ),
                          transaction: item,
                          type: 'number'
                        })} */}
                        {item?.chartOfAccountNo ?? ''}
                      </td>

                      <td className="">
                        {/* {getAccountNameNumberByPostingKey({
                          currentPostingKeyType: postingKeyTypesMap?.get(
                            item?.postingKeyType
                          ),
                          transaction: item,
                          type: 'name'
                        })} */}
                        {item?.chartofAccountName ?? ''}
                      </td>

                      <td className="">
                        {/* {item?.indicator ? `${item?.indicator}` : ''} */}
                        {item?.postingKeyType === 4
                          ? ''
                          : `${getAccountNameNumberByPostingKey({
                              currentPostingKeyType: postingKeyTypesMap?.get(
                                item?.postingKeyType
                              ),
                              transaction: item,
                              type: 'name'
                            })} (${getAccountNameNumberByPostingKey({
                              currentPostingKeyType: postingKeyTypesMap?.get(
                                item?.postingKeyType
                              ),
                              transaction: item,
                              type: 'number'
                            })})`}
                      </td>

                      <td
                        className="text-end"
                        style={{
                          backgroundColor:
                            item?.isDebitAmount === true
                              ? 'rgba(12, 189, 80, 0.58)'
                              : undefined,
                          color:
                            item?.isDebitAmount === true ? '#ffffff' : undefined
                        }}>
                        {item?.drCrAmount > 0
                          ? amountFormatter(item?.drCrAmount)
                          : 0}
                      </td>

                      <td
                        className="text-end"
                        style={{
                          backgroundColor:
                            item?.isDebitAmount === false
                              ? 'rgba(209, 10, 10, 0.66)'
                              : undefined,
                          color:
                            item?.isDebitAmount === false
                              ? '#ffffff'
                              : undefined
                        }}>
                        {item?.drCrAmount < 0
                          ? amountFormatter(-item?.drCrAmount)
                          : 0}
                      </td>
                      <td
                        className=""
                        style={{
                          maxWidth: '300px',
                          wordWrap: 'break-word',
                          whiteSpace: 'normal'
                        }}>
                        {item?.accountParticular ?? ''}
                      </td>
                    </tr>
                  </Fragment>
                );
              }
            )
          )}
          <tr>
            <td colSpan="4"></td>
            <td className="text-end">Total Amount :</td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
          </tr>
        </tbody>
      </Table>

      <Table className={`table-responsive table-bordered`}>
        <thead className="thead-white "></thead>
        <thead>
          <Fragment>
            <tr>
              <td className="p-2 " colSpan={4}>
                <div className="d-flex gap-2 align-items-center w-100">
                  <span className="w-25">Amount In Words : </span>
                  <input
                    className="px-2 py-1 w-75 rounded-1 border"
                    type="text"
                    value={totalDrCrAmountInWords()}
                    disabled={true}
                  />
                </div>
              </td>
            </tr>

            <tr>
              <td className="p-2 " colSpan={4}>
                <div className="d-flex gap-2 align-items-center w-100">
                  <span className="w-25">Narration : </span>
                  {isReport ? (
                    <textarea
                      className="px-2 py-1 w-75 rounded-1 border"
                      rows={2}
                      disabled={true}
                      value={genParticularValue}
                    />
                  ) : (
                    <textarea
                      className="px-2 py-1 w-75 rounded-1"
                      rows={2}
                      disabled={disabledNarration}
                      {...register('genParticular')}
                    />
                  )}
                </div>
              </td>
            </tr>
          </Fragment>
          <tr>
            <td className="p-2" colSpan={2}>
              Entry User : {entryUser ?? ''}
            </td>
            <td className="p-2" colSpan={2}>
              Posting User : {postingUser ?? ''}
            </td>
          </tr>
          <tr>
            <td className="p-2" colSpan={2}>
              Entry Date : {entryDate ? dateFormatter(entryDate) : ''}
            </td>
            <td className="p-2" colSpan={2}>
              Posting Date : {postingDate ? dateFormatter(postingDate) : ''}
            </td>
          </tr>
        </thead>
      </Table>
    </Fragment>
  );
};

export default InvoiceCommonDetails;

