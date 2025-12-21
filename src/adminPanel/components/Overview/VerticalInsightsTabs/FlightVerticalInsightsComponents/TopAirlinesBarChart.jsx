import { useQuery } from '@tanstack/react-query';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import { handleOnErrorValidationMessage } from '../../../../../flight/helpers/validationMessageHandler';

const TOP_AIRLINE_CHART_OPTIONS = {
  chart: {
    type: 'bar',
    stacked: true,
    toolbar: {
      show: false
    }
  },
  plotOptions: {
    bar: {
      borderRadius: 4,
      horizontal: false
    }
  },
  dataLabels: {
    enabled: false
  },
  legend: {
    position: 'bottom',
    offsetX: -10,
    offsetY: 8
  },
  fill: {
    opacity: 0.9
  }
};

const TopAirlinesBarChart = ({ filterDateFrom, today }) => {
  const { data: { data = [] } = {} } = useQuery(
    [
      `/api/Dashboard/GetDashboardTopAirlineInfo?FromDate=${
        filterDateFrom || today
      }&ToDate=${today}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const domesticTicketData = {
    name: 'Domestic',
    data: data?.map((e) => e?.domesticTicket)
  };

  const internationalTicketData = {
    name: 'International',
    data: data?.map((e) => e?.internationalTicket)
  };

  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Top Airlines
      </Card.Title>
      <Card.Body>
        <ReactApexChart
          options={{
            ...TOP_AIRLINE_CHART_OPTIONS,
            xaxis: {
              categories: data?.map((e) => e?.airlineCode)
            }
          }}
          series={[domesticTicketData, internationalTicketData]}
          type="bar"
          height={400}
        />
      </Card.Body>
    </Card>
  );
};

export default TopAirlinesBarChart;
