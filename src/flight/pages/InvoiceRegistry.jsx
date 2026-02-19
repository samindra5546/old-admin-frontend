import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertHyphenatedToTitleCase } from '../../utilities/helperUtils';
import InvoiceRegistryActions from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryActions';
import InvoiceRegistryGenerateAction from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryGenerateAction';
import InvoiceRegistryTable from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryTable';
import InvoiceTicketHistory from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceTicketHistory';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const InvoiceRegistry = () => {
  const { bookingId = '', parentMenu = '' } = useParams();
  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);

  const {
    data: { data: data = [] } = {},
    refetch: refetchAllData,
    isLoading: dataLoading
  } = useQuery([`/api/AllTicket/GetInvoiceRegistryDetails/${bookingId}`], {
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  return (
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Action Center"
        subMenus={['Invoice Registry']}
        isBack={true}
      />

      {!!data?.currentBookingStatuses && (
        <InvoiceRegistryActions
          bookingStatuses={data?.currentBookingStatuses}
          refetchTicketReportInfo={refetchAllData}
        />
      )}

      <PermissionWrapper
        componentCode={FlightComponentCode.ViewInvoiceRegistry}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            {!!data?.currentBookingStatuses && (
              <InvoiceRegistryGenerateAction
                bookingStatuses={data?.currentBookingStatuses}
                refetchAllInvoices={refetchAllData}
              />
            )}
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                bookingStatuses={data?.currentBookingStatuses}
                bookingId={bookingId}
                allInvoices={data?.allTicketInvoicesHistory}
                allInvoicesLoading={dataLoading}
                refetchAllInvoices={refetchAllData}
              />
            </div>

            {dataLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              <InvoiceTicketHistory
                bookingId={bookingId}
                invoiceTicketData={data}
                ticketHistoryLoading={dataLoading}
                refetchAllData={refetchAllData}
              />
            )}
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default InvoiceRegistry;
