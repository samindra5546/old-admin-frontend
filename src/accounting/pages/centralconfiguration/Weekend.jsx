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
  // All Use State .......
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEdititem();
  };

  // Get fetch dropdownyear
  const { data, isLoading, isError, error, refetch } = useGET(
    API.fiscaldropdownyear + '?isActive=true',
    null,
    addbtn
  );

  localStorage.setItem('bgcolor', 'red');

  const [edititem, setEdititem] = useState();

  const fetchApiData = async (id) => {
    const WeekendByIdEndpoint = `${API.getByIdeWeekend}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(WeekendByIdEndpoint);
      setEdititem(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all weekend
  const {
    data: datas,
    isLoading: Isloading,
    isError: Iserror,
    error: Error,
    refetch: Rfetech
  } = useGET(
    API.getallWeekend + `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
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
    Rfetech();
    // closebtn()
  };

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const WeekendExport = API.WeekendExport;
  const handleExport = () => {
    const fileName = 'Weekend';
    downloadExcel(WeekendExport, searchValues, fileName);
  };

  //delete api call
  const weekenddeleteapiEndpoint = API.getupDeleteWeekend;
  const { mutate, isLoading: Loading } = useDelete(
    weekenddeleteapiEndpoint,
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
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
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
              title={addbtn ? WEEKEND_CREATE_TXT : WEEKEND_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              // setEditId={setEditId}
              addbtn={addbtn}
              enableExport
              excelIsLoading={excelLoading}
              handleExport={handleExport}
            />

            {addbtn && (
              <CreateorUpdateWeekend
                handleEdit={handleEdit}
                closebtn={handleCloseForm}
                data={data}
                Rfetech={Rfetech}
                edititem={edititem}
                title={title}
              />
            )}

            {/* Searching Component  ......................*/}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={datas?.data}
                isLoading={Isloading}
                actionIcons={actionIcons}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={Rfetech}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Weekend;

