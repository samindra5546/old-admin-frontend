import { startOfToday } from 'date-fns';
import moment from 'moment';
import React, { useState } from 'react';
import { CardTitle, Container, Row, Col, Card } from 'react-bootstrap';
import { DateRangePicker } from 'rsuite';
import { PropertySummary } from './PropertySummary';
import { DestinationWiseSummary } from './DestinationWiseSummary';
import { HotelTransactionWiseSummary } from './HotelTransactionWiseSummary';
import { useGetQuery } from '../../../shared/api/Mutations';
import { useCallback } from 'react';
import { debounce } from 'lodash';
import { LuCalendarCheck, LuCalendarX } from 'react-icons/lu';

export const Dashboard = () => {
  const [queryData, setQueryData] = useState({
    fromDate: moment().format('YYYY-MM-DD'), // Today's date
    toDate: moment().format('YYYY-MM-DD') // Today's date
  });

  const handleDateChange = useCallback(
    debounce((date) => {
      setQueryData({
        fromDate: moment(date[0]).format('YYYY-MM-DD'),
        toDate: moment(date[1]).format('YYYY-MM-DD')
      });
    }, 500), // Delay execution by 500ms
    []
  );

  const { data: transactionData, isLoading: isLoadingTransaction } =
    useGetQuery(
      ['transactionData', queryData?.fromDate, queryData?.toDate],
      `/dashboard/gatewayChannelWiseBooking`,
      {
        onSuccess: () => {}
      },
      {
        fromDate: queryData?.fromDate ?? '',
        toDate: queryData?.toDate ?? ''
      }
    );

  const { data: bookingSummaryData, isLoading: isLoadingBookingSummary } =
    useGetQuery(
      ['bookingSummaryData', queryData?.fromDate, queryData?.toDate],
      `/dashboard/bookingSummary`,
      {},
      {
        fromDate: queryData?.fromDate ?? '',
        toDate: queryData?.toDate ?? ''
      }
    );

  return (
    <Container fluid id="overview-page">
      <div className="mb-3 d-flex align-items-center justify-content-between flex-wrap">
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

      <Row className="gy-4 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-success">
                    <LuCalendarCheck color="#1F9854" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Total Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.totalCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-warning">
                    <LuCalendarX color="#FF6229" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Cancelled Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.cancelledBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-danger">
                    <LuCalendarX color="#E5102E" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Unpaid Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.unpaidBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-primary">
                    <LuCalendarCheck color="#0d6efd" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Paid Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.paidBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="gy-4 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-yellow">
                    <LuCalendarX color="#FFC107" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Void Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.voidBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-secondary">
                    <LuCalendarX color="#6c757d" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Payment Failed Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.failedBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex justify-content-center align-items-center">
                  <span className="shadow-sm dashboard-icon-bg dashboard-icon-bg-info">
                    <LuCalendarCheck color="#17a2b8" size={25} />
                  </span>
                </div>
                <div>
                  <p className="mb-1">Completed Booking</p>
                  <p className="mb-0 fs-2">
                    {bookingSummaryData?.completedBookingCount ?? 0}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="gy-4 gx-4 mb-4">
        <Col lg={6}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <PropertySummary queryData={queryData} />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <DestinationWiseSummary queryData={queryData} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="gy-4 mb-4">
        <Col xs={12}>
          <Card className="shadow-sm">
            <Card.Body>
              <HotelTransactionWiseSummary
                data={transactionData}
                isLoading={isLoadingTransaction}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

