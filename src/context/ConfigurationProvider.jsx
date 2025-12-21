import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import React, { createContext } from 'react';

const ConfigurationContext = createContext();

const ConfigurationProvider = ({ children }) => {
  const {
    data: configuration = {
      ImageConfiguration: {
        TopAirlineImageUrlWidth: '250',
        TopAirlineImageUrlHeight: '100',
        BannerImageUrlWidth: '650',
        BannerImageUrlHeight: '200',
        BlogWebBannerWidth: '1920',
        BlogWebBannerHeight: '400',
        BlogMobileBannerWidth: '425',
        BlogMobileBannerHeight: '170',
        PaymentMethodImageUrlWidth: '50',
        PaymentMethodImageUrlHeight: '50',
        HeroBannerImageUrlWidthForWeb: '1920',
        HeroBannerImageUrlHeightForWeb: '308',
        HeroBannerImageUrlWidthForMobile: '768',
        HeroBannerImageUrlHeightForMobile: '288',
        HeroBannerAdsUrlWidth: '650',
        HeroBannerAdsUrlHeight: '200',
        B2CServiceIconUrlImageUrlWidth: '50',
        B2CServiceIconUrlImageUrlHeight: '50',
        B2CServiceBannerImageUrlWidth: '80',
        B2CServiceBannerImageUrlHeight: '80',
        B2CServiceFeaturedImageUrlWidth: '85',
        B2CServiceFeaturedImageUrlHeight: '85',
        HotDealImageWidth: '1022',
        HotDealImageWidthHeight: '612',
        AdvertisementWebImageWidth: '1140',
        AdvertisementWebImageHeight: '148',
        AdvertisementMobileImageWidth: '1140',
        AdvertisementMobileImageHeight: '342',
        CompanyImageWidth: '650',
        CompanyImageWidthHeight: '200',
        SpecialOfferImageWidth: '300',
        SpecialOfferImageHeight: '200',
        HolidayPackageImageWidth: '650',
        HolidayPackageImageHeight: '200',
        webBannerImageWidth: '650',
        webBannerImageHeight: '200',
        mobileBannerImageWidth: '650',
        mobileBannerImageHeight: '200',
        PromotionalBannerImageUrlWidth: '1024',
        PromotionalBannerImageUrlHeight: '1024',
        TravelInsuranceImageUrlWidth: '250',
        TravelInsuranceImageUrlHeight: '100',
        CommonSupplierImageUrlHeight: '200',
        CommonSupplierImageUrlWidth: '200',
        BankInfoEmiImageUrlHeight: '200',
        BankInfoEmiImageUrlWidth: '200',
        PromotionalNotificationImageUrlHeight: '1024',
        PromotionalNotificationImageUrlWidth: '1024'
      }
    }
  } = useQuery(
    ['configuration'],
    async () => {
      const { data } = await axios('/configuration.json');
      return data;
    },
    {
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  return (
    <ConfigurationContext.Provider value={configuration}>
      {children}
    </ConfigurationContext.Provider>
  );
};

export const useConfigurationContext = () =>
  React.useContext(ConfigurationContext);

export default ConfigurationProvider;
