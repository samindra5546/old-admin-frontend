import React, { Fragment, useState, startTransition } from 'react';
import 'react-datepicker/dist/react-datepicker.css';

// Inner Import
import { API } from '../../api/endpoints';
import {
  CreateHoliday,
  UpdateHoliday
} from '../../components/centralconfiguration';
import CommonTable from '../../components/common/CommonTable';
import useGET from '../../hooks/use-get.hook';

// Icons Import
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
// import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
// import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import formatDate from '../../utils/formatDate';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const { CONFIG_TITLE_TXT, HOLIDAY_TXT, HOLIDAY_LIST_TXT, HOLIDAY_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const HolidaySetup = () => {
  const {
    hasPermission: hasAddUpdatePermission,
    hasDownloadPermission,
    hasViewPermission
  } = useAccessPermission(AccountingComponentCode.Add_Update);

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [addBtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [holidayEditItem, setHolidayEditItem] = useState();

  // const handleToggleModal = () => {
  //   setShowModal(!showModal);
  // };

  // const onSuccess = (message) => {
  //   notifySuccess(message);
  //   refetch();
  // };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get All Holiday Year Function
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllHolidayYear +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
      StartDate: formatDate(searchValues.StartDate),
      EndDate: formatDate(searchValues.EndDate)
    },
    hasViewPermission
  );

  // Delete Holiday Year Function
  // const deleteHolidayEndpoint = API.DeleteHolidayYear;
  // const { mutate: deleteHoliday, isLoading: deleteLoading } = useDelete(
  //   deleteHolidayEndpoint,
  //   onSuccess
  // );

  const headings = [
    { label: 'Holiday Name', className: 'w-20', key: 'holidayName' },
    {
      label: 'Financial-Year-Name',
      className: 'w-auto',
      key: 'financialYearName'
    },
    {
      label: 'Start Date',
      className: 'w-20',
      key: 'holidayStartDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    {
      label: 'End Date',
      className: 'w-20',
      key: 'holidayEndDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    { label: 'NO. Of Days', className: 'w-20', key: 'noOfDays' },
    { label: 'Branch', className: 'w-25', key: 'branchName' }
  ];

  // download Excel file
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const holidayExport = API.HolidayExport;

  // All Functionality

  const handleExport = () => {
    const fileName = 'HolidayData';
    downloadExcel(holidayExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    startTransition(() => setAddBtn(true));
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
    setHolidayEditItem(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  // const handleEdit = (item) => {
  //   setHolidayEditItem(item);
  //   handleToggleModal();
  // };

  // const handleDelete = (item) => {
  //   // deleteHoliday(item.id);
  //   if (item?.id) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         deleteHoliday(item?.id);
  //       }
  //     });
  //   }
  // };

  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      StartDate: formatDate(data?.StartDate),
      EndDate: formatDate(data?.EndDate)
    };
    setSearchValues(queryData);
  };

  const filterFields = [
    {
      label: 'Fiscal Year Name',
      name: 'FinancialYearId',
      type: 'dropdown',
      asyncOptionsUrl: API.fiscaldropdownyear,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Financial Year Name'
    },
    {
      label: 'Start Date',
      name: 'StartDate',
      type: 'date',
      placeholder: 'Enter start date'
    },
    {
      label: 'End Date',
      name: 'EndDate',
      type: 'date',
      placeholder: 'Enter end date'
    },
    {
      label: 'Holiday Name',
      name: 'HolidayName',
      type: 'text',
      placeholder: 'Enter holiday name'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={HOLIDAY_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={HOLIDAY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? HOLIDAY_CREATE_TXT : HOLIDAY_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              excelIsLoading={excelLoading}
              handleExport={handleExport}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddUpdatePermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn === true && hasAddUpdatePermission && (
              <CreateHoliday closeBtn={handleCloseForm} refetch={refetch} />
            )}

            {searchLayout === true && hasViewPermission && (
              <CommonFilterFields
                getSearchFieldsValue={getSearchValues}
                fields={filterFields}
                refetch={refetch}
                searchAPI={''}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  action
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      <CommonModal show={showModal} onClose={handleCloseModal} size={'lg'}>
        <UpdateHoliday
          refetch={refetch}
          items={holidayEditItem}
          closebtn={handleCloseModal}
        />
      </CommonModal>
    </Fragment>
  );
};

export default HolidaySetup;

