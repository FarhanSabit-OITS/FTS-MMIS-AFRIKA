import { MarketQuery } from "@/gateway/market/market.query";
import { Market, MarketLevel } from "@/types/market/dto";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { ChartNoAxesGantt, Plus } from "lucide-react";
import { DataGrid, DataGridViewToggle } from "../ui/DataGrid";
import { Button } from "../ui/button";
import { useState } from "react";
import { MarketLevelModal } from "./MarketLevelModal";
import { MarketLevelFacilityPill } from "./MarketLevelFacilityPill";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { MarketLevelActionDropdown } from "./MarketLevelActionDropdown";

type Props = {
  marketId: Market["id"];
};

export function MarketLevels({ marketId }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: levels = [] } = useQuery(MarketQuery.levelList(marketId));

  const columns: ColumnDef<MarketLevel>[] = [
    {
      accessorKey: "uniqueCode",
      header: "Code",
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "levelNumber",
      header: "Level Number",
    },
    {
      accessorKey: "emergencyExits",
      header: "Emergency Exits",
    },
    {
      accessorKey: "accessType",
      header: "Access Type",
    },
    {
      id: "facility",
      header: "Facilities",
      cell: ({ row }) => {
        const level = row.original;

        return <Facilities level={level} />;
      },
    },
    {
      id: "action",
      cell: ({ row }) => {
        const level = row.original;
        return <MarketLevelActionDropdown level={level} />;
      },
    },
  ];

  return (
    <div>
      <MarketLevelModal
        open={isOpen}
        onOpenChange={setIsOpen}
        marketId={marketId}
      />
      <DataGrid
        data={levels}
        columns={columns}
        renderCard={(level) => <MarketLevelCard level={level} />}
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ChartNoAxesGantt className="text-blue-600" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Levels</h3>
              <p className="text-xs text-slate-500">
                Total: {levels.length} levels
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <DataGridViewToggle />
            <Button onClick={() => setIsOpen(true)}>
              <Plus /> Create Level
            </Button>
          </div>
        </div>
      </DataGrid>
    </div>
  );
}

function MarketLevelCard({ level }: { level: MarketLevel }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex gap-2 items-center">
          <Badge>{level.levelNumber}</Badge>
          {level.name}
        </CardTitle>
        <CardDescription>{level.description}</CardDescription>
        <CardAction>
          <MarketLevelActionDropdown level={level} />
        </CardAction>
      </CardHeader>
      <CardContent>
        Access: {level.accessType}
        <br />
        Emergency Exits: {level.emergencyExits}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Badge variant="secondary">#{level.uniqueCode}</Badge>
        <Facilities level={level} />
      </CardFooter>
    </Card>
  );
}

function Facilities({ level }: { level: MarketLevel }) {
  return (
    <div className="flex gap-2">
      {level.hasElevator && (
        <MarketLevelFacilityPill facility="elevator" size="icon" />
      )}
      {level.hasEscalator && (
        <MarketLevelFacilityPill facility="escalator" size="icon" />
      )}
      {level.wheelchairAccess && (
        <MarketLevelFacilityPill facility="wheelchair" size="icon" />
      )}
      {level.hasParking && (
        <MarketLevelFacilityPill facility="parking" size="icon" />
      )}
      {level.hasRestrooms && (
        <MarketLevelFacilityPill facility="restroom" size="icon" />
      )}
    </div>
  );
}
