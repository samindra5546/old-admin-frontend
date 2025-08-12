import { Fragment, useState } from 'react';
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import DashboardQuickInfo from '../components/requisition-dashboard/DashboardQuickInfo';
import CommonTable from '../../accounting/components/common/CommonTable';
import { MdApproval, MdDelete, MdModeEditOutline } from 'react-icons/md';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { formatDateWithTime12H } from '../../utilities/dateFormatter';
import { useNavigate } from 'react-router-dom';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_CREATION__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH
} from '../utils/routePathName';
import { useUserContext } from '../../context/UserProvider';
import useIsSearching from '../../accounting/hooks/useIsSearching';
import { BsEyeFill, BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { MdClose } from 'react-icons/md';
import CommonModal from '../../accounting/components/common/CommonModal';
import styles from '../../accounting/pages/chequeManagement/common.module.css';
import st from './common.module.css';
import { STATUS_CODE_REF, STATUS_NAME_REF } from '../utils/statusNameCode';
import getDefinition from '../helpers/pdfDocumentDefinition';
// import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import requisitionAPI from '../helpers/requisitionAPI';
import {
  notifyError,
  notifySuccess
} from '../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import amountFormatter from '../../accounting/utils/other-text';
import formatDate from '../../accounting/utils/formatDate';

import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';
import { RequisitionComponentCode } from '../../constants/PermissionComponentCode';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../helpers/vfs_fonts';
import { getFormattedFileName } from '../../accounting/utils/commonFunc';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const { REQUISITION_TITLE__TXT, REQUISITION_DASHBOARD__TXT } = BREADCRUMB_TEXT;

const STATUS_CODE = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  SentBack: 4,
  SendForApproval: 5,
  // PartiallyApproved: 6,
  Drafted: 6,
  PartiallyRejected: 7
};

function RequisitionDashboard() {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { userData } = useUserContext();
  const { id: userId, email: userEmail } = userData ?? {};

  // states
  const [searchLayout, setSearchLayout] = useState(false);
  const [approversListModal, setApproversListModal] = useState(false);
  const [addBtn] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchPage, setSearchPage] = useState(1);
  const [approvers, setApprovers] = useState([]);
  const [searchStatus, setSearchStatus] = useState({});

  const navigate = useNavigate();

  function handleAddBtn() {
    navigate(REQUISITION_CREATION__ROUTE_PATH);
  }

  function handleCloseSearchLayout() {
    setSearchLayout(false);
    refetch();
  }
  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
  };

  const modalClose = () => {
    setApproversListModal(false);
  };

  const deleteDraftedInfo = async (id) => {
    try {
      const resp = await requisitionAPI.delete(
        `${API.DELETE_REQUISTION_DRAFTED}/${id}`
      );
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  const handleDelete = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteDraftedInfo(id);
        }
      });
    }
  };

  // data fetching
  // -- requisition data --
  const isSearching = useIsSearching(searchValues);

  const cParams = (searchStatus, searchValues) => {
    if (searchStatus?.statusCode && Object.keys(searchValues)?.length === 0) {
      // notified checking
      if (
        searchStatus?.statusCode === STATUS_CODE_REF?.sendForApproval &&
        searchStatus?.statusName === STATUS_NAME_REF?.notified
      ) {
        return `&status=${searchStatus?.statusCode}&NotifyTo=${userEmail}`;
        // pending checking
      } else if (
        STATUS_CODE_REF?.sendForApproval === 5 &&
        searchStatus?.statusName === STATUS_NAME_REF?.pending
      ) {
        return `&status=5&ApprovedBy=${userId}`;
      }

      return `&status=${searchStatus?.statusCode}&CreatedBy=${userId}`;
    }

    return `&CreatedBy=${userId}`;
  };

  const {
    data: allRequisitionData,
    isLoading: loadingRequisitionData,
    refetch
  } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${
      isSearching || searchStatus?.statusCode ? searchPage : pageNo
    }&PageSize=${pageSize}${cParams(searchStatus, searchValues)}`,
    queryParams: searchValues,
    isEnable: hasViewPermission,
    noCache: true
  });

  // -- status count
  const { data: dashboardStatusCount } = useGET({
    apiEndpoint: API.GET_DASHBOARD_STATUS_COUNT,
    isEnable: hasViewPermission
  });

  // -- requisition dropdown
  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      createdBy: userData?.id
    },
    isEnable: searchLayout
  });

  const requisitionDropdownList = requisitionDropdownData?.data
    ?.map((requisition) => {
      return {
        id: requisition?.code,
        name: requisition?.code
        // value: requisition?.code
      };
    })
    .filter((item) => item.id !== null && item.name !== null);

  // -- status dropdown
  const { data: requisitionStatusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL,
    isEnable: searchLayout
  });

  const _requisitionStatus = requisitionStatusDropdownData?.data?.map(
    (status) => {
      return {
        ...status,
        name: status?.name === 'SentBack' ? 'Sent Back' : status?.name
      };
    }
  );

  // -- requisition priority dropdown
  const { data: requisitionPriorityDropdownData } = useGET({
    apiEndpoint: API?.GET_REQUISITION_PRIORITY_DROPDOWN__URL,
    isEnable: searchLayout
  });

  // -- user dropdown data
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL,
    isEnable: searchLayout
  });

  // -- approvers dropdown data
  const { data: approversDropdownData } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS,
    isEnable: searchLayout
  });

  // -- notify to dropdown data
  const { data: notifyToDropdownData } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS,
    isEnable: searchLayout
  });

  // start filtering & table-action
  const searchFields = [
    // request code
    {
      label: 'Requisition Code',
      name: 'requisitionCode',
      type: 'dropdown',
      options: requisitionDropdownList,
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Requisition Code'
    },
    // department name
    {
      type: 'text',
      name: 'department',
      label: 'Department',
      placeholder: 'Department'
    },
    // status
    {
      label: 'Status',
      name: 'status',
      type: 'dropdown',
      placeholder: 'All',
      options: _requisitionStatus,
      dataLabel: 'name',
      dataValue: 'id'
    },
    // requested by
    {
      label: 'Requested By',
      name: 'CreatedBy',
      type: 'dropdown',
      options: userDropdownData?.data,
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'All'
    },
    // approved by
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'dropdown',
      options: approversDropdownData?.data,
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'All'
    },
    // priority
    {
      label: 'Priority',
      name: 'priority',
      type: 'dropdown',
      placeholder: 'All',
      options: requisitionPriorityDropdownData?.data,
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id'
    },
    // required from date
    {
      label: 'Required From Date',
      name: 'requiredDateFrom',
      type: 'date',
      placeholder: 'Select Required Form Date'
    },
    // required to date
    {
      label: 'Required To Date',
      name: 'requiredDateTo',
      type: 'date',
      placeholder: 'Select Required To Date'
    },
    // requisition from date
    {
      label: 'Created From Date',
      name: 'createdDateFrom',
      type: 'date',
      placeholder: 'Select Created Form Date'
    },
    // requisition to date
    {
      label: 'Created To Date',
      name: 'createdDateTo',
      type: 'date',
      placeholder: 'Select Created To Date'
    }
  ];

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const convertToString = (data) => {
    const concatenatedLabels = data?.reduce(
      (accumulator, currentValue, index) => {
        if (index !== 0) {
          accumulator += ',\n ';
        }
        return accumulator + `${currentValue?.name} <${currentValue?.email}>`;
      },
      ''
    );
    return concatenatedLabels;
  };

  // actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: (item) =>
        navigate(`${REQUISITION_CREATION__ROUTE_PATH}/${item?.id}`, {
          replace: true
        }),
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      disableHandler: (item) => {
        if (
          item?.requestedBy === userData?.id &&
          (item?.status === STATUS_CODE['Drafted'] ||
            item?.status === STATUS_CODE['SentBack'])
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          item?.requestedBy === userData?.id &&
          (item?.status === STATUS_CODE['Drafted'] ||
            item?.status === STATUS_CODE['SentBack'])
        ) {
          return true;
        }

        return false;
      },
      componentCode: RequisitionComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: (item) => handleDelete(item?.id),
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: (item) => {
        const show = item?.statusName == 'Drafted' ? true : false;
        return show;
      },
      componentCode: RequisitionComponentCode.Delete
    },
    {
      icon: <MdApproval color="white" size={16} />, // approved icon
      handler: (item) =>
        navigate(`${REQUISITION_APPROVAL__ROUTE_PATH}/${item?.id}`),
      bgColor: 'btn-success',
      tooltip: 'Approve',
      disableHandler: (item) => {
        if (
          item?.isButtonShown &&
          item?.status === STATUS_CODE['SendForApproval']
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          item?.isButtonShown &&
          item?.status === STATUS_CODE['SendForApproval']
        ) {
          return true;
        }

        return false;
      },
      componentCode: RequisitionComponentCode.Approve
    },
    {
      icon: <BsEyeFill size={16} />,
      handler: (item) => navigate(`${REQUISITION_VIEW__ROUTE_PATH}/${item.id}`),
      bgColor: 'btn-info',
      tooltip: 'View',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    },
    {
      icon: <BsFiletypePdf size={16} />,
      handler: (item) => {
        // const selectedNotifyList = item?.notifyTo?.split(',');
        const _selectedNotifyList = notifyToDropdownData?.data?.filter(
          (user) => {
            // if (selectedNotifyList?.includes(user?.email)) {
            //   return user;
            // }
            if (
              item?.requisitionNotifiers?.some(
                (ap) => ap?.notifierId === user?.id
              )
            ) {
              return user;
            }
          }
        );

        const selectedApprovedByList = approversDropdownData?.data?.filter(
          (user) => {
            if (
              item?.requisitionApproverRemarks?.some(
                (ap) => ap?.approverId === user?.id
              )
            ) {
              return user;
            }
          }
        );
        const modifiedApproversAndNotify = {
          ...item,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };

        printPDF(
          getDefinition(modifiedApproversAndNotify),
          `Requisition Details_${item.requisitionCode ?? ''}`
        );
      },
      bgColor: 'btn-success',
      tooltip: 'PDF',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    },
    {
      icon: <BsPrinter size={16} />,
      handler: (item) => {
        // const selectedNotifyList = item?.notifyTo?.split(',');
        const _selectedNotifyList = notifyToDropdownData?.data?.filter(
          (user) => {
            // if (selectedNotifyList?.includes(user?.email)) {
            //   return user;
            // }
            if (
              item?.requisitionNotifiers?.some(
                (ap) => ap?.notifierId === user?.id
              )
            ) {
              return user;
            }
          }
        );

        const selectedApprovedByList = approversDropdownData?.data?.filter(
          (user) => {
            if (
              item?.requisitionApproverRemarks?.some(
                (ap) => ap?.approverId === user?.id
              )
            ) {
              return user;
            }
          }
        );
        const modifiedApproversAndNotify = {
          ...item,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };

        printPDFprint(
          getDefinition(modifiedApproversAndNotify),
          `Requisition Details_${item.requisitionCode ?? ''}`
        );
      },
      bgColor: 'btn-primary',
      tooltip: 'Print',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    }
  ];
  // end filtering & table-action

  const headings = [
    {
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => formatDateWithTime12H(value)
    },
    { label: 'Requisition Code', className: '', key: 'requisitionCode' },
    {
      label: 'Subject',
      className: '',
      key: 'subject',
      render: (value) =>
        value?.length > 20 ? (
          <div className={`${st['change-opacity']}`}>
            {value?.substring(0, 15) + '. . .'}
            <div className={`${st['subject-tooltip']}`}>
              <span>{value}</span>
            </div>
          </div>
        ) : (
          value
        )
    },
    // { label: 'Requested By', className: '', key: 'requestedUser' },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'Approved By',
      className: '',
      key: 'requisitionApproverRemarks',
      render: (value) => value?.map((val) => val?.approverName).join(', ')
    },
    // {
    //   label: 'Approver Email',
    //   className: '',
    //   key: 'requisitionApproverRemarks',
    //   render: (value) => value?.map((val) => val?.approverMail)?.join(', ')
    // },
    {
      label: 'In Amount',
      className: 'text-end',
      key: 'totalAmount',
      render: (value) => amountFormatter(value)
    },
    { label: 'Priority', className: '', key: 'priorityName' },
    {
      label: 'Status',
      className: '',
      key: 'status',
      render: (_, item) => {
        return (
          <div
            className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1"
            style={{
              cursor: 'pointer'
            }}
            onClick={() => {
              setApproversListModal(true);
              setApprovers(item?.requisitionApproverRemarks);
            }}>
            {item?.statusName ?? 'N/A'}
          </div>
        );
      }
    }
  ];

  const approversHeadings = [
    { label: 'Approver Name', className: '', key: 'approverName' },
    { label: 'Approver Mail', className: '', key: 'approverMail' },
    { label: 'Remarks', className: '', key: 'approverRemarks' },
    { label: 'Approval Status', className: '', key: 'approverStatusName' }
  ];

  function handleDashboardItemClick(status) {
    setSearchStatus(status);
  }
  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      requiredDateFrom: formatDate(data?.requiredDateFrom),
      requiredDateTo: formatDate(data?.requiredDateTo),
      createdDateTo: formatDate(data?.createdDateTo),
      createdDateFrom: formatDate(data?.createdDateFrom)
    };
    setSearchValues(queryData);
  };

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_DASHBOARD__TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_DASHBOARD__TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseSearchLayout}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              disabledFilter={!hasViewPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                setSearchPage={setSearchPage}
              />
            )}

            {/* dashboard quick info */}
            {hasViewPermission ? (
              <>
                {!searchLayout && (
                  <DashboardQuickInfo
                    statusData={dashboardStatusCount?.data}
                    onClick={handleDashboardItemClick}
                  />
                )}
                <div className="card-body">
                  <CommonTable
                    headings={headings}
                    data={allRequisitionData?.data}
                    isLoading={loadingRequisitionData}
                    actionIcons={actionIcons}
                    page={isSearching ? searchPage : pageNo}
                    setPage={isSearching ? setSearchPage : setPageNo}
                    size={pageSize}
                    setSize={setPageSize}
                    isActionSticky={true}
                    checkPermission={true}
                  />
                </div>
              </>
            ) : (
              <UnauthorizedError />
            )}

            <CommonModal show={approversListModal} size={'lg'}>
              <div>
                <div className="d-flex justify-content-between">
                  <div>
                    <h3># Requisition Approvers Details</h3>
                  </div>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={18} />
                  </div>
                </div>

                <CommonTable
                  headings={approversHeadings}
                  data={approvers}
                  page={0}
                  size={0}
                />
              </div>
            </CommonModal>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionDashboard;

