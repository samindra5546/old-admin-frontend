import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { SupplierSettlementTabContent } from '../common/SupplierSettlementTabContent';

const SupplierSettlementTab = ({ bookingDetails }) => {
  return (
    <div className="card">
      <AppCardHeader title="Supplier Settlement Setup" />

      <div className="card-body">
        <SupplierSettlementTabContent bookingDetails={bookingDetails} />
      </div>
    </div>
  );
};

export default SupplierSettlementTab;

