import React, { useEffect, useRef, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import GeneralFilters from '../FilterComponents/GeneralFilters';
import BankLedgerReportPreview from './BankLedgerReportPreview';
import { isEmptyObject } from '../../../utils/commonFunc';
import { useLocation, useNavigate } from 'react-router-dom';

const {
  report: { BANK_LEDGER_TXT, BANK_LEDGER_FILTER_TXT, BANK_LEDGER_PREVIEW_TXT },
  chequeManagement: { MOTHER_MENU }
} = BREADCRUMB_TEXT;

const BankLedgerReport = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const filteringParams = allFilters?.bankLedgerFilter;
  console.log(locationState);

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  useEffect(() => {
    if (!isEmptyObject(params)) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      const transformedFilteringParams = {
        ...filteringParams,
        documentTypeIds: documentTypesList,
        indicatorIds: TransactionTypeDropDown?.filter(
          (item) => filteringParams?.indicatorIds?.includes(item?.value)
          // item?.value === filteringParams?.indicatorIds[0]
        )
      };
      setParams(transformedFilteringParams);
    }
  }, [filteringParams]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList = documentTypes?.data?.map((item) => ({
    label: `${item?.name}`,
    value: item?.id
  }));

  const filterSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        {
          label: 'Document Type',
          name: 'documentTypeIds',
          type: 'searchableMultiselectDropdown',
          options: documentTypesList,
          required: true,
          floatingLabel: true
          // dataLabel: 'name',
          // dataValue: 'id',
          // noBottomMargin: true,
          // isClearable: true,
        },
        {
          label: 'Account',
          name: 'bankAccountId',
          type: 'searchableDropdown',
          options: [],
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          // noBottomMargin: true,
          isClearable: true,
          floatingLabel: true
        }
      ]
    },
    {
      id: 3,
      name: 'dateRange',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          // noBottomMargin: true,
          floatingLabel: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          // noBottomMargin: true,
          floatingLabel: true
        }
      ]
    }
  ];

  return (
    <div>
      <PageTitle
        activeMenu={BANK_LEDGER_TXT}
        motherMenu={MOTHER_MENU}
        pageContent={BANK_LEDGER_TXT}
        {...(stepCounter > 0
          ? {
              isBackCallback: () =>
                navigate(goBackRoute?.[stepCounter - 1], {
                  state: {
                    allFilters,
                    stepCounter: stepCounter - 1,
                    goBackRoute: goBackRoute?.slice(0, -1)
                  }
                })
            }
          : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{BANK_LEDGER_FILTER_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralFilters
                    sections={filterSection}
                    setFields={setParams}
                    filteringParams={
                      documentTypesList?.length > 0 ? filteringParams : {}
                    }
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
                    {BANK_LEDGER_PREVIEW_TXT}
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <BankLedgerReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankLedgerReport;

