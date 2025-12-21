import { useQuery } from '@tanstack/react-query';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import { handleOnErrorValidationMessage } from '../../../../../flight/helpers/validationMessageHandler';

const TOP_ROUTES_CHART_OPTIONS = {
  chart: {
    type: 'bar',
    toolbar: {
      show: false
    }
  },
  plotOptions: {
    bar: {
      borderRadius: 4,
      horizontal: true
    }
  },
  dataLabels: {
    enabled: false
  }
};

const TopRoutesBarChart = ({ filterDateFrom, today }) => {
  const { data: { data = [] } = {} } = useQuery(
    [
      `/api/Dashboard/GetDashboardTopRouteInfo?FromDate=${
        filterDateFrom || today
      }&ToDate=${today}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Top Routes
      </Card.Title>
      <Card.Body>
        <ReactApexChart
          options={{
            ...TOP_ROUTES_CHART_OPTIONS,
            xaxis: {
              categories: data?.map((e) => e?.routeName)
            }
          }}
          series={[
            {
              data: data?.map((e) => e?.totalRoute)
            }
          ]}
          type="bar"
          height={400}
        />
      </Card.Body>
    </Card>
  );
};

export default TopRoutesBarChart;
