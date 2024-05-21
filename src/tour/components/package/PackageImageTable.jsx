import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { ImageItem } from './ImageItem';

function PackageImageTable({
  isEditMode,
  control,
  setValue,
  name = 'image',
  trigger = () => {},
  sectionTitle = '',
  isHideImageStatus = false
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name
  });

  const handleRemove = (index) => {
    remove(index);
  };

  const { rollbackPageByRecords } = useTourUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useTourQuery(
    [`image_position_dropdown`],
    `/locations/position/dropDown`,

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  return (
    <div className="card mb-0">
      <AppCardHeader
        title={sectionTitle ? sectionTitle : 'Package Image Upload'}
      />
      <div className="card-body">
        {fields?.map((item, index) => {
          return (
            <ImageItem
              key={item.id}
              name={name}
              control={control}
              index={index}
              handleRemove={handleRemove}
              append={append}
              setValue={setValue}
              allImagePosition={allImagePosition}
              fieldsLength={fields?.length}
              isEditMode={isEditMode}
              trigger={trigger}
              isHideStatus={isHideImageStatus}
            />
          );
        })}
      </div>
    </div>
  );
}

export default PackageImageTable;

