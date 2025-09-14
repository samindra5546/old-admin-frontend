import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { formatNum } from '../../utilities/helperUtils';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import useDownloadExcelCSVFileForFlight from '../hooks/useDownloadExcelCSVFileForFlight';
import ReportFilter from './ReportFilter';

const CouponReport = () => {
  const { page, size } = useUrlPagination();

  const title = 'Coupon Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { isFileDownloading, downloadExcelCSVFile } = useDownloadExcelCSVFileForFlight();
  const reportDownloadHandler = (downloadType, searchQuery) => {
    downloadExcelCSVFile({
      apiEndpoint: `/api/Report/GetCouponReportExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'CouponReport',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  //getting report data
  const {
    mutate,
    isLoading: allDataLoading,
    data: { data: allData } = {}
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Report/GetCouponReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    apiUrl && mutate();
  }, [page, size, apiUrl]);

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allData?.data?.data]);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        preserveTime: true,
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      name: 'couponCode'
    }
  ];

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">Coupon Report Filter</h4>
              </div>
              <div className="card-body">
                <ReportFilter
                  searchFields={searchFields}
                  reportDownloadHandler={reportDownloadHandler}
                  apiUrl={apiUrl}
                  setApiUrl={setApiUrl}
                  mutate={mutate}
                  isFileDownloading={isFileDownloading}
                />
              </div>
              {/* new filter end  */}
              {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
              {allData?.data?.data && apiUrl && (
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary">
                      <tr>
                        <th></th>
                        <th colSpan={4} className="text-center">
                          Discount
                        </th>
                        <th colSpan={3} className="text-center">
                          Booking
                        </th>
                        <th colSpan={3} className="text-center">
                          Ticket
                        </th>
                        <th colSpan={3}></th>
                      </tr>
                      <tr>
                        <th>SL No.</th>
                        <th>Dynamic Code</th>
                        <th>Coupon Code</th>
                        <th>Special Coupon Code</th>
                        <th>Perk Coupon Code</th>
                        <th className="text-end">Domestic</th>
                        <th className="text-end">International</th>
                        <th className="text-end">Total</th>
                        <th className="text-end">Domestic</th>
                        <th className="text-end">International</th>
                        <th className="text-end">Total</th>
                        <th className="text-end">Total Discount</th>
                        <th className="text-end">GMV</th>
                        <th className="text-end">Total Received</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {apiUrl &&
                            allData?.data?.data?.map((data, i) => (
                              <Fragment key={i + 1}>
                                <tr
                                  onClick={() => handleClick(i)}
                                  className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                  <td>{(page - 1) * size + (i + 1)}</td>
                                  <td>{data?.discountCode}</td>
                                  <td>{data?.couponCode}</td>
                                  <td>{data?.specialCouponCode}</td>
                                  <td>{data?.perkCouponCode}</td>
                                  <td className="text-end">
                                    {data?.totalBookingDomestic}
                                  </td>
                                  <td className="text-end">
                                    {data?.totalBookingInternational}
                                  </td>
                                  <td className="text-end">
                                    {data?.totalBooking}
                                  </td>
                                  <td className="text-end">
                                    {data?.totalTicketDomestic}
                                  </td>
                                  <td className="text-end">
                                    {data?.totalTicketInternational}
                                  </td>
                                  <td className="text-end">
                                    {data?.totalTicket}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(data?.totalDiscount)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(data?.gmv)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(data?.totalReceived)}
                                  </td>
                                </tr>
                              </Fragment>
                            ))}
                        </tbody>
                      </>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default CouponReport;
