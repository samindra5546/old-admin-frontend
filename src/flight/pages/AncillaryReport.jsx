import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import AncillaryReportTable from '../components/Flight/AncillaryReportTable';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightReportDownloader from '../hooks/useFlightReportDownloader';

const AncillaryReport = () => {
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [searchQueryFilters, setSearchQueryFilter] = useState('');

  const { data: { data: commonSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCommonSuppliers'
  ]);

  const { data: { data: ancillaryServiceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAncillaryServiceTypes'
  ]);

  const schema = yup
    .object()
    .shape({
      fromDate: yup.string().trim().required('From date is required'),
      toDate: yup.string().trim().required('To date is required')
    })
    .required();

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z')
  };
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    resolver: yupResolver(schema)
  });

  const serviceTypeId = watch('ancillaryServiceType');

  const { data: { data: ancillaryServiceConverageTypes = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAncillaryServiceCoverageTypes?Id=${serviceTypeId}`
    ],
    {
      enabled: !!serviceTypeId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    !serviceTypeId && setValue('ancillaryServiceCoverageType', null);
  }, [serviceTypeId]);

  const searchFields = [
    {
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'commonSupplierId',
      controller: ReactSelectInputController,
      inputProps: {
        options: commonSuppliers,
        isClearable: true
      }
    },
    {
      name: 'ancillaryServiceType',
      label: 'Service Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: ancillaryServiceTypes,
        isClearable: true
      }
    },
    {
      name: 'ancillaryServiceCoverageType',
      label: 'Coverage Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: ancillaryServiceConverageTypes,
        isClearable: true
      }
    },
    {
      name: 'bookingCode',
      label: 'Booking ID'
    },
    {
      name: 'supplierPNR'
    }
  ];

  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetAncillaryReportExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'AncillaryReport',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  const submitActionButtons = [
    {
      id: 1,
      title: ' View',
      name: 'view',
      className: 'btn btn-primary px-3',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      permissionCode: FlightComponentCode.View
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: FlightComponentCode.DownloadFile
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: FlightComponentCode.DownloadFile
    }
  ];

  const {
    mutate,
    data: { data: { data: ancillaryReportData = {} } = {} } = {},
    isLoading: ancillaryReportLoading,
    refetch: refetchAncillaryReport
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Report/GetAncillaryReport?PageNumber=${page}&PageSize=${size}&${searchQueryFilters}`
      ),
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      mutate();
    }, 200);
    return () => clearTimeout(timer);
  }, [page, size, searchQueryFilters]);

  return (
    <>
      <PageTitle activeMenu="Ancillary Report" motherMenu="Action Center" />

      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">Ancillary Report</h4>
          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={reset}
            show
            setQueryFilters={setSearchQueryFilter}
            searchFields={searchFields}
            defaultValues={defaultValues}
            filterButtonText="Search"
            submitActionButtons={submitActionButtons}
            mutate={mutate}
            disableButtons={ancillaryReportLoading || isDownloadingReport}
            validationSchema={schema}
            reportDownloadHandler={reportDownloadHandler}
          />
        </div>
        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          {ancillaryReportLoading && <CustomLoading />}
          {searchQueryFilters && ancillaryReportData?.data && (
            <div className="card-body table-container">
              <AncillaryReportTable
                data={ancillaryReportData}
                dataLoading={ancillaryReportLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetchAncillaryReport}
              />
            </div>
          )}
        </PermissionWrapper>
      </div>
    </>
  );
};

export default AncillaryReport;
