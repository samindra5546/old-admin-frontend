import { formatNum } from '../../../utilities/helperUtils';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';
import { useGetQuery } from '../../../shared/api/Mutations';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import useLocalPagination from '../../../shared/hooks/useLocallPagination';

export const PropertySummary = ({ queryData }) => {
  const columnHelper = createColumnHelper();
  const { page, size, total, setPage, setSize, setPagination } =
    useLocalPagination();

  const { data: hotelData, isLoading: isLoadingHotelData } = useGetQuery(
    ['hotelData', page, size, queryData?.fromDate, queryData?.toDate],
    `/dashboard/hotelWiseData`,
    {
      onSuccess: (res) => {
        if (res) {
          const { content, ...rest } = res;
          setPagination(rest);
        }
      },
      onError: () => {
        setPagination({ pageNumber: 1, pageSize: 10, totalElements: 0 });
      }
    },
    {
      fromDate: queryData?.fromDate ?? '',
      toDate: queryData?.toDate ?? '',
      pageNumber: page,
      pageSize: size
    }
  );

  const columns = [
    columnHelper.accessor('name', {
      header: () => <span>Hotel Name</span>
    }),
    columnHelper.accessor('count', {
      header: () => <span>Booking</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('nights', {
      header: () => <span>Nights</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('gmv', {
      header: () => <span>GMV</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    }),
    columnHelper.accessor('totalReceived', {
      header: () => <span>Received</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    })
  ];

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Property Wise Summary</h2>
        <CustomTable
          columns={columns}
          data={hotelData?.content}
          title=""
          isLoading={isLoadingHotelData}
          serverPagination
          pagination={{ page, size, total, setPage, setSize }}
          isHideSearch
          isMinimalTable
          isNoSticky
        />
      </div>
    </div>
  );
};
