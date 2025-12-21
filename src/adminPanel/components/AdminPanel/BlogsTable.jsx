import { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../common/components/TableComponents/ActiveStatusTableCell';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';

const BlogsTable = ({
  data,
  setId,
  dataLoading,
  refetch,
  page,
  size,
  blogId
}) => {
  const [blogDeleteId, setBlogDeleteId] = useState('');

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'headerName',
      headerName: 'Title'
    },
    {
      field: 'contentBody',
      headerName: 'Content Body',
      renderCell: ({ value }) => {
        const plainContent = value?.replace(/<[^>]*>|&[\w#]+;/gi, ' ');
        if (!plainContent) {
          return 'N/A';
        }
        const truncatedContent = plainContent.slice(0, 30);
        const suffix = plainContent.length > 30 ? '...' : '';
        return <span title={plainContent}>{truncatedContent + suffix}</span>;
      }
    },
    {
      field: 'webBannerPath',
      headerName: 'Web Banner Image',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },
    {
      field: 'mobileBannerPath',
      headerName: 'Mobile Banner Image',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },
    {
      field: 'resourcePath',
      headerName: 'Resource Path',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(value)}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'metaTitle',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'metaDescription',
      renderCell: ({ value }) => (
        <span title={value}>
          {value?.length > 20
            ? `${value?.slice(0, 20)}...`
            : !value
              ? 'N/A'
              : value}
        </span>
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setId(row?.id)}
              disabled={blogId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {blogDeleteLoading && blogDeleteId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setBlogDeleteId(row?.id);
                  blogDeleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Delete mutation
  const { mutate: blogDeleteMutate, isLoading: blogDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/BlogPost/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        setBlogDeleteId('');
      }
    });

  const blogDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setBlogDeleteId(id);
          blogDeleteMutate(id);
        }
      });
    }
  };

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default BlogsTable;
