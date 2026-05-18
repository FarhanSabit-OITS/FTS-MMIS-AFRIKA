import { MarketQuery } from "@/gateway/market/market.query";
import { Market } from "@/types/market/dto";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Clock,
  DollarSign,
  Globe,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { Button } from "../ui/button";
import { ShopsModule } from "../shop/ShopsModule";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { MarketLevels } from "./MarketLevels";

const getStatusColor = (status: Market["status"]) => {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800 border-green-200";
    case "INACTIVE":
      return "bg-red-100 text-red-800 border-red-200";
    case "UNDER_MAINTENANCE":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

type Props = {
  marketId: string;
  onBack?: () => void;
};

export function MarketDetails({ marketId, onBack }: Props) {
  const {
    data: market,
    isPending,
    isError,
  } = useQuery(MarketQuery.details(marketId));

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-100 rounded-xl max-w-4xl mx-auto mt-8">
        <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
        <h3 className="text-lg font-semibold text-red-800">
          Failed to load market details
        </h3>
        <p className="text-red-600 mb-4">
          Something went wrong while loading the market details.
        </p>
        <Button onClick={onBack}>Go Back</Button>
      </div>
    );
  }

  // --- 2. LOADING SKELETON ---
  if (isPending) {
    return (
      <div className="mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100 mt-8 animate-pulse">
        <div className="flex justify-between items-start mb-8">
          <div className="space-y-3">
            <div className="h-8 w-64 bg-gray-200 rounded"></div>
            <div className="h-4 w-40 bg-gray-200 rounded"></div>
          </div>
          <div className="h-8 w-24 bg-gray-200 rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <div className="h-32 bg-gray-100 rounded-xl"></div>
            <div className="h-48 bg-gray-100 rounded-xl"></div>
          </div>
          <div className="space-y-6">
            <div className="h-64 bg-gray-100 rounded-xl"></div>
            <div className="h-40 bg-gray-100 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. MAIN UI ---
  const shopOccupancy =
    Math.round((market.occupiedShops / market.totalShops) * 100) || 0;
  const stallOccupancy =
    Math.round((market.occupiedStalls / market.totalStalls) * 100) || 0;

  return (
    <>
      <div className="mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-200 mt-8 text-gray-800 font-sans">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-gray-900">
                <Button variant="outline" onClick={onBack} aria-label="Go Back">
                  <ArrowLeft />
                </Button>{" "}
                {market.displayName || market.name}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(market.status)}`}
              >
                {market.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-gray-500 font-mono text-sm mb-3">
              Code: {market.uniqueCode}
            </p>
            <div className="flex items-center text-gray-600 text-sm">
              <MapPin className="w-4 h-4 mr-1.5 shrink-0" />
              <span>{market.address}</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-sm font-medium mb-2">
              {market.marketType} MARKET
            </span>
            {market.categories.length > 0 && (
              <div className="flex gap-2 flex-wrap justify-end max-w-xs">
                {market.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (Wider) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Capacity & Occupancy */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="flex items-center text-lg font-semibold text-gray-900 mb-5">
                <Building2 className="w-5 h-5 mr-2 text-indigo-500" /> Space &
                Capacity
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <p className="text-indigo-600 text-xs font-bold uppercase mb-1">
                    Levels
                  </p>
                  <p className="text-2xl font-bold text-indigo-900">
                    {market.totalLevels}
                  </p>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <p className="text-indigo-600 text-xs font-bold uppercase mb-1">
                    Sections
                  </p>
                  <p className="text-2xl font-bold text-indigo-900">
                    {market.totalSections}
                  </p>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <p className="text-indigo-600 text-xs font-bold uppercase mb-1">
                    Max Capacity
                  </p>
                  <p className="text-2xl font-bold text-indigo-900">
                    {market.maxCapacity || "N/A"}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Shops Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-gray-700">
                      Shops Occupancy
                    </span>
                    <span className="text-gray-500">
                      {market.occupiedShops} / {market.totalShops} (
                      {shopOccupancy}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className="bg-indigo-500 h-2.5 rounded-full"
                      style={{ width: `${shopOccupancy}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stalls Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-gray-700">
                      Stalls Occupancy
                    </span>
                    <span className="text-gray-500">
                      {market.occupiedStalls} / {market.totalStalls} (
                      {stallOccupancy}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-500 h-2.5 rounded-full"
                      style={{ width: `${stallOccupancy}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Financials */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                <div className="flex items-center mb-2">
                  <DollarSign className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm font-semibold text-green-800">
                    Avg Rent
                  </span>
                </div>
                <p className="text-xl font-bold text-green-900">
                  {market.averageRent ? `$${market.averageRent}` : "N/A"}
                </p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                <div className="flex items-center mb-2">
                  <DollarSign className="w-4 h-4 text-emerald-600 mr-1" />
                  <span className="text-sm font-semibold text-emerald-800">
                    Deposit
                  </span>
                </div>
                <p className="text-xl font-bold text-emerald-900">
                  {market.securityDeposit
                    ? `$${market.securityDeposit}`
                    : "N/A"}
                </p>
              </div>
              <div className="bg-teal-50 p-4 rounded-xl border border-teal-100">
                <div className="flex items-center mb-2">
                  <DollarSign className="w-4 h-4 text-teal-600 mr-1" />
                  <span className="text-sm font-semibold text-teal-800">
                    Maintenance
                  </span>
                </div>
                <p className="text-xl font-bold text-teal-900">
                  {market.monthlyMaintenanceFee
                    ? `$${market.monthlyMaintenanceFee}/mo`
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
          {/* Right Column (Sidebar) */}
          <div className="space-y-6">
            {/* Operating Hours */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
                <Clock className="w-5 h-5 mr-2 text-orange-500" /> Operating
                Hours
              </h2>

              {market.is24Hours ? (
                <div className="bg-orange-50 text-orange-700 px-3 py-2 rounded-lg text-sm font-medium mb-4 flex items-center justify-center">
                  Open 24 Hours
                </div>
              ) : (
                <div className="flex justify-between items-center pb-3 mb-3 border-b border-gray-100">
                  <span className="text-gray-500 text-sm">Daily Hours</span>
                  <span className="font-medium text-gray-900 text-sm">
                    {market.openingTime} - {market.closingTime}
                  </span>
                </div>
              )}

              <div className="mb-3">
                <span className="text-gray-500 text-sm block mb-1.5">
                  Operating Days
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => {
                      const isOperating = market.operatingDays.some((d) =>
                        d.toLowerCase().startsWith(day.toLowerCase()),
                      );
                      return (
                        <span
                          key={day}
                          className={`text-xs px-2 py-1 rounded-md ${isOperating ? "bg-orange-100 text-orange-800" : "bg-gray-100 text-gray-400"}`}
                        >
                          {day}
                        </span>
                      );
                    },
                  )}
                </div>
              </div>

              {market.holidaySchedule && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs font-semibold text-gray-600 mb-1">
                    Holidays
                  </p>
                  <p className="text-sm text-gray-800">
                    {market.holidaySchedule}
                  </p>
                </div>
              )}
            </div>

            {/* Contact Information */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="flex items-center text-lg font-semibold text-gray-900 mb-4">
                <Phone className="w-5 h-5 mr-2 text-blue-500" /> Contact Info
              </h2>
              <ul className="space-y-3">
                {market.managerName && (
                  <li className="flex items-start">
                    <User className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500">Manager</p>
                      <p className="text-sm font-medium">
                        {market.managerName}
                      </p>
                    </div>
                  </li>
                )}
                {market.contactPhone && (
                  <li className="flex items-start">
                    <Phone className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <a
                      href={`tel:${market.contactPhone}`}
                      className="text-sm font-medium text-blue-600 hover:underline"
                    >
                      {market.contactPhone}
                    </a>
                  </li>
                )}
                {market.contactEmail && (
                  <li className="flex items-start">
                    <Mail className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <a
                      href={`mailto:${market.contactEmail}`}
                      className="text-sm font-medium text-blue-600 hover:underline break-all"
                    >
                      {market.contactEmail}
                    </a>
                  </li>
                )}
                {market.website && (
                  <li className="flex items-start">
                    <Globe className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <a
                      href={market.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-blue-600 hover:underline break-all"
                    >
                      Visit Website
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Dates & Notes */}
            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 text-sm">
              {/* Description */}
              {market.description && (
                <div className="bg-gray-51 rounded-xl">
                  <h1 className="flex items-center text-lg font-semibold text-gray-900 mb-3">
                    <Info className="w-6 h-5 mr-2 text-blue-500" /> About
                  </h1>
                  <p className="text-gray-601 leading-relaxed text-sm">
                    {market.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Tabs>
        <TabsList>
          <TabsTrigger value="levels">Levels</TabsTrigger>
          <TabsTrigger value="shops">Shops</TabsTrigger>
        </TabsList>
        <TabsContent value="levels">
          <MarketLevels marketId={marketId} />
        </TabsContent>
        <TabsContent value="shops">
          <ShopsModule marketId={marketId} />
        </TabsContent>
      </Tabs>
    </>
  );
}
