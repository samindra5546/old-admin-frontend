import { useState } from 'react';
import { Table } from 'react-bootstrap';
import ReactPaginationFrontEnd from '../../../flight/components/SharedLayouts/ReactPaginationFrontEnd';
import TableEmptyMessage from '../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { formatNum } from '../../../utilities/helperUtils';

const RouteWiseSummary = ({ data, isLoading }) => {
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
        {currentData?.map((field, i) => (
          <tr key={i + 1} className="p-5 m-5">
            <td>
              {field.route.split(',').map((d, i) => (
                <div key={i + 1}>{d}</div>
              ))}
            </td>
            <td className="text-end">{formatNum(field.gmv)}</td>
            <td className="text-end">{formatNum(field.received)}</td>
            <td className="text-end">{field.tickets}</td>
          </tr>
        ))}
      </tbody>
    );
  } else {
    tableContent = <TableEmptyMessage />;
  }

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Route Wise Summary</h2>
        <Table className="table compact-table">
          <thead>
            <tr>
              <th>Route</th>
              <th className="text-end">GMV</th>
              <th className="text-end">Received</th>
              <th className={data?.length > 0 ? 'text-end' : 'text-center'}>
                Tickets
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

export default RouteWiseSummary;
