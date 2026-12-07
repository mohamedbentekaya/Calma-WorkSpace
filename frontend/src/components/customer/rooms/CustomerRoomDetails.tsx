import type { CustomerRoomDetail } from "../../../types/customer-room";
import "./customer-rooms.css";

type Props = {
  room: CustomerRoomDetail;
};

function formatPrice(price: string) {
  const decimals = price.split(".")[1];
  return decimals?.length === 3 ? price : Number(price).toFixed(3);
}

export default function CustomerRoomDetails({ room }: Props) {
  return (
    <div className="customer-rooms__details">
      {room.description && <p className="customer-rooms__description">{room.description}</p>}

      <dl className="customer-rooms__facts">
        <div>
          <dt>Type</dt>
          <dd>{room.room_type}</dd>
        </div>
        <div>
          <dt>Grid</dt>
          <dd>{room.rows_count} x {room.chairs_per_row}</dd>
        </div>
        <div>
          <dt>Capacity</dt>
          <dd>{room.capacity} chairs</dd>
        </div>
      </dl>

      <p className="customer-rooms__equipment">
        <strong>Equipment:</strong>{" "}
        {room.equipment.length > 0
          ? room.equipment.map((item) => item.name).join(", ")
          : "No equipment listed"}
      </p>

      <section className="customer-rooms__prices" aria-labelledby="customer-rooms-prices-heading">
        <h2 id="customer-rooms-prices-heading">Prices</h2>
        {room.duration_options.length === 0 ? (
          <p className="empty-state">No prices set for this room yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table customer-rooms__price-table">
              <thead>
                <tr>
                  <th scope="col">Duration</th>
                  <th scope="col">Price per chair</th>
                </tr>
              </thead>
              <tbody>
                {room.duration_options.map((option) => (
                  <tr key={option.id}>
                    <td>{option.duration_minutes} min</td>
                    <td>{formatPrice(option.price_per_chair)} TND per chair</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
