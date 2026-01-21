import JoditEditor from 'jodit-react';
import { Fragment, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const RichTextEditorController = ({
  control = {},
  name = '',
  defaultValue = '',
  placeholder = null,
  hideErrorMessage = false,
  minHeight = '',
  isReadOnly = false,
  showCustomButtons = false
}) => {
  const editor = useRef(null);
  const getPlaceholderTextFromName = (name) => {
    const lastName = (name || '').trim().split('.').pop().trim();
    return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
  };

  const editorButtons =
    'bold,underline,strikethrough,italic,eraser,ul,ol,font,fontsize,paragraph,lineHeight,superscript,subscript,classSpan,spellcheck,cut,copy,paste,selectall,copyformat,hr,table,link,symbols,indent,outdent,left,brush,undo,redo,find,source,fullsize,preview,print';

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Fragment>
          <JoditEditor
            key={name}
            ref={editor}
            config={{
              minHeight: minHeight ?? 350,
              uploader: {
                insertImageAsBase64URI: true
              },
              readonly: isReadOnly,
              ...(showCustomButtons
                ? {
                    buttons: editorButtons
                  }
                : {})
            }}
            value={value}
            onBlur={(newContent) => {
              onChange(newContent);
            }}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
          />
          {!error && (
            <p className="text-success m-0 invisible">{'Empty for space'}</p>
          )}
          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default RichTextEditorController;
