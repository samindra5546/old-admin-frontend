import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, { useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import useUrlPagination from '../../hooks/useUrlPagination';
import CustomFilter from './CustomFilter';
import CustomTablePagination from './CustomTablePaginations';

/**
 * @typedef {Object} FilterProps
 * @property {String} name - Primary search input name
 * @property {String} placeholder - Placeholder text to show in the single search bar
 * @property {JSX.Element} child - Filter components to render
 * @property {Object} control - Hook form control
 * @property {Function} resetField - Hooko form resetField that resets a single input
 *
 * @callback SearchCallback
 * @param {Object} param - Prop object for the callback function for search
 */

/**
 * @typedef {Object} PaginationProps
 * @property {Number} page - page number
 * @property {Number} size - size number
 * @property {Number} total - total number
 * @property {Function} setPage - page change setter function
 * @property {Function} setSize - size change setter function
 */

/**
 * @component
 * @param {Object} props - Component props
 * @param {Array.<Object>} props.columns - Table columns
 * @param {String} props.title - Table title
 * @param {Array.<Object>} props.data - Table data
 * @param {Boolean} [props.serverPagination] - Boolean flag that indicates if the table will use server pagination
 * @param {FilterProps} [props.filterProps] - Filter configuration for the table
 * @param {SearchCallback} [props.onSearch] - Callback function to trigger filter search
 * @param {Boolean} [props.isLoading] - Table loading indicator flag
 * @param {Boolean} [props.isHideSearch] - Table default search hide or not - default false
 * @param {Boolean} [props.isHidePagination] - Table pagination hide or not - default false
 * @param {PaginationProps} [props.pagination] - Server pagination local instance values
 * @param {Boolean} [props.isMinimalTable] - Table design minimal or not - default false
 * @param {Boolean} [props.isNoSticky] - Table design sticky or not - default false
 *
 * @returns {JSX.Element}
 */
export const CustomTable = ({
  columns,
  title,
  data = [],
  serverPagination = false,
  pagination,
  filterProps,
  onSearch,
  isLoading = false,
  fieldArray,
  isPrimarySearch,
  isHideSearch = false,
  isHidePagination = false,
  isMinimalTable = false,
  isNoSticky = false,
  setIsDateSelected = () => {}
}) => {
  const [globalFilter, setGlobalFilter] = useState('');
  /**
   * The custom table component use url pagination when it is server pagination.
   * In the case of multiple tables in same page with server pagination it's extends to use local pagination.
   */
  const {
    page: serverPage,
    size: serverSize,
    total: serverTotal,
    setPage,
    setSize
  } = pagination || useUrlPagination();

  const tableInstance = useReactTable({
    data,
    columns,
    manualPagination: !!serverPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    onGlobalFilterChanged: setGlobalFilter,

    state: {
      globalFilter: globalFilter.trim()
    }
  });

  const size = useMemo(() => {
    return serverPagination
      ? serverSize
      : tableInstance?.getState().pagination.pageSize;
  }, [serverPagination, serverSize, tableInstance]);

  const page = useMemo(() => {
    return serverPagination
      ? serverPage
      : tableInstance?.getState().pagination.pageIndex + 1;
  }, [serverPagination, serverPage, tableInstance]);

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <TitleWithFilter
            isServerSide={serverPagination}
            filter={globalFilter}
            onSearch={onSearch}
            props={filterProps}
            setFilter={setGlobalFilter}
            title={title}
            fieldArray={fieldArray}
            isHideSearch={isHideSearch}
            isPrimarySearch={isPrimarySearch}
            setIsDateSelected={setIsDateSelected}
          />

          <section className="card-body py-2 ">
            <div
              className={`custom-tour-table-container mb-2 ${isNoSticky ? 'no-sticky' : ''}`}>
              <Table className="primary-table-bordered table-bordered">
                <TableHeader
                  tableInstance={tableInstance}
                  isMinimalTable={isMinimalTable}
                />

                {isLoading ? (
                  <TableLoader />
                ) : (
                  <TableBody
                    tableInstance={tableInstance}
                    page={page}
                    size={size}
                    isMinimalTable={isMinimalTable}
                  />
                )}
              </Table>
              {tableInstance?.getRowModel()?.rows?.length === 0 && (
                <EmptyTable />
              )}
            </div>

            {!isHidePagination && (
              <CustomTablePagination
                tableInstance={tableInstance}
                dataLength={
                  serverPagination ? serverTotal : (data?.length ?? 0)
                }
                serverPagination={serverPagination}
                isMinimalTable={isMinimalTable}
                pagination={{
                  serverPage,
                  serverSize,
                  serverTotal,
                  setPage,
                  setSize
                }}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

function TableLoader() {
  const tablePlaceholder = useMemo(
    () => (
      <tbody>
        {new Array(10).fill(null).map((_, index) => (
          <tr key={index}>
            <td colSpan={99} className="placeholder-glow">
              <div className="placeholder placeholder-table bg-light w-100" />
            </td>
          </tr>
        ))}
      </tbody>
    ),
    []
  );

  return tablePlaceholder;
}

function EmptyTable() {
  return (
    <div className="d-flex justify-content-center align-items-center ">
      <p className=" text-primary text-center fs-4">No data available.</p>
    </div>
  );
}

const TableHeader = ({ tableInstance, isMinimalTable }) => {
  const headerGroups = tableInstance?.getHeaderGroups() || [];

  return (
    <thead className="thead-primary">
      {headerGroups.map((headerGroup, groupIndex) => (
        <tr key={headerGroup.id}>
          {/* only show SL in the last header group row */}
          {groupIndex === headerGroups.length - 1 && (
            <th scope="col" className={isMinimalTable ? 'py-0' : ''}>
              SL
            </th>
          )}
          {/* empty cell for upper header rows to maintain alignment */}
          {groupIndex !== headerGroups.length - 1 && (
            <th scope="col" className={isMinimalTable ? 'py-0' : ''}></th>
          )}
          {headerGroup?.headers?.map((header) => (
            <th
              colSpan={header.colSpan}
              className={isMinimalTable ? 'py-0' : ''}
              key={header.id}>
              {header.isPlaceholder
                ? null
                : flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
};

const TableBody = ({ tableInstance, page, size, isMinimalTable }) => {
  if (tableInstance?.getRowModel()?.rows?.length === 0) return null;

  return (
    <tbody>
      {tableInstance?.getRowModel()?.rows?.map((row, idx) => (
        <tr key={idx}>
          <td
            className={`text-center fw-bolder ${isMinimalTable ? 'py-1' : ''}`}>
            {(page - 1) * size + (idx + 1)}
          </td>
          {row?.getVisibleCells()?.map((cell, idx) => (
            <td key={idx} className={isMinimalTable ? 'py-1' : ''}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
};

function TitleWithFilter({
  title,
  isServerSide,
  onSearch,
  filter,
  setFilter,
  fieldArray,
  isPrimarySearch,
  isHideSearch,
  setIsDateSelected = () => {}
}) {
  return (
    <section>
      {isServerSide && fieldArray?.length ? (
        <CustomFilter
          fieldArray={fieldArray}
          onSearchCallback={onSearch}
          title={title}
          isPrimarySearch={isPrimarySearch}
          setIsDateSelected={setIsDateSelected}
        />
      ) : (
        !isHideSearch && (
          <section>
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">{title}</h4>
              {!isServerSide && (
                <div className="search-input">
                  <input
                    className="form-control pe-5"
                    type="text"
                    placeholder="Search"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                  {filter && (
                    <AiOutlineCloseCircle
                      className="search-close"
                      onClick={() => setFilter(() => '')}
                    />
                  )}
                </div>
              )}
            </div>
          </section>
        )
      )}
    </section>
  );
}

