import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../services/api';
import { DEFAULT_NAVIGATION, DEFAULT_SETTINGS, DEFAULT_FEATURES } from '../data/staticFallback';

const WebsiteContext = createContext(null);

export function WebsiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [navigation, setNavigation] = useState(DEFAULT_NAVIGATION);
  const [seoList, setSeoList] = useState([]);
  const [features, setFeatures] = useState(DEFAULT_FEATURES);
  const [loading, setLoading] = useState(false);

  const refreshConfig = useCallback(async () => {
    try {
      setLoading(true);
      const [configRes, featuresRes] = await Promise.all([
        apiFetch('/website/config'),
        apiFetch('/features'),
      ]);
      if (configRes?.data?.settings) {
        setSettings((prev) => ({ ...prev, ...configRes.data.settings }));
      }
      if (Array.isArray(configRes?.data?.navigation) && configRes.data.navigation.length > 0) {
        setNavigation(configRes.data.navigation);
      }
      if (Array.isArray(configRes?.data?.seo)) {
        setSeoList(configRes.data.seo);
      }
      if (Array.isArray(featuresRes?.data)) {
        setFeatures(featuresRes.data);
      }
    } catch (_err) {
      // Keep static fallback gracefully when API is offline or during SSR
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  const getSeoForRoute = useCallback(
    (routePath) => seoList.find((item) => item.routePath === routePath) || null,
    [seoList]
  );

  return (
    <WebsiteContext.Provider
      value={{
        settings,
        navigation,
        seoList,
        features,
        loading,
        refreshConfig,
        getSeoForRoute,
      }}
    >
      {children}
    </WebsiteContext.Provider>
  );
}

export function useWebsite() {
  return useContext(WebsiteContext);
}
