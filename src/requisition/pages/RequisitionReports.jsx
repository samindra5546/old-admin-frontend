import React, { useState, useEffect } from 'react';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import RequisitionFilter from '../RequisitionFilter/RequisitionFilter';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import useGET from '../hooks/useGet';
import useIsSearching from '../../accounting/hooks/useIsSearching';
import { STATUS_CODE_REF, STATUS_NAME_REF } from '../utils/statusNameCode';
import { useUserContext } from '../../context/UserProvider';
import { API } from '../api/endpoints';
// import useAccUrlPagination from '../../accounting/hooks/useAccUrlPagination';
import RequisitionReportsTable from './RequisitionReportsTable';
import {
  convertToString,
  getMultipleDefinition
} from '../helpers/pdfDocumentDefinition';

import { getCurrentDate } from '../../utilities/dateFormatter';
import formatDate from '../../accounting/utils/formatDate';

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

const RequisitionReports = () => {
  const { userData } = useUserContext();
  const { id: userId, email: userEmail } = userData ?? {};
  const { REQUISITION_TITLE__TXT, REQUISITION_REPORTS_TXT } = BREADCRUMB_TEXT;

  const [showInSinglePage, setShowInSinglePage] = useState('yes');
  const [searchValues, setSearchValues] = useState({
    CreatedDateFrom: getCurrentDate(new Date()),
    CreatedDateTo: getCurrentDate(new Date())
  });
  const [searchStatus, setSearchStatus] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [requisitionsFromAPI, setRequisitionsFromAPI] = useState([]);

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

      return `&status=${searchStatus?.statusCode}`;
    }
    return `&CreatedBy=`;
  };

  const isSearching = useIsSearching(searchValues);

  const { data: allRequisitionData, isLoading: loadingRequisitionData } =
    useGET({
      apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${
        // isSearching || searchStatus?.statusCode ? searchPage : page
        page
      }&PageSize=${size}${cParams(searchStatus, searchValues)}`,
      queryParams: searchValues
    });

  //get all approvers
  const { data: approversData, isLoading: approversLoading } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });

  //get all notify to
  const { data: notifyToData, isLoading: notifiersLoading } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS
  });

  const allApprovers = approversData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const allNotifyTo = notifyToData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  useEffect(() => {
    let temp = allRequisitionData?.data?.data ?? [];
    if (temp?.length > 0) {
      temp = temp?.map((requisition) => {
        const _selectedNotifyList = allNotifyTo?.filter((user) => {
          // if (selectedNotifyList?.includes(user?.email)) {
          //   return user;
          // }

          if (
            requisition?.requisitionNotifiers?.some(
              (ap) => ap?.notifierId === user?.id
            )
          ) {
            return user;
          }
        });

        const selectedApprovedByList = allApprovers?.filter((user) => {
          if (
            requisition?.requisitionApproverRemarks?.some(
              (ap) => ap?.approverId === user?.id
            )
          ) {
            return user;
          }
        });

        return {
          ...requisition,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };
      });
      setRequisitionsFromAPI(temp);
    }
  }, [allRequisitionData]);

  const downloadMultiplePdf = (isSinglePagePerReport) => {
    pdfMake
      .createPdf(
        getMultipleDefinition(requisitionsFromAPI ?? [], isSinglePagePerReport),
        undefined,
        undefined,
        vfs_fonts
      )
      .download(`${getFormattedFileName('Bulk Requisition Report')}.pdf`);

    // console.log();
  };

  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      RequiredDateFrom: formatDate(data?.RequiredDateFrom),
      RequiredDateTo: formatDate(data?.RequiredDateTo),
      CreatedDateTo: formatDate(data?.CreatedDateTo),
      CreatedDateFrom: formatDate(data?.CreatedDateFrom)
    };
    setSearchValues(queryData);
  };

  return (
    <>
      <PageTitle
        activeMenu={REQUISITION_REPORTS_TXT}
        motherMenu={REQUISITION_TITLE__TXT}
        pageContent={REQUISITION_REPORTS_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Requisition Reports</h4>
            </div>
            <div className="card-body">
              <RequisitionFilter
                setSearchValues={getSearchValues}
                userApprovers={approversData}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <div className="w-100 d-flex justify-content-between gap-3">
                <h4 className="card-title">Requisition List</h4>
                <div className="d-flex justify-content-between gap-2">
                  <select
                    className="form-select"
                    id="is-all-content-in-single-page"
                    name="is-all-content-in-single-page"
                    onChange={(e) => setShowInSinglePage(e?.target?.value)}
                    value={showInSinglePage}
                    // disabled={!data?.data?.length > 0}
                  >
                    <option value={'yes'}>One report per page</option>
                    <option value={'no'}>Multiple report per page</option>
                  </select>

                  {/* {console.log('v: ', showInSinglePage)} */}

                  <CommonTooltip text={'All'}>
                    <button
                      onClick={() => downloadMultiplePdf(showInSinglePage)}
                      className={`btn btn-success shadow sharp me-1`}
                      // disabled={!data?.data?.length > 0}
                    >
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip>
                </div>
              </div>
            </div>
            <div className="card-body">
              {/* {allRequisitionData?.data ? ( */}
              <RequisitionReportsTable
                data={allRequisitionData?.data ?? []}
                dataLoading={loadingRequisitionData}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                allApprovers={allApprovers}
                approversLoading={approversLoading}
                notifiersLoading={notifiersLoading}
                allNotifyTo={allNotifyTo}
              />
              {/* // ) : (
              //   <div className="alert alert-info" role="alert">
              //     <p className="m-0 text-success text-center fs-5">
              //       Please filter to view <strong>requisition</strong> data
              //     </p>
              //   </div>
              // )} */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RequisitionReports;

