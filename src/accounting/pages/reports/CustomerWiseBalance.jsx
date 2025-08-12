import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { postingKeyTypes } from '../../utils/constants';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import formatDate from '../../utils/formatDate';
import CommonTable from '../../components/common/CommonTable';
import amountFormatter from '../../utils/other-text';
import usePost from '../../hooks/use-post.hook';
// import useLoadingToast from '../../utils/useLoadingToast';
import GeneralFilters from './FilterComponents/GeneralFilters';
import { isEmptyObject } from '../../utils/commonFunc';
import { useLocation, useNavigate } from 'react-router-dom';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import formatTransaction from './transactionHelper';

const CustomerWiseBalance = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const hostFilterParams = location.state?.hostFilterParams;

  const { REPORT_TITLE_TXT, CUSTOMER_BAL_TXT } = BREADCRUMB_TEXT.report;
  // const { isLoading, startLoading, stopLoading } = useLoadingToast();

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [params, setParams] = useState({});

  const [tableColumn, setTableColumn] = useState([
    { label: 'Customer Number', key: 'customerNumber', value: '' },
    { label: 'Customer Name', key: 'customerName', value: '' },
    { label: 'Agency Code', key: 'agencyCode', value: '' }
  ]);

  const [pdfColumn, setPdfColumn] = useState([]);
  const [pdfRow, setPdfRow] = useState([]);
  const [pdfTotal, setPdfTotal] = useState([]);

  const [pageTotal, setPageTotal] = useState([]);
  const [tableRows, setTableRows] = useState({
    data: [],
    totalPages: 1
  });

  const titleText = 'Customer Wise Balance';

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: CustomersList } = useGET(API.CUSTOMER_DD);
  const CustomersDropDown = useMemo(() => {
    return (
      CustomersList?.data?.map((item) => ({
        // CustomersList?.data?.slice(0, 10)?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [CustomersList]);

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Customer}`
  );
  const TransactionTypeDropDown = useMemo(() => {
    return (
      spglDropDown?.data?.map((item) => ({
        label: `${item?.name} (${item?.indicator})`,
        value: item?.id,
        code: item?.indicator
      })) ?? []
    );
  }, [spglDropDown]);

  const filterSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: false,
      fields: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'indicatorIds',
          label: 'Transaction Type',
          required: true,
          options: TransactionTypeDropDown,
          floatingLabel: true
        }
      ]
    },
    {
      id: 2,
      name: 'generalInfo2',
      title: 'General Selection',
      showLegend: false,
      fields: [
        {
          label: 'As On Date',
          name: 'tillDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
        }
      ]
    },
    {
      id: 3,
      name: 'generalInfo3',
      title: 'General Selection',
      showLegend: false,
      fields: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'accountIds',
          label: 'Customers',
          options: CustomersDropDown,
          required: true,
          floatingLabel: true
        }
      ]
    }
  ];

  const handleAmountButtonClick = (item, indicator) => {
    let indicatorID = [];
    if (indicator?.toLowerCase()?.startsWith('total')) {
      const match = indicator?.match(/\[(.*?)\]/);
      indicatorID = match ? match[1].split(',').map(Number) : [];
    } else {
      const foundIndicator = item?.indicatorWiseBalances?.find(
        (item) => item?.indicator === indicator
      )?.glIndicatorId;
      indicatorID = foundIndicator !== undefined ? [foundIndicator] : [];
    }

    const formData = {
      customerId: item?.accountId,
      customerName: item?.accountName,
      customerNumber: item?.accountNumber,
      documentTypeIds: [],
      indicatorIds: indicatorID,
      fromDate: formatDate(fromDate.current),
      toDate: params?.toDate
    };

    navigate('/customer-ledger', {
      state: {
        filteringParams: formData,
        hostFilterParams: params
      }
    });
  };

  const HoverButton = ({ value, row, item }) => {
    return value !== '-' ? (
      <button
        className="border-0 bg-transparent p-0"
        style={{
          textDecoration: 'underline',
          cursor: 'pointer',
          color: '#0056b3'
        }}
        onClick={() => handleAmountButtonClick(row, `${item?.indicator}`)}>
        {value}
      </button>
    ) : (
      <span>{value}</span>
    );
  };

  const getLabelByCode = (code) => {
    const item = TransactionTypeDropDown?.find((item) => item?.code === code);
    return item ? item?.label : null;
  };

  const fromDate = useRef(null);
  const onSuccess = (message, data) => {
    const apiData = data?.data;
    fromDate.current = data?.data?.fromDate || '';

    //------------------------------ Creating columns ------------------------------
    const fixedColumns = [
      { label: 'Customer Number', key: 'customerNumber', value: '' },
      { label: 'Customer Name', key: 'customerName', value: '' },
      { label: 'Agency Code', key: 'agencyCode', value: '' }
    ];

    // const filteredGrandTotal =
    //   apiData?.grandTotalBalance?.filter(
    //     (item) => Math.abs(parseFloat(item?.balance)) > 0
    //   ) || [];

    const filteredGrandTotal =
      apiData?.grandTotalBalance?.filter(
        (item) =>
          params?.indicatorIds?.find((id) => id === item?.glIndicatorId) ||
          item?.indicator?.toLowerCase()?.startsWith('total')
      ) || [];

    const getKeyForIndicator = (item) =>
      item?.glIndicatorId > 0
        ? item?.isSpGl
          ? `${item?.indicator}Balance`
          : 'balance'
        : 'totalBalance';

    const grandTotalKeys = filteredGrandTotal.map(getKeyForIndicator);

    const createColumn = (item) => ({
      label:
        item?.glIndicatorId > 0
          ? item?.isSpGl
            ? getLabelByCode(item?.indicator)
            : 'Balance'
          : 'Total',
      key: getKeyForIndicator(item),
      value: item?.balance,
      className: 'text-end',
      render: (value, row) => (
        <HoverButton value={value} row={row} item={item} />
      )
    });

    const sortedDynamicColumns = filteredGrandTotal
      .map(createColumn)
      .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));

    setTableColumn([...fixedColumns, ...sortedDynamicColumns]);

    //------------------------------ page total calculation ------------------------------
    const pageWiseMap = new Map(
      apiData?.pageWiseBalance?.map((item) => [
        getKeyForIndicator(item),
        item?.balance
      ]) || []
    );

    const sortedPageTotal = grandTotalKeys
      .map((key) => ({
        label:
          key === 'balance'
            ? 'Balance'
            : key === 'totalBalance'
              ? 'Total'
              : `SPGL ${key.replace('Balance', '')} Balance`,
        key,
        value: pageWiseMap.get(key) || '',
        className: 'text-end'
      }))
      .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));

    setPageTotal(sortedPageTotal);

    //------------------------------ Creating rows ------------------------------
    const dynamicRows =
      apiData?.accountWiseBalanceDetails?.map((item) => {
        const temp = {
          ...item,
          customerNumber: item?.accountNumber,
          customerName: item?.accountName,
          agencyCode: item?.code
        };

        if (item?.indicatorWiseBalances?.length > 0) {
          item?.indicatorWiseBalances?.forEach((itemBalance) => {
            const balanceValue = displayAmount(itemBalance?.balance);
            temp[getKeyForIndicator(itemBalance)] = balanceValue;
          });
        }
        return temp;
      }) || [];

    setTableRows({
      data: dynamicRows,
      totalPages: data?.totalPages || 1
    });

    // stopLoading();
    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    API.GetCustomerWiseBalance,
    onSuccess
  );

  const displayAmount = (amount) => {
    if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
      return '-';
    }
    const formattedAmount = formatTransaction(1, amount);
    return formattedAmount?.amount;
  };

  useEffect(() => {
    if (!isEmptyObject(params)) filterPageWith(params);
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(hostFilterParams)) setParams(hostFilterParams);
  }, [hostFilterParams]);

  const setQuery = (searchParam) => {
    const { tillDate = '', accountIds = [], indicatorIds = [] } = searchParam;

    const formData = {
      toDate: formatDate(tillDate),
      accountIds: accountIds?.map((item) => item.value),
      indicatorIds: indicatorIds?.map((item) => item.value),
      pageSize: 20,
      pageNumber: 1
    };

    setPage(1);
    setSize(20);
    setParams(formData);
  };

  const handlePageChange = (pageNumber) => {
    setParams((prev) => ({ ...prev, pageNumber: pageNumber }));
    setPage(pageNumber);
  };

  const handlePageSizeChange = (pageSize) => {
    setParams((prev) => ({ ...prev, pageSize: pageSize }));
    setSize(pageSize);
  };

  const getTotalRows = (columnsArr, totalsArr) => {
    const keys1 = columnsArr?.map((item) => item.key);
    const keys2 = totalsArr?.map((item) => item.key);

    const matchingKeys = keys1?.filter((key) => keys2?.includes(key));
    const nonMatchingKeys = [...new Set([...keys1, ...keys2])]?.filter(
      (key) => !matchingKeys?.includes(key)
    );

    const pageTotals = matchingKeys.map((key) => {
      const foundItem = totalsArr.find((item) => item.key === key);
      return {
        text: foundItem ? displayAmount(foundItem.value) : '',
        alignment: 'right'
      };
    });

    const grandTotals = matchingKeys.map((key) => {
      const foundItem = columnsArr.find((item) => item.key === key);
      return {
        text: foundItem ? displayAmount(foundItem.value) : '',
        alignment: 'right',
        bold: true
      };
    });

    return [
      [
        ...Array.from({ length: nonMatchingKeys?.length }, (_, index) =>
          index === 0
            ? {
                text: 'Sub Total:',
                alignment: 'right',
                colSpan: nonMatchingKeys?.length
              }
            : {}
        ),
        ...pageTotals
      ],
      [
        ...Array.from({ length: nonMatchingKeys?.length }, (_, index) =>
          index === 0
            ? {
                text: 'Grand Total:',
                alignment: 'right',
                bold: true,
                colSpan: nonMatchingKeys?.length
              }
            : {}
        ),
        ...grandTotals
      ]
    ];
  };

  useEffect(() => {
    const tempPDFcol = tableColumn?.map((item) => ({
      text: item?.label,
      key: item?.key,
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }));

    const tempPDFrow = tableRows?.data?.map((row) => {
      const eachRow = tempPDFcol?.map((col) => ({
        text: row[col?.key],
        alignment: /^.*balance.*$/i.test(col?.key) ? 'right' : 'left'
      }));
      return eachRow;
    });

    setPdfColumn(tempPDFcol);
    setPdfRow(tempPDFrow);
    setPdfTotal(getTotalRows(tableColumn, pageTotal));
  }, [tableColumn]);

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: 'Supplier Wise Balance Report',
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {}
              ],
              [
                {
                  text: `As on date: ${dateFormatter(params?.toDate) || ''}`,
                  colSpan: 3,
                  alignment: 'right'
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
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: Array.from({ length: pdfColumn?.length }, (_, index) =>
              // index === 0 ? '*' : 60
              index > 2 ? 80 : '*'
            ),
            body: [pdfColumn, ...pdfRow, ...pdfTotal]
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    titleText
  );

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <>
      <PageTitle
        activeMenu={CUSTOMER_BAL_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CUSTOMER_BAL_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{titleText} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralFilters
                    sections={filterSection}
                    setFields={setQuery}
                    {...(!isEmptyObject(hostFilterParams) && {
                      filteringParams: {
                        ...hostFilterParams,
                        tillDate: hostFilterParams?.toDate || ''
                      }
                    })}
                  />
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
                  <span className="fs-5 fw-bold">{titleText} Report</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    {/* <CommonTooltip text={'Excel'}>
                      <button
                        onClick={handleExport}
                        className={`btn btn-info shadow sharp me-1`}
                        disabled={excelLoading}>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip> */}

                    {!isEmptyObject(params) && (
                      <CommonTooltip text={'PDF'}>
                        <button
                          onClick={() => printPDF(docDef, titleText)}
                          className={`btn btn-success shadow sharp me-1`}
                          disabled={dataLoading}>
                          <BsFiletypePdf className="fs-3" />
                        </button>
                      </CommonTooltip>
                    )}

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

                  <div className="card">
                    <CommonTable
                      headings={tableColumn}
                      data={tableRows}
                      isLoading={dataLoading}
                      page={page}
                      setPage={handlePageChange}
                      size={size}
                      setSize={handlePageSizeChange}
                      showTopRow={
                        tableRows?.data?.length > 0 && (
                          <tr>
                            <td
                              className="text-end"
                              colSpan="4"
                              style={{ background: '#d9d9d9' }}>
                              <strong>Grand Total :</strong>
                            </td>
                            {tableColumn?.map((heading, colIndex) =>
                              heading?.className === 'text-end' ? (
                                <td
                                  key={colIndex}
                                  className="text-end"
                                  style={{ background: '#d9d9d9' }}>
                                  <strong>
                                    {displayAmount(heading?.value)}
                                  </strong>
                                </td>
                              ) : null
                            )}
                          </tr>
                        )
                      }>
                      {tableRows?.data?.length > 0 && (
                        <tr>
                          <td
                            className="text-end"
                            colSpan="4"
                            style={{ background: '#d9d9d9' }}>
                            Sub Total :
                          </td>
                          {pageTotal?.map((heading, colIndex) =>
                            heading?.className === 'text-end' ? (
                              <td
                                key={colIndex}
                                className="text-end"
                                style={{ background: '#d9d9d9' }}>
                                {displayAmount(heading?.value)}
                              </td>
                            ) : null
                          )}
                        </tr>
                      )}
                    </CommonTable>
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

export default CustomerWiseBalance;

