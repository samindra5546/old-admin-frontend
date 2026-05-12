import { Fragment, useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../../hooks/useAdminPanelUpdate';

const HeroBannerTable = ({
  data,
  dataLoading,
  updateHandler,
  refetch,
  reset,
  size,
  page,
  id,
  setHeroBannerId: setParentHeroBannerId
}) => {
  const [heroBannerId, setHeroBannerId] = useState('');

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: `/api/HeroBanner/Delete`,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setParentHeroBannerId('');
      }
    });

  // Status update mutation
  const { mutate: statusUpdateMutation } = useAdminPanelUpdate({
    endpoint: `/api/HeroBanner/UpdateHeroBannerStatus/${heroBannerId}`,
    onSuccess: (response) => {
      Swal.fire('Updated!', `${response.data.message}`, 'success');
      refetch();
      reset();
    }
  });

  //delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setHeroBannerId(id);
          deleteMutate(id);
        }
      });
    }
  };

  const statusUpdateHandler = (id, isActive) => {
    if (id) {
      Swal.fire({
        title: 'Are you sure?',
        text: `This banner will be ${isActive ? 'inactive' : 'active'}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes!'
      }).then((result) => {
        if (result.isConfirmed) {
          setHeroBannerId(id);
          statusUpdateMutation(id);
        }
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'headerText',
      headerName: 'Header Text'
    },
    {
      field: 'subText',
      headerName: 'Header Sub Text'
    },
    {
      field: 'imageUrl',
      headerName: 'Banner Image',
      renderCell: ({ row }) => {
        return row.imageUrl ? (
          <img
            src={row.imageUrl}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'homeAdsUrl',
      headerName: 'Home Ads Image',
      renderCell: ({ row }) => {
        return row?.homeAdsUrl ? (
          <img
            src={row?.homeAdsUrl}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'platformName',
      headerName: 'Platform Name'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ row }) => {
        return row?.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        );
      }
    },

    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => updateHandler(row?.id)}
              disabled={id === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.HeroBannerStatusUpdate}>
            <button
              className={'btn btn-success shadow btn-xs sharp me-1'}
              title="Make active"
              onClick={() => statusUpdateHandler(row?.id, row?.isActive)}>
              <i
                className={`${
                  row?.isActive
                    ? 'fa-solid fa-toggle-on'
                    : 'fa-solid fa-toggle-off'
                }`}></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && heroBannerId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                  setHeroBannerId(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </Fragment>
  );
};

export default HeroBannerTable;
