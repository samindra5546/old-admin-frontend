import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import TableEmptyMessage from '../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useAdminPanelCreate from '../../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';
import HotDealsDraggableItem from './HotDealsDraggableItem';

const HotDealsTable = ({ data, dataLoading, refetch, setId, size, id }) => {
  const [hotDealsId, setHotDealsId] = useState('');
  // Delete mutation
  const { mutate: deleteMutate } = useAdminPanelDelete({
    endpoint: '/api/HotDeal/Delete',
    enabled: !!hotDealsId,
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
      refetch();
      setHotDealsId('');
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
          setHotDealsId(id);
        }
      });
    }
  };

  // POST Request
  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useAdminPanelCreate({
      endpoint: '/api/HotDeal/Reorder',
      onSuccess: () => {
        refetch();
      }
    });

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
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
  };

  const renderData = () => {
    if (dataLoading || reorderLoading) {
      return <TableLoaderSkeleton rowCount={size} />;
    }

    if (!data?.data?.length) {
      return <TableEmptyMessage />;
    }

    return (
      <tbody>
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}>
          <SortableContext
            items={data?.data ?? []}
            strategy={verticalListSortingStrategy}>
            {data?.data?.map((hotDeal, i) => (
              <HotDealsDraggableItem
                i={i}
                key={i + 1}
                hotDeal={hotDeal}
                hotDealUpdateHandler={setId}
                hotDealDeleteHandler={deleteHandler}
                hotDealIdFromParent={id}
              />
            ))}
          </SortableContext>
        </DndContext>
      </tbody>
    );
  };

  return (
    <Table
      responsive
      className="primary-table-bordered table-bordered table-container">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: '3%' }}>
            Move
          </th>
          <th scope="col" className="text-center" style={{ width: '3%' }}>
            SL
          </th>
          <th scope="col" className="w-50">
            Name
          </th>
          <th scope="col" className="">
            Service Name
          </th>
          <th scope="col" className="">
            Platform Type
          </th>
          <th scope="col" className="">
            Other Platform Type
          </th>
          <th scope="col" className="">
            Description
          </th>
          <th scope="col" className="">
            Image
          </th>
          <th scope="col" className="">
            Blog URL
          </th>
          <th scope="col" className="">
            External Link
          </th>
          <th scope="col" className="">
            Is Trending
          </th>
          <th scope="col" className="">
            Is Business Class
          </th>
          <th scope="col" className="">
            Priority
          </th>
          <th scope="col" className="">
            Status
          </th>
          <th
            scope="col"
            className="text-center sticky-col-right"
            style={{ width: '5%' }}>
            Actions
          </th>
        </tr>
      </thead>
      {renderData()}
    </Table>
  );
};

export default HotDealsTable;
