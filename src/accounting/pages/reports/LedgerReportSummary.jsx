import React, { useState, useEffect } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import CreateLedgerSummaryReport from '../../components/reports/CreateLedgerSummaryReport';
import LedgerReportSummaryPreview from './LedgerReportSummaryPreview';
import { useLocation, useNavigate } from 'react-router-dom';

const LedgerReportSummary = () => {
  const { REPORT_TITLE_TXT, LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

  const navigate = useNavigate();
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const location = useLocation();
  const filteringData = location.state?.filtering;
  const financialReportPageFilter = location.state?.financialReportPageFilter;
  const summaryPageFilter = location.state?.summaryPageFilter;

  // console.log(summaryPageFilter)

  useEffect(() => {
    if (summaryPageFilter) {
      setParams(summaryPageFilter);
    } else if (filteringData) {
      setParams(filteringData);
    } else setParams({});
  }, [summaryPageFilter, filteringData]);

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
        activeMenu={LEDGER_SUM_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_SUM_TXT}
        isBack
        isBackCallback={() =>
          navigate('/financial-report', {
            state: {
              financialReportPageFilter
            }
          })
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">GL Summary Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <CreateLedgerSummaryReport
                    fields={fields}
                    setFields={setParams}
                    filtering={summaryPageFilter ? summaryPageFilter : filteringData}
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
                  <span className="fs-5 fw-bold">GL Summary Preview</span>
                </AccordionHeader>
                <AccordionBody>
                  <LedgerReportSummaryPreview
                    params={params}
                    financialReportPageFilter={financialReportPageFilter}
                  />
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
  // {
  //   id: 1,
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

  // {
  //   id: 2,
  //   dataLabel: 'label',
  //   dataValue: 'value',
  //   type: 'radioGroup',
  //   name: 'glType',
  //   title: 'GLType',
  //   options: [
  //     {
  //       value: 'p',
  //       label: 'Parent GL'
  //     },
  //     {
  //       value: 'c',
  //       label: 'Subsidiary GL'
  //     }
  //   ]
  // },

  {
    id: 3,
    name: 'GlDetails',
    title: 'GL Details',
    options: [
      {
        label: 'Account Number',
        name: 'accountNumber',
        placeholder: 'Enter Account Number',
        type: 'autocomplete',
        inputDisable: true,
        dataLabel: 'accountNo',
        dataValue: 'accountNo',
        required: true,
        onPasteAutoFill: true
      },
      {
        label: 'Account Name',
        name: 'accountName',
        type: 'text',
        disabled: true
        // placeholder: "Subsidiary GL Name",
      }
    ]
  },

  {
    id: 4,
    name: 'DateRange',
    title: 'Date Range',
    options: [
      {
        label: 'From Date',
        name: 'fromDate',
        type: 'date',
        placeholder: 'Select From Date'
        // required: true,
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'date',
        placeholder: 'Select To Date'
      }
    ]
  }
];

export default LedgerReportSummary;

