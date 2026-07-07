import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllTravelersTable from '../../../components/CRMAllTravelers/CRMAllTravelersTable';
import useCRMReportDownloader from '../../../hooks/useCRMReportDownloader';

const CRMAllTravelers = () => {
  const [queryFilters, setQueryFilters] = useState('');

  const { page, size, setSize, setPage, rollbackPageByRecords } =
    useUrlPagination();

  const defaultValues = {
    createDateFrom: moment
      .utc()
      .startOf('month')
      .format('YYYY-MM-DDT00:00:00')
      .concat('Z'),
    createDateTo: moment.utc().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  useEffect(() => {
    const defaultParams = new URLSearchParams(defaultValues).toString();
    setQueryFilters(defaultParams);
  }, []);

  const searchFields = [
    {
      name: 'createDateFrom',
      controller: DatePickerController
    },
    {
      name: 'createDateTo',
      controller: DatePickerController
    },
    {
      name: 'firstName'
    },
    {
      name: 'lastName'
    },
    {
      name: 'email'
    },
    {
      name: 'phoneNumber',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'passportNumber'
    }
  ];

  //GET All data
  const {
    data: { data: allTravelersData = {} } = {},
    isLoading: allTravelersLoading,
    refetch: refetchallTravelers
  } = useQuery(
    [
      `/api/Report/GetAllTraveler?PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      enabled: !!queryFilters,
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  // download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } = useCRMReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetAllTravelerExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'Travelers Report',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Travelers" motherMenu="Support Reports" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">All Travelers List</h4>
            </div>

            <FilterFormBuilderWithExport
              show
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              reportDownloadHandler={reportDownloadHandler}
              disableButtons={isDownloadingReport}
              defaultValues={defaultValues}
              dataLength={allTravelersData?.data?.length || 0}
            />
          </div>

          <div className="card-body table-container">
            <CRMAllTravelersTable
              data={allTravelersData}
              dataLoading={allTravelersLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchallTravelers}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMAllTravelers;
