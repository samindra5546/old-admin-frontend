import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import Select from 'react-select';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { formatNum } from '../../utilities/helperUtils';
import { validateDate } from '../../utilities/validationUtils';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import useDownloadExcelCSVFileForFlight from '../hooks/useDownloadExcelCSVFileForFlight';

const AirlineWiseSalesReport = () => {
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //.........getting sector Type data.........//
  const { data: { data: sectorsData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //.........getting routes Type data.........//
  const { data: { data: routesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  //.........getting airlines Type data.........//
  const { data: { data: airlinesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  //.........getting data low to high Type data.........//
  const { data: { data: lowToHighData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFilterTypes'
  ]);

  // POST search mutation
  const {
    mutate: allAirlinesReportsDataMutate,
    isLoading: allAirlinesReportsDataLoading,
    data: { data: allAirlinesReportsData = {} } = {},
    reset: queryReset
  } = useMutation(
    (payload) =>
      flightAPI.post('/api/Report/GetAirlineWiseSalesReport', payload),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allAirlinesReportsData?.data?.data]);

  //download excel/CSV file handler
  const { downloadExcelCSVFile, isFileDownloading } = useDownloadExcelCSVFileForFlight();
  const reportDownloadHandler = (downloadType, downloadPayload) => {
    downloadExcelCSVFile({
      payload: { ...downloadPayload, type: downloadType },
      apiEndpoint: '/api/Report/GetAirlineWiseSalesReportExport',
      fileName: 'Airlines_WiseSalesReports',
      fileType: downloadType
    });
  };

  const filter_schema = yup.object().shape({
    fromDate: validateDate().required('From date is required'),
    toDate: validateDate()
      .required('To date is required')
      .min(yup.ref('fromDate'), 'To date must be greater than from date')
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  //  Hook form for  validation  and  form  handling //
  const { handleSubmit, reset, control, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(filter_schema),
    defaultValues: defaultValues
  });

  //onSubmit
  const onSubmit = (data, e) => {
    const {
      fromDate = '',
      toDate = '',
      tripTypeIds = [],
      flightTypeIds = [],
      airlinesIds = [],
      filterTypeId = null
    } = data;

    const payload = {
      pageNumber: 1,
      pageSize: 1,
      fromDate,
      toDate,
      tripTypeIds: tripTypeIds.map((item) => item.id),
      flightTypeIds: flightTypeIds.map((item) => item.id),
      filterTypeId:
        filterTypeId === 0 || filterTypeId === 1
          ? parseInt(filterTypeId)
          : null,
      airlineIds: airlinesIds.map((item) => item.id)
    };

    if (fromDate && toDate) {
      const submitter = e?.nativeEvent?.submitter;

      if (submitter?.name === 'excel') {
        reportDownloadHandler('excel', payload);
        return;
      }

      if (submitter?.name === 'csv') {
        reportDownloadHandler('csv', payload);
        return;
      }

      allAirlinesReportsDataMutate(payload);
    }
  };

  const totalSalesAmount = allAirlinesReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesAmount = data?.salesAmount;
      return sum + mainSalesAmount;
    },
    0
  );
  const totalSalesContribution = allAirlinesReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesContribution = data?.salesContribution;
      return sum + mainSalesContribution;
    },
    0
  );
  const totalNumberOfTicket = allAirlinesReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainnumberOfTicket = data?.numberOfTicket;
      return sum + mainnumberOfTicket;
    },
    0
  );
  const totalSumOfTicketCount = allAirlinesReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainsumOfTicketCount = data?.sumOfTicketCount;
      return sum + mainsumOfTicketCount;
    },
    0
  );
  const grandTotalSegment = allAirlinesReportsData?.data?.data?.reduce(
    (sum, data) => {
      const maintotalSegment = data?.totalSegment;
      return sum + maintotalSegment;
    },
    0
  );

  return (
    <div>
      <PageTitle
        activeMenu={'Airline Wise Sales Report'}
        motherMenu={'Sales Reports'}
      />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header ">
                <h4 className="card-title">Airline Wise Sales Filter</h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      {/* from date  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="fromDate">
                            From Date<span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-12">
                            <DatePickerController
                              name="fromDate"
                              control={control}
                              max={new Date()}
                            />
                          </div>
                        </div>
                      </div>
                      {/* To date  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="toDate ">
                            To Date<span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-12">
                            <DatePickerController
                              name="toDate"
                              control={control}
                              min={watch('fromDate')}
                              preserveTime={true}
                              max={new Date().setHours(23, 59, 59, 999)}
                            />
                          </div>
                        </div>
                      </div>
                      {/* Airlines   */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="airlinesIds">
                            Airlines
                          </label>
                          <div className="col-lg-12">
                            <Controller
                              control={control}
                              name={'airlinesIds'}
                              defaultValue={[]}
                              render={({ field }) => (
                                <Select
                                  isMulti
                                  menuShouldScrollIntoView
                                  inputId={field?.name}
                                  options={airlinesData}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  classNamePrefix="select"
                                  placeholder="Select one or more"
                                  {...field}
                                />
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      {/* sector / flighType  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="flightTypeIds">
                            Sector
                          </label>
                          <div className="col-lg-12">
                            <Controller
                              control={control}
                              name={'flightTypeIds'}
                              defaultValue={[]}
                              render={({ field }) => (
                                <Select
                                  isMulti
                                  menuShouldScrollIntoView
                                  inputId={field?.name}
                                  options={sectorsData}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  classNamePrefix="select"
                                  placeholder="Select one or more"
                                  {...field}
                                />
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      {/* route /tripType  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="tripTypeIds">
                            Route Type
                          </label>
                          <div className="col-lg-12">
                            <Controller
                              control={control}
                              name={'tripTypeIds'}
                              defaultValue={[]}
                              render={({ field }) => (
                                <Select
                                  isMulti
                                  menuShouldScrollIntoView
                                  inputId={field?.name}
                                  options={routesData}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  classNamePrefix="select"
                                  placeholder="Select one or more"
                                  {...field}
                                />
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      {/* high/low // filterType  */}
                      <div className="col-xl-3">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="filterTypeId">
                            High/Low
                          </label>
                          <div className="col-lg-12">
                            <Controller
                              control={control}
                              name={'filterTypeId'}
                              defaultValue={[]}
                              render={({ field }) => (
                                <Select
                                  menuShouldScrollIntoView
                                  isClearable
                                  inputId={'filterTypeId'}
                                  options={lowToHighData}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  classNamePrefix="select"
                                  placeholder="Select one or more"
                                  value={
                                    field?.value === 0 || field?.value === 1
                                      ? {
                                          id: field?.value,
                                          name: lowToHighData?.find(
                                            (o) => o?.id === field?.value
                                          )?.name
                                        }
                                      : null
                                  }
                                  onChange={(value) => {
                                    field.onChange(value?.id);
                                  }}
                                />
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      {/* action button  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2 ">
                          <button
                            type="submit"
                            name="view"
                            className="btn btn-primary px-3"
                            disabled={
                              allAirlinesReportsDataLoading || isFileDownloading
                            }>
                            <FaEye
                              style={{ fontSize: '17px', marginTop: -3 }}
                            />
                            {allAirlinesReportsDataLoading
                              ? ' Viewing...'
                              : ' View'}
                          </button>

                          <PermissionWrapper
                            componentCode={FlightComponentCode?.DownloadFile}>
                            <button
                              type="submit"
                              name="excel"
                              disabled={isFileDownloading}
                              className="btn btn-success px-3">
                              <MdFileDownload
                                style={{ fontSize: '18px', marginTop: -3 }}
                              />{' '}
                              Excel
                            </button>

                            <button
                              type="submit"
                              name="csv"
                              disabled={isFileDownloading}
                              className="btn btn-success px-3">
                              <MdFileDownload
                                style={{ fontSize: '18px', marginTop: -3 }}
                              />
                              CSV
                            </button>
                          </PermissionWrapper>

                          <button
                            type="button"
                            disabled={isFileDownloading}
                            className="btn btn-danger px-3"
                            onClick={() => {
                              queryReset();
                              reset({ ...defaultValues });
                            }}>
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {allAirlinesReportsDataLoading && (
            <CustomLoading fullscreen={false} />
          )}
          {allAirlinesReportsData?.data?.data && (
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                        <th>Carrier</th>
                        <th>Route</th>
                        <th className="text-end">Sales</th>
                        <th className="text-end">Sales Contribution</th>
                        <th className="text-end">Number of Ticket</th>
                        <th className="text-end">Sum of Ticket Count</th>
                        <th className="text-end">Total Segment</th>
                      </tr>
                    </thead>
                    {allAirlinesReportsDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allAirlinesReportsData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {allAirlinesReportsData?.data?.data?.map(
                            (data, i) => (
                              <Fragment key={i + 1}>
                                <>
                                  <tr
                                    onClick={() => handleClick(i)}
                                    className={`${clickedRowIndex === i ? 'selected-row' : ''} fw-bold`}>
                                    <td>{data?.airlinesCode}</td>
                                    <td></td>
                                    <td className="text-end">
                                      {formatNum(data?.salesAmount)}
                                    </td>
                                    <td className="text-end">
                                      {data?.salesContribution}%
                                    </td>
                                    <td className="text-end">
                                      {formatNum(data?.numberOfTicket)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(data?.sumOfTicketCount)}%
                                    </td>
                                    <td className="text-end">
                                      {data?.totalSegment}
                                    </td>
                                  </tr>
                                  {data?.detailsList.map((details) => (
                                    <tr
                                      key={details.route}
                                      onClick={() => handleClick(i)}
                                      className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                      <td></td>
                                      <td>{details.route}</td>
                                      <td className="text-end">
                                        {formatNum(details.salesAmount)}
                                      </td>
                                      <td className="text-end">
                                        {formatNum(details.salesContribution)}%
                                      </td>
                                      <td className="text-end">
                                        {formatNum(details.numberOfTicket)}
                                      </td>
                                      <td className="text-end">
                                        {formatNum(details.sumOfTicketCount)}%
                                      </td>
                                      <td className="text-end">
                                        {formatNum(details.totalSegment)}
                                      </td>
                                    </tr>
                                  ))}
                                </>
                              </Fragment>
                            )
                          )}
                          {!!allAirlinesReportsData?.data?.data?.length && (
                            <tr className="fw-bold">
                              <td colSpan={2} className="text-end">
                                Grand Total:
                              </td>
                              <td className="text-end">
                                {formatNum(totalSalesAmount)}
                              </td>
                              <td className="text-end">
                                {Math.round(totalSalesContribution)}%
                              </td>
                              <td className="text-end">
                                {formatNum(totalNumberOfTicket)}
                              </td>
                              <td className="text-end">
                                {Math.round(totalSumOfTicketCount)}%
                              </td>
                              <td className="text-end">
                                {formatNum(grandTotalSegment)}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </>
                    )}
                  </Table>
                </div>
              </div>
            </div>
          )}
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default AirlineWiseSalesReport;
