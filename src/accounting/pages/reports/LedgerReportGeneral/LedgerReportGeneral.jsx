import React, { useEffect, useMemo, useRef, useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
// import GeneralFilters from '../FilterComponents/GeneralFilters';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { useLocation, useNavigate } from 'react-router-dom';
import { isEmptyObject } from '../../../utils/commonFunc';
// import { postingKeyTypes } from '../../../utils/constants';
import LedgerReportGeneralPreview from './LedgerReportGeneralPreview';
import GeneralLedgerReportFilter from './GeneralLedgerReportFilter';

const LedgerReportGeneral = () => {
  const {
    report: { LEDGER_TXT, REPORT_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [params, setParams] = useState({});

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const filteringParams = allFilters?.generalLedgerReportFilter;
  const selectedAccountType = filteringParams?.filteringAccountType;

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList =
    documentTypes?.data?.length > 0
      ? documentTypes?.data?.map((item) => ({
          label: `${item?.name}`,
          value: item?.id
        }))
      : [];

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${selectedAccountType}`,
    {},
    !!selectedAccountType
  );
  const transactionTypeList =
    spglDropDown?.data?.length > 0
      ? spglDropDown?.data?.map((item) => ({
          label: `${item?.name} (${item?.code})`,
          value: item?.id
        }))
      : [];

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
        reconGlIds: transactionTypeList?.filter(
          (item) => filteringParams?.reconGlIds?.includes(item?.value)
          //  item?.value === filteringParams?.indicatorIds[0]
        )
      };
      setParams(transformedFilteringParams);
      // setSelectedAccountType(transformedFilteringParams?.filteringAccountType);
    }
  }, [filteringParams, transactionTypeList?.length > 0]);

  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_TXT}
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
                  <span className="fs-5 fw-bold">{LEDGER_TXT} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralLedgerReportFilter
                    setFields={setParams}
                    incomingType={selectedAccountType}
                    initialFiltering={filteringParams}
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
                  <span className="fs-5 fw-bold">{LEDGER_TXT} Preview</span>
                </AccordionHeader>
                <AccordionBody>
                  <LedgerReportGeneralPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerReportGeneral;

