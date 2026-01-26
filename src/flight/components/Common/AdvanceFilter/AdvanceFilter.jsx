import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const AdvanceFilter = ({
  show,
  setAdvanceSearchQuery,
  isBookingStatus = false,
  mutate
}) => {
  const location = useLocation();
  const { setPage, setSize } = useUrlPagination();

  //.........getting Flight Type data.........//
  const { data: { data: flightTypesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);
  //.........getting platForm Type data.........//
  const { data: { data: platFormTypesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
  ]);
  const { data: { data: otherPlatFormTypesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForOtherPlatformTypes'
  ]);
  const { data: { data: bookingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForBookingStatus'
  ]);
  const { data: { data: ticketTypesDropdown = [] } = {} } = useQuery([
    '/api/AllTicket/GetDropdownForFilterAllTicket'
  ]);
  const { data: { data: addOnDropdown = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAddOnFilter'
  ]);
  const { data: { data: specialFareTypeDropdown = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFareTypes'
  ]);
  const { data: { data: reissueStatuses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForReissueStatuses'
  ]);
  const { data: { data: refundStatuses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForRefundStatuses'
  ]);

  const filter_schema = yup.object().shape({
    SupplierPNR: yup.string().trim().notRequired(),
    AirlinePNR: yup.string().trim().notRequired(),
    TicketNumber: yup.string().trim().notRequired(),
    BookingCode: yup.string().trim().notRequired(),
    ReservationFilterTypeId: yup.string().trim().notRequired(),
    BookingStartDate: yup.string().trim().notRequired(),
    BookingEndDate: yup.string().trim().notRequired(),
    SupplierId: yup.string().trim().notRequired(),
    FlightTypeId: yup.string().trim().notRequired(),
    PlatformTypeId: yup.string().trim().notRequired(),
    OtherPlatformTypeId: yup.string().trim().notRequired(),
    BookingStatus: yup.string().trim().notRequired(),
    AddOnFilter: yup.string().trim().notRequired(),
    FareTypeId: yup.string().trim().notRequired(),
    ReissueRequestId: yup.string().trim().notRequired(),
    RefundRequestId: yup.string().trim().notRequired()
  });

  //  Hook form for  validation  and  form  handling //
  const { handleSubmit, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(filter_schema)
  });

  //onSubmit
  const onSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    setAdvanceSearchQuery(searchQuery);
    setPage(1);
    mutate();
  };

  const searchFields = [
    {
      name: 'SupplierPNR',
      isShow: true
    },
    {
      name: 'AirlinePNR',
      isShow: true
    },
    {
      name: 'TicketNumber',
      isShow: true
    },
    {
      name: 'BookingCode',
      label: 'Booking Id',
      isShow: true,
      inputProps: {
        placeholder: ' Enter Booking Id'
      }
    },
    {
      name: 'ReservationFilterTypeId',
      label: 'Ticket Status',
      controller: ReactSelectInputController,
      inputProps: {
        options: ticketTypesDropdown
      },
      isShow: location.pathname === '/all-tickets' && show
    },
    {
      name: 'BookingStartDate',
      controller: DatePickerController,
      isShow: show
    },
    { name: 'BookingEndDate', controller: DatePickerController, isShow: show },

    {
      name: 'SupplierId',
      label: 'Supplier',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: suppliersData
      },
      isShow: show
    },
    {
      name: 'FlightTypeId',
      label: 'Flight Type',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: flightTypesData
      },
      isShow: show
    },
    {
      name: 'PlatformTypeId',
      label: 'Platform Type',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: platFormTypesData
      },
      isShow: show
    },
    {
      name: 'OtherPlatformTypeId',
      label: 'Other Platform Type',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: otherPlatFormTypesData
      },
      isShow: show
    },
    {
      name: 'BookingStatus',
      shouldShow: isBookingStatus,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: bookingStatusData
      },
      isShow: show
    },
    {
      name: 'AddOnFilter',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: addOnDropdown
      },
      isShow: show
    },
    {
      name: 'FareTypeId',
      label: 'Special Fare Type',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: specialFareTypeDropdown
      },
      isShow:
        (location?.pathname === '/ticket-moderation' ||
          location?.pathname === '/all-tickets') &&
        show
    },
    {
      name: 'ComboRefCode',
      label: 'Combo Reference Code',
      isShow: show
    },
    {
      name: 'ReissueStatusId',
      label: 'Reissue Status',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: reissueStatuses
      },
      isShow: show
    },
    {
      name: 'RefundStatusId',
      label: 'Refund Status',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: refundStatuses
      },
      isShow: show
    }
  ];

  const filtered = searchFields.filter((item) => item.isShow);

  return (
    <div>
      <div className="form-validation">
        <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {filtered?.map(
              ({
                name = '',
                label = '',
                required = false,
                shouldShow = true,
                controller: InputController = TextInputController,
                inputProps = {}
              }) =>
                !!shouldShow && (
                  <div className={'form-group mb-3 col-xl-3'} key={name}>
                    <div>
                      <label className="fs-5" htmlFor={`input-${name}`}>
                        {`${label || convertToTitleCase(name)}:`}
                        {required ? (
                          <span className="text-danger ms-1">*</span>
                        ) : (
                          ''
                        )}
                      </label>
                    </div>
                    <div>
                      <InputController
                        control={control}
                        name={name}
                        {...inputProps}
                      />
                    </div>
                  </div>
                )
            )}

            {/* action button  */}
            <div className="form-group row gap-2">
              <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2">
                <button type="submit" className="btn btn-primary px-3">
                  Filter
                </button>
                <button
                  type="button"
                  className="btn btn-danger px-3"
                  onClick={() => {
                    reset();
                    setAdvanceSearchQuery('');
                    setPage(1);
                    setSize(10);
                  }}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
      <hr />
    </div>
  );
};

export default AdvanceFilter;
