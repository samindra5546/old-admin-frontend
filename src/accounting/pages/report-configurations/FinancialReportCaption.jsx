import { Fragment, useEffect, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import { API } from '../../api/endpoints';
import { BooleanStatusFieldRender } from '../../components/common/CheapComponents';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CreateOrUpdateFinancialReportCaption from '../../components/report-configurations/CreateOrUpdateFinancialReportCaption';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

function FinancialReportCaption() {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [editableItem, setEditableItem] = useState(null);
  const [page, setPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [size, setSize] = useState(20);
  const [title, setTitle] = useState('');
  const [searchValues, setSearchValues] = useState({ isActive: true });

  //heading table
  const headings = [
    { label: 'Code', className: '', key: 'code' },
    { label: 'Caption', className: '', key: 'caption' },
    { label: 'Level', className: '', key: 'level' },
    { label: 'Parent', className: '', key: 'parentCaption' },
    { label: 'Order', className: '', key: 'order' },
    {
      label: 'Background',
      className: '',
      key: 'backgroundColor',
      render: (value) => (
        <input
          type={value ? 'color' : 'text'}
          className="form-control form-control-color text-center"
          disabled
          value={value ?? 'N/A'}
        />
      )
    },
    {
      label: 'Report Type',
      className: '',
      key: 'reportType',
      render: (value) => convertToTitleCase(value) || ''
    },
    { label: 'Sequence', className: '', key: 'clickSequence' },
    {
      label: 'Alignment',
      className: 'text-center',
      key: 'textAlignment',
      render: (value) => <span>{value?.toUpperCase()}</span>
    },
    {
      label: 'Bold',
      className: 'text-center',
      key: 'isBold',
      render: (value) => <span>{value ? 'YES' : 'NO'}</span>
    },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => <BooleanStatusFieldRender value={value} />
    }
  ];

  const handleCloseForm = () => {
    setAddBtn(false);
    setEditableItem(null);
    setTitle('');
  };

  // All Functionality
  const handleAddBtn = () => {
    setAddBtn(true);
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // fetch all CSF
  const { data, isLoading, isError, error, refetch } = useGET(
    API.get_all_financial_report_caption__api +
      `?PageNumber=${isSearching ? searchPage : page}&PageSize=${size}`,
    { ...searchValues },
    hasViewPermission
  );

  // const { data: { data: financialReportItem } = {} } = useGET(
  //   `${API.get_by_id_financial_report_caption__api}/${editableItem?.id}`,
  //   {},
  //   editableItem?.id > 0
  // );

  // Get Valid Caption Parent
  const captionParent = API.frc_dropdown_for_captions__api;
  const { data: parentData } = useGET(captionParent);

  const handleEdit = (item) => {
    setEditableItem(item);
    setAddBtn(true);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
    setSearchLayout(false);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    // closeBtn()
  };

  // delete Parent Details
  const DeleteCaptionEndPoint = API.delete_financial_report_caption__api;
  const { mutate: DeleteCaption, isLoading: Loading } = useDelete(
    DeleteCaptionEndPoint,
    onSuccess
  );

  // report types
  const { data: { data: reportTypeData = [] } = {} } = useGET(
    API.fcr_dropdown_for_report_type__api
  );

  // delete Parent Detail
  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteCaption(id);
        }
      });
    }
  };

  //actions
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

  useEffect(() => {
    isSearching ? setPage(1) : setSearchPage(1);
  }, [isSearching, searchValues]);

  const searchFields = [
    {
      label: 'Report Type',
      name: 'ReportType',
      type: 'reactInputDropDown',
      options: reportTypeData || []
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      isRequired: true
    },
    {
      label: 'Caption',
      name: 'caption',
      type: 'text',
      placeholder: 'Enter Caption',
      isRequired: true
    },
    {
      label: 'Level',
      name: 'level',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Parent',
      name: 'parentId',
      // type: 'dropdown',
      isSearchable: true,
      placeholder: 'Select one',
      isRequired: false,
      dataLabel: 'name',
      dataValue: 'id',
      options: parentData?.data ?? []
    },
    {
      label: 'Order',
      name: 'order',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status',
      placeholder: 'Status',
      isRequired: true
    }
  ];

  const pageTitle = 'Financial Report Caption';
  const createUpdateText = (id) => (id > 0 ? 'Update' : 'Create');

  return (
    <Fragment>
      <PageTitle
        activeMenu={pageTitle}
        motherMenu={'Report Configuration'}
        pageContent={pageTitle}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={`${pageTitle} / ${addBtn ? createUpdateText(editableItem?.id) : 'List'}`}
              handleAdd={handleAddBtn}
              handleClose={handleCloseForm}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdateFinancialReportCaption
                closeBtn={handleCloseForm}
                editItem={editableItem}
                // editItem={financialReportItem}
                title={title}
                refetch={refetch}
                reportTypeData={reportTypeData}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields
                  .filter(({ name }) => name !== 'order' && name !== 'level')
                  .map(({ isRequired, ...rest }) => ({ ...rest }))}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={isSearching ? searchPage : page}
                  setPage={isSearching ? setSearchPage : setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky={true}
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
}

export default FinancialReportCaption;

