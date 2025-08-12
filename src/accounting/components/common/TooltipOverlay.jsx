// TooltipOverlay.js
import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

const TooltipOverlay = ({ content, targetRef, isVisible, onClose }) => {
  const tooltipRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target) && !targetRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isVisible, targetRef, onClose]);

  if (!isVisible || !targetRef.current) return null;

  const targetRect = targetRef.current.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

  const style = {
    position: 'absolute',
    backgroundColor: 'rgb(93, 109, 126)',
    color: '#fff',
    padding: '5px 10px',
    borderRadius: '4px',
    top: `${targetRect.bottom + scrollTop + 5}px`,
    left: `${targetRect.left + scrollLeft}px`,
    zIndex: 1000,
    maxWidth: '200px',
    boxSizing: 'border-box',
    whiteSpace: 'normal',
    wordWrap: 'break-word',
    pointerEvents: 'none',
  };

  return ReactDOM.createPortal(
    <div ref={tooltipRef} style={style}>
      {content}
    </div>,
    document.body
  );
};

export default TooltipOverlay;