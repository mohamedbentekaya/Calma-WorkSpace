import type { IconType } from "react-icons";
import {
  LuCheckCheck,
  LuCircleCheck,
  LuCircleX,
  LuHourglass,
} from "react-icons/lu";
import type { ReservationStatus } from "../../../types/customer-reservation";

const statusDetails: Record<
  ReservationStatus,
  { label: string; Icon: IconType }
> = {
  pending_payment: { label: "Pending payment", Icon: LuHourglass },
  confirmed: { label: "Confirmed", Icon: LuCircleCheck },
  cancelled: { label: "Cancelled", Icon: LuCircleX },
  completed: { label: "Completed", Icon: LuCheckCheck },
};

type Props = {
  status: ReservationStatus;
};

export default function ReservationStatusBadge({ status }: Props) {
  const { label, Icon } = statusDetails[status];

  return (
    <span className="badge customer-reservation__badge">
      <Icon
        className="ui-icon customer-reservation__status-icon"
        aria-hidden="true"
        focusable="false"
      />
      {label}
    </span>
  );
}
