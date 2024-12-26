import { useCallback } from 'react';
import { Badge, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import CommonTable from '../../../components/common/CommonTable';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import CommonInputFields from '../../common/CommonInputFields';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import PreviewFiles from '../../ui/PreviewFiles';
import toWords from '../../../utils/numberToWordsBD';
import amountFormatter from '../../../utils/other-text';
import CommonTooltip from '../../common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../../pages/reports/vfs_fonts';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function CreateVoucherReviewPost({
  closebtn,
  voucherInfo,
  voucherDetails,
  refetch,
  tabKey,
  postData,
  setPost,
  createById,
  userData,
  attachmentFiles,
  disabledNarration = true,
  setPostedEditModal = () => {}
}) {
  function totalDrCrAmountInWords() {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();

    if (totalDrAmount || totalCrAmount) {
      return toWords.convert(
        totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
      );
    }

    return '';
  }
  // add transaction success function
  const onSuccess = (message) => {
    notifySuccess(message);
    setPostedEditModal(false);
    reset();
    refetch();
    closebtn();
  };
  const { mutate } = usePost(API.PostTransaction, onSuccess);
  const { mutate: reviewMutate } = usePost(API.AddVoucherReview, onSuccess);
  const { mutate: updateVoucherPosting } = usePost(
    API.UpdateTransaction,
    onSuccess
  );

  const {
    handleSubmit,
    control,
    register,
    reset,
    watch,
    setValue,
    formState: { errors },
    setError
  } = useForm({
    defaultValues: {},
    values: {
      genParticular: voucherInfo?.genParticular
    }
  });

  const headingsVoucherDetails = [
    { label: 'Account No', className: 'w-25', key: 'accountNo' },
    { label: 'Account Name', className: 'w-25', key: 'accName' },
    {
      label: 'Dr. Amount',
      className: 'w-25 text-end',
      key: 'drAmount',
      render: (value) => amountFormatter(value)
    },
    {
      label: 'Cr. Amount',
      className: 'w-25 text-end',
      key: 'crAmount',
      render: (value) => amountFormatter(value)
    },
    { label: 'Remarks/Note', className: 'w-25', key: 'accountParticular' }
  ];

  const totalDrCrAmount = useCallback(() => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;
    voucherDetails?.map((item) => {
      if (!item?.drAmount && !item?.crAmount) {
        return;
      }
      totalDrAmount += parseInt(item?.drAmount);
      totalCrAmount += parseInt(item?.crAmount);
    });
    return {
      totalDrAmount,
      totalCrAmount
    };
  }, [voucherDetails]);

  const _handlePostTransaction = () => {
    if (!postData?.length) {
      toast.error('Must be select one transaction');
      return;
    }
    mutate(postData);
  };

  const _handleSubmit = (data) => {
    const payload = {
      ...data,
      prePostingTransactionId: voucherInfo?.prePostingTransactionId,
      transactionNo: voucherInfo?.transNo?.trim()
    };

    reviewMutate(payload);
  };
  const onSubmit = (data) => {
    const payload = {
      ...data,
      id: voucherInfo?.prePostingTransactionId
    };
    updateVoucherPosting(payload);
  };

  // console.log(voucherInfo);
  // console.log(voucherDetails);

  const tableColumns = [
    {
      text: 'SL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Account No',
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
      text: 'Dr. Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr. Amount',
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

  const tableRows = voucherDetails?.map(
    ({ accName, accountNo, accountParticular, crAmount, drAmount }) => {
      return {
        accountNo: accountNo || '',
        accName: accName || '',
        accountParticular: accountParticular || '',
        drAmount: amountFormatter(Math.abs(drAmount) || 0),
        crAmount: amountFormatter(Math.abs(crAmount) || 0)
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...tableRows.map((item, index) => [
      {
        text: index + 1,
        alignment: ''
      },
      {
        text: item['accountNo'],
        alignment: ''
      },
      {
        text: item['accName'],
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
        text: item['accountParticular'],
        alignment: ''
      }
    ]),
    [
      {
        text: 'Total Amount:',
        colSpan: 3,
        alignment: 'right'
      },
      {},
      {},
      {
        text: amountFormatter(totalDrCrAmount()?.totalDrAmount || 0),
        alignment: 'right'
      },
      {
        text: amountFormatter(totalDrCrAmount()?.totalCrAmount || 0),
        alignment: 'right'
      },
      {}
    ]
  ];

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'Voucher Details',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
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
        fontSize: 8,
        table: {
          widths: ['*', '*'],
          body: [
            [
              {
                text: 'Voucher Details',
                colSpan: 2,
                alignment: 'center',
                style: 'header'
              },
              {}
            ],
            [
              {
                text: `Document No: ${voucherInfo?.transNo}`,
                alignment: 'left'
              },

              {
                text: `Document Date: ${formatDatewithMonth(voucherInfo?.transDate) ?? ''}`,
                alignment: 'right'
                // color: '#fff'
              }
            ],
            [
              {
                text: `Voucher Type: ${voucherInfo?.voucherType}`,
                alignment: 'left'
              },
              {
                text: `Clearing Date: ${formatDatewithMonth(voucherInfo?.clearingDate) ?? ''}`,
                alignment: 'right'
              }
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
      { text: '.', color: '#fff' },
      {
        // layout: 'lightHorizontalLines', // optional
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: [10, 70, '*', 80, 80, 'auto'],
          body: tableBody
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

      { text: '.', color: '#fff' },
      {
        // layout: 'lightHorizontalLines', // optional
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: ['*'],
          body: [
            [
              {
                text: totalDrCrAmountInWords(),
                alignment: 'center',
                bold: true
              }
            ],
            [
              {
                text: `Narration: ${voucherInfo?.genParticular}`
                // alignment: 'center',
                // bold: true
              }
            ]
          ]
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

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <>
      <div className="card">
        <div
          // style={{ border: '1px solid red' }}
          className="d-flex justify-content-end gap-2">
          <CommonTooltip text={'Print'}>
            <button
              type="button"
              onClick={() => printPDFprint(docDef)}
              className={`btn btn-primary shadow sharp`}
              // disabled={isLoading}
            >
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>
          <CommonTooltip text={'PDF'}>
            <button
              type="button"
              onClick={() => printPDF(docDef, 'Voucher Details')}
              className={`btn btn-success shadow sharp`}
              // disabled={isLoading}
            >
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>
        </div>
        <div className="card-body">
          {Object.keys(voucherInfo).length > 0 && (
            <fieldset
              className="border rounded"
              style={{ marginBottom: '2%', paddingLeft: '2%' }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                Viewed Info
              </legend>

              <div className="d-flex gap-3 flex-wrap m-3 fs-3">
                <Badge bg="info" className="flex-grow-1">
                  Document No - {voucherInfo?.transNo}
                </Badge>
                <Badge bg="success" className="flex-grow-1">
                  Document Date - {formatDatewithMonth(voucherInfo?.transDate)}
                </Badge>
                <Badge bg="primary" className="flex-grow-1">
                  Clearing Date -{' '}
                  {formatDatewithMonth(voucherInfo?.clearingDate)}
                </Badge>
                <Badge bg="secondary" className="flex-grow-1">
                  Voucher Type - {voucherInfo?.voucherCategory}
                </Badge>
              </div>
            </fieldset>
          )}

          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', paddingLeft: '2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              Voucher Info
            </legend>
            <>
              <CommonTable
                headings={headingsVoucherDetails}
                data={voucherDetails}
                page={0}
                disablePagination={true}
                size={0}>
                <tr>
                  <td colSpan="2"></td>
                  <td className="text-end">Total Amount</td>
                  <td className="text-end">
                    {amountFormatter(totalDrCrAmount()?.totalDrAmount)}
                  </td>
                  <td className="text-end">
                    {amountFormatter(totalDrCrAmount()?.totalCrAmount)}
                  </td>
                </tr>
              </CommonTable>
            </>
          </fieldset>
          <Row>
            <Col xs={3}>
              <Form.Label className="flex align-items-center fw-bold">
                Amount In Words
              </Form.Label>
            </Col>
            <Col>
              <Form.Control
                type="text"
                value={totalDrCrAmountInWords()}
                disabled
              />
            </Col>
          </Row>
          <Row className="mt-2">
            <Col xs={3}>
              <Form.Label className="flex align-items-center fw-bold">
                Narration
              </Form.Label>
            </Col>
            <Col>
              <Form.Control
                as="textarea"
                rows={2}
                disabled={disabledNarration}
                {...register('genParticular')}
                // onChange={handleKeyPress}
              />
            </Col>
          </Row>

          <PreviewFiles hideDeleteBtn={true} files={attachmentFiles} />

          {tabKey === 'unpostedTab' && createById !== userData?.id && (
            <form onSubmit={handleSubmit(_handleSubmit)}>
              <fieldset
                className="border rounded"
                style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                <legend className="float-none w-auto fs-4 fw-bold">
                  Review
                </legend>
                <div className="row">
                  <div className="col">
                    <label>
                      {'Review Comment'} <span className="text-danger">*</span>
                    </label>
                    <CommonInputFields
                      // label={'Review Comment'}
                      errors={errors}
                      type={'textarea'}
                      style={{ minHeight: '200px' }}
                      placeholder={'Write here!'}
                      required={true}
                      name={'reviewComment'}
                      control={control}
                      rules={{ required: true }}
                    />
                  </div>
                </div>
              </fieldset>

              <div
                className="d-flex justify-content-center  gap-3"
                style={{ padding: '10px' }}>
                <Button variant="warning" type="submit">
                  Sent Review
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    reset();
                  }}>
                  Clear
                </Button>
              </div>
            </form>
          )}
          <div className="text-center mt-2">
            {tabKey === 'postedTab' && (
              <form onSubmit={handleSubmit(onSubmit)}>
                <Button type="submit" variant="primary" className="mt-2">
                  Update
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default CreateVoucherReviewPost;

