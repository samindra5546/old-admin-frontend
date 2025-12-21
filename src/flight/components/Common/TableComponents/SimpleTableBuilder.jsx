import { isValidElement, memo, useCallback, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

/**
 * SimpleTableBuilder Component
 *
 * This component renders a customizable table with optional loading state and responsive behavior.
 * It supports custom column definitions and allows for dynamic cell content rendering.
 *
 * Props:
 * @param {boolean} tableLoading - Indicates whether the table is in a loading state. Default is false.
 * @param {number} tableLoadingRows - Number of skeleton rows to display during loading. Default is 10.
 * @param {Array<Object>} columns - Array of column definitions.
 * @param {Array<Object>} data - Array of data objects to be displayed in the table.
 * @param {boolean} responsive - Determines if the table should be responsive. Default is true.
 *
 * Column Object Structure:
 * Each column object should have the following properties:
 *   - headerClasses {string} CSS classes for the header cell. Default is 'text-capitalize'.
 *   - headerName {string} Text to display in the header cell. If not provided, the field name will be used in title case.
 *   - field {string} Field name associated with the column, should match the property name in the 'data' array.
 *   - bodyClasses {string} CSS classes for the body cell.
 *   - renderCell {function} Function to render the cell content. It receives an object with the 'index', 'row', and 'value' properties.
 *
 * Example:
 * const columns = [
 *   {
 *     headerName: "Name",
 *     field: "name",
 *     headerClasses: "custom-header-class",
 *     bodyClasses: "custom-body-class",
 *     renderCell: ({ row, value }) => <span>{value}</span>,
 *   },
 * ];
 *
 * Usage:
 * <SimpleTableBuilder
 *   tableLoading={true}
 *   tableLoadingRows={5}
 *   columns={columns}
 *   data={data}
 *   responsive={false}
 * />
 */
const SimpleTableBuilder = ({
  tableLoading = false,
  tableLoadingRows = 10,
  columns = [],
  data = [],
  responsive = true
}) => {
  const isValidColumns =
    !!columns && Array.isArray(columns) && columns?.length > 0;
  const isValidData = !!data && Array.isArray(data) && data?.length > 0;

  return (
    <Table
      responsive={responsive}
      className="primary-table-bordered table-bordered table-container">
      <thead className="thead-primary">
        <tr>
          {isValidColumns &&
            columns.map((column, idx) => (
              <MemorizedTableHeader
                key={`table-header-cell-for-${column.field}`}
                index={idx}
                headerName={column.headerName}
                headerClasses={column.headerClasses}
                field={column.field}
                colSpan={column.colSpan}
                rowSpan={column.rowSpan}
              />
            ))}
        </tr>
      </thead>

      {tableLoading && <TableLoaderSkeleton rowCount={tableLoadingRows} />}
      {isValidColumns && isValidData ? (
        <MemorizedTableBody columns={columns} data={data} />
      ) : (
        !tableLoading && <TableEmptyMessage />
      )}
    </Table>
  );
};

const TableHeader = ({
  headerClasses = 'text-capitalize',
  headerName = '',
  field = '',
  colSpan,
  rowSpan,
  index
}) => {
  const [stickyOffset, setStickyOffset] = useState('0px');

  useEffect(() => {
    // Calculate sticky offset for headers as well
    const timer = setTimeout(() => {
      const table = document.querySelector('.primary-table-bordered');
      if (!table) return;

      const rightCol = table.querySelector(
        'th.sticky-col-right, td.sticky-col-right'
      );
      const right2Cols = table.querySelectorAll(
        'th.sticky-col-right-prev, td.sticky-col-right-prev'
      );

      if (rightCol && right2Cols.length > 0) {
        const width = rightCol.offsetWidth;
        setStickyOffset(`${width}px`);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Apply sticky offset as inline style if this is a sticky-col-right-prev header
  const style = headerClasses.includes('sticky-col-right-prev')
    ? { '--sticky-offset': stickyOffset }
    : {};

  return (
    <th
      key={`table-header-cell-for-${field}-${index}`}
      scope="col"
      className={headerClasses}
      colSpan={colSpan}
      rowSpan={rowSpan}
      style={style}>
      {headerName || convertToTitleCase(field)}
    </th>
  );
};

const MemorizedTableHeader = memo(TableHeader);

const TableBody = ({ data, columns }) => {
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = useCallback((idx) => {
    setClickedRowIndex((prev) => (prev === idx ? null : idx));
  }, []);

  useEffect(() => {
    setClickedRowIndex(null);
  }, [data]);

  // Track which cells are hidden due to rowSpan/colSpan
  const hiddenCells = new Set();
  // This is for sticky ore than 1 columns. use sticky-col-right-prev
  useEffect(() => {
    // Wait for DOM layout to complete
    const timer = setTimeout(() => {
      const table = document.querySelector('.primary-table-bordered');
      if (!table) return;

      const rightCol = table.querySelector(
        'th.sticky-col-right, td.sticky-col-right'
      );
      const right2Cols = table.querySelectorAll(
        'th.sticky-col-right-prev, td.sticky-col-right-prev'
      );

      if (rightCol && right2Cols.length > 0) {
        const width = rightCol.offsetWidth;

        right2Cols.forEach((col) => {
          col.style.setProperty('--sticky-offset', `${width}px`);
        });
      }
    }, 100); // slight delay ensures rendering done

    return () => clearTimeout(timer);
  }, [data, columns]);

  return (
    <tbody>
      {data.map((item, rowIdx) => (
        <tr
          key={`table-body-row-${rowIdx + 1}`}
          className={clickedRowIndex === rowIdx ? 'selected-row' : ''}>
          {columns.map(
            (
              {
                field = '',
                bodyClasses = '',
                renderCell,
                colSpan,
                rowSpan
              } = {},
              colIdx
            ) => {
              const cellKey = `${rowIdx}-${colIdx}`;

              // If this cell was hidden by a previous colSpan/rowSpan, skip it
              if (hiddenCells.has(cellKey)) {
                return null;
              }

              let cellContent = item[field] ?? '';
              let cellColSpan = colSpan;
              let cellRowSpan = rowSpan;

              if (renderCell) {
                const rendered = renderCell({
                  index: rowIdx,
                  row: item,
                  value: item[field] ?? ''
                });

                if (
                  rendered &&
                  typeof rendered === 'object' &&
                  !isValidElement(rendered)
                ) {
                  cellContent = rendered.content ?? '';
                  cellColSpan = rendered.colSpan ?? colSpan;
                  cellRowSpan = rendered.rowSpan ?? rowSpan;
                } else {
                  cellContent = rendered;
                }
              }

              // Mark cells hidden for rowSpan
              if (cellRowSpan && cellRowSpan > 1) {
                for (let r = rowIdx + 1; r < rowIdx + cellRowSpan; r++) {
                  hiddenCells.add(`${r}-${colIdx}`);
                }
              }

              // Mark cells hidden for colSpan
              if (cellColSpan && cellColSpan > 1) {
                for (let c = colIdx + 1; c < colIdx + cellColSpan; c++) {
                  hiddenCells.add(`${rowIdx}-${c}`);
                }
              }

              return (
                <td
                  key={`table-body-cell-for-${field}-${colIdx}`}
                  className={bodyClasses ?? ''}
                  colSpan={cellColSpan}
                  rowSpan={cellRowSpan}
                  onClick={() => {
                    if (
                      field !== 'actions' &&
                      !bodyClasses.includes('form-field')
                    ) {
                      handleClick(rowIdx);
                    }
                  }}>
                  {cellContent}
                </td>
              );
            }
          )}
        </tr>
      ))}
    </tbody>
  );
};

const MemorizedTableBody = memo(TableBody);

export default memo(SimpleTableBuilder);
