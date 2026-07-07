import { useQuery } from '@tanstack/react-query';
import { startOfToday } from 'date-fns';
import moment from 'moment';
import React, { useState } from 'react';
import { CardTitle } from 'react-bootstrap';
import { DateRangePicker } from 'rsuite';
import flightAPI from '../../flight/helpers/flightAPI';
import AirlineWiseSummary from '../components/Overview/AirlineWiseSummary';
import BookingWiseRatio from '../components/Overview/BookingWiseRatio';
import GMVWiseRatio from '../components/Overview/GMVWiseRatio';
import RouteWiseSummary from '../components/Overview/RouteWiseSummary';
import TransactionWiseSummary from '../components/Overview/TransactionWiseSummary';
import TotalNetRevenue from '../components/Overview/TotalNetRevenue';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import SegmentWiseRatio from '../components/Overview/SegmentWiseRatio';

const Overview = () => {
  const [data, setData] = useState({});
  const [payload, setPayload] = useState({
    fromDate: moment.utc().format('YYYY-MM-DDT00:00:00').concat('.000Z'),
    toDate: moment.utc().format('YYYY-MM-DDT23:59:59').concat('.000Z')
  });

  const handleDateChange = (date) => {
    const fromDate = moment(date[0])?.format('YYYY-MM-DD') + 'T00:00:00.000Z';
    const toDate = moment(date[1])?.format('YYYY-MM-DD') + 'T23:59:59.000Z';
    setPayload({ fromDate, toDate });
  };

  const { isLoading } = useQuery(
    ['dashboardData', payload],
    () => flightAPI.post('api/Dashboard/GetDashboardData', payload),
    {
      enabled: !!payload,
      onSuccess: (data) => {
        setData(data?.data?.data);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <div className="mb-3 d-flex align-items-center justify-content-between">
          <CardTitle>Dashboard</CardTitle>
          <DateRangePicker
            onChange={(e) => handleDateChange(e)}
            defaultValue={[new Date(), new Date()]}
            cleanable={false}
            placement="leftStart"
            ranges={[
              {
                label: 'Today',
                value: [startOfToday(), new Date()]
              },
              {
                label: 'Last 7 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 6)),
                  new Date()
                ]
              },
              {
                label: 'Last 30 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 29)),
                  new Date()
                ]
              }
            ]}
          />
        </div>
        <hr />
        <div className="row list no-padding">
          <div className="col-md-4 list-item">
            <div className="list-content">
              <RouteWiseSummary
                data={data?.routeWiseSummaryDtos}
                isLoading={isLoading}
              />
            </div>
          </div>
          <div className="col-md-4 list-item">
            <div className="list-content">
              <TransactionWiseSummary
                data={data?.paymentMethodWiseSummaryDtos}
                isLoading={isLoading}
              />
            </div>
          </div>
          <div className="col-md-4 list-item">
            <div className="list-content">
              <AirlineWiseSummary
                data={data?.airlineWiseSummaryDtos}
                isLoading={isLoading}
              />
            </div>
          </div>
          {/* <div className="col-md-4 list-item">
            <div className="list-content">
              <GMVTarget data={data} isLoading={isLoading} />
            </div>
          </div> */}
          <div className="col-md-4 list-item">
            <div className="list-content">
              <GMVWiseRatio data={data?.gmvWiseRatios} isLoading={isLoading} />
            </div>
          </div>
          <div className="col-md-4 list-item">
            <div className="list-content">
              <BookingWiseRatio
                data={data?.bookingWiseRatios}
                isLoading={isLoading}
              />
            </div>
          </div>
          <div className="col-md-4 list-item">
            <div className="list-content">
              <SegmentWiseRatio
                data={data?.segmentWiseRatios}
                isLoading={isLoading}
              />
            </div>
          </div>
          <div className="col-md-4 list-item">
            <div className="list-content">
              <TotalNetRevenue
                data={data?.netRevenueRatios}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
