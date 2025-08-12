import React, { useState, useEffect, useRef } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { API } from '../../api/endpoints';
import CreateTrialBalanceReport from '../../components/reports/create-trial-balance-report';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import TrialBalanceReportPreview from './TrialBalanceReportPreview';
import { useLocation } from 'react-router-dom';

const { REPORT_TITLE_TXT, TRIAL_BALANCE_TXT } = BREADCRUMB_TEXT.report;

const TrialBalanceReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const trialBalanceReportPageFilter = allFilters?.trialBalanceReportPageFilter;

  useEffect(() => {
    if (trialBalanceReportPageFilter) {
      setParams(trialBalanceReportPageFilter);
    }
  }, [trialBalanceReportPageFilter]);

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  return (
    <div>
      <PageTitle
        activeMenu={TRIAL_BALANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRIAL_BALANCE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">
                    Trial Balance Report Filters
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <CreateTrialBalanceReport
                    fields={fields}
                    setFields={setParams}
                    filtering={trialBalanceReportPageFilter}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '1' : null}>
              <AccordionItem eventKey="1">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">
                    Trial Balance Report Preview
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <TrialBalanceReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

const fields = [
  {
    id: 1,
    type: 'radioGroup',
    name: 'accType',
    title: 'Account Type Details',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'p',
        label: 'Parent GL'
      },
      {
        value: 'c',
        label: 'General Ledger'
      },
      {
        value: '',
        label: 'Both'
      }
    ]
  },

  // {
  //   id: 2,
  //   type: 'radioGroup',
  //   name: 'dateFilter',
  //   title: 'Date Filter',
  //   dataLabel: 'label',
  //   dataValue: 'value',
  //   options: [
  //     {
  //       value: 'vd',
  //       label: 'Clearing Date'
  //     },
  //     {
  //       value: 'td',
  //       label: 'Document Date'
  //     }
  //   ]
  // },

  {
    id: 3,
    type: 'radioGroup',
    name: 'reportType',
    title: 'Report Type',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'summary',
        label: 'Trial Balance Summary'
      },
      {
        value: 'details',
        label: 'Trial Balance Details'
      }
    ]
  },

  {
    id: 4,
    name: 'Others',
    title: 'Others',
    options: [
      {
        type: 'checkbox',
        name: 'isIgnoreZero',
        text: 'Ignore Zero Balance'
      },
      {
        type: 'checkbox',
        name: 'isIgnoreClosingYear',
        text: 'Ignore Year Closing'
      }
    ]
  },
  // {
  //   id: 5,
  //   name: 'BranchSelection',
  //   title: 'Branch Selection',
  //   options: [
  //     {
  //       label: 'Branch Code',
  //       name: 'branchId',
  //       type: 'dropdown',
  //       asyncOptionsUrl: API.Branchdropdownyear,
  //       placeholder: 'All Branch',
  //       dataLabel: 'code',
  //       dataValue: 'id',
  //       required: true
  //     },
  //     {
  //       label: 'Branch Name',
  //       name: 'branchName',
  //       type: 'labelText',
  //       disabled: true
  //     }
  //   ]
  // },
  {
    id: 6,
    name: 'DateRange',
    title: 'Date Range',
    options: [
      {
        label: 'From Date',
        name: 'fromDate',
        type: 'date',
        placeholder: 'Select From Date',
        required: true
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'date',
        placeholder: 'Select To Date',
        required: true
      }
    ]
  }
];

export default TrialBalanceReport;

