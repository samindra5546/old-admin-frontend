import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import TopAirlinesDraggableItem from './TopAirlinesDraggableItem';

const TopAirlinesTable = ({
  topAirlinesData,
  topAirlinesLoading,
  topAirlineUpdateHandler,
  refetch,
  topAirlineId,
  reset,
  setTopAirlineId
}) => {
  // Delete mutation
  const { mutate: airlineDeleteMutation } = useFlightDelete({
    endpoint: '/api/TopAirline/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setTopAirlineId(null);
    }
  });

  const topAirlineDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          airlineDeleteMutation(id);
        }
      });
    }
  };

  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useFlightCreate({
      endpoint: '/api/TopAirline/Reorder',
      onSuccess: () => {
        refetch();
      }
    });

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
    if (active?.id === over?.id) {
      return;
    }

    const targetIndex = topAirlinesData.findIndex((e) => e.id === over?.id);
    const activeIndex = topAirlinesData.findIndex((e) => e.id === active?.id);

    const payload = {
      reOrderList: topAirlinesData?.map((item, index) => {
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

  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: '3%' }}>
            Move
          </th>
          <th scope="col" className="text-center" style={{ width: '4%' }}>
            SL
          </th>
          <th scope="col" style={{ width: '10%' }}>
            Image
          </th>
          <th scope="col">Airlines Name</th>
          <th scope="col">Status</th>
          <th scope="col" className="text-center" style={{ width: '5%' }}>
            Actions
          </th>
        </tr>
      </thead>

      {(topAirlinesLoading || reorderLoading) && (
        <TableLoaderSkeleton rowCount={topAirlinesData?.length ?? 5} />
      )}
      {topAirlinesData?.length > 0 ? (
        <TbodyDataContainer
          handleDragEnd={handleDragEnd}
          topAirlinesData={topAirlinesData}
          topAirlineUpdateHandler={topAirlineUpdateHandler}
          topAirlineDeleteHandler={topAirlineDeleteHandler}
          topAirlineId={topAirlineId}
        />
      ) : (
        <Fragment>{!topAirlinesLoading && <TbodyEmptyContainer />}</Fragment>
      )}
    </Table>
  );
};

function TbodyDataContainer({
  handleDragEnd,
  topAirlinesData,
  topAirlineUpdateHandler,
  topAirlineDeleteHandler,
  topAirlineId
}) {
  return (
    <tbody>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={topAirlinesData}
          strategy={verticalListSortingStrategy}>
          {topAirlinesData?.map((topAirline, i) => (
            <TopAirlinesDraggableItem
              i={i}
              key={i + 1}
              topAirline={topAirline}
              topAirlineUpdateHandler={topAirlineUpdateHandler}
              topAirlineDeleteHandler={topAirlineDeleteHandler}
              topAirlineId={topAirlineId}
            />
          ))}
        </SortableContext>
      </DndContext>
    </tbody>
  );
}

function TbodyEmptyContainer() {
  return (
    <tbody>
      <tr>
        <td colSpan={99} className="text-center py-3">
          <div className="text-primary fs-5">No data available.</div>
        </td>
      </tr>
    </tbody>
  );
}

export default TopAirlinesTable;
