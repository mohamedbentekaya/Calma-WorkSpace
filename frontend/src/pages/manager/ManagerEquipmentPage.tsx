import { Link } from "react-router-dom";
import EquipmentForm from "../../components/manager/equipment/EquipmentForm";
import EquipmentList from "../../components/manager/equipment/EquipmentList";
import PageHeader from "../../components/shared/PageHeader";
import { useEquipment } from "../../hooks/manager/useEquipment";

export default function ManagerEquipmentPage() {
  const {
    data,
    loading,
    error,
    createEquipment,
    renameEquipment,
    removeEquipment,
  } = useEquipment();

  return (
    <div className="page manager-equipment-page">
      <p className="page-nav">
        <Link className="back-link" to="/manager">
          Back to dashboard
        </Link>
      </p>
      <PageHeader
        title="Equipment"
        description="Manage the equipment available in your rooms."
      />
      <div className="manager-equipment-layout">
        <section className="manager-equipment-list" aria-label="Equipment list">
          {loading && (
            <p className="state-message state-message--loading">Loading...</p>
          )}
          {!loading && error && (
            <p className="form-error form-error--global" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && (
            <EquipmentList
              equipment={data}
              onRename={renameEquipment}
              onDelete={removeEquipment}
            />
          )}
        </section>
        <section className="auth-panel manager-equipment-form-panel">
          <EquipmentForm onSubmit={createEquipment} />
        </section>
      </div>
    </div>
  );
}
