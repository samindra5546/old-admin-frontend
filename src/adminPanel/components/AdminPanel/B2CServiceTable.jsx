import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import React, { useCallback, useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import TableEmptyMessage from '../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useAdminPanelCreate from '../../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';
import B2CServiceDraggableItem from './B2CServiceDraggableItem';

const B2CServiceTable = ({
  data,
  setId,
  dataLoading,
  refetch,
  size,
  b2cServiceId
}) => {
  const [b2cDeleteServiceId, setB2cDeleteServiceId] = useState('');

  // Delete mutation
  const { mutate: b2cServiceDeleteMutate, isLoading: b2cServiceDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/B2CService/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        setB2cDeleteServiceId('');
      }
    });

  const b2cServiceDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setB2cDeleteServiceId(id);
          b2cServiceDeleteMutate(id);
        }
      });
    }
  };

  // POST Request
  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useAdminPanelCreate({
      endpoint: '/api/B2CService/Reorder',
      onSuccess: refetch
    });

  // on draggable handler
  const handleDragEnd = useCallback(
    ({ active, over }) => {
      if (active?.id === over?.id) {
        return;
      }

      const targetIndex = data?.data?.findIndex((e) => e.id === over?.id);
      const activeIndex = data?.data?.findIndex((e) => e.id === active?.id);

      const payload = {
        reOrderList: data?.data?.map((item, index) => {
          let priority = index + 1;

          if (index === activeIndex) {
            priority = targetIndex + 1;
          } else if (index >= targetIndex && index < activeIndex) {
            priority += 1;
          } else if (index > activeIndex && index <= targetIndex) {
            priority -= 1;
          }

          item.priority = priority;
          return item;
        })
      };

      reorderMutation(payload);
    },
    [data?.data, reorderMutation]
  );

  let tableContent;

  if (dataLoading || reorderLoading) {
    tableContent = <TableLoaderSkeleton rowCount={size} />;
  } else if (data?.data?.length > 0) {
    tableContent = (
      <tbody>
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}>
          <SortableContext
            items={data?.data ?? []}
            strategy={verticalListSortingStrategy}>
            {data?.data?.map((b2cService, idx) => (
              <B2CServiceDraggableItem
                index={idx}
                key={b2cService.id} // Prefer using a unique ID as key if available
                b2cService={b2cService}
                b2cServiceUpdateHandler={setId}
                b2cServiceDeleteHandler={b2cServiceDeleteHandler}
                b2cServiceDeleteLoading={b2cServiceDeleteLoading}
                b2cServiceId={b2cDeleteServiceId}
                b2cServiceIdFromParent={b2cServiceId}
              />
            ))}
          </SortableContext>
        </DndContext>
      </tbody>
    );
  } else {
    tableContent = <TableEmptyMessage />;
  }

  return (
    <div className="table-container">
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              Move
            </th>
            <th scope="col">SL</th>
            <th scope="col">Name</th>
            <th scope="col">Service Name</th>
            <th scope="col">Description</th>
            <th scope="col">Platform Type</th>
            <th scope="col">Banner Image</th>
            <th scope="col">Icon</th>
            <th scope="col">Featured Icon</th>
            <th scope="col">Active Featured Icon</th>
            <th scope="col">Featured</th>
            <th
              scope="col"
              className="text-center sticky-col-right"
              style={{ width: '5%' }}>
              Actions
            </th>
          </tr>
        </thead>
        {tableContent}
      </Table>
    </div>
  );
};

export default B2CServiceTable;
