import moment from 'moment';
import React from 'react';
import { Accordion, Alert } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import XMLViewer from 'react-xml-viewer';
import copyToClipboard from '../../helpers/copyToClipboard';

const getBgColorClass = (logName) => {
  const logNameLower = logName?.toLowerCase();
  if (logNameLower?.includes('b2c')) {
    return 'b2c-background';
  } else if (logNameLower?.includes('admin')) {
    return 'admin-background';
  } else if (logNameLower?.includes('supplier')) {
    return 'supplier-background';
  } else {
    return 'other-background';
  }
};

const parseJsonData = (data) => {
  let parsedData;
  try {
    try {
      parsedData = JSON.parse(data);
    } catch (_) {
      parsedData = JSON.parse(decodeURI(data));
    }
  } catch (_) {
    parsedData = data;
  }

  return parsedData;
};

const renderLogView = (data, logType) => {
  switch (logType) {
    case '.json':
      try {
        return <JsonView data={data} />;
      } catch (_) {
        return data;
      }

    case '.xml':
      return <XMLViewer xml={data} collapsible />;

    default:
      return (
        <Alert variant="warning" key={data}>
          Unsupported log type
        </Alert>
      );
  }
};

const prepareLogData = ({ data = '', logType = '', uploadTime = null }) => {
  switch (logType) {
    case '.json':
      try {
        const parsedData = parseJsonData(data);
        if (typeof parsedData['Data'] === 'string') {
          parsedData['Data'] = parseJsonData(parsedData['Data']);
        }
        parsedData['ActualUploadTime'] = uploadTime;
        return parsedData;
      } catch (_) {
        return data;
      }

    default:
      return data;
  }
};

const TransactionLogViewer = ({
  logData = [],
  activeAccordionTabs,
  setActiveAccordionTabs
}) => {
  return (
    <div className="log-accordion-container">
      <Accordion
        activeKey={activeAccordionTabs}
        onSelect={setActiveAccordionTabs}
        alwaysOpen>
        {logData?.length ? (
          logData?.map((log, idx) => {
            const parsedData = prepareLogData(log);
            const logStatusCode = parsedData['StatusCode'];
            return (
              <Accordion.Item
                eventKey={idx + 1}
                key={log.logName}
                className={`log-accordion-item ${getBgColorClass(log?.logName)}`}>
                <Accordion.Header>
                  <p className="m-0">{log?.logName + log?.logType}</p>
                  <div className="d-flex">
                    {!!logStatusCode && (
                      <p className="m-0 me-2">
                        Status Code: <strong>{logStatusCode}</strong> -
                      </p>
                    )}
                    <p className="m-0">
                      {!!log?.logTime &&
                        moment(log?.logTime).format('DD MMM YYYY - hh:mm:ss A')}
                    </p>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <div className="log-accordion-body">
                    <div className="log-copy-container">
                      <button
                        title="Click to copy"
                        onClick={() =>
                          copyToClipboard(JSON.stringify(parsedData))
                        }
                        className="btn btn-primary">
                        <i className="fa-solid fa-copy me-2"></i> Copy Log
                      </button>
                    </div>
                    {activeAccordionTabs.includes(idx + 1) && (
                      <>{renderLogView(parsedData, log?.logType)}</>
                    )}
                  </div>
                </Accordion.Body>
              </Accordion.Item>
            );
          })
        ) : (
          <div className="alert alert-warning" role="alert">
            <p className="m-0 fs-5">No logs found.</p>
          </div>
        )}
      </Accordion>
    </div>
  );
};

export default TransactionLogViewer;
