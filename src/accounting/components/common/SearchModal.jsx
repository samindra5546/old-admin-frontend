import React, { useState } from 'react';
import { Form } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { API } from '../../api/endpoints';
import CommonFormLayout from './CommonFormLayout';
import { CustomDropdown } from './CommonInputFields';
import CommonModal from './CommonModal';

import { AiOutlineSelect } from 'react-icons/ai';
import { SearchLoader } from '../../assets';
import useGET from '../../hooks/use-get.hook';
import { allowOnlyIntegerNumber } from "../../utils/commonFunc";
import CommonTable from './CommonTable';

const ShowSearchList = ({
  isLoading,
  tableData,
  getItemFromParentGlTable,
  onClose,
  reset,
  refetch,
  size,
  setSize,
  page,
  searchPage,
  setPage,
  setSearchPage,
  search,
  hasScrollAnimation = true
}) => {
  const handleEdit = (item) => {
    getItemFromParentGlTable(item, 'setData');
    // setGlCode({ glCode: item?.accountNo, glname: item?.accName })
    onClose();
    reset();
  };

  const headings = [
    { label: 'Account Name', className: 'w-25', key: 'accName' },
    { label: 'GL Code', className: 'w-25', key: 'accountNo' },
    { label: 'GL Type', className: 'w-25', key: 'accTypeName' }
  ];

  const actionIcons = [
    {
      icon: <AiOutlineSelect color="#610EC8" fontWeight={'800'} size={16} />,
      handler: handleEdit,
      bgColor: '#EDE1FC',
      tooltip: 'Select'
    }
  ];

  if (isLoading) {
    return (
      <div
        className="justify-content-center align-items-center gap-3 p-3 text-center"
        style={{ height: '100vh', marginTop: '30px' }}>
        <div className="spinner-border text-primary" role="status"></div>

        <span
          className="d-inline-block p-1"
          style={{ fontSize: '16px', color: 'var(--primary)' }}>
          Loading...
        </span>
      </div>
    );
  }

  if (!isLoading && !(tableData?.data?.length > 0)) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <img
          src={SearchLoader}
          alt="SearchLoader"
          style={{ width: '400px', height: '400px' }}
        />
      </div>
    );
  }

  return (
    <div className="card-body">
      <CommonTable
        headings={headings}
        data={tableData}
        isLoading={isLoading}
        actionIcons={actionIcons}
        page={search ? searchPage : page}
        setPage={search ? setSearchPage : setPage}
        size={size}
        setSize={setSize}
        refetch={refetch}
        hasScrollAnimation={hasScrollAnimation}
        action
      />
    </div>
  );
};

// search Modal Component .......................
const SearchModal = ({
  show,
  onClose,
  size,
  getItemFromParentGlTable,
  criteria,
  showHeadOffice,
  // category,
  status,
  hasScrollAnimation = true,
  allowedTransaction = '',
  customQuery = ''
}) => {
  const [page, setPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [search, setSearch] = useState(false);
  const [pagesize, setSize] = useState(10);
  const [params, setParams] = useState(null);

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue
  } = useForm({});

  // useEffect(() => {
  //   if (category) {
  //     setValue('categoryId', category ? category : null);
  //   }
  // }, [category]);

  const {
    data: searchData,
    isLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetChartOfAccountForSearching +
      `?accountCriteria=${criteria}
      &pageNumber=${search ? searchPage : page}
      &pageSize=${pagesize}
      &showHeadOffice=${showHeadOffice ?? false}` +
      `${allowedTransaction ? `&allowedTransaction=${allowedTransaction}` : ''}` +
      `${customQuery ? `${customQuery}` : ''}` +
      `${params ? params : ''}`,
    {},
    show
  );

  const _handleSubmit = (formData) => {
    // const { accountType, accountName, categoryId, accountNo } = formData;
    const { accountType, accountName, accountNo } = formData;

    // if (accountType || accountName || categoryId || accountNo) {
    if (accountType || accountName || accountNo) {
      setSearch(true);
      setSearchPage(1);
      setPage(1);
    } else {
      setSearch(false);
      setSearchPage(1);
      setPage(1);
    }

    // const queryParams =
    //   `&accountType=${formData?.accountType || ''}&categoryId=${
    //     formData.categoryId || ''
    //   }

    const queryParams =
      `&accountType=${formData?.accountType || ''}
    &accountNo=${formData?.accountNo || ''}
    &accountName=${formData?.accountName?.trim() || ''}
    ` + `&isActive=${status ? status : formData.status}`;
    setParams(queryParams);
  };
  const resetClose = () => {
    reset();
    setParams('');
    setPage(1);
    setSearchPage(1);
  };

  return (
    <CommonModal show={show} size={size}>
      <CommonFormLayout
        closebtn={onClose}
        title={'Search Account'}
        reset={resetClose}>
        <div className="card-body">
          <div className="form-validation">
            <Form onSubmit={handleSubmit(_handleSubmit)}>
              <div className="row mx-auto ">
                <div className="col-xl-12">
                  {/* Searching Criteria field */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear">
                      Searching Criteria
                    </label>
                    <div className="col-lg-8">
                      <Controller
                        name="criteria"
                        control={control}
                        defaultValue={criteria ? criteria : null} // Set the default value to
                        render={({ field }) => (
                          <div className="d-flex gap-3">
                            <Form.Check
                              id="p"
                              label="Parent Account"
                              type="radio"
                              value="p"
                              checked={criteria === 'p'}
                              onChange={() => field.onChange('p')}
                              style={{
                                display:
                                  criteria === 'c' ? 'none' : 'inline-block'
                              }}
                            />
                            <Form.Check
                              id="c"
                              label="Subsidiary Account"
                              type="radio"
                              value="c"
                              checked={criteria === 'c'}
                              onChange={() => field.onChange('c')}
                              style={{
                                display:
                                  criteria === 'p' ? 'none' : 'inline-block'
                              }}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>

                  {/* account type field */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear">
                      Account Type
                    </label>
                    <div className="col-lg-6">
                      <CustomDropdown
                        name="accountType"
                        control={control}
                        placeholder="Select Account Type"
                        asyncOptionsUrl={API.GetDropdownForAccTypes}
                        dataLabel={'name'}
                        dataValue={'id'}
                        // disabled={category ? true : false}
                      />
                    </div>
                  </div>

                  {/* account no field */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear">
                      Account No.
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        name="accountNo"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="number"
                            className="form-control"
                            placeholder="Account No."
                            onKeyPress={allowOnlyIntegerNumber}
                            {...field}
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* account name field */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear">
                      Account Name
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        name="accountName"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="text"
                            className="form-control"
                            {...field}
                            placeholder="Account Name"
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* account category field */}
                  {/* {criteria === 'c' && (
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="fiscalyear">
                        Account Category
                      </label>
                      <div className="col-lg-6">
                        <CustomDropdown
                          name="categoryId"
                          control={control}
                          placeholder="Select Account Category"
                          asyncOptionsUrl={API.DropdownForAccount}
                          dataLabel={'name'}
                          dataValue={'id'}
                        />
                      </div>
                    </div>
                  )} */}

                  {/* account status field */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear">
                      Account Status
                    </label>
                    <div className="col-lg-8">
                      <Controller
                        name="status"
                        control={control}
                        defaultValue={true} // Set the default value to true
                        render={({ field }) => (
                          <div className="d-flex gap-3">
                            <Form.Check
                              id="yes"
                              label="Active"
                              type="radio"
                              value={true}
                              checked={field.value === true}
                              onChange={() => field.onChange(true)}
                            />
                            <Form.Check
                              id="no"
                              label="InActive"
                              type="radio"
                              value={false}
                              checked={field.value === false}
                              onChange={() => field.onChange(false)}
                              style={{
                                display: status ? 'none' : 'inline-block'
                              }}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>

                  {/* search button */}
                  <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                    <button type="submit" className="btn btn-primary mt-2">
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </CommonFormLayout>

      <ShowSearchList
        getItemFromParentGlTable={getItemFromParentGlTable}
        tableData={searchData?.data}
        onClose={onClose}
        reset={reset}
        search={search}
        page={page}
        searchPage={searchPage}
        setPage={setPage}
        setSearchPage={setSearchPage}
        size={pagesize}
        setSize={setSize}
        isLoading={isLoading}
        hasScrollAnimation={hasScrollAnimation}
      />
    </CommonModal>
  );
};

export default SearchModal;

