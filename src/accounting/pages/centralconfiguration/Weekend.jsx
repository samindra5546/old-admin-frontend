import React, { Fragment, useState } from 'react';

// Inner Import
import CommonTable from '../../components/common/CommonTable';

// Icons Import
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateorUpdateWeekend } from '../../components/centralconfiguration/weekend/create-or-update-weekend';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const dayList = ['Fri', 'Sat', 'Sun', 'Mon', 'Tus', 'Wed', 'Ths'];

const searchFields = [
  {
    label: 'Fiscal Year Name',
    name: 'FinancialYearId',
    type: 'dropdown',
    asyncOptionsUrl: API.fiscaldropdownyear,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Enter Financial Year Name'
  }
];

const { CONFIG_TITLE_TXT, WEEKEND_TXT, WEEKEND_LIST_TXT, WEEKEND_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const Weekend = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem();
  };

  const { data, isLoading, isError, error, refetch } = useGET(
    API.fiscaldropdownyear + '?isActive=true',
    null,
    addBtn
  );

  localStorage.setItem('bgcolor', 'red');

  const [editItem, setEditItem] = useState();

  const fetchApiData = async (id) => {
    const WeekendByIdEndpoint = `${API.getByIdeWeekend}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(WeekendByIdEndpoint);
      setEditItem(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all weekend
  const {
    data: allWeekends,
    isLoading: IsLoading,
    error: Error,
    refetch: Refetch
  } = useGET(
    API.getallWeekend + `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  //heading
  const headings = [
    { label: 'Fiscal Year', className: 'w-30 ', key: 'financialYearName' },
    { label: ' Weekend Per Week', className: 'w-30', key: 'weekEndDay' }
  ];

  // All Functionality
  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const [title, setTitle] = useState();
  const handleEdit = (item) => {
    setAddBtn(true);
    fetchApiData(item?.financialYearId ? item?.financialYearId : item);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    // reset();
    Refetch();
    // closebtn()
  };

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const WeekendExport = API.WeekendExport;
  const handleExport = () => {
    const fileName = 'Weekend';
    downloadExcel(WeekendExport, searchValues, fileName);
  };

  //delete api call
  const weekendDeleteApiEndpoint = API.getupDeleteWeekend;
  const { mutate, isLoading: Loading } = useDelete(
    weekendDeleteApiEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.financialYearId;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={WEEKEND_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={WEEKEND_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? WEEKEND_CREATE_TXT : WEEKEND_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // setEditId={setEditId}
              addbtn={addBtn}
              excelIsLoading={excelLoading}
              handleExport={handleExport}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateorUpdateWeekend
                handleEdit={handleEdit}
                closebtn={handleCloseForm}
                data={data}
                Rfetech={Refetch}
                edititem={editItem}
                title={title}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allWeekends?.data}
                  isLoading={IsLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={Refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Weekend;

