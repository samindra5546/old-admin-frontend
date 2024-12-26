import React, {
  Fragment,
  Suspense,
  useCallback,
  useMemo,
  useState
} from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

function ChartOfAccounting() {
  const {
    config: { CHARTOA_TXT },
    glModule: { CONFIG_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState(null);

  const { data, isLoading: ChartDataLoading } = useGET(
    API.GetChartOfAccountTree
  );

  const handleFilteredDataChange = useCallback((data, filters) => {
    setFilteredData(data);
    setFilters(filters);
  }, []);

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        // AccountNo: obj?.accNo,
        'Account Parent': obj?.accParent,
        'Account Name': obj?.accName,
        'Currency Code': obj?.currencyCode,
        'Allow Auto Transaction':
          obj?.allowAutoTransaction === true ? 'Active ' : 'Inactive',
        'Allow Manual Transaction':
          obj?.allowManualTransaction === true ? 'Active' : 'Inactive',
        'Acc Type Name': obj?.accTypeName,
        'Acc Status': obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filterTree(filteredData, filters),
      'Chart Of Account',
      setIsLoading,
      transformProperties
    );
  };

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  // tanstack table columns
  const columns = useMemo(
    () => [
      {
        header: '',
        accessorKey: 'accNameNav'
      },
      {
        header: 'GL Name',
        accessorKey: 'accName',
        enableColumnFilter: true,
        filterFn: filterByColumn,
        cell: (info) => info.getValue() ?? 'N/A'
      },
      {
        accessorKey: 'accountNo',
        header: () => 'Account',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accParent',
        header: () => <span>GL Parent No.</span>,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accTypeName',
        header: 'GL Type',
        cell: (info) => info.getValue() ?? 'N/A',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'currencyCode',
        header: 'Currency Code',
        cell: (info) => info.getValue() ?? 'N/A',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        header: 'Is ReconGL',
        accessorKey: 'isReconGL',
        enableColumnFilter: true,
        cell: ({ row }) => {
          const value = row?.original?.isReconGL;
          const isParent = row?.original?.isParent;

          if (isParent?.toUpperCase() === 'C') {
            if (value) {
              return 'Yes';
            } else {
              return 'No';
            }
          } else '';
        },
        // cell: (info) => {
        //   let value = info.getValue();
        //   if (value) {
        //     return 'Yes';
        //   } else {
        //     return 'No';
        //   }
        // },
        filterFn: filterByColumn
      },
      {
        header: 'Recon GL For',
        accessorKey: 'reconGLFor',
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accStatus',
        header: 'Status',
        enableColumnFilter: true,
        filterFn: filterByColumn,
        cell: (info) => {
          let value = info.getValue();
          if (value) {
            return '🟢 Active';
          } else {
            return '🔴 In Active';
          }
        }
      }
    ],
    []
  );

  const tableData = useMemo(() => data?.data, [data?.data]);

  function filterTree(data, filters) {
    function matchesFilter(item, filters) {
      return filters.every((filter) => {
        const itemValue = item[filter.id];
        const filterValue = filter.value;

        // Handle boolean comparison
        if (typeof itemValue === 'boolean') {
          return itemValue.toString() === filterValue.toLowerCase();
        }

        // Handle case-insensitive string matching
        if (typeof itemValue === 'string') {
          return itemValue.toLowerCase().includes(filterValue.toLowerCase());
        }

        // Handle other types (e.g., numbers)
        return itemValue == filterValue;
      });
    }

    function filterNode(node, filters) {
      const matchedChildren = (node.chartOfAccountTrees || [])
        .map((child) => filterNode(child, filters))
        .filter((child) => child !== null);

      // If the node itself matches or any of its children match, include it
      if (matchesFilter(node, filters) || matchedChildren.length > 0) {
        return {
          ...node,
          chartOfAccountTrees:
            matchedChildren.length > 0 ? matchedChildren : null
        };
      }

      // If no match, return null
      return null;
    }

    return data
      .map((node) => filterNode(node, filters))
      .filter((node) => node !== null);
  }
  return (
    <Fragment>
      <PageTitle
        activeMenu={CHARTOA_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CHARTOA_TXT}
      />

      <CommonCardHeader
        title={CHARTOA_TXT}
        enableExport
        disabledAdd
        handleExport={handleExport}
        excelIsLoading={isLoading}
        setSearchLayout={setSearchLayout}
        searchlayout={searchlayout}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <Suspense fallback>
                <CustomTreeTable
                  columns={columns}
                  data={tableData}
                  showColumnFilters={searchlayout}
                  isLoading={ChartDataLoading}
                  onFilteredDataChange={handleFilteredDataChange}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ChartOfAccounting;

