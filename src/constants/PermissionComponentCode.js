class CommonComponentCode {
  static View = '0001';
  static Add = '0002';
  static Update = '0003';
  static Delete = '0004';
}

export class AdminComponentCode extends CommonComponentCode {
  static HeroBannerStatusUpdate = '0005';
  static DownloadReport = '0006';
  static UserResetPassword = '0007';

  static B2CUserResetPassword = '0008';
  static B2CUserUpdateStatus = '0009';
  static B2CUserHistory = '0010';
  static B2CUserTreeViewHistory = '0011';
  static B2CUSerTreeHistoryDetail = '0012';

  static GetApiKey = '0013';
  static UserResetAuthenticator = '0014';
  static SendEmail = '0015';

  // Airline Wise Page Setup
  static AirlineWisePopularDestinationView = '0016';
  static AirlineWisePopularDestinationAdd = '0017';
  static AirlineWisePopularDestinationUpdate = '0018';

  static AirlineWiseFleetView = '0019';
  static AirlineWiseFleetAdd = '0020';
  static AirlineWiseFleetUpdate = '0021';

  static AirlineWiseBaggageAllowanceView = '0022';
  static AirlineWiseBaggageAllowanceAdd = '0023';
  static AirlineWiseBaggageAllowanceUpdate = '0024';

  static AirlineWiseFlightFacilityView = '0025';
  static AirlineWiseFlightFacilityAdd = '0026';
  static AirlineWiseFlightFacilityUpdate = '0027';

  static AirlineWiseSeatClassView = '0028';
  static AirlineWiseSeatClassAdd = '0029';
  static AirlineWiseSeatClassUpdate = '0030';

  static AirlineWiseFlightView = '0031';
  static AirlineWiseFlightAdd = '0032';
  static AirlineWiseFlightUpdate = '0033';

  static AirlineWiseFlightScheduleView = '0034';
  static AirlineWiseFlightScheduleAdd = '0035';
  static AirlineWiseFlightScheduleUpdate = '0036';

  // Route Wise Page Setup
  static RouteWiseTitleAndSummaryView = '0037';
  static RouteWiseTitleAndSummaryAdd = '0038';
  static RouteWiseTitleAndSummaryUpdate = '0039';
  static RouteWiseTitleAndSummaryDelete = '0040';

  static RouteWiseFlightSetupView = '0041';
  static RouteWiseFlightSetupAdd = '0042';
  static RouteWiseFlightSetupUpdate = '0043';
  static RouteWiseFlightSetupDelete = '0044';

  static RouteWiseBaggageSetupView = '0045';
  static RouteWiseBaggageSetupAdd = '0046';
  static RouteWiseBaggageSetupUpdate = '0047';
  static RouteWiseBaggageSetupDelete = '0048';

  static RouteWiseMonthlyPriceView = '0049';
  static RouteWiseMonthlyPriceAdd = '0050';
  static RouteWiseMonthlyPriceUpdate = '0051';
  static RouteWiseMonthlyPriceDelete = '0052';

  static RouteWiseRealTimeFareSetupView = '0053';
  static RouteWiseRealTimeFareSetupAdd = '0054';
  static RouteWiseRealTimeFareSetupUpdate = '0055';
  static RouteWiseRealTimeFareSetupDelete = '0056';

  static RouteWiseWeatherSetupView = '0057';
  static RouteWiseWeatherSetupAdd = '0058';
  static RouteWiseWeatherSetupUpdate = '0059';
  static RouteWiseWeatherSetupDelete = '0060';

  static RouteWiseFlightInformationView = '0057';
  static RouteWiseFlightInformationAdd = '0058';
  static RouteWiseFlightInformationUpdate = '0059';
  static RouteWiseFlightInformationDelete = '0060';
}
export class FlightComponentCode extends CommonComponentCode {
  static SendEmail = '0005';
  static DownloadFile = '0006';
  // admin
  static TopAirlineReorder = '0007';
  static InsuranceRequestDropdown = '0007';
  static CodInqueryResponseList = '0007';
  static CodInqueryDeclined = '0008';
  static CodInqueryAssign = '0009';
  static CodInqueryID = '0009';

  static ViewBlackoutDate = '0010';
  static UpdateBlackoutDate = '0011';

  // operations
  static ViewInvoiceRegistry = '1001';

  static EditEticket = '1002';
  static DownloadEticket = '1003';
  static MailEticket = '1004';
  static ApproveEticket = '1005';
  static EscalateEticket = '1006';
  static SplitEticket = '1007';

  static GenerateReIssueInvoice = '1008';
  static GenerateRefundInvoice = '1009';
  static GenerateCustomInvoice = '1010';

  static IssueInvoicePrint = '1011';
  static IssueInvoiceMail = '1012';

  static ReIssueInvoiceEdit = '1013';
  static ReIssueInvoicePrint = '1014';
  static ReIssueInvoiceMail = '1015';

  static RefundInvoiceEdit = '1016';
  static RefundInvoicePrint = '1017';
  static RefundInvoiceMail = '1018';

  static CustomInvoiceEdit = '1019';
  static CustomInvoicePrint = '1020';
  static CustomInvoiceMail = '1021';

  static MarkAsIssued = '1022';
  static MarkAsReIssued = '1023';
  static MarkAsRefunded = '1024';
  static MarkAsManualRefunded = '1025';
  static MarkAsCancelled = '1026';
  static MarkAsRejected = '1027';
  static MarkAsApproved = '1028';

  static RevalidateInvoicePaymentStatus = '1047';

  static ViewInvoice = '1029';
  static DeleteInvoice = '1030';

  static CouponDynamicConfiguration = '1031';
  static CouponDynamicConfigurationView = '1032';
  static CouponDynamicConfigurationAdd = '1033';
  static CouponDynamicConfigurationUpdate = '1034';
  static CouponDynamicConfigurationDelete = '1035';

  static GeneratePaymentReverseInvoice = '1036';
  static PaymentReverseInvoiceEdit = '1037';
  static PaymentReverseInvoicePrint = '1038';
  static PaymentReverseInvoiceMail = '1039';
  static MarkAsPaymentReversal = '1040';

  static AddonsInvoicePrint = '1100';
  static AddonsRefundInvoicePrint = '1101';
  static AncillaryInvoicePrint = '1102';
  static AncillaryRefundInvoicePrint = '1103';

  static AddonInvoiceMail = '1200';
  static AddonRefundInvoiceMail = '1201';
  static AncillaryInvoiceMail = '1202';
  static AncillaryRefundInvoiceMail = '1203';

  static AddonInvoiceEdit = '1300';
  static AddonRefundInvoiceEdit = '1301';
  static AncillaryInvoiceEdit = '1302';
  static AncillaryRefundInvoiceEdit = '1303';

  static CouponPhoneView = '1041';
  static CouponPhoneAdd = '1042';
  static CouponPhoneDelete = '1043';
  static CouponEmailView = '1044';
  static CouponEmailAdd = '1045';
  static CouponEmailDelete = '1046';

  static RepriceETicket = '1048';
  static SupplierBookingCancel = '1049';
  static RequestOfETicket = '1050';

  static QuotationStatusApprove = '1051';
  static GenerateAddOnsRefundInvoice = '1052';
  static GenerateAncillaryRefundInvoice = '1053';
}

export class GroupFareComponentCode extends CommonComponentCode {
  static SendInquiryEmail = '0005';
  static InquiryDeclined = '0006';
  static SearchInquiryInfo = '0007';
  static InquiryResponseEmailSend = '0008';
  static InquiryInfoUpdate = '0009';
  static BookingCancel = '0010';
  static SearchBookingInfo = '0011';
  static UpdateBookingInfo = '0012';
  static PaymentClaimAdd = '0013';
  static PaymentClaimAddEmail = '0014';
}

export class MeetAndGreetComponentCode extends CommonComponentCode {
  static SendInquiryEmail = '0005';
  static InquiryDeclined = '0006';
  static SearchInquiryInfo = '0007';
  static InquiryResponseEmailSend = '0008';
  static InquiryInfoUpdate = '0009';
  static BookingCancel = '0010';
  static SearchBookingInfo = '0011';
  static UpdateBookingInfo = '0012';
  static PaymentClaimAdd = '0013';
  static PaymentClaimAddEmail = '0014';
}

export class CrmComponentCode extends CommonComponentCode {
  static SendEmail = '0005';
  static DownloadFile = '0006';

  static ArchiveSupport = '0007';
  static SupportTicketTo = '0008';

  static HoldOn = '0007';
  static HandOver = '0008';
  static Resoved = '0009';
  static Archived = '0010';

  static AllSupportTo = '0011';
  static ChangeStatus = '0012';

  static UploadLead = '0007';

  static CustomerDetails = '0007';
  static FlightBookingInfo = '0008';
  static FlightBookingList = '0009';
  static GroupFareBookingInfo = '0010';
  static GroupFareBookingList = '0011';
  static MeetGreetBookingInfo = '0012';
  static MeetGreetBookingLilst = '0013';

  static ViewSupportResponse = '0014';
  static AddSupportResponse = '0015';

  static SupportHistory = '0016';
}

export class SecurityComponentCode extends CommonComponentCode {
  static GetApiKey = '0013';
}

export class TourComponentCode extends CommonComponentCode {}

export class VisaComponentCode extends CommonComponentCode {}

export class HotelComponentCode extends CommonComponentCode {}

export class AccountingComponentCode extends CommonComponentCode {
  static Add_Update = '0006';
  static Download = '0005';

  //CC-> fiscal year
  static RetainedGL = '1000';

  //OTA Integration
  static CRUD_Operation = '6001';
  static CRUD_VoucherType = '6002';
  static CRUD_VoucherType_Particular = '6003';
  static CRUD_COA_Particular = '6004';

  //PP-> fiscal year closing
  static GetPrePostingTransaction = '1100';
  static PrePostingForYearClosing = '2100';

  //Cheque Management-> cheque queue
  static Action = '3100';

  //voucher-> voucher entry list
  static VoucherPosting = '2200';
  static ExportAllTransactions = '5100';
  static ExportPostedTransactions = '5200';
}

export class RequisitionComponentCode extends CommonComponentCode {
  // Requisition-> dashboard
  static Approve = '3200';
  static ViewRequisition = '1200';

  // approve /send back/ reject
  static UpdateStatus = '3300';
  static SendForApproval = '3400';
}
