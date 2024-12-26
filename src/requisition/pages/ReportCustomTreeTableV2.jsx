import React, { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { Table } from 'react-bootstrap';
import { BsChevronRight, BsChevronDown } from 'react-icons/bs';
import amountFormatter from '../../accounting/utils/other-text';

const ReportCustomTreeTableV2 = ({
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
  isExpandedByDefault = false,
  isTree = true
}) => {
  const [expanded, setExpanded] = useState({});
  const [maxDepth, setMaxDepth] = useState(1);

  const toggleLevelExpansion = (level) => {
    const updatedExpanded = {};
    table.getRowModel().rows.forEach((row) => {
      if (row.depth < level && row.getCanExpand()) {
        updatedExpanded[row.id] = true; // Expand this row
      } else {
        updatedExpanded[row.id] = false; // Collapse this row
      }
    });
    setExpanded(updatedExpanded);
    const nextButton = level + 1;
    if (calculatedMaxDepth >= nextButton) {
      setMaxDepth(level + 1);
    } else table.toggleAllRowsExpanded(true);
  };

  // const columnList = useMemo(() => columns, [columns]);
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
                        <BsChevronDown style={{ cursor: 'pointer' }} />
                      ) : (
                        <BsChevronRight style={{ cursor: 'pointer' }} />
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

  const dataList = useMemo(() => data, [data]);

  const calculatedMaxDepth = useMemo(() => {
    let maxDepth = 0;

    function traverse(node, currentDepth) {
      if (!node) return;
      maxDepth = Math.max(maxDepth, currentDepth);

      if (Array.isArray(node.subTrees)) {
        node.subTrees.forEach((child) => traverse(child, currentDepth + 1));
      }
    }

    data.forEach((item) => traverse(item, 1));
    return maxDepth - 1;
  }, [data]);

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      expanded
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    getSubRows: (row) => row.subTrees,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  useEffect(() => {
    if (isExpandedByDefault) {
      setMaxDepth(calculatedMaxDepth);
      table.toggleAllRowsExpanded(isExpandedByDefault);
    }
  }, [table, isExpandedByDefault]);

  return (
    <div>
      <div className="mb-3">
        {[...Array(maxDepth)].map((_, index) => (
          <button
            key={index + 1}
            onClick={() => toggleLevelExpansion(index + 1)}
            className="btn btn-primary me-2">
            Level {index + 1}
          </button>
        ))}
      </div>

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
                    className={isTextEnd ? 'text-end' : ''}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </div>
                    )}
                  </th>
                );
              })}

              {actionIcons && (
                <th
                  scope="col"
                  className="text-center sticky-col-right"
                  style={{ width: '5%' }}>
                  Action
                </th>
              )}
            </tr>
          ))}
        </thead>
        {isLoading ? (
          <tbody>
            <tr>
              <td colSpan={colSpan}>Loading...</td>
            </tr>
          </tbody>
        ) : (
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={row.original?.isParent === 'P' ? 'fw-bold' : ''}>
                {row.getVisibleCells().map((cell, index) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
                {actionIcons && (
                  <td className="text-center">{/* Add action icons here */}</td>
                )}
              </tr>
            ))}
          </tbody>
        )}
      </Table>
    </div>
  );
};

export default ReportCustomTreeTableV2;

