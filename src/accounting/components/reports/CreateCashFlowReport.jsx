import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
import amountFormatter from '../../utils/other-text';
import CashFlowReportValidationSchema from '../centralconfiguration/validation/cashFlowReportValidationSchema';
import AccDatePickerController from '../common/AccDatePickerController';
import CommonTooltip from '../common/CommonTooltip';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../pages/reports/vfs_fonts';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const displayAmount = (amount) => {
  let finalValue = 0;
  if (amount > 0) finalValue = `${amountFormatter(amount)}`;
  else {
    finalValue = `(${amountFormatter(Math.abs(amount))})`;
  }
  return finalValue;
};

const CashFlowTable = ({ cashFlowCaptions }) => {
  const renderTableRows = (items) => {
    return items?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.level === 1 && (
          <tr>
            <td className="p-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
            <td className="px-3">
              <strong>{displayAmount(item?.balance)}</strong>
            </td>
          </tr>
        )}

        {item?.level === 2 && (
          <tr>
            <td></td>
            <td className="py-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td className="px-3">
              <strong>{displayAmount(item?.balance)}</strong>
            </td>
          </tr>
        )}

        {item?.level === 3 && (
          <tr>
            <td></td>
            <td></td>
            <td className="text-end">
              <span>{item?.caption}</span>
            </td>

            <td className="text-end px-3">{displayAmount(item?.balance)}</td>
          </tr>
        )}

        {item?.cashFlowCaptions?.length > 0 &&
          renderTableRows(item?.cashFlowCaptions)}
      </Fragment>
    ));
  };

  return <>{renderTableRows(cashFlowCaptions)}</>;
};

// form texts
const { PREVIEW, CLEAR } = FORM_TEXTS;

const CreateCashFlowReport = () => {
  const [queryParams, setQueryParams] = useState({});
  const { data } = useGET(API.GetCashFlowReport, queryParams);

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    watch, 
    formState: { isDirty }
  } = useForm({
    resolver: yupResolver(CashFlowReportValidationSchema),
    defaultValues: {
      branchId: 2,
      toDate: new Date(new Date().setHours(0, 0, 0, 0))
    }
  });

  const _handleSubmit = (data) => {
    const formData = {
      ...data,
      toDate: formatDate(data?.toDate)
    };

    setQueryParams(formData);

    console.log(formData);
  };

  const pdfTableDataRows = (items = []) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({ caption, level, balance, cashFlowCaptions }) => {
        const currentRow = [
          {
            text: level === 1 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: ''
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
            // margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text: level === 2 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: '',
            border: [true, true, false, true]
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          },
          {
            text: level === 3 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: '',
            border: [false, true, true, true]
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          },
          {
            text: displayAmount(balance),
            bold: level === 1 || level === 2 ? true : false,
            alignment: level === 1 || level === 2 ? 'left' : 'right'
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          }
        ];

        const subRows =
          cashFlowCaptions?.length > 0
            ? pdfTableDataRows(cashFlowCaptions)
            : [];

        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const tableColumns = [
    {
      text: 'Particular',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Details',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false],
      colSpan: 2
    },
    {},
    {
      text: 'Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const tableBody = [tableColumns, ...pdfTableDataRows(data?.data, 0)];

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'Cash Flow Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    // pageOrientation: reportType === 'details' ? 'landscape' : 'portrait',
    styles: {
      header: {
        fontSize: 12,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', 85, 85],
          body: [
            [
              {
                text: 'Cash Flow Report',
                colSpan: 3,
                alignment: 'center',
                style: 'header',
                border: [false, false, false, false]
              },
              {},
              {}
            ]
            // [
            //   {
            //     text: `${dateFormatter(queryParams?.fromDate) || ''} To ${dateFormatter(queryParams?.toDate) || ''}`,
            //     colSpan: 3,
            //     alignment: 'center'
            //   },
            //   {},
            //   {}
            // ]
          ]
        }
        // layout: {
        //   hLineColor: function (i, node) {
        //     return i === 0 || i === node.table.body.length ? 'black' : 'gray';
        //   },
        //   vLineColor: function (i, node) {
        //     return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
        //   }
        // }
      },
      // { text: '.', color: '#fff' },
      {
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: ['*', '*', '*', 75],
          body: tableBody
        },
        layout: {
          hLineColor: 'gray',
          vLineColor: 'gray',
          fillColor: function (rowIndex, node, columnIndex) {
            return rowIndex % 2 === 0 ? '#e1e1e3' : null;
          }
        }
      }
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
    // .download(`${fileName + Date.now()}.pdf`);
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            <Col xs={6} md={6} lg={6}>
              <div className="form-group row mb-3">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-validFrom">
                  As on Date
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8">
                  <AccDatePickerController
                    control={control}
                    name={'toDate'}
                    dateOnly
                    canEdit
                  />
                </div>
              </div>
            </Col>
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-2 gap-3">
            <button
              type="reset"
              disabled={!isDirty}
              className="btn btn-danger mt-2"
              onClick={() => reset()}>
              {CLEAR}
            </button>

            <Button
              type="submit"
              variant="primary"
              className="mt-2"
            >
              {PREVIEW}
            </Button>
          </div>
        </form>
      </div>

      <div className="mt-5">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'Print'}>
            <button
              // onClick={() => console.log(tableBody)}
              onClick={() => printPDFprint(docDef, 'Cash Flow Report')}
              className={`btn btn-primary shadow sharp me-1`}
              // disabled={isLoading || trialBalanceDataLoading}
            >
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() => printPDF(docDef, 'Cash Flow Report')}
              className={`btn btn-success shadow sharp me-1`}
              // disabled={isLoading || trialBalanceDataLoading}
            >
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          {/* <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || trialBalanceDataLoading}
            >
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip> */}
        </div>

        <table
          className="table table-responsive table-striped mt-5"
          // style={tableStyle}
        >
          <thead className="text-center thead-primary">
            <tr>
              <th className="p-2 text-white text-wrap">Particular</th>
              <th className="p-2 text-white text-wrap" colSpan={2}>
                Details
              </th>
              <th className="p-2 text-white w-25">Balance</th>
            </tr>
          </thead>

          <tbody
            // style={tBodyStyle}
            valign="middle">
            <CashFlowTable cashFlowCaptions={data?.data} control={control} />
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CreateCashFlowReport;
