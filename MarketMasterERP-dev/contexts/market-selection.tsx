import { MarketQuery } from "@/gateway/market/market.query";
import { Option } from "@/types/ui";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState } from "react";

type MarketSelectionContextType = {
  options: Option[];
  /**
   * This property should be read for select menu ui. If you are a consumer of the value only please use `selected`.
   */
  _selected: string;
  selected: string;
  setSelected: (value: string) => void;
  isLoading: boolean;
  error: Error | null;
};

const MarketSelectionContext = createContext<
  MarketSelectionContextType | undefined
>(undefined);

export const MarketSelectionProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data = [], isLoading, error } = useQuery(MarketQuery.nameList());
  const [selected, setSelected] = useState<string>("-"); // '-' is a hack to make sure our select component shows the "All" option by default.
  const options = [{ value: "-", label: "All Market" }].concat(
    data.map((market) => ({
      value: market.id,
      label: market.name,
    })),
  );

  return (
    <MarketSelectionContext.Provider
      value={{
        options,
        _selected: selected,
        selected: selected === "-" ? "" : selected,
        setSelected,
        isLoading,
        error,
      }}
    >
      {children}
    </MarketSelectionContext.Provider>
  );
};

export const useMarketSelection = () => {
  const context = useContext(MarketSelectionContext);
  if (!context) {
    throw new Error(
      "useMarketSelection must be used within a MarketSelectionProvider",
    );
  }
  return context;
};
