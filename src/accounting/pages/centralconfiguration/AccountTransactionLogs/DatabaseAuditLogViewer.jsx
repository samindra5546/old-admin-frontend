import React, { useCallback, useEffect, useState } from 'react';
import { Accordion, Modal } from 'react-bootstrap';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer';
import { BiGitCompare } from 'react-icons/bi';
import { TbLayersDifference } from 'react-icons/tb';
import { JsonView } from 'react-json-view-lite';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import copyToClipboard from '../../../../flight/helpers/copyToClipboard';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import moment from 'moment';

const getParsedData = (jsonData) => {
  try {
    return JSON.parse(decodeURI(jsonData));
  } catch (_) {
    return {};
  }
};

const getBgColorClass = (action) => {
  const actionLower = action?.toLowerCase();
  if (actionLower?.includes('insert')) return 'insert-background';
  if (actionLower?.includes('update')) return 'update-background';
  if (actionLower?.includes('delete')) return 'delete-background';
  return '';
};

const DatabaseAuditLogViewer = ({
  logData = {},
  activeAccordionTabs,
  setActiveAccordionTabs
}) => {
  const [jsonToCompare, setJsonToCompare] = useState({
    oldItem: null,
    newItem: null
  });
  const openDiffModal = !!jsonToCompare?.oldItem && !!jsonToCompare?.newItem;

  const clearJsonToCompare = useCallback(
    () => setJsonToCompare({ oldItem: null, newItem: null }),
    []
  );

  const addJsonToCompare = useCallback((auditLog) => {
    setJsonToCompare((prevState) => {
      const { oldItem } = prevState;
      if (oldItem?.id === auditLog?.id) return prevState;

      const newState = { ...prevState };
      if (!oldItem) {
        newState.oldItem = auditLog;
      } else if (oldItem?.id > auditLog.id) {
        newState.oldItem = auditLog;
        newState.newItem = prevState.oldItem;
      } else {
        newState.newItem = auditLog;
      }
      return newState;
    });
  }, []);

  useEffect(() => {
    clearJsonToCompare();
  }, [logData, clearJsonToCompare]);

  return (
    <div className="log-accordion-container">
      <Accordion
        defaultActiveKey={['1']}
        activeKey={activeAccordionTabs}
        alwaysOpen>
        {logData?.data?.length ? (
          logData.data.map((log, idx) => (
            <Accordion.Item
              eventKey={idx + 1}
              key={log.id}
              className={`log-accordion-item ${getBgColorClass(log?.auditAction)}`}>
              <AccordionHeader
                log={log}
                idx={idx}
                jsonToCompare={jsonToCompare}
                addJsonToCompare={addJsonToCompare}
                setActiveAccordionTabs={setActiveAccordionTabs}
              />
            
              <AccordionBody log={log} />
            </Accordion.Item>
          ))
        ) : (
          <div className="alert alert-warning" role="alert">
            <p className="m-0 fs-5">No logs found.</p>
          </div>
        )}
      </Accordion>
      <TablePagination
        totalPages={logData?.totalPages}
        totalRecords={logData?.totalRecords}
      />

      {openDiffModal && (
        <JsonViewModal
          open={openDiffModal}
          jsonToCompare={jsonToCompare}
          clearJsonToCompare={clearJsonToCompare}
        />
      )}
    </div>
  );
};

const AccordionHeader = ({
  log,
  idx,
  jsonToCompare,
  addJsonToCompare,
  setActiveAccordionTabs
}) => {
  const handleAccordionClick = useCallback((idx, setActiveAccordionTabs) => {
    setActiveAccordionTabs((prev = []) => {
      const tabIndex = idx + 1;
      return prev.includes(tabIndex)
        ? prev.filter((el) => el !== tabIndex)
        : prev.concat(tabIndex);
    });
  }, []);

  return (
    <Accordion.Header
      onClick={() => handleAccordionClick(idx, setActiveAccordionTabs)}>
      <button
        disabled={jsonToCompare?.oldItem?.id === log?.id}
        onClick={(event) => {
          event.stopPropagation();
          addJsonToCompare(log);
        }}
        className="btn btn-secondary me-3 px-3 py-1">
        {jsonToCompare?.oldItem?.id ? <BiGitCompare /> : <TbLayersDifference />}
      </button>

      <div className="d-flex justify-content-between flex-grow-1">
        <p className="m-0 fw-normal">
          <span className="me-3">
            Transaction Number: <strong>{log?.transNo}</strong>
          </span>
          <span className="me-3">
            Portal Email: <strong>{log?.portalEmail}</strong>
          </span>
          <span className="me-3">
            Data Source: <strong>{log?.dataSource}</strong>
          </span>
          <span className="me-3">
            Action Type: <strong>{log?.actionType}</strong>
          </span>
          <span className="me-3">
            Created Date: <strong>{moment(log?.createdDate).format('YYYY-MM-DD')}</strong>
          </span>
        </p>
        <p className="m-0">{prettyDateTime(log?.auditDate)}</p>
      </div>
    </Accordion.Header>
  );
};

const AccordionBody = ({ log }) => {
  const handleCopyToClipboard = useCallback(() => {
    copyToClipboard(log?.auditData);
  }, [log?.auditData]);

  return (
    <Accordion.Body>
      <div className="log-accordion-body">
        <div className="log-copy-container">
          <button
            title="Click to copy"
            onClick={handleCopyToClipboard}
            className="btn btn-primary">
            <i className="fa-solid fa-copy me-2"></i> Copy Log
          </button>
        </div>
        <JsonView data={getParsedData(log?.auditData)} />
      </div>
    </Accordion.Body>
  );
};

const JsonViewModal = ({
  open = false,
  jsonToCompare = {},
  clearJsonToCompare = () => {}
}) => {
  return (
    <Modal
      show={open}
      onHide={clearJsonToCompare}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Audit log json comparison</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        <div className="overflow-y-auto">
          <ReactDiffViewer
            oldValue={JSON.stringify(
              JSON.parse(jsonToCompare?.oldItem?.auditData),
              null,
              2
            )}
            newValue={JSON.stringify(
              JSON.parse(jsonToCompare?.newItem?.auditData),
              null,
              2
            )}
            compareMethod={DiffMethod.LINES}
            splitView={true}
            renderContent={(content) => <pre>{content}</pre>}
          />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DatabaseAuditLogViewer;
