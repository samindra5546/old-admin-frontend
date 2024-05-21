import React from 'react';
import { Button, Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { Controller } from 'react-hook-form';
import {
  CustomDatePicker,
  CustomSelect
} from '../../../shared/hook-form-components/index';
import FormLabel from '../../../shared/components/FormLabel';

export const AdvanceSearchBookingComponent = ({
  isModalOpen = false,
  setIsModalOpen,
  setSearchState,
  setIsDateSelected,
  bookingDateSelected,
  inquiryDateSelected,
  setBookingDateSelected,
  setInquiryDateSelected,
  bookingNumbers = [],
  inquiryNumbers = [],
  inquiryLocations = [],
  customerNames = [],
  contactNumbers = [],
  bookingStatuses = [],
  paymentStatuses = [],
  isHajj,
  packageNames = [],
  control,
  resetForm,
  handleSubmit,
  onSubmit,
  errors
}) => {
  const handleSearchState = (newValue, action, keyName) => {
    setSearchState((prev) => {
      return {
        ...prev,
        [keyName]: newValue
      };
    });
  };


  return (
    <Modal
      show={isModalOpen}
      size="lg"
      onEscapeKeyDown={() => setIsModalOpen(false)}>
      <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header>
          <Modal.Title>
            {isHajj
              ? `Booked Hajj Package Advanced Search`
              : `Booked Tour Package Advanced Search`}
          </Modal.Title>
          <IoIosCloseCircleOutline
            onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}
            style={{
              width: '32px',
              height: '32px',
              color: 'red',
              cursor: 'pointer'
            }}
          />
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="row g-4">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="bookingNumber"
                  label="Booking ID"
                  options={bookingNumbers}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'bookingNumber')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.bookingNumber,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="inquiryNumber"
                  label="Inquiry ID"
                  options={inquiryNumbers}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'inquiryId')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.inquiryNumber,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="name"
                  label="User Name"
                  options={customerNames}
                  inlineLabel={false}
                  handleSearch={(newValue, action) => {
                    handleSearchState(newValue, action, 'name');
                  }}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="mobile"
                  label="Mobile Number"
                  options={contactNumbers}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'mobile')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="package"
                  label="Package Name"
                  options={packageNames}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'package')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.packageName,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="location"
                  label="Inquiry Location"
                  options={inquiryLocations}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'location')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-12">
                <div className="row">
                  <FormLabel title="Date Type" />
                  <Controller
                    name="isBookingDate"
                    control={control}
                    render={({
                      field: { onChange },
                      fieldState: { error }
                    }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={inquiryDateSelected}
                            onChange={() => {
                              onChange(false);
                              setIsDateSelected(() => true);
                              setInquiryDateSelected(() => true);
                              setBookingDateSelected(() => false);
                            }}
                            id="isBookingDate1"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="isBookingDate1">
                            Inquiry Date
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={bookingDateSelected}
                            onChange={() => {
                              onChange(true);
                              setIsDateSelected(() => true);
                              setBookingDateSelected(() => true);
                              setInquiryDateSelected(() => false);
                            }}
                            id="isBookingDate2"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="isBookingDate2">
                            Booking Date
                          </label>
                        </div>
                        {error && (
                          <div className="col-lg-6 mb-2">
                            <p className="text-danger m-0">{error?.message}</p>
                          </div>
                        )}
                      </div>
                    )}
                  />
                </div>
                <div className="row mt-1">
                  <div className="col-lg-6">
                    <FormLabel title="From Date" />
                    <CustomDatePicker
                      control={control}
                      name="fromDate"
                      type="date"
                      hideLabel
                    />
                  </div>
                  <div className="col-lg-6">
                    <FormLabel title="To Date" />
                    <CustomDatePicker
                      control={control}
                      name="toDate"
                      type="date"
                      hideLabel
                    />
                  </div>
                </div>
                {errors?.date && (
                  <div className="col-lg-6 mt-2">
                    <p className="text-danger m-0">{errors?.date?.message}</p>
                  </div>
                )}
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="bookingStatus"
                  label="Booking Status"
                  options={bookingStatuses}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'bookingStatus')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="paymentStatus"
                  label="Payment Status"
                  options={paymentStatuses}
                  inlineLabel={false}
                  handleSearch={(newValue, action) =>
                    handleSearchState(newValue, action, 'paymentStatus')
                  }
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              {errors?.search && (
                <div className="col-lg-12">
                  <p className="text-danger m-0">{errors?.search?.message}</p>
                </div>
              )}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="w-100 d-flex justify-content-end align-items-center gap-2">
            <Button variant="secondary" className="px-5" type="submit">
              Search
            </Button>
            <Button
              variant="outline-secondary"
              className="px-5"
              type="reset"
              onClick={() => resetForm()}>
              Reset
            </Button>
          </div>
        </Modal.Footer>
      </form>
    </Modal>
  );
};
