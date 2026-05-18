import React from "react";
import { Shop } from "../../types/shop/dto";

type Props = {
  shop: Shop;
  renderActions?: (shop: Shop) => React.ReactNode;
};

export const ShopCard: React.FC<Props> = ({ shop, renderActions }: Props) => (
  <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow group">
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900 line-clamp-1 overflow-hidden">
          {shop.shopName}
        </h3>
        <p className="text-sm text-slate-500">{shop.uniqueCode}</p>
      </div>

      {renderActions && renderActions(shop)}
    </div>

    <div className="space-y-3 text-sm text-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Shop #</span>
        <span>{shop.shopNumber}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Market</span>
        <span>{shop.market?.name || shop.marketId}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Status</span>
        <span>{shop.status}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Occupation</span>
        <span>{shop.occupationStatus}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Type</span>
        <span>{shop.shopType}</span>
      </div>
    </div>
  </div>
);
