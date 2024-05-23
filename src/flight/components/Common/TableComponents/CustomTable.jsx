import { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

/**
 * CustomTable Component
 *
 * A table component that renders a customizable table with optional loading state,
 * custom column definitions, and responsive behavior.
 *
 * Props:
 * @param {boolean} tableLoading - Indicates whether the table is in a loading state.
 * @param {Array<Object>} columns - Array of column definitions.
 * @param {Array<Object>} data - Array of data objects to be displayed in the table.
 * @param {boolean} responsive - Determines if the table should be responsive.
 *
 * Column Object Structure:
 * Each column object should have the following properties:
 *   - headerClasses {string, optional} CSS classes for the header cell.
 *   - headerName {string, optional} Text to display in the header cell.
 *   - field {string} Field name associated with the column, should match the property name in the 'data' array.
 *   - bodyClasses {string, optional} CSS classes for the body cell.
 *   - renderCell {function, optional} Function to render the cell content. It receives an object with the 'row' and 'value' properties.
 *
 * Example:
 * const columns = [
 *   {
 *     headerName: "Name",
 *     field: "name",
 *     // ... other optional properties
 *   },
 * ];
 */
const CustomTable = ({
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
        <tr>{isValidColumns && columns?.map(renderHeader)}</tr>
      </thead>

      {tableLoading ? (
        <TableLoaderSkeleton rowCount={tableLoadingRows} />
      ) : isValidColumns && isValidData ? (
        renderTableBody({ data, columns })
      ) : (
        <TableEmptyMessage />
      )}
    </Table>
  );
};

export default CustomTable;

const renderHeader = (
  { headerClasses = 'text-capitalize', headerName = '', field = '' },
  index
) => (
  <th
    key={`table-header-cell-for-${field}-${index}`}
    scope="col"
    className={`${headerClasses}`}>
    {headerName || convertToTitleCase(field)}
  </th>
);

const renderColumn = (
  {
    field = '',
    bodyClasses = '',
    renderCell = ({ value = '' }) => <Fragment>{value}</Fragment>
  },
  index,
  item
) => {
  return (
    <td
      key={`table-body-cell-for${field}-${item?.id ?? index}`}
      className={`${bodyClasses}`}>
      {renderCell({
        index,
        row: item,
        value: item[field] ?? ''
      })}
    </td>
  );
};

const renderTableBody = ({ data = [], columns = [] }) => (
  <tbody>
    {data?.map((item, idx) => (
      <tr key={`table-body-row-${idx}`}>
        {columns.map((col) => renderColumn(col, idx, item))}
      </tr>
    ))}
  </tbody>
);
