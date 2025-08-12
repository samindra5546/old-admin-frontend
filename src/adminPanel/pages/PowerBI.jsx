import { useQuery } from '@tanstack/react-query';
import { PowerBIEmbed } from 'powerbi-client-react';
import React from 'react';
import { Card, CardBody } from 'react-bootstrap';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import adminPanelAPI from '../helpers/adminPanelAPI';

const PowerBI = () => {
  const { isLoading, data, isError, error } = useQuery(
    ['powerbi-data'],
    () => adminPanelAPI.get('api/PowerBI/GetEmbedInfo'),

    {
      onError: (error) => {
        notifyError(error?.message);
      },
      cacheTime: 50 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false
    }
  );

  const powerBIData = data?.data?.data || {};

  const config = {
    type: 'report',
    tokenType: 1,
    embedUrl: powerBIData?.embedUrl || '',
    accessToken: powerBIData?.embedToken || '',
    settings: {
      filterPaneEnabled: false,
      navContentPaneEnabled: false
    }
  };

  return (
    <Card>
      <CardBody>
        {isLoading && <CustomLoading />}
        {!isLoading && isError && <p><strong>{error?.message || "Something went wrong!"}</strong><br /> Unable to load report</p> }
        {!isLoading && !isError && (
          <PowerBIEmbed
            embedConfig={config}
            cssClassName="powerBIReportClass"
          />
        )}
      </CardBody>
    </Card>
  );
};

export default PowerBI;
