import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { AiOutlineClose } from 'react-icons/ai';

// column filter component
function Filter({ column, setExpandedAllRow }) {
  const [rawInput, setRawInput] = useState('');
  const columnFilterValue = column.getFilterValue();

  // Sync local state with table filter value
  useEffect(() => {
    setRawInput(columnFilterValue || '');
  }, [columnFilterValue]);

  const handleClear = () => {
    setRawInput('');
    column.setFilterValue('');
    setExpandedAllRow(true);
  };

  // status dropdown style
  const dropdownStyle = { height: '35px', color: 'black', borderRadius: '7px' };

  const isStatusColumnId = column.id === 'accStatus';
  const isReconGLColumnId = column.id === 'isReconGL';

  if (isStatusColumnId || isReconGLColumnId) {
    return (
      <select
        style={dropdownStyle}
        value={columnFilterValue || ''}
        onChange={(e) => {
          setExpandedAllRow(true);
          column.setFilterValue(e.target.value || '');
        }}>
        <option value={''} className="text-center">
          -- Select --
        </option>
        <option value={true} className="text-center">
          {isReconGLColumnId ? 'Yes' : '  Active'}
        </option>
        <option value={false} className="text-center">
          {isReconGLColumnId ? 'No' : '  In Active'}
        </option>
      </select>
    );
  }

  return (
    <div
      style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        style={{ color: 'black', paddingRight: '25px' }}
        type="text"
        value={rawInput}
        onChange={(e) => {
          setExpandedAllRow(true);
          setRawInput(e.target.value);
          column.setFilterValue(e.target.value.trim() || '');
        }}
        placeholder="Search..."
        className="form-control"
      />
      {rawInput && (
        <AiOutlineClose
          onClick={handleClear}
          style={{
            position: 'absolute',
            right: '8px',
            cursor: 'pointer',
            color: 'red'
          }}
        />
      )}
    </div>
  );
}

// checkbox component
// function IndeterminateCheckbox({ indeterminate, className = '', ...rest }) {
//   const ref = React.useRef(null);

//   React.useEffect(() => {
//     if (typeof indeterminate === 'boolean') {
//       ref.current.indeterminate = !rest.checked && indeterminate;
//     }
//   }, [ref, indeterminate]);

//   return (
//     <input
//       type="checkbox"
//       ref={ref}
//       className={className + ' cursor-pointer'}
//       {...rest}
//     />
//   );
// }

// tree table component
function CustomTreeTable({
  columns,
  data,
  // enableGlobalFilter = true,
  showColumnFilters = false,
  isTree = true,
  isLoading,
  onFilteredDataChange
}) {
  // use states
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState([]);
  const [expanded, setExpanded] = useState({});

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

  // react-table config
  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],

    state: {
      expanded,
      globalFilter,
      columnFilters
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    enableFilters: true,
    // enableColumnFilters: true,
    // globalFilterFn: fuzzyFilter,
    // filterFns: {
    //   myCustomFilter: (rows, columnIds, filterValue) => {
    //     // return the filtered rows
    //     console.log({ rows, columnIds, filterValue });
    //   },
    // },
    globalFilterFn: (row, columnId, filterValue) => {
      return searchValueExists(row?.original, filterValue);
    },

    // getPaginationRowModel: getPaginationRowModel(),
    getSubRows: (row) => row.chartOfAccountTrees,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  // global search values
  const searchValueExists = (obj, value) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        //todo -- check status action
        // if (obj[key] && (obj[key].accName = "accStatus")) {
        //   let statusVal = "";

        //   if (obj[key]?.accStatus?.toString() === "true") {
        //     statusVal = "active";
        //   } else {
        //     statusVal = "inactive";
        //   }

        //   if (statusVal.includes(value.toLowerCase())) {
        //     return true;
        //   }
        // }

        if (searchValueExists(obj[key], value)) {
          return true;
        }
      } else if (Array.isArray(obj[key])) {
        // If it's an array, search within the array's objects
        for (const item of obj[key]) {
          if (searchValueExists(item, value)) {
            return true;
          }
        }
      } else if (
        obj[key] &&
        obj[key].toString().toLowerCase().includes(value.toLowerCase())
      ) {
        return true;
      }
    }
    return false;
  };

  // selected row style function
  const fnSelectedRowStyle = ({ cellValue }) => {
    // background colors
    const DEFAULT_BG = {
      background: 'white',
      color: 'black'
    };

    const SELECTED_BG = {
      background: 'rgba(244, 244, 20, 0.4)',
      color: 'black'
    };

    const filteredColumnsArray = columnFilters?.map((item) => item.value);

    // format td value
    let formattedCellValue = '';

    if (cellValue || cellValue === false) {
      formattedCellValue = cellValue.toString().toLowerCase();
    }

    // set background colors on filtered values
    if (formattedCellValue?.length !== 0) {
      if (globalFilter) {
        if (formattedCellValue?.includes(globalFilter)) {
          return SELECTED_BG;
        } else {
          return DEFAULT_BG;
        }
      } else if (filteredColumnsArray?.length > 0) {
        for (let i = 0; i <= filteredColumnsArray?.length; i++) {
          if (formattedCellValue?.includes(filteredColumnsArray[i])) {
            return SELECTED_BG;
          }
        }
      } else {
        return DEFAULT_BG;
      }
    } else {
      return DEFAULT_BG;
    }
  };

  // headers 1st item style
  const fnFirstColStyle = (index) => {
    if (index === 0) {
      return {
        width: '10px'
      };
    }
  };

  useEffect(() => {
    if (onFilteredDataChange) {
      // Extract the original data from the filtered rows
      const filteredData = table
        .getFilteredRowModel()
        .rows.map((row) => row.original);
      onFilteredDataChange(filteredData, columnFilters);
    }
  }, [table.getFilteredRowModel().rows, onFilteredDataChange]);

  // return table layout with data
  return (
    <div className="p-2">
      {/* global filtering... */}
      {/* {enableGlobalFilter && (
        <div className="mb-3">
          <div className="input-group">
            <div className="form-outline">
              <input
                type="search"
                className="form-control"
                placeholder="Search"
                value={globalFilter || ''}
                onChange={(event) => {
                  setExpanded(true);
                  setGlobalFilter(event.target.value);
                }}
              />
            </div>
          </div>
        </div>
      )} */}

      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header, headerIndex) => {
                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={fnFirstColStyle(headerIndex)}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getCanFilter() &&
                        header.index !== 0 &&
                        showColumnFilters ? (
                          <div>
                            <Filter
                              setExpandedAllRow={setExpanded}
                              column={header.column}
                              // table={table}
                            />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        {isLoading ? (
          <TableLoaderSkeleton rowCount={10} />
        ) : (
          <tbody>
            {table.getRowModel().rows && table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => {
                return (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => {
                      const isReconGL = cell?.row?.original?.isReconGL;
                      const isParent =
                        cell?.row?.original?.isParent?.toLowerCase() === 'p';

                      return (
                        <td
                          key={cell.id}
                          className={`${
                            isReconGL ? 'fst-italic bg-light' : ''
                          } ${isParent ? 'fw-bold' : ''}`}>
                          <span
                            className={`d-inline-block ${isReconGL ? 'bg-light' : ''}`}
                            style={fnSelectedRowStyle({
                              cellValue: cell.getValue(cell.column.id)
                            })}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            ) : (
              <tr className="text-center">
                <td
                  colSpan={columns?.length ?? '6'}
                  className="text-center text-danger">
                  Sorry! No Data Found.
                </td>
              </tr>
            )}
          </tbody>
        )}
      </Table>

      {/* <div className="h-2" />
      <div className="flex items-center gap-2">
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          {'<<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {'<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {'>'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          {'>>'}
        </button>
        <span className="flex items-center gap-1">
          <div>Page</div>
          <strong>
            {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount()}
          </strong>
        </span>
        <span className="flex items-center gap-1">
          | Go to page:
          <input
            type="number"
            defaultValue={table.getState().pagination.pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0
              table.setPageIndex(page)
            }}
            className="border p-1 rounded w-16"
          />
        </span>
        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => {
            table.setPageSize(Number(e.target.value))
          }}
        >
          {[10, 20, 30, 40, 50].map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              Show {pageSize}
            </option>
          ))}
        </select>
      </div>
      <div>{table.getRowModel().rows.length} Rows</div> */}
    </div>
  );
}

export default memo(CustomTreeTable);

