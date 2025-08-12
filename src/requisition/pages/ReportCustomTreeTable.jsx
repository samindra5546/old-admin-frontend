import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, {
  memo,
  useMemo,
  useState,
  Fragment,
  useEffect,
  useRef
} from 'react';
import { Table } from 'react-bootstrap';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';
import TableLoaderSkeleton from '../../shared/components/table/TableLoaderSkeleton';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import popOverStyle from './common.module.css';

// function CActionButton({ action, index, item }) {
//   return (
//     <CommonTooltip text={action?.tooltip}>
//       <button
//         key={index}
//         onClick={() => {
//           action?.handler(item);
//           // scrollToTopOnAction();
//         }}
//         className={`btn  shadow btn-xs sharp me-1 ${action?.bgColor}`}
//         style={{
//           backgroundColor: action?.bgColor
//         }} // Set the background color
//         disabled={action?.disableHandler && action?.disableHandler(item)}>
//         {action?.icon}
//       </button>
//     </CommonTooltip>
//   );
// }

function CActionButton({ action, index, item }) {
  const [showPopover, setShowPopover] = useState(false);
  // const [position, setPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const handleLeftClick = () => {
    if (!showPopover) {
      action?.handler(item);
    }
  };

  const handleRightClick = (e) => {
    e.preventDefault();

    // const rect = buttonRef.current.getBoundingClientRect();
    // console.log(rect);
    // setPosition({ top: rect.bottom + 5, left: rect.left });
    setShowPopover(true);
  };

  const handleOpenInNewTab = () => {
    action?.handler(item, true);
    setShowPopover(false);

    // window.open(`/ledger-report-summary`, '_blank');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        !buttonRef.current.contains(e.target)
      ) {
        setShowPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <CommonTooltip text={action?.tooltip}>
        <button
          key={index}
          ref={buttonRef}
          onClick={handleLeftClick}
          onContextMenu={!!action?.isPopOver ? handleRightClick : null}
          className={`btn  shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }}
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {action?.icon}
        </button>
      </CommonTooltip>

      {showPopover && (
        <div
          ref={popoverRef}
          className={`${popOverStyle.customPopoverBox} border rounded p-2 bg-white shadow`}
          style={{
            position: 'absolute',
            top: 0,
            right: 30,
            // top: position.top,
            // left: position.left,
            zIndex: 9999
          }}>
          <button className="btn btn-link p-0" onClick={handleOpenInNewTab}>
            Open in New Tab
          </button>
        </div>
      )}
    </div>
  );
}

const ReportCustomTreeTable = ({
  columns,
  data,
  totalCr = null,
  totalDr = null,
  summaryText = null,
  summaryTextColSpan = 2,
  gtClosingBalance = null,
  gtOpeningBalance = null,
  gtCrAmount = null,
  gtDrAmount = null,
  isLoading,
  actionIcons,
  isActionSticky = true,
  checkPermission = false,
  colSpan = 4,
  isExpandedByDefault = true,
  isTree = true
}) => {
  const stickyCSS = {
    position: 'sticky',
    right: '0',
    zIndex: '1'
  };

  const [expanded, setExpanded] = useState({});

  // useEffect(() => {
  //   if (isExpandedByDefault) {
  //     const initialExpanded = {};
  //     data?.forEach((row, index) => {
  //       initialExpanded[index] = true;
  //       if (row.subTrees) {
  //         row.subTrees.forEach((subRow, subIndex) => {
  //           initialExpanded[`${index}_${subIndex}`] = true;
  //         });
  //       }
  //     });
  //     setExpanded(initialExpanded);
  //   }
  // }, [data, isExpandedByDefault]);

  // columns
  const columnList = useMemo(
    () =>
      columns?.length
        ? columns?.map((column, index) => {
            let newColumnList = { ...column };
            if (index === 0 && isTree) {
              return {
                id: 'headerOfCustomTable' + column?.accessorKey,
                accessorKey: column?.accessorKey,
                header: ({ table }) => (
                  <>
                    <button
                      {...{
                        onClick: table.getToggleAllRowsExpandedHandler(),
                        style: {
                          cursor: 'pointer',
                          border: 'none',
                          background: 'none'
                        }
                      }}>
                      {table.getIsAllRowsExpanded() ? (
                        <BsChevronDown />
                      ) : (
                        <BsChevronRight />
                      )}
                    </button>
                    {column?.header}
                  </>
                ),
                cell: ({ row, getValue }) => (
                  <div
                    style={{
                      paddingLeft: `${row.depth * 1}rem`
                    }}>
                    <>
                      {row.getCanExpand() ? (
                        <button
                          {...{
                            onClick: row.getToggleExpandedHandler(),
                            style: {
                              cursor: 'pointer',
                              border: 'none',
                              background: 'none'
                            }
                          }}>
                          {row.getIsExpanded() ? (
                            <BsChevronDown />
                          ) : (
                            <BsChevronRight />
                          )}
                        </button>
                      ) : (
                        '🔵'
                      )}
                      {getValue()}
                    </>
                  </div>
                )
              };
            }
            return newColumnList;
          })
        : [],
    [columns, isTree]
  );

  // data
  const dataList = useMemo(() => data, [data]);

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      expanded
      //   globalFilter,
      //   columnFilters
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    // onGlobalFilterChange: setGlobalFilter,
    // onColumnFiltersChange: setColumnFilters,
    // enableFilters: true,
    // enableColumnFilters: true,
    // globalFilterFn: fuzzyFilter,
    // filterFns: {
    //   myCustomFilter: (rows, columnIds, filterValue) => {
    //     // return the filtered rows
    //     console.log({ rows, columnIds, filterValue });
    //   },
    // },
    // globalFilterFn: (row, columnId, filterValue) => {
    //   return searchValueExists(row?.original, filterValue);
    // },

    // getPaginationRowModel: getPaginationRowModel(),
    getSubRows: (row) => row.subTrees,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  useEffect(() => {
    table.toggleAllRowsExpanded(isExpandedByDefault);
  }, [table, isExpandedByDefault]);

  // selected row style function
  //   const fnSelectedRowStyle = ({ cellValue }) => {
  //     // background colors
  //     const DEFAULT_BG = {
  //       background: 'white',
  //       color: 'black'
  //     };

  //     const SELECTED_BG = {
  //       background: 'rgba(244, 244, 20, 0.4)',
  //       color: 'black'
  //     };

  //     const filteredColumnsArray = columnFilters?.map((item) => item.value);

  //     // format td value
  //     let formattedCellValue = '';

  //     if (cellValue || cellValue === false) {
  //       formattedCellValue = cellValue.toString().toLowerCase();
  //     }

  //     // set background colors on filtered values
  //     if (formattedCellValue?.length !== 0) {
  //       if (globalFilter) {
  //         if (formattedCellValue?.includes(globalFilter)) {
  //           return SELECTED_BG;
  //         } else {
  //           return DEFAULT_BG;
  //         }
  //       } else if (filteredColumnsArray?.length > 0) {
  //         for (let i = 0; i <= filteredColumnsArray?.length; i++) {
  //           if (formattedCellValue?.includes(filteredColumnsArray[i])) {
  //             return SELECTED_BG;
  //           }
  //         }
  //       } else {
  //         return DEFAULT_BG;
  //       }
  //     } else {
  //       return DEFAULT_BG;
  //     }
  //   };

  // headers 1st item style
  const fnFirstColStyle = (index) => {
    if (index === 0) {
      return {
        width: '10px'
      };
    }
  };

  return (
    <div>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header, headerIndex) => {
                const isTextEnd =
                  headerIndex >=
                  headerGroup.headers.length - (Number(colSpan) - 2);
                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={fnFirstColStyle(headerIndex)}
                    className={isTextEnd ? 'text-end' : ''}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {/* {header.column.getCanFilter() &&
                        header.index !== 0 &&
                        showColumnFilters ? (
                          <div>
                            <Filter
                              setExpandedAllRow={setExpanded}
                              column={header.column}
                              table={table}
                            />
                          </div>
                        ) : null} */}
                      </div>
                    )}
                  </th>
                );
              })}

              {actionIcons && (
                <th
                  scope="col"
                  className="text-center sticky-col-right"
                  style={{
                    width: '5%',
                    ...(isActionSticky ? { ...stickyCSS } : {})
                  }}>
                  Action
                </th>
              )}
            </tr>
          ))}
        </thead>
        {isLoading ? (
          <TableLoaderSkeleton rowCount={10} />
        ) : (
          <tbody>
            <>
              {table.getRowModel().rows &&
              table.getRowModel().rows.length > 0 ? (
                <>
                  {table.getRowModel().rows.map((row) => {
                    const isParent =
                      row.original?.isParent.toUpperCase() === 'P';
                    return (
                      <tr
                        key={row.id}
                        className={
                          row.original?.isParent.toUpperCase() === 'P'
                            ? 'fw-bold'
                            : ''
                        }>
                        {row.getVisibleCells().map((cell, index) => {
                          const isTextEnd =
                            index >=
                            row.getVisibleCells().length -
                              (Number(colSpan) - 2);
                          return (
                            <td
                              key={cell.id}
                              className={isTextEnd ? 'text-end' : ''}>
                              <span
                                className="d-inline-block"
                                //   style={fnSelectedRowStyle({
                                //     cellValue: cell.getValue(cell.column.id)
                                //   })}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </span>
                            </td>
                          );
                        })}
                        {!isParent && actionIcons && (
                          <td
                            className="sticky-col-right"
                            style={{
                              ...(isActionSticky
                                ? { ...stickyCSS, backgroundColor: '#fff' }
                                : {})
                            }}>
                            <div className="d-flex gap-1 justify-content-center">
                              {actionIcons?.map((action, index) => (
                                <Fragment key={index}>
                                  {checkPermission ? (
                                    action?.isShow &&
                                    action?.isShow(row.original) ? (
                                      <CActionButton
                                        action={action}
                                        index={index}
                                        item={row.original}
                                      />
                                    ) : (
                                      <button
                                        disabled
                                        className="btn btn-xs sharp me-1"
                                      />
                                    )
                                  ) : (
                                    <CActionButton
                                      action={action}
                                      index={index}
                                      item={row.original}
                                    />
                                  )}
                                </Fragment>
                              ))}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {summaryText && (
                    <tr className="text-center">
                      <td
                        colSpan={summaryTextColSpan}
                        className="fw-bold text-end">
                        {summaryText}
                      </td>
                      {colSpan === 6 ? (
                        <>
                          <td className="fw-bold text-end">
                            {gtOpeningBalance}
                          </td>
                          <td className="fw-bold text-end">{gtDrAmount}</td>
                          <td className="fw-bold text-end">{gtCrAmount}</td>
                          <td className="fw-bold text-end">
                            {gtClosingBalance}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="fw-bold text-end">{totalDr}</td>
                          <td className="fw-bold text-end">{totalCr}</td>
                        </>
                      )}
                    </tr>
                  )}
                </>
              ) : (
                <tr className="text-center">
                  <td colSpan={colSpan} className="text-center text-danger">
                    Sorry! No Data Found.
                  </td>
                </tr>
              )}
            </>
          </tbody>
        )}
      </Table>
    </div>
  );
};

export default memo(ReportCustomTreeTable);

