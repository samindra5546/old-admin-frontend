import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useState } from 'react';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import OverviewHeaderWithRange from '../Shared/OverviewHeaderWithRange';
import FlightTransactionStatCards from './FlightVerticalInsightsComponents/FlightTransactionStatCards';
import TopAirlinesBarChart from './FlightVerticalInsightsComponents/TopAirlinesBarChart';
import TopFlightStatsCard from './FlightVerticalInsightsComponents/TopFlightStatsCard';
import TopRoutesBarChart from './FlightVerticalInsightsComponents/TopRoutesBarChart';
import TransactionSummaryOverviewTable from './FlightVerticalInsightsComponents/TransactionSummaryOverviewTable';
import TripTypesDonutCharts from './FlightVerticalInsightsComponents/TripTypesDonutCharts';

const FlightVerticalInsights = () => {
  const today = moment().format('YYYY-MM-DD');
  const [filterDateFrom, setFilterDateFrom] = useState(
    moment().format('YYYY-MM-DD')
  );

  const { data: { data = {} } = {}, isLoading } = useQuery(
    [
      `/api/Dashboard/GetDashboardFlightVerticalInsightInfo?FromDate=${
        filterDateFrom || today
      }&ToDate=${today}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <div id="flight-insights">
      <OverviewHeaderWithRange
        title="Vertical Insights"
        headerTitleClass="h4"
        filterDateFrom={filterDateFrom}
        setFilterDateFrom={setFilterDateFrom}
      />

      <div className="mb-3">
        <TopFlightStatsCard isLoading={isLoading} insightData={data} />
      </div>

      <div className="mb-3">
        <TripTypesDonutCharts isLoading={isLoading} insightData={data} />
      </div>

      <div className="row pb-3">
        <div className="col-md-3 ">
          <FlightTransactionStatCards />
        </div>

        <div className="col-md-9">
          <div className="row gy-2">
            <div className="col-md-6">
              <TopAirlinesBarChart
                filterDateFrom={filterDateFrom}
                today={today}
              />
            </div>
            <div className="col-md-6">
              <TopRoutesBarChart
                filterDateFrom={filterDateFrom}
                today={today}
              />
            </div>
            <div className="col-md-12">
              <TransactionSummaryOverviewTable />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightVerticalInsights;
