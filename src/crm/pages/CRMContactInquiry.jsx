import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import CRMContactInquiryTable from '../components/CRMContactInquiryTable';
import useCRMReportDownloader from '../hooks/useCRMReportDownloader';
const CRMContactInquiry = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const defaultValues = {
    fromDate: moment()
      .startOf('month')
      .format('YYYY-MM-DDT00:00:00')
      .concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  useEffect(() => {
    const defaultParams = new URLSearchParams(defaultValues).toString();
    setQueryFilters(defaultParams);
  }, []);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController
    },
    {
      name: 'toDate',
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
    data: { data: allContactInquiryData = {} } = {},
    isLoading: allContactInquiryLoading,
    refetch: refetchallContactInquiry
  } = useQuery(
    [
      `/api/Report/GetContactInquiry?PageNumber=${page}&PageSize=${size}&${queryFilters}`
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
      apiEndpoint: `/api/Report/GetContactInquiryExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'Contact Inquiry Report',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  return (
    <>
      <PageTitle activeMenu="Contact Inquiry" motherMenu="Support Reports" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Contact Inquiry</h4>
            </div>

            <FilterFormBuilderWithExport
              show
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              reportDownloadHandler={reportDownloadHandler}
              disableButtons={isLoading || isDownloadingReport}
              defaultValues={defaultValues}
              dataLength={allContactInquiryData?.data?.length || 0}
            />
          </div>

          <div className="card-body table-container">
            <CRMContactInquiryTable
              data={allContactInquiryData}
              dataLoading={allContactInquiryLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchallContactInquiry}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMContactInquiry;
