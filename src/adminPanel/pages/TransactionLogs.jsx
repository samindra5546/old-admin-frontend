import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import TransactionLogSearchForm from '../components/AdminPanel/TransactionLog/TransactionLogSearchForm';
import TransactionLogViewer from '../components/AdminPanel/TransactionLog/TransactionLogViewer';
import logServerAPI from '../helpers/logServerAPI';

const TransactionLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);
  const [data, setData] = useState([]);

  const {
    data: transactionLogs = '',
    isLoading,
    isFetching,
    refetch: refetchTransactionLogs
  } = useQuery(
    ['transactionLogs', searchQuery],
    async () => {
      const { data = '' } = await logServerAPI(`/api/log?${searchQuery}`);
      return data;
    },
    {
      enabled: Boolean(searchQuery),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: () => {
        setActiveAccordionTabs([]);
      },
      onError: ({ response }) => {
        notifyError(response?.data);
      }
    }
  );

  const handleSearchSubmit = (newSearchQuery) => {
    if (newSearchQuery === searchQuery && searchQuery !== '') {
      refetchTransactionLogs();
    } else {
      setSearchQuery(newSearchQuery);
    }
  };
  useEffect(() => {
    if (transactionLogs) {
      setData(JSON?.parse(transactionLogs));
    } else {
      setData([]);
    }
  }, [transactionLogs]);

  return (
    <PermissionWrapper componentCode={AdminComponentCode.View}>
      <div className="transaction-log-container">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Search Transaction Log</h4>
          </div>
          <div className="card-body">
            <TransactionLogSearchForm
              setSearchQuery={handleSearchSubmit}
              isLoading={!!searchQuery && isFetching}
            />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              Transaction Logs {!!data?.length && `(${data?.length})`}
            </h4>

            {!!searchQuery && !!data?.length && (
              <div className="d-flex justify-content-end gap-3">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setActiveAccordionTabs(data?.map((_, idx) => idx + 1));
                  }}>
                  Expand All
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setActiveAccordionTabs([]);
                  }}>
                  Collapse All
                </button>
              </div>
            )}
          </div>
          <div className="card-body">
            {searchQuery ? (
              <div>
                {isLoading ? (
                  <CustomLoading fullscreen={false} />
                ) : (
                  <TransactionLogViewer
                    logData={data}
                    setActiveAccordionTabs={setActiveAccordionTabs}
                    activeAccordionTabs={activeAccordionTabs}
                  />
                )}
              </div>
            ) : (
              <div className="alert alert-info" role="alert">
                <p className="m-0 fs-5">
                  Search with Unique Transaction ID and Log Type to view the
                  transaction log.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PermissionWrapper>
  );
};

export default TransactionLogs;
