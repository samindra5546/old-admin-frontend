import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllLeadsTable from '../../../components/CRMAllLeads/CRMAllLeadsTable';
import useCRMReportDownloader from '../../../hooks/useCRMReportDownloader';

const CRMAllLeads = () => {
  const [queryFilters, setQueryFilters] = useState('');

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const navigate = useNavigate();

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
      name: 'phone',
      label: 'Phone Number'
    }
  ];

  // GET All UnAssigned Requests data
  const {
    data: { data: allLeadsData = {} } = {},
    isLoading: allLeadsLoading,
    refetch: refetchallLeads
  } = useQuery(
    [
      `/api/Lead/GetAllLeads?PageNumber=${page}&PageSize=${size}&${queryFilters}`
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
      apiEndpoint: `/api/Lead/GetAllLeadsExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'Leads Report',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Leads" motherMenu="Support Reports" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">All Leads List</h4>
              <div className="d-flex gap-2 align-items-center">
                <PermissionWrapper componentCode={CrmComponentCode?.Add}>
                  <button
                    className="btn btn-info"
                    onClick={() => navigate('/crm-all-leads/create')}>
                    + Create
                  </button>
                </PermissionWrapper>

                <PermissionWrapper componentCode={CrmComponentCode?.UploadLead}>
                  <button
                    className="btn btn-warning"
                    onClick={() => navigate('/crm-all-leads/upload')}>
                    Upload
                  </button>
                </PermissionWrapper>
              </div>
            </div>

            <FilterFormBuilderWithExport
              show
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              reportDownloadHandler={reportDownloadHandler}
              disableButtons={isDownloadingReport}
              defaultValues={defaultValues}
              dataLength={allLeadsData?.data?.length || 0}
            />
          </div>

          <div className="card-body table-container">
            <CRMAllLeadsTable
              data={allLeadsData}
              dataLoading={allLeadsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchallLeads}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMAllLeads;
