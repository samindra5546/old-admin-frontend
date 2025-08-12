import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { postingKeyTypes } from '../../utils/constants';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import CommonTable from '../../components/common/CommonTable';
// import GeneralFilters from './FilterComponents/GeneralFilters';
import { getFormattedFileName, isEmptyObject } from '../../utils/commonFunc';
import formatDate from '../../utils/formatDate';
import { useLocation, useNavigate } from 'react-router-dom';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';
import { dateFormatter } from '../../utilities/acc_dateFormatter';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
// import formatTransaction from './transactionHelper';
import amountFormatter from '../../utils/other-text';
import ActivityReportFilter from './FilterComponents/ActivityReportFilter';

const SupplierWiseBalance = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const hostFilterParams = allFilters?.supplierWiseBalanceFilter;
  console.log(locationState);

  const {
    report: { SUPPLIER_BAL_TXT },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [params, setParams] = useState({});

  const [tableColumn, setTableColumn] = useState([
    { label: 'Supplier Number', key: 'supplierNumber', value: '' },
    { label: 'Supplier Name', key: 'supplierName', value: '' },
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

  const titleText = 'Suppler Wise Activity';

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=1`,
  );
  const TransactionTypeDropDown = useMemo(() => {
    return (
      spglDropDown?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        code: item?.code
      })) ?? []
    );
  }, [spglDropDown]);


  const handleAmountButtonClick = (item, reconGlName) => {
    let reconGlId = [];
    if (reconGlName?.toLowerCase()?.startsWith('total')) {
      const match = reconGlName?.match(/\[(.*?)\]/);
      reconGlId = match ? match[1].split(',').map(Number) : [];
    } else {
      const foundIndicator = item?.reconGlWiseBalances?.find(
        (item) => item?.reconGlName === reconGlName
      )?.reconGlId;
      reconGlId = foundIndicator !== undefined ? [foundIndicator] : [];
    }
    //console.log("item", item, "indicator", reconGlName);
    const formData = {
      supplierId: item?.accountId,
      supplierName: item?.accountName,
      supplierNumber: item?.accountNumber,
      accountNumber: item?.accountNumber,
      documentTypeIds: [],
      reconGlIds: reconGlId,
      fromDate: params?.fromDate,
      toDate: params?.toDate,
      filteringAccountType: 1
    };

    navigate('/general-ledger-report', {
      // navigate('/supplier-ledger', {
      state: {
        allFilters: {
          ...allFilters,
          generalLedgerReportFilter: formData,
          // supplierLedgerFilter: formData,
          supplierWiseBalanceFilter: params
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
    });

    // console.log(formData);
  };

  // const HoverButton = ({ value, row, item }) => {
  //   const [isHovered, setIsHovered] = useState(false);

  //   return value !== '-' ? (
  //     <button
  //       className="btn btn-outline-primary"
  //       onMouseEnter={() => setIsHovered(true)}
  //       onMouseLeave={() => setIsHovered(false)}
  //       onClick={() => handleAmountButtonClick(row, `${item?.indicator}`)}>
  //       <span style={{ color: isHovered ? '#fff' : '#000' }}>{value}</span>
  //     </button>
  //   ) : (
  //     <span>{value}</span>
  //   );
  // };

  const HoverButton = ({ value, row, item, isBS }) => {
    if (value === '-') return <span>{value}</span>;

    return isBS ? (
      <button
        className="border-0 bg-transparent p-0"
        style={{
          textDecoration: 'underline',
          cursor: 'pointer',
          color: '#0056b3'
        }}
        // onMouseEnter={(e) => {
        //   e.target.style.color = '#0056b3';
        //   e.target.style.textDecoration = 'underline';
        // }}
        // onMouseLeave={(e) => {
        //   e.target.style.textDecoration = 'none';
        //   e.target.style.color = '#000';
        // }}
        onClick={() => handleAmountButtonClick(row, `${item?.reconGlName}`)}>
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

  const onSuccess = (message, data) => {
    const apiData = data?.data;

    //------------------------------ Creating columns ------------------------------
    const fixedColumns = [
      { label: 'Supplier Number', key: 'supplierNumber', value: '' },
      { label: 'Supplier Name', key: 'supplierName', value: '' },
      { label: 'Agency Code', key: 'agencyCode', value: '' }
    ];

    const filteredGrandTotal =
      apiData?.grandTotalBalance?.filter(
        (item) =>
          params?.reconGlIds?.find((id) => id === item?.reconGlId) ||
          item?.reconGlName?.toLowerCase()?.startsWith('total')
      ) || [];

    // const getKeyForIndicator = (item) =>
    //   item?.glIndicatorId > 0
    //     ? item?.isSpGl
    //       ? `${item?.indicator}Balance`
    //       : 'balance'
    //     : 'totalBalance';

    const getKeyForIndicator = (item) =>
      item?.reconGlId > 0
        ? `${item?.reconGlName}Balance`
        : item?.reconGlName?.substring(0, 7);

    const grandTotalKeys = filteredGrandTotal.map(getKeyForIndicator);

    const createColumn = (item) => {
      console.log("item here", item);
      return {
      // label:
      //   item?.glIndicatorId > 0
      //     ? item?.isSpGl
      //       ? getLabelByCode(item?.indicator)
      //       : 'Balance'
      //     : 'Total',
      label:
        item?.reconGlId > 0
          ? getLabelByCode(item?.reconGlNo)
          : item?.reconGlName?.substring(0, 7) === 'TotalCr'
            ? 'Total Cr'
            : 'Total Dr',
      key: getKeyForIndicator(item),
      value: item?.balance,
      className: 'text-end',
      render: (value, row) => {
        const isBS =
          row?.reconGlWiseBalances?.filter(
            (rowItem) =>
              parseInt(rowItem?.reconGlId) === parseInt(item?.reconGlId)
          )[0]?.statementType === 'BS';

        return <HoverButton value={value} row={row} item={item} isBS={isBS} />;
      }
    }};

    const sortedDynamicColumns = filteredGrandTotal
      ?.map(createColumn)
      // .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));
      ?.sort((a, b) => {
        if (a.key === 'TotalCr' && b.key === 'TotalDr') return 1;
        if (a.key === 'TotalDr' && b.key === 'TotalCr') return -1;

        return 0;
      });

    setTableColumn([...fixedColumns, ...sortedDynamicColumns]);

    //------------------------------ Page total calculation ------------------------------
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
            : key === 'TotalCr'
              ? 'Total Cr'
              : key === 'TotalDr'
                ? 'Total Dr'
                : `SPGL ${key.replace('Balance', '')} Balance`,
        key,
        value: pageWiseMap.get(key) || '',
        className: 'text-end'
      }))
      // .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));
      ?.sort((a, b) => {
        if (a.key === 'TotalCr' && b.key === 'TotalDr') return 1;
        if (a.key === 'TotalDr' && b.key === 'TotalCr') return -1;

        return 0;
      });

    setPageTotal(sortedPageTotal);

    //------------------------------ Creating rows ------------------------------
    const dynamicRows =
      apiData?.accountWiseBalanceDetails?.map((item) => {
        const temp = {
          ...item,
          supplierNumber: item?.accountNumber,
          supplierName: item?.accountName,
          agencyCode: item?.code
        };

        if (item?.reconGlWiseBalances?.length > 0) {
          item?.reconGlWiseBalances?.forEach((itemBalance) => {
            const balanceValue =
              itemBalance?.glIndicatorId > 0
                ? displayAmount(itemBalance?.balance)
                : amountFormatter(Math.abs(itemBalance?.balance));
            temp[getKeyForIndicator(itemBalance)] = balanceValue;
          });
        }
        return temp;
      }) || [];

    setTableRows({
      data: dynamicRows,
      totalPages: data?.totalPages || 1
    });

    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    API.GetSupplierWiseBalance,
    onSuccess
  );

  const displayAmount = (amount) => {
    if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
      return '-';
    }
    // const formattedAmount = formatTransaction(2, amount);
    // return formattedAmount?.amount;

    const formattedAmount = amountFormatter(Math.abs(amount));
    // return formattedAmount;
    return amount > 0 ? `${formattedAmount} Dr.` : `${formattedAmount} Cr.`;
  };

  useEffect(() => {
    if (!isEmptyObject(params)) filterPageWith(params);
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(hostFilterParams)) setParams(hostFilterParams);
  }, [hostFilterParams]);

  const setQuery = (searchParam) => {
    const {
      toDate = '',
      fromDate = '',
      accountIds = [],
      reconGlIds = [],
      isIgnoreZero = true
    } = searchParam;

    const formData = {
      toDate: formatDate(toDate),
      fromDate: formatDate(fromDate),
      accountIds: accountIds?.map((item) => item.value),
      reconGlIds: reconGlIds?.map((item) => item.value),
      isIgnoreZero,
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
        text: foundItem
          ? foundItem?.key === 'TotalCr' || foundItem?.key === 'TotalDr'
            ? amountFormatter(Math.abs(foundItem.value))
            : displayAmount(foundItem.value)
          : '',
        alignment: 'right'
      };
    });

    const grandTotals = matchingKeys.map((key) => {
      const foundItem = columnsArr.find((item) => item.key === key);
      return {
        text: foundItem
          ? foundItem?.key === 'TotalCr' || foundItem?.key === 'TotalDr'
            ? amountFormatter(Math.abs(foundItem.value))
            : displayAmount(foundItem.value)
          : '',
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
      // alignment: /^.*balance.*$/i.test(item?.label) ? 'right' : 'center',
      color: '#fff',
      fillColor: '#14a5ab',
      border: [false, false, false, false]
    }));

    const tempPDFrow = tableRows?.data?.map((row) => {
      const eachRow = tempPDFcol?.map((col) => ({
        text: row[col?.key],
        // alignment: /^.*balance.*$/i.test(col?.key) ? 'right' : 'left'
        alignment: /balance|total/i.test(col?.key) ? 'right' : 'left'
      }));
      return eachRow;
    });

    // console.log(getTotalRows(tableColumn, pageTotal));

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
                  text: `${titleText} Report`,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {}
              ],
              [
                {
                  text: `Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`,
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
              index > 2 ? 70 : '*'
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
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  return (
    <>
      <PageTitle
        activeMenu={SUPPLIER_BAL_TXT}
        motherMenu={TITLE_TEXT}
        pageContent={SUPPLIER_BAL_TXT}
        {...(stepCounter > 0
          ? {
              isBackCallback: () =>
                navigate(goBackRoute?.[stepCounter - 1], {
                  state: {
                    allFilters,
                    stepCounter: stepCounter - 1,
                    goBackRoute: goBackRoute?.slice(0, -1)
                  }
                })
            }
          : {})}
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
                  <ActivityReportFilter
                    setFields={setQuery}
                    TransactionTypeDropDown={TransactionTypeDropDown}
                    {...(!isEmptyObject(hostFilterParams) && {
                      filteringParams: {
                        ...hostFilterParams,
                        fromDate: hostFilterParams?.fromDate || '',
                        toDate: hostFilterParams?.toDate || ''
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
                  </div>

                  <div className="card">
                    <div className="my-3 text-end pe-1">{`Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`}</div>
                    <CommonTable
                      headings={tableColumn}
                      data={tableRows}
                      isLoading={dataLoading}
                      page={page}
                      setPage={handlePageChange}
                      size={size}
                      setSize={handlePageSizeChange}
                      // showTopRow={
                      //   tableRows?.data?.length > 0 && (
                      //     <tr>
                      //       <td
                      //         className="text-end"
                      //         colSpan="4"
                      //         style={{ background: '#d9d9d9' }}>
                      //         <strong>Grand Total :</strong>
                      //       </td>
                      //       {tableColumn?.map((heading, colIndex) =>
                      //         heading?.className === 'text-end' ? (
                      //           <td
                      //             key={colIndex}
                      //             className="text-end"
                      //             style={{ background: '#d9d9d9' }}>
                      //             <strong>
                      //               {heading?.key === 'TotalCr' ||
                      //               heading?.key === 'TotalDr'
                      //                 ? amountFormatter(
                      //                     Math.abs(heading?.value)
                      //                   )
                      //                 : displayAmount(heading?.value)}
                      //             </strong>
                      //           </td>
                      //         ) : null
                      //       )}
                      //     </tr>
                      //   )
                      // }
                    >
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
                                {heading?.key === 'TotalCr' ||
                                heading?.key === 'TotalDr'
                                  ? amountFormatter(Math.abs(heading?.value))
                                  : displayAmount(heading?.value)}
                              </td>
                            ) : null
                          )}
                        </tr>
                      )}
                      {tableRows?.data?.length > 0 && (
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
                                  {heading?.key === 'TotalCr' ||
                                  heading?.key === 'TotalDr'
                                    ? amountFormatter(Math.abs(heading?.value))
                                    : displayAmount(heading?.value)}
                                </strong>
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

export default SupplierWiseBalance;
