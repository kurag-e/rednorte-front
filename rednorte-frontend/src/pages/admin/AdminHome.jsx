export default function AdminHome() {
  return (
    <div>
      <h1 className="fw-bold">Panel Administrativo RedNorte</h1>
      <p className="text-muted">
        Gestión de la red de hospitales, centros de salud, especialidades y monitoreo clínico.
      </p>

      <div className="row">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Centros de salud</h5>
              <p>Administración de hospitales, clínicas y CAPS.</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Especialidades</h5>
              <p>Registro de especialidades médicas disponibles.</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Gestión clínica</h5>
              <p>Visualización general de listas de espera y cupos.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}