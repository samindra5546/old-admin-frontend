import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import DatabaseAuditLogSearch from './AccountTransactionLogs/DatabaseAuditLogSearch'
import DatabaseAuditLogViewer from './AccountTransactionLogs/DatabaseAuditLogViewer';
import { FiChevronsDown, FiChevronsUp } from 'react-icons/fi';

const AccTransactionLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);
  const { page, size } = useUrlPagination();

  const {
    data: { data: auditLogs = [] } = {},
    isLoading: isAuditLogsLoading,
    isFetching: isAuditLogsFetching,
    refetch: refetchAuditLogs
  } = useQuery(
    [`/api/Transaction/GetAuditTransactionLogs?PageNumber=${page}&PageSize=${size}&${searchQuery}`],
    {
      enabled: Boolean(searchQuery),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: () => {
        setActiveAccordionTabs([]);
      }
    }
  );

  const handleSearchSubmit = (newSearchQuery) => {
    setSearchQuery(newSearchQuery);
    refetchAuditLogs();
  };

  return (
    <PermissionWrapper componentCode={AdminComponentCode.View}>
      <div className="transaction-log-container">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Search Audit Log</h4>
          </div>
          <div className="card-body">
            <DatabaseAuditLogSearch
              handleSearchSubmit={handleSearchSubmit}
              isLoading={!!searchQuery && isAuditLogsFetching}
            />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              Audit Logs{' '}
              {!!auditLogs?.data?.length && `(${auditLogs?.totalRecords})`}
            </h4>

            {!!searchQuery && !!auditLogs?.data?.length && (
              <div className="d-flex justify-content-end gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setActiveAccordionTabs(
                      auditLogs?.data?.map((_, idx) => idx + 1)
                    );
                  }}
                  title="Expand All"
                >
                  <FiChevronsDown size={20} />
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setActiveAccordionTabs([]);
                  }}
                  title="Collapse All"
                >
                  <FiChevronsUp size={20} />
                </button>
              </div>
            )}
          </div>
          <div className="card-body">
            {searchQuery ? (
              <div>
                {isAuditLogsLoading ? (
                  <CustomLoading fullscreen={false} />
                ) : (
                  <DatabaseAuditLogViewer
                    logData={auditLogs}
                    setActiveAccordionTabs={setActiveAccordionTabs}
                    activeAccordionTabs={activeAccordionTabs}
                  />
                )}
              </div>
            ) : (
              <div className="alert alert-info" role="alert">
                <p className="m-0 fs-5">
                  Search with dates to view the Audit Log.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PermissionWrapper>
  );
};

export default AccTransactionLogs;
