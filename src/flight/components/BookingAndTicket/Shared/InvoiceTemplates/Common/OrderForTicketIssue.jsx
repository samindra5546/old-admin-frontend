import React from 'react';
import { Table } from 'react-bootstrap';
import { getPassengerType } from '../../../../../helpers/utilities';

const OrderForTicketIssue = ({
  orderDetailsInfo = {},
  paymentMode = '',
  isPaid = false
}) => {
  const totalDiscountOfferAmount =
    orderDetailsInfo?.totalDiscountAmount ||
    0 + orderDetailsInfo?.totalCouponAmount ||
    0;

  const totalSavingAmount =
    totalDiscountOfferAmount +
      orderDetailsInfo?.totalSpecialCouponAmount +
      orderDetailsInfo?.totalLoyaltyRedemptionAmount +
      orderDetailsInfo?.totalPerkCouponAmount || 0;

  const travellerCount = orderDetailsInfo?.orderDetails?.reduce(
    (acc, item) => acc + item?.count || 0,
    0
  );

  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="fw-semibold">Product/ Services</th>
            <th></th>
            <th className="fw-semibold">Order Summery</th>
            <th className="text-end pe-5 fw-semibold">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          {orderDetailsInfo?.orderDetails?.map((item, index) => (
            <tr key={item?.passengerType}>
              <td>
                {index === 0 && <p className="font-w600">1. Flight(s)</p>}
              </td>
              <td></td>
              <td className="">
                <h6 className="font-w600 m-0">
                  {getPassengerType(item?.passengerType)} x {item?.count}{' '}
                  Traveler
                </h6>
                <p>
                  Base Fare ({item?.count} X{' '}
                  {item?.baseSellingPrice?.toLocaleString('en-IN')})
                </p>
                <p>
                  Tax ({item?.count} X{' '}
                  {item?.taxSellingPrice?.toLocaleString('en-IN')})
                </p>
              </td>
              <td className="text-end pe-5">
                <p className="mt-3">
                  {item?.totalSellingPrice?.toLocaleString('en-IN')}
                </p>
                <p>{item?.totalTaxSellingPrice?.toLocaleString('en-IN')}</p>
              </td>
            </tr>
          ))}

          <tr>
            <td></td>
            <td></td>
            <td className="">
              <p>Sub Total</p>
              <p>Convenience Charge</p>
              {!!orderDetailsInfo?.totalInsuranceAmount && (
                <p>Insurance Charge</p>
              )}
              {!!totalDiscountOfferAmount && (
                <p>
                  Offer{' '}
                  <strong className="offer-code">
                    {orderDetailsInfo?.discountCode ||
                      orderDetailsInfo?.couponCode ||
                      ''}
                  </strong>
                </p>
              )}
              {!!orderDetailsInfo?.totalPerkCouponAmount && (
                <p>
                  Perks{' '}
                  <strong className="offer-code">
                    {orderDetailsInfo?.perkCouponCode || ''}
                  </strong>
                </p>
              )}

              {!!orderDetailsInfo?.totalSpecialCouponAmount && (
                <p>
                  Special Coupon{' '}
                  <strong className="offer-code">
                    {orderDetailsInfo?.specialCouponCode || ''}
                  </strong>
                </p>
              )}

              {!!orderDetailsInfo?.totalFlightDelayAmount && <p>Smart Delay</p>}
              {!!orderDetailsInfo?.totalEsimAmount && <p>Travel eSIM</p>}
              {!!orderDetailsInfo?.totalFlightNotifyAmount && (
                <p>Flight Alerts</p>
              )}
              {!!orderDetailsInfo?.totalWeatherUpdateAmount && (
                <p>Weather Updates</p>
              )}

              {!!orderDetailsInfo?.totalEMIFeesAmount && (
                <p>
                  EMI{' '}
                  {`(${orderDetailsInfo?.emiCustomerChargeRate || 0}% for ${orderDetailsInfo?.emiMonth || 0} Month${orderDetailsInfo?.emiMonth > 1 ? 's' : ''})`}{' '}
                </p>
              )}
            </td>

            <td className="text-end pe-5">
              <p>{orderDetailsInfo?.subTotal?.toLocaleString('en-IN')}</p>
              <p>
                {orderDetailsInfo?.totalPlatformFeesAmount?.toLocaleString(
                  'en-IN'
                )}
              </p>
              {!!orderDetailsInfo?.totalInsuranceAmount && (
                <p>
                  {orderDetailsInfo?.totalInsuranceAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
              {!!totalDiscountOfferAmount && (
                <p>{totalDiscountOfferAmount?.toLocaleString('en-IN')}</p>
              )}
              {!!orderDetailsInfo?.totalPerkCouponAmount && (
                <p>
                  {orderDetailsInfo?.totalPerkCouponAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
              {!!orderDetailsInfo?.totalSpecialCouponAmount && (
                <p>
                  {orderDetailsInfo?.totalSpecialCouponAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}

              {!!orderDetailsInfo?.totalFlightDelayAmount && (
                <p>
                  {orderDetailsInfo?.totalFlightDelayAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
              {!!orderDetailsInfo?.totalEsimAmount && (
                <p>
                  {orderDetailsInfo?.totalEsimAmount?.toLocaleString('en-IN')}
                </p>
              )}
              {!!orderDetailsInfo?.totalFlightNotifyAmount && (
                <p>
                  {orderDetailsInfo?.totalFlightNotifyAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
              {!!orderDetailsInfo?.totalWeatherUpdateAmount && (
                <p>
                  {orderDetailsInfo?.totalWeatherUpdateAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}

              {!!orderDetailsInfo?.totalEMIFeesAmount && (
                <p>
                  {orderDetailsInfo?.totalEMIFeesAmount?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
            </td>
          </tr>

          <tr>
            <td>
              <p className="font-w600">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMode}</td>
            <td className="pe-0">
              <p className="font-w600 colored-cell ps-1">
                You pay (for {travellerCount}{' '}
                {travellerCount > 1 ? 'travelers' : 'traveller'})
              </p>
              <p className="text-success ps-1">You Save</p>
            </td>

            <td className="text-end ps-0 pe-4">
              <p className="font-w600 colored-cell pe-4">
                {orderDetailsInfo?.grandTotal?.toLocaleString('en-IN')}
              </p>
              <p className="text-success pe-4">
                {totalSavingAmount
                  ? totalSavingAmount?.toLocaleString('en-IN')
                  : '0'}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};
export default OrderForTicketIssue;
