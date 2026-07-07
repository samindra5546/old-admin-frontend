import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import cmsQueryClient from '../cms/helpers/cmsQueryClient';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const CmsOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={cmsQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default CmsOutlet;
