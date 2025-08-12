import React, { useState, useCallback, useEffect, useMemo } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonInputFields from '../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import formatDate from '../../utils/formatDate';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CommonTooltip from '../../components/common/CommonTooltip';
// import { SiMicrosoftexcel } from 'react-icons/si';
import { formatDateWithMonth } from '../../utilities/acc_dateFormatter';
import { BsFiletypePdf } from 'react-icons/bs';
import { Fragment } from 'react';
import amountFormatter from '../../utils/other-text';
import { ReportType } from '../../utils/constants';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';
import { FORM_TEXTS } from '../../utils/formText';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../utils/commonFunc';

const BalanceSheet = () => {
  const { REPORT_TITLE_TXT, BAL_SHEET_TXT } = BREADCRUMB_TEXT.report;
  const { CLEAR, GEN_REP } = FORM_TEXTS;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const [reportData, setReportData] = useState([]);
  const [lastItemId, setLastItemId] = useState(null);

  // const { data: { data: reportTypeData = [] } = {} } = useGET(
  //   API.fcr_dropdown_for_report_type__api
  // );

  const { data, isSuccess } = useGET(
    API.CustomizedBalanceSheet,
    searchParam,
    Object.keys(searchParam)?.length > 0
  );

  const fields = [
    // {
    //   type: 'searchableDropdown',
    //   name: 'reportType',
    //   label: 'Report Type',
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   options: reportTypeData,
    //   isRequired: true
    // },
    {
      id: 1,
      title: 'Current Year',
      fields: [
        // {
        //   label: 'From Date',
        //   name: 'fromDate',
        //   type: 'datePicker',
        //   isRequired: true
        // },
        {
          label: 'As on Date',
          name: 'toDate',
          type: 'datePicker',
          isRequired: true
        }
      ]
    },
    {
      id: 2,
      title: 'Comparative Year',
      fields: [
        // {
        //   label: 'From Date',
        //   name: 'previousFromDate',
        //   type: 'datePicker'
        // },
        {
          label: 'As on Date',
          name: 'previousToDate',
          type: 'datePicker'
        }
      ]
    }
  ];

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (reportData?.length > 0) setIsAccordion1Open(!isAccordion1Open);
    else return;
  };

  const {
    handleSubmit,
    setValue,
    // getValues,
    reset,
    control,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          reportType: yup.string().trim().required('Report Type is required'),
          //   fromDate: yup.string().trim().required('From Date is required'),
          toDate: yup.string().trim().required('To Date is required')
        })
        .required()
        .test(
          'dateValidation',
          'Comparative Year as on date must be less than current year',
          (values) => {
            if (!values?.previousToDate) return true;
            const toDate = new Date(values.toDate);
            const previousToDate = new Date(values.previousToDate);
            return previousToDate < toDate;
          }
        )
    ),
    defaultValues: {
      reportType: ReportType.Balance,
      //   fromDate: '',
      toDate: '',
      //   previousFromDate: '',
      previousToDate: ''
    }
  });

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDatePickerChange = (date, name) => {
    setValue(name, date, { shouldDirty: true });
    // setValue(name, formatDate(date), { shouldDirty: true });
  };

  //   const handleDateChange = useCallback(() => {
  //     if (new Date(fromDate) > new Date(toDate)) {
  //       setValue('toDate', fromDate, { shouldDirty: true });
  //     }
  //   }, [fromDate, toDate, setValue]);

  //   useEffect(() => {
  //     handleDateChange();
  //   }, [fromDate, handleDateChange]);

  useEffect(() => {
    setReportData(data?.data);
  }, [data]);

  //   useEffect(() => {
  //     if (new Date(watch('fromDate')) > new Date(watch('toDate'))) {
  //       setValue('toDate', watch('fromDate'), { shouldDirty: true });
  //     }
  //   }, [watch('fromDate')]);

  useEffect(() => {
    if (Object.keys(searchParam)?.length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [searchParam]);

  //   useEffect(() => {
  //     console.log(searchParam);
  //     console.log(Object.keys(searchParam)?.length > 0);
  //   }, [searchParam]);

  const handleReset = () => {
    // isEnabled(true);
    reset();
  };

  const getDateRange = () => {
    const currentYearDateRange = searchParam?.toDate
      ? `${formatDateWithMonth(searchParam?.toDate)}`
      : '';
    const previousYearDateRange = searchParam?.previousToDate
      ? `${formatDateWithMonth(searchParam?.previousToDate)}`
      : '';
    return {
      currentYearDateRange,
      previousYearDateRange
    };
  };

  const onSubmit = (data) => {
    const searchData = {
      ...data,
      //   fromDate: formatDate(data.fromDate),
      toDate: formatDate(data.toDate),
      //   previousFromDate: formatDate(data.previousFromDate),
      previousToDate: formatDate(data.previousToDate)
    };
    setSearchParam(searchData);
    // console.log(searchData);
  };

  const getMaxLevel = useMemo(() => {
    if (!data?.data) return 0;

    let maxLevel = 0;

    const traverse = (nodes) => {
      for (const node of nodes) {
        maxLevel = Math.max(maxLevel, node.clickSequence);
        if (node.financialReportCaptions?.length > 0) {
          traverse(node.financialReportCaptions);
        }
      }
    };

    traverse(data.data);
    return maxLevel;
  }, [data]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isSuccess) setActiveIndex(getMaxLevel);
  }, [isSuccess === true]);

  function filterDataByLevel(data, level) {
    return data
      .filter((item) => item?.clickSequence <= level)
      .map((item) => {
        // Recursively filter the children as well
        if (
          item.financialReportCaptions &&
          item.financialReportCaptions.length > 0
        ) {
          return {
            ...item,
            financialReportCaptions: filterDataByLevel(
              item.financialReportCaptions,
              level
            )
          };
        }
        return item;
      });
  }

  const handleClick = (sequence) => {
    setActiveIndex(sequence);
    const filteredData = filterDataByLevel(data?.data, sequence);
    // console.log(filteredData);
    setReportData(filteredData);
  };

  const pdfTableDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({
        caption = '',
        level = 1,
        order = '',
        amount = '',
        comparableAmount = '',
        financialReportCaptions = [],
        backgroundColor = '',
        isBold = false,
        textAlignment = 'left',
        id = ''
      }) => {
        const currentRow = [
          {
            text: level === 1 ? caption : '',
            bold: isBold ? true : false,
            alignment: textAlignment || 'left',
            fillColor: backgroundColor || '',
            border: [true, false, false, id === lastItemId],
            margin: [0, -3]
          },
          {
            text: level === 2 ? caption : '',
            bold: isBold ? true : false,
            alignment: textAlignment || 'left',
            fillColor: backgroundColor || '',
            border: [false, false, false, id === lastItemId],
            margin: [0, -3]
          },
          {
            text: level === 3 ? caption : '',
            bold: isBold ? true : false,
            alignment: textAlignment || 'left',
            fillColor: backgroundColor || '',
            border: [false, false, false, id === lastItemId],
            margin: [0, -3]
          },
          {
            text: level === 4 ? caption : '',
            bold: isBold ? true : false,
            alignment: textAlignment || 'left',
            fillColor: backgroundColor || '',
            border: [false, false, false, id === lastItemId],
            margin: [0, -3]
          },
          {
            text: displayAmount(amount),
            bold: isBold ? true : false,
            alignment: 'right',
            fillColor: backgroundColor || '',
            border: [true, false, true, id === lastItemId],
            margin: [0, -3]
          },
          {
            text: displayAmount(comparableAmount),
            bold: isBold ? true : false,
            alignment: 'right',
            fillColor: backgroundColor || '',
            border: [true, false, true, id === lastItemId],
            margin: [0, -3]
          }
        ];

        const subRows =
          financialReportCaptions?.length > 0
            ? pdfTableDataRows(financialReportCaptions, level + 1)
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
      color: '#000',
      fillColor: '#d9d9d9',
      border: [true, true, true, true],
      colSpan: 4
    },
    {},
    {},
    {},
    {
      text: [
        `Amount (BDT)\n`,
        { text: `${getDateRange()?.currentYearDateRange}`, fontSize: 7 }
      ],
      bold: true,
      alignment: 'center',
      color: '#000',
      fillColor: '#d9d9d9',
      border: [true, true, true, true]
    },
    {
      text: [
        `Comparable Amount (BDT) \n`,
        { text: `${getDateRange()?.previousYearDateRange}`, fontSize: 7 }
      ],
      bold: true,
      alignment: 'center',
      color: '#000',
      fillColor: '#d9d9d9',
      border: [true, true, true, true]
    }
  ];

  const tableBody = [
    tableColumns,
    ...pdfTableDataRows(reportData, activeIndex)
  ];

  const printPDF = (fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    // console.log(pdfTableDataRows(reportData, activeIndex));

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const reportHeader = `Statement of Financial Position As on to ${getDateRange()?.currentYearDateRange}`;

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 10,
          table: {
            widths: ['*', 70, 70],
            body: [
              [
                {
                  text: reportHeader,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header',
                  border: [false, false, false, false]
                },
                {},
                {}
              ]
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
        { text: '.', color: '#fff' },
        {
          fontSize: 9,
          table: {
            headerRows: 1,
            widths: ['*', '*', '*', '*', 90, 90],
            body: tableBody
          }
          // layout: {
          //   hLineColor: 'gray',
          //   vLineColor: 'gray'
          // }
        }
      ]
    },
    'Balance Sheet'
  );

  return (
    <>
      <PageTitle activeMenu={BAL_SHEET_TXT} motherMenu={REPORT_TITLE_TXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">Balance Sheet Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      onSubmit={handleSubmit(onSubmit)}>
                      <Row>
                        {fields?.map((item) => (
                          <Col
                            key={item?.id}
                            xs={12}
                            sm={12}
                            lg={6}
                            xl={6}
                            xxl={6}>
                            <fieldset
                              className="border border-2 rounded"
                              style={{
                                marginBottom: '2%',
                                paddingLeft: '2%',
                                paddingRight: '2%'
                              }}>
                              <legend className="float-none w-auto fs-4 fw-bold">
                                {item?.title}
                              </legend>

                              {/* Ensure `item.fields` is an array */}
                              {Array.isArray(item?.fields) &&
                                item.fields.map((field) => (
                                  <CommonInputFields
                                    key={field?.name}
                                    control={control}
                                    type={field?.type}
                                    name={field?.name}
                                    label={field?.label}
                                    placeholder={field?.placeholder}
                                    required={field?.isRequired}
                                    errors={errors}
                                    {...(field?.type ===
                                      'searchableDropdown' && {
                                      labelKey: field?.dataLabel,
                                      valueKey: field?.dataValue,
                                      options: field?.options,
                                      isClearable: true
                                    })}
                                    {...(field?.type === 'datePicker' && {
                                      canEdit: true,
                                      min:
                                        field?.name === 'toDate'
                                          ? new Date(fromDate)
                                          : '',
                                      onDateSelect: (e) =>
                                        handleDatePickerChange(e, field?.name)
                                    })}
                                  />
                                ))}
                            </fieldset>
                          </Col>
                        ))}
                      </Row>

                      {errors?.['']?.message && (
                        <p className="text-danger m-0 ps-2 text-center">
                          {errors?.['']?.message}
                        </p>
                      )}

                      {/* action button  */}
                      <div className="col-xl-12 form-group mb-3">
                        <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
                          <button
                            type="reset"
                            className="btn btn-danger px-3"
                            onClick={handleReset}
                            // disabled={!isDirty}
                          >
                            {CLEAR}
                          </button>

                          <button
                            type="submit"
                            className="btn btn-primary px-3"
                            // disabled={!isDirty}
                          >
                            {GEN_REP}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">Report Details</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    {/* <CommonTooltip text={'Excel'}>
                        <button
                          onClick={handleExport}
                          className={`btn btn-info shadow sharp me-1`}
                          disabled={excelLoading}
                          >
                          <SiMicrosoftexcel className="fs-3" />
                        </button>
                      </CommonTooltip> */}

                    <CommonTooltip text={'PDF'}>
                      <button
                        onClick={() => printPDF(`Balance Sheet`)}
                        className={`btn btn-success shadow sharp me-1`}
                        disabled={!data?.data?.length > 0}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>

                    {/* <select
                        className="form-select"
                        style={{ maxWidth: '230px' }}
                        id="is-all-content-in-single-page"
                        name="is-all-content-in-single-page"
                        onChange={(e) => setShowInSinglePage(e?.target?.value)}
                        value={showInSinglePage}
                        disabled={!data?.data?.length > 0}>
                        <option value={'yes'}>One report per page</option>
                        <option value={'no'}>Multiple report per page</option>
                      </select> */}
                  </div>

                  <div
                    className="card"
                    style={{ overflowX: 'auto', minWidth: '300px' }}>
                    <p
                      className="text-center fs-5"
                      //   style={{ border: '1px solid red' }}
                    >
                      {reportHeader}
                    </p>

                    <div className="d-flex gap-3">
                      {Array.from({ length: getMaxLevel }).map((_, index) => (
                        <Button
                          key={index}
                          variant={
                            index + 1 <= activeIndex
                              ? 'primary'
                              : 'outline-primary'
                          }
                          onClick={() => handleClick(index + 1)}
                          className="m-1">
                          {index + 1}
                        </Button>
                      ))}
                    </div>

                    <table
                      className="table table-responsive mt-2"
                      // style={tableStyle}
                      //   style={{
                      //     borderCollapse: 'collapse'
                      //   }}
                    >
                      <thead
                        className="text-center "
                        style={{
                          backgroundColor: '#d9d9d9',
                          border: '1px solid #000'
                        }}>
                        <tr>
                          <th
                            className="p-2 text-wrap"
                            colSpan={4}
                            style={{ border: 'none' }}>
                            Particular
                          </th>

                          <th
                            className="p-2 w-[15%]"
                            style={{
                              border: 'none'
                            }}>
                            Amount (BDT) <br />{' '}
                            <small>
                              {getDateRange()?.currentYearDateRange}
                            </small>
                          </th>
                          <th
                            className="p-2 w-[15%]"
                            style={{
                              border: 'none'
                            }}>
                            Comparable Amount (BDT) <br />{' '}
                            <small>
                              {getDateRange()?.previousYearDateRange}
                            </small>
                          </th>
                        </tr>
                      </thead>

                      <tbody
                        // style={tBodyStyle}
                        valign="middle">
                        <CashFlowTable
                          financialReportCaptions={reportData}
                          //   control={control}
                          setLastItemId={setLastItemId}
                        />
                      </tbody>
                    </table>
                  </div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

const displayAmount = (amount) => {
  if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
    return '-';
  }
  const formattedAmount = amountFormatter(Math.abs(amount));

  return amount > 0 ? `${formattedAmount} Dr.` : `${formattedAmount} Cr.`;
};

const getCommonTableDataStyle = (item, col, isLastRow) => {
  const commonCSS = {
    backgroundColor: item?.backgroundColor || 'transparent',
    paddingLeft: '2rem',
    fontWeight: item?.isBold ? '600' : 'normal',
    textAlign: parseInt(col) > 3 ? 'right' : item?.textAlignment || 'left',
    borderTop: 'none',
    borderBottom: isLastRow ? '1px solid #000' : 'none'
  };

  return parseInt(col) === 1
    ? { ...commonCSS, borderLeft: '1px solid #000' }
    : parseInt(col) > 3
      ? {
          ...commonCSS,
          borderLeft: '1px solid #000',
          borderRight: '1px solid #000'
        }
      : commonCSS;
};

const CashFlowTable = ({ financialReportCaptions, setLastItemId }) => {
  const flattenData = (items) => {
    let result = [];
    items?.forEach((item) => {
      result?.push(item?.id);
      if (item?.financialReportCaptions?.length > 0) {
        result = result?.concat(flattenData(item.financialReportCaptions));
      }
    });
    return result;
  };

  const flatList = flattenData(financialReportCaptions);
  const lastItemId =
    flatList?.length > 0 ? flatList[flatList?.length - 1] : null;

  useEffect(() => {
    setLastItemId(lastItemId);
  }, [lastItemId, setLastItemId]);

  const renderTableRows = (items) => {
    return items?.map((item) => {
      const isLastRow = item?.id === lastItemId;
      // setLastItemId(lastItemId);

      return (
        <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
          {item?.level === 1 && (
            <tr>
              <td
                colSpan={4}
                style={getCommonTableDataStyle(item, 1, isLastRow)}
                className={`text-wrap py-3 `}>
                {item?.caption}
              </td>
              <td
                style={getCommonTableDataStyle(item, 4, isLastRow)}
                className="px-3">
                {displayAmount(item?.amount)}
              </td>
              <td
                style={getCommonTableDataStyle(item, 5, isLastRow)}
                className="px-3">
                {displayAmount(item?.comparableAmount)}
              </td>
            </tr>
          )}

          {item?.level === 2 && (
            <tr>
              <td style={getCommonTableDataStyle(item, 1, isLastRow)}></td>
              <td
                colSpan={3}
                style={getCommonTableDataStyle(item, 2, isLastRow)}
                className="text-wrap">
                {item?.caption}
              </td>
              <td
                style={getCommonTableDataStyle(item, 4, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.amount)}
              </td>
              <td
                style={getCommonTableDataStyle(item, 5, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.comparableAmount)}
              </td>
            </tr>
          )}

          {item?.level === 3 && (
            <tr>
              <td style={getCommonTableDataStyle(item, 1, isLastRow)}></td>
              <td style={getCommonTableDataStyle(item, 2, isLastRow)}></td>
              <td
                colSpan={2}
                style={getCommonTableDataStyle(item, 3, isLastRow)}
                className="text-wrap">
                {item?.caption}
              </td>
              <td
                style={getCommonTableDataStyle(item, 4, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.amount)}
              </td>
              <td
                style={getCommonTableDataStyle(item, 5, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.comparableAmount)}
              </td>
            </tr>
          )}

          {item?.level === 4 && (
            <tr>
              <td style={getCommonTableDataStyle(item, 1, isLastRow)}></td>
              <td style={getCommonTableDataStyle(item, 2, isLastRow)}></td>
              <td style={getCommonTableDataStyle(item, 2, isLastRow)}></td>
              <td
                style={getCommonTableDataStyle(item, 3, isLastRow)}
                className="text-wrap">
                {item?.caption}
              </td>
              <td
                style={getCommonTableDataStyle(item, 4, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.amount)}
              </td>
              <td
                style={getCommonTableDataStyle(item, 5, isLastRow)}
                className="px-3 ">
                {displayAmount(item?.comparableAmount)}
              </td>
            </tr>
          )}

          {item?.financialReportCaptions?.length > 0 &&
            renderTableRows(item?.financialReportCaptions)}
        </Fragment>
      );
    });
  };

  return <>{renderTableRows(financialReportCaptions)}</>;
};

export default BalanceSheet;

