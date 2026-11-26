import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useState } from "react";

const KEY = "averra_selected_country";

const DEFAULT_COUNTRY = { code: "IN", name: "India", flagUrl: "https://flagcdn.com/w80/in.png" };

export interface SelectedCountry {
  code: string;
  name: string;
  flagUrl?: string;
}

export function useSelectedCountry() {
  const [country, setCountryState] = useState<SelectedCountry>(DEFAULT_COUNTRY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(KEY)
      .then((val) => {
        if (val) {
          const parsed = JSON.parse(val) as SelectedCountry;
          setCountryState(parsed);
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const setCountry = useCallback((next: SelectedCountry) => {
    setCountryState(next);
    SecureStore.setItemAsync(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  return { country, setCountry, hydrated };
}
