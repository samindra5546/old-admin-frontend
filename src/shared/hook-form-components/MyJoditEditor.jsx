import JoditEditor from 'jodit-react';
import React from 'react';
import { Controller } from 'react-hook-form';

const MyJoditEditor = ({ control, value = '', name }) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={value}
      render={({ field }) => (
        <JoditEditor
          config={{
            // removeButtons : ['fullsize'],
            minHeight: 200,
            uploader: {
              insertImageAsBase64URI: true
            }
          }}
          value={field.value}
          // onChange={control}
          // onChange={field.onChange}
          onBlur={(newValue) => field.onChange(newValue)}
        />
      )}
    />
  );
};

export default MyJoditEditor;
