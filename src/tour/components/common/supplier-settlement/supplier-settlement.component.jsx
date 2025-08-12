
import { useGetQuery, usePostMutation } from '../../../../shared/api/Mutations';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import CustomFileUploader from '../../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import CustomSubmit from "../../../../shared/hook-form-components/CustomSubmitComponent";
import useHookForm from '../../../../shared/hooks/useHookForm';
import { AppSelectControlled } from "../app-select-controlled.component";
import { AppInput } from '../AppInput';
import HolidayBookingInfo from './holiday-booking-info.component';
import { getServiceArray, getSupplierSettlemtSchema } from './supplier-settlemnt-form-state';
import { SupplierSettlementTable } from './supplierSettlementTable.component';

//Constant Values.
const defaultSupplierSettlementValues = {
    supplierName: '',
    services: [{ serviceName: '', purchaseAmount: '' }],
    invoiceType: '',
    invoiceAmount: '',
    purchaseDocument: null
};

export const SupplierSettlement = ({ bookingId, bookingNumber, bookingDate, bookingStatus, paymentStatus, totalAmount }) => {
    const {
        control,
        register,
        handleSubmit,
        reset
    } = useHookForm({
        schema: getSupplierSettlemtSchema(),
        defaultValues: defaultSupplierSettlementValues
    })

    //fetching
    // Supplier dropdown
    const { data: supplierList } = useGetQuery(
        ['tour-suppler-list'],
        `/tourSuppliers/dropDown`,
        {
            select: (data) =>
                data?.map((singleSupplier) => ({
                    ...singleSupplier
                }))
        }
    );

    //Service List
    const { data: serviceList } = useGetQuery(
        ['tour-service-list'],
        `/supplierSettlement/serviceTypes`,
        {
            select: (data) =>
                data?.map((singleService) => ({
                    ...singleService
                }))
        }
    );

    //Invoice Type
    const { data: invoiceType } = useGetQuery(
        ['tour-invoice-type'],
        '/supplierSettlement/invoiceTypes',
        {
            select: (data) =>
                data?.map((singleInvoiceType) => ({
                    ...singleInvoiceType
                }))
        }
    )

    //get Supplier Info
    const { data: supplierTableData, refetch } = useGetQuery(
        ['tour-supplier-data'],
        `/supplierSettlement?bookingId=${bookingId}`,
        {
            select: (data) =>
                data?.map((singleTableData) => ({
                    ...singleTableData
                }))
        }
    )

    //Post Supplier Data
    const { mutateAsync: supplierPostMutate, isLoading: supplierPostLoading } =
        usePostMutation(`/supplierSettlement`, {
            onSuccess: () => {
                refetch();
                reset(defaultSupplierSettlementValues);
            }
        });

    const {
        fields: services,
        append: appendService,
        remove: removeService
    } = getServiceArray(control);

    const handleServiceAdd = () => {
        appendService({
            serviceName: '',
            purchaseAmount: ''
        }, { shouldFocus: false });
    }

    const handleServiceRemove = (index) => {
        if (services.length > 1) { // Keep at least one service
            removeService(index);
        }
    }

    const onSubmit = async (data) => {
        if (!data) return;

        // Create the request object matching your payload structure
        const requestObject = {
            bookingId, // from props
            invoiceType: Number(data.invoiceType),
            invoiceAmount: Number(data?.invoiceAmount),
            tourSupplierId: Number(data.supplierName),
            serviceDetails: data.services.map((service) => ({
                serviceType: Number(service.serviceName),
                amount: Number(service.purchaseAmount)
            }))
        };

        const purchaseDocument = data?.purchaseDocument;
        const formData = new FormData();


        formData.append('request', JSON.stringify(requestObject));

        // Append the file as 'file' (not 'purchaseDocument')
        if (purchaseDocument) {
            formData.append('file', purchaseDocument);
        }
        await supplierPostMutate(formData);
    }



    return (
        <div>
            <form onSubmit={handleSubmit(onSubmit)} >
                <div className="card">
                    <div className="card-body pb-0">
                        <h4 className="card-title">Booking Information</h4>
                        <hr />
                        <HolidayBookingInfo
                            bookingNumber={bookingNumber}
                            bookingDate={bookingDate}
                            bookingStatus={bookingStatus}
                            paymentStatus={paymentStatus}
                            totalAmount={totalAmount}
                        />
                    </div>
                    <div className="card-body pb-0 ">
                        <h4 className="card-title">Supplier Information</h4>
                        <hr />
                        <div className="form-validation row">
                            <div className="col-xl-6">
                                <AppSelectControlled
                                    items={supplierList}
                                    name="supplierName"
                                    label="Supplier Name"
                                    placeholder="Select Supplier"
                                    isRequired
                                    control={control}
                                />
                            </div>
                        </div>
                    </div>

                    {/*Service Section - Dynamic Array */}
                    {services.map((service, index) => {
                        const lastIndex = services?.length - 1
                        const onlyOneField = index === 0 && lastIndex == 0;
                        const isLastField = index === lastIndex;
                        return (
                            <div key={service.id} className="card-body py-0">
                                <div className="form-validation">
                                    <div className="row position-relative">
                                        <div className="col-xl-6">
                                            <AppSelectControlled
                                                items={serviceList}
                                                name={`services.${index}.serviceName`}
                                                label={`Service Type${onlyOneField ? "" : ` ${index + 1}`}`}
                                                placeholder="Select Service"
                                                isRequired
                                                control={control}
                                            />
                                        </div>
                                        <div className="col-xl-6">
                                            <AppInput
                                                register={register}
                                                name={`services.${index}.purchaseAmount`}
                                                type='number'
                                                label={"Service Amount"}
                                                isRequireds
                                                placeholder="Write Service Amount"
                                            />
                                        </div>
                                        <div className="position-absolute end-0 w-auto d-flex gap-2 justify-content-end align-items-center" style={{ top: "7px" }}>
                                            {isLastField ?
                                                <button
                                                    type="button"
                                                    className={`btn btn-primary shadow btn-xs sharp `}
                                                    onClick={handleServiceAdd}
                                                    disabled={index !== lastIndex}
                                                    title={"Add Service"}
                                                >
                                                    <i className="fa fa-plus"></i>
                                                </button> : null
                                            }
                                            {onlyOneField ? null :
                                                <button
                                                    type="button"
                                                    className="btn btn-danger shadow btn-xs sharp"
                                                    onClick={() => handleServiceRemove(index)}
                                                    title="Remove Service"
                                                >
                                                    <i className="fa fa-trash"></i>
                                                </button>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                    {/* Purchase Section  */}
                    <div className="card-body ">
                        <h4 className="card-title">Purchase Information</h4>
                        <hr />
                        <div className="row">
                            <div className="col-xl-9">
                                <AppSelectControlled
                                    items={invoiceType}
                                    name="invoiceType"
                                    label="Invoice Type"
                                    placeholder="Select Invoice Type"
                                    isRequired
                                    control={control}
                                />
                            </div>
                            <div className="col-xl-9">
                                <AppInput
                                    register={register}
                                    name="invoiceAmount"
                                    type='number'
                                    label={"Invoice Amount"}
                                    placeholder="Write Purchase Amount"
                                />
                            </div>
                            <div className="col-xl-12 ">
                                <div className="form-group mb-3 row">
                                    <label className="col-lg-3 col-form-label">
                                        Purchase Document <span className="text-danger">&nbsp;*</span>
                                    </label>
                                    <div className="col-xl-5">
                                        <CustomFileUploader.Single
                                            control={control}
                                            name="purchaseDocument"
                                            btnText="Browse"
                                            acceptedFileTypes={{
                                                'application/pdf': [],
                                                'image/png': [],
                                                'image/jpeg': [],
                                                'image/jpg': []
                                            }}
                                            placeholder="Drop your file here or click to browse"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 d-flex justify-content-end align-items-center">
                                <CustomSubmit
                                    // isUpdateMood={bookingNumber}
                                    isLoading={supplierPostLoading}
                                    onReset={() => reset(defaultSupplierSettlementValues)}
                                // onUpdate={() => navigate(BOOKED_PACKAGES_LIST)}
                                />
                            </div>
                        </div>
                    </div>
                </div >
            </form >
            <div className="card py-0">
                <AppCardHeader title="Payment Details" />
                <div className="card-body">
                    <SupplierSettlementTable
                        data={supplierTableData}
                        isLoading={false}
                        serverPagination={false}
                    />
                </div>
            </div>
        </div>
    )
}