import "./customer-reservations.css";

type Props = {
  chairNumbers: number[];
  maxChairs: number;
  onReserve: () => void;
  onClear: () => void;
};

export default function ChairSelectionBar({
  chairNumbers,
  maxChairs,
  onReserve,
  onClear,
}: Props) {
  const chairCount = chairNumbers.length;

  return (
    <div className="customer-reservation__selection-bar">
      <p className="customer-reservation__selection-text" aria-live="polite">
        {chairCount === 0
          ? "Tap an available chair to select it. You can select several."
          : `Selected: ${chairNumbers.join(", ")} (${chairCount} ${
              chairCount === 1 ? "chair" : "chairs"
            })`}
      </p>
      {chairCount > 0 && (
        <div className="customer-reservation__selection-actions">
          <button className="button button--primary" type="button" onClick={onReserve}>
            Reserve {chairCount} {chairCount === 1 ? "chair" : "chairs"}
          </button>
          <button className="button button--secondary" type="button" onClick={onClear}>
            Clear selection
          </button>
        </div>
      )}
      {chairCount >= maxChairs && (
        <p className="customer-reservation__selection-limit">
          You can select up to {maxChairs} chairs.
        </p>
      )}
    </div>
  );
}
