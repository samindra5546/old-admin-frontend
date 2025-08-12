import { createColumnHelper } from '@tanstack/react-table';
import { Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { TableCellLargeText } from '../../../shared/components/table/CustomTableActions';
import { EditAction } from './CustomTourTableActions';

const columnHelper = createColumnHelper();

const salesChannelColumn = (row) => {
  if (row.salesChannel == 1) {
    return 'Front Office';
  } else if (row.salesChannel == 2) {
    return 'Back Office';
  } else if (row.salesChannel == 3) {
    return 'Both';
  } else if (row.salesChannel == 4) {
    return 'B2B';
  } else if (row.salesChannel == 5) {
    return 'Mobile';
  } else if (row.salesChannel == 6) {
    return 'All';
  }
};

const packageActionColumn = (props) => {
  const navigate = useNavigate();
  return (
    <EditAction
      onCLick={() => {
        navigate('/package-list/create', {
          state: {
            packageId: props.getValue()
          }
        });
      }}
    />
  );
};

const durationColumn = (row) => {
  if (row.packageMode == 'Activity Based') {
    return row.activityDuration + ' hr';
  }

  if (row.packageMode == 'Night Stay') {
    return row.noOfNights + ' nights, ' + row.noOfDays + ' days';
  }
};

export const PackageListColumns = (packageActivationMutation) => [
  columnHelper.accessor('packageCode', {
    header: () => <span>Package Code</span>,
    cell: (p) => <div>{p.getValue()}</div>
  }),

  columnHelper.accessor('packageName', {
    header: () => <span>Name</span>,
    cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
  }),
  columnHelper.accessor('packagePriceAfterDiscount', {
    header: () => <span>Sales Price </span>,
    cell: (p) => (
      <span className="d-flex justify-content-center">
        &#2547; {p.getValue()}
      </span>
    )
  }),
  columnHelper.accessor('location', {
    header: () => <span>Location</span>
  }),
  columnHelper.accessor('country', {
    header: () => <span>Country</span>
  }),
  columnHelper.accessor('tourDirection', {
    header: () => <span>Holiday Direction</span>
  }),
  columnHelper.accessor('category', {
    header: () => <span>Category</span>,
    cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
  }),
  columnHelper.accessor('packageMode', {
    header: () => <span>Package Mode</span>
  }),
  columnHelper.accessor('travelMode', {
    header: () => <span>Holiday Mode</span>
  }),

  columnHelper.accessor('activityDuration', {
    header: () => <span>Duration</span>,
    accessorFn: durationColumn
  }),
  columnHelper.accessor('salesChannel', {
    header: () => <span>Sales Channel</span>,
    accessorFn: salesChannelColumn,
    cell: (p) => (
      <div className="d-flex justify-content-center">{p.getValue()}</div>
    )
  }),
  columnHelper.accessor('isActive', {
    header: () => <span>Status</span>,
    cell: (props) => (
      <div className="d-flex gap-1 align-items-center">
        {/* TODO - use the custom check component from the shared folder */}
        <Form.Check
          key={props.cell.id}
          type="switch"
          checked={props.getValue()}
          onChange={() =>
            packageActivationMutation({ id: props.row.original.id })
          }
        />{' '}
        <p className="mb-0 mt-1">{props.getValue() ? 'Active' : 'Inactive'}</p>
      </div>
    )
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: packageActionColumn
  })
];

