import React, { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { PackageListColumns } from '../common/CustomTourTableColumns';

export const packageStatus = [
  {
    label: 'Active',
    value: true
  },
  {
    label: 'Inactive',
    value: false
  }
];

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState();
  const [searchParam, setSearchParam] = useState({});

  const { page, size, setPagination } = useUrlPagination();

  const {
    data: { data } = {},
    mutate,
    isLoading
  } = usePostMutation('/tourPackages/search', {
    isDisableToaster: true,
    onSuccess: ({ data }) => {
      const { content: _, ...rest } = data;
      setPagination(rest);
    }
  });

  const {
    mutate: packageActivationMutation,
    isLoading: packageActivationLoading
  } = usePatchMutation('/tourPackages/changeStatus', {
    onSuccess: () => {
      if (page && size && hajjUmrahPackage !== undefined) {
        mutate(
          validFilterOptions({
            pageNumber: page,
            pageSize: size,
            isHajjUmrah: hajjUmrahPackage,
            ...searchParam
          })
        );
      }
    }
  });

  function validFilterOptions(filterObject) {
    return Object.keys(filterObject).reduce(function (
      accumulator,
      currentValue
    ) {
      return filterObject[currentValue] !== ''
        ? {
            ...accumulator,
            [currentValue]: filterObject[currentValue]
          }
        : accumulator;
    }, {});
  }

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_package_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

  function onSubmit(values) {
    setSearchParam(() => ({ ...values }));
    mutate(
      validFilterOptions({
        pageNumber: 1,
        pageSize: size,
        isHajjUmrah: hajjUmrahPackage,
        ...values
      })
    );
  }

  useEffect(() => {
    if (page && size && hajjUmrahPackage !== undefined) {
      mutate(
        validFilterOptions({
          pageNumber: page,
          pageSize: size,
          isHajjUmrah: hajjUmrahPackage,
          ...searchParam
        })
      );
    }
  }, [page, size, hajjUmrahPackage]);

  useEffect(() => {
    const isHajjMode = localStorage.getItem('__tour_package_filter_by_hajj__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMode));
  }, []);

  const { data: dataTourDirectionDropdown } = useGetQuery(
    ['tour-direction-dropdown'],
    '/tourPackages/tourDirections',
    {
      select: (result) =>
        result?.map((tourDirection) => ({
          label: tourDirection?.value,
          value: tourDirection?.name
        }))
    }
  );

  const { data: dataPackageModeDropdown } = useGetQuery(
    ['package-mode-dropdown'],
    '/tourPackages/packageModes',
    {
      select: (result) =>
        result?.map((packageMode) => ({
          label: packageMode?.displayName,
          value: packageMode?.name
        }))
    }
  );

  const { data: dataTravelModeDropdown } = useGetQuery(
    ['travel-mode-dropdown'],
    '/tourPackages/travelModes',
    {
      select: (result) =>
        result?.map((travelMode) => ({
          label: travelMode?.value,
          value: travelMode?.name
        }))
    }
  );

  const { data: dataCategoryDropdown } = useGetQuery(
    ['category-dropdown'],
    '/tourPackages/categoryDropdown'
  );

  const { data: salesChannelDropdown } = useGetQuery(
    ['sales-channel-dropdown'],
    '/tourPackages/salesChannels',
    {
      select: (result) =>
        result?.map((salesChannel) => ({
          label: salesChannel?.value,
          value: salesChannel?.intValue
        }))
    }
  );

  const advanceSearchFields = [
    {
      name: 'packageName',
      placeholder: 'Enter package Name',
      type: 'input',
      label: 'Package Name'
    },
    {
      name: 'code',
      label: 'Package Code',
      placeholder: 'Enter package code',
      type: 'input'
    },
    {
      name: 'location',
      label: 'Location',
      placeholder: 'Enter location',
      type: 'input'
    },
    {
      name: 'country',
      label: 'Country',
      placeholder: 'Enter country',
      type: 'input'
    },
    {
      name: 'tourDirection',
      options: dataTourDirectionDropdown,
      label: 'Holiday Direction',
      type: 'select'
    },
    {
      name: 'packageMode',
      options: dataPackageModeDropdown,
      label: 'Package Mode',
      type: 'select'
    },
    {
      name: 'tourMode',
      options: dataTravelModeDropdown,
      label: 'Holiday Mode',
      type: 'select'
    },
    {
      name: 'categoryId',
      options: dataCategoryDropdown,
      label: 'Package Category',
      type: 'select'
    },
    {
      name: 'salesChannel',
      options: salesChannelDropdown,
      label: 'Sales Channel',
      type: 'select'
    },
    {
      name: 'activeStatus',
      options: packageStatus,
      label: 'Status',
      type: 'select'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !hajjUmrahPackage ? `Holiday Package List` : `Hajj Package List`
        }
        motherMenu="Package"
      />

      <CreateOrBackToList path="/package-list/create" title="Create" />

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Holiday Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      <CustomTable
        serverPagination
        fieldArray={advanceSearchFields}
        isPrimarySearch
        isLoading={isLoading || packageActivationLoading}
        onSearch={onSubmit}
        columns={PackageListColumns(packageActivationMutation)}
        data={data?.content}
        title="Package List"
      />
    </Fragment>
  );
};

export default ListPackage;

