import { getPassengerType } from "../../../../helpers/utilities";


const FareDetails = ({ ticket = {} }) => {
  const segregateChildType =
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CHD') &&
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CNN');

  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>SL</th>
            <th>Type</th>
            <th>Base Fare (BDT)</th>
            <th>Tax (BDT)</th>
            <th>AIT (BDT)</th>
            <th>Person</th>
            <th>Total</th>
          </tr>
          {ticket?.eTicketHistoryFareDetails?.map((fare, index) => {
            return (
              <tr className="" key={index}>
                <td>{index + 1}</td>
                <td>{getPassengerType(fare?.type, segregateChildType)}</td>
                <td>{fare?.baseSellingPrice?.toLocaleString('en-IN') ?? 0}</td>
                <td>{fare?.taxSellingPrice?.toLocaleString('en-IN') ?? 0}</td>
                <td>{fare?.ait?.toLocaleString('en-IN') ?? 0}</td>
                <td>{fare?.count}</td>
                <td>{fare?.totalAmount?.toLocaleString('en-IN') ?? 0}</td>
              </tr>
            );
          })}
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Sub Total</td>
            <td className="title">
              {' '}
              {ticket?.totalGrossSellingPrice?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Travel Insurance</td>
            <td>
              {ticket?.totalInsuranceAmount?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Platform Fees</td>
            <td>
              {ticket?.totalPlatformFeesAmount?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
          {/* <tr className="">
            <td colSpan={5}></td>
            <td>Gateway Charge</td>
            <td>{ticket?.totalGatewayCharge?.toLocaleString('en-IN') ?? 0}</td>
          </tr> */}
          <tr className="">
            <td colSpan={5}></td>
            <td>Coupon (-)</td>
            <td>{ticket?.totalCouponAmount?.toLocaleString('en-IN') ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Discount (-)</td>
            <td>{ticket?.totalDiscountAmount?.toLocaleString('en-IN') ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Special Coupon (-)</td>
            <td>
              {ticket?.totalSpecialCouponAmount?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Grand Total</td>
            <td className="title">
              {ticket?.totalCustomerReceivable?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FareDetails;
