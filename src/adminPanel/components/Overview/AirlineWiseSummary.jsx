import { useState } from 'react';
import { Table } from 'react-bootstrap';
import ReactPaginationFrontEnd from '../../../flight/components/SharedLayouts/ReactPaginationFrontEnd';
import TableEmptyMessage from '../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { formatNum } from '../../../utilities/helperUtils';

const AirlineWiseSummary = ({ data, isLoading }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  const currentData = data?.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  let tableContent;

  if (isLoading) {
    tableContent = <TableLoaderSkeleton />;
  } else if (data?.length > 0) {
    tableContent = (
      <tbody>
        {currentData?.map((field, i) => {
          return (
            <tr key={i + 1}>
              <td>{field.airlinesCode}</td>
              <td className="text-end">{field.tickets}</td>
              <td className="text-end">{formatNum(field.gmv)}</td>
              <td className="text-end">{formatNum(field.received)}</td>
            </tr>
          );
        })}
      </tbody>
    );
  } else {
    tableContent = <TableEmptyMessage />;
  }

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Airline Wise Summary Till Date</h2>
        <Table className="table compact-table">
          <thead>
            <tr>
              <th>Airlines</th>
              <th className="text-end">Tickets</th>
              <th className="text-end">GMV</th>
              <th className={data?.length > 0 ? 'text-end' : 'text-center'}>
                Received
              </th>
            </tr>
          </thead>
          {tableContent}
        </Table>
      </div>

      <ReactPaginationFrontEnd
        data={data}
        itemsPerPage={itemsPerPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default AirlineWiseSummary;
