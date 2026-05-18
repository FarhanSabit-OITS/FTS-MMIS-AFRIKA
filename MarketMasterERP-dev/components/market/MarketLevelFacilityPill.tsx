import {
  Toilet,
  Accessibility,
  ArrowsUpFromLine,
  ArrowUpFromLine,
  LucideIcon,
  ParkingCircle,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

type Props = {
  facility: "elevator" | "escalator" | "wheelchair" | "parking" | "restroom";
  size?: "icon" | "pill";
};

const pillMap: Record<Props["facility"], { icon: LucideIcon; label: string }> =
  {
    elevator: {
      icon: ArrowsUpFromLine,
      label: "Elevator",
    },
    escalator: {
      icon: ArrowUpFromLine,
      label: "Escalator",
    },
    wheelchair: {
      icon: Accessibility,
      label: "Wheelchair Access",
    },
    parking: {
      icon: ParkingCircle,
      label: "Parking",
    },
    restroom: {
      icon: Toilet,
      label: "Restroom",
    },
  };
export function MarketLevelFacilityPill({ facility, size = "pill" }: Props) {
  const { icon: Icon, label } = pillMap[facility];

  return size === "pill" ? (
    <Badge variant="outline">
      <Icon />
      {label}
    </Badge>
  ) : (
    <Tooltip>
      <TooltipTrigger>
        <Badge variant="outline">
          <Icon />
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
