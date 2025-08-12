import React, { memo, useMemo, useState, Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { BsArrowDown, BsArrowUp, BsArrowDownUp } from 'react-icons/bs';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import CommonTooltip from './CommonTooltip';
import { scrollToTopOnAction } from '../../../utilities/helperUtils';
import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';
import TableLoaderSkeleton from '../../../flight/components/SharedLayouts/TableLoaderSkeleton';

const SortingCommonTable = ({
  columns,
  data,
  actionIcons = [],
  isActionSticky = false,
  isHeaderSticky = false,
  page,
  setPage,
  size,
  setSize,
  totalPages,
  isLoading,
  headerWrap = true,
  children
}) => {
  function CActionButton({ action, index, item }) {
    return (
      <CommonTooltip text={action?.tooltip}>
        <button
          key={index}
          onClick={() => {
            action?.handler(item);
            scrollToTopOnAction();
          }}
          className={` btn  shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }} // Set the background color
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {action?.icon}
        </button>
      </CommonTooltip>
    );
  }

  const stickyCSS = {
    position: 'sticky',
    right: '0',
    zIndex: '10'
  };

  const stickyHeaderCSS = {
    position: 'sticky',
    top: '0',
    zIndex: '9'
  };

  const columnCount = columns.length + (actionIcons ? 1 : 0);

  const [sorting, setSorting] = useState([]);

  // columns
  const columnList = useMemo(() => columns, [columns]);

  // data
  const dataList = useMemo(() => data, [data]);

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      sorting
    },
    manualPagination: true,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  return (
    <>
      <div
        style={{
          ...(isHeaderSticky
            ? {
                maxHeight: '500px',
                overflowY: 'auto'
              }
            : {})
        }}>
        <Table
          responsive={!isHeaderSticky}
          className="primary-table-bordered table-bordered"
          style={{ margin: 0, padding: 0 }}>
          <thead className="thead-primary">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <th
                      scope="col"
                      key={header.id}
                      colSpan={header.colSpan}
                      className={headerWrap ? 'text-wrap' : ''}
                      style={{
                        ...(isHeaderSticky ? { ...stickyHeaderCSS } : {})
                      }}>
                      {header.isPlaceholder ? null : (
                        <div
                          onClick={header.column.getToggleSortingHandler()}
                          style={{
                            cursor: header.column.getCanSort()
                              ? 'pointer'
                              : 'auto'
                          }}>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}{' '}
                          {''}
                          {header.column.getCanSort() && (
                            <>
                              {header.column.getIsSorted() ? (
                                header.column.getIsSorted() === 'desc' ? (
                                  <BsArrowDown />
                                ) : (
                                  <BsArrowUp />
                                )
                              ) : (
                                <BsArrowDownUp />
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </th>
                  );
                })}

                {actionIcons?.length > 0 && (
                  <th
                    scope="col"
                    className="text-center sticky-col-right"
                    style={{
                      width: '5%',
                      ...(isHeaderSticky ? { ...stickyHeaderCSS } : {}),
                      ...(isActionSticky ? { ...stickyCSS } : {})
                    }}>
                    {columnList?.length > 0 ? 'Action' : null}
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
                      return (
                        <tr key={row.id}>
                          {row.getVisibleCells().map((cell) => {
                            return (
                              <td
                                key={cell.id}
                                className={
                                  cell.column.columnDef.meta?.className
                                }>
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </td>
                            );
                          })}
                          {/* <td>
                            <button
                              className="btn btn-primary"
                              onClick={() => onActionClick(row.original)}>
                              Action
                            </button>
                          </td> */}
                          {actionIcons?.length > 0 && (
                            <td
                              className="sticky-col-right"
                              style={{
                                ...(isActionSticky
                                  ? {
                                      ...stickyCSS,
                                      zIndex: '9',
                                      backgroundColor: '#fff'
                                    }
                                  : {})
                              }}>
                              <div className="d-flex gap-1 justify-content-center">
                                {actionIcons?.map((action, index) => (
                                  <Fragment key={index}>
                                    <CActionButton
                                      action={action}
                                      index={index}
                                      item={row.original}
                                    />
                                  </Fragment>
                                ))}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    {children}
                  </>
                ) : (
                  <tr className="text-center">
                    <td
                      colSpan={columnCount}
                      className="text-center text-danger">
                      Sorry! No Data Found.
                    </td>
                  </tr>
                )}
              </>
            </tbody>
          )}
        </Table>
      </div>

      {dataList?.length > 0 && (
        <div className="d-flex gap-2 justify-content-between align-items-center pt-4">
          <div>
            <select
              name="page"
              id="page"
              className="form-select"
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
            </select>
          </div>

          <ReactPagination
            currentPage={page || 1}
            setCurrentPage={setPage}
            totalPages={totalPages || 1}
          />
        </div>
      )}
    </>
  );
};

export default memo(SortingCommonTable);

