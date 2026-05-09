import './App.css';
import { useEffect, useState } from 'react';

function App() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [titulo, setTitulo] = useState('');
  const [areaAcademica, setAreaAcademica] = useState('');
  const [dedicacion, setDedicacion] = useState('');
  const [aniosExperiencia, setAniosExperiencia] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [registros, setRegistros] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [docenteToDelete, setDocenteToDelete] = useState(null);
  const [vistaActual, setVistaActual] = useState('dashboard');

  const [editIndex, setEditIndex] = useState(null);

  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(notif => notif.id !== id));
    }, 4000);
  };

  useEffect(() => {
    cargarDocentes();
  }, []);

  const cargarDocentes = async () => {
    try {
      const response = await fetch('http://localhost:3000/docentes');
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      showNotification('Error al cargar docentes', 'error');
    }
  };

  const limpiarFormulario = () => {
    setNombre('');
    setCorreo('');
    setTelefono('');
    setTitulo('');
    setAreaAcademica('');
    setDedicacion('');
    setAniosExperiencia(0);
    setEditIndex(null);
  };

  const registrarDatos = async (e) => {
    e.preventDefault();

    const payload = {
      nombre,
      correo,
      telefono,
      titulo,
      area_academica: areaAcademica,
      dedicacion,
      anios_experiencia: aniosExperiencia
    };

    if (editIndex !== null) {
      try {
        const docente = registros[editIndex];

        const response = await fetch(
          `http://localhost:3000/docentes/${docente.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          }
        );

        if (response.ok) {
          const nuevosRegistros = [...registros];

          nuevosRegistros[editIndex] = {
            ...docente,
            nombre,
            correo,
            telefono,
            titulo,
            area_academica: areaAcademica,
            dedicacion,
            anios_experiencia: aniosExperiencia
          };

          setRegistros(nuevosRegistros);
          showNotification('Docente actualizado exitosamente', 'success');
          limpiarFormulario();
        } else {
          const err = await response.json().catch(() => ({}));
          showNotification(err.error || 'Error al actualizar docente', 'error');
        }
      } catch (error) {
        showNotification('Error de conexión al actualizar', 'error');
      }
    } else {
      try {
        const response = await fetch('http://localhost:3000/docentes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
          setRegistros([...registros, data]);
          showNotification('Docente guardado exitosamente', 'success');
          limpiarFormulario();
        } else {
          showNotification(data.error || 'Error al guardar docente', 'error');
        }
      } catch (error) {
        showNotification('Error de conexión al guardar', 'error');
      }
    }
  };

  const abrirModalEliminar = (index) => {
    setDocenteToDelete({ index, docente: registros[index] });
    setShowDeleteModal(true);
  };

  const cerrarModalEliminar = () => {
    setShowDeleteModal(false);
    setDocenteToDelete(null);
  };

  const confirmarEliminacion = async () => {
    if (!docenteToDelete) return;

    const { index, docente } = docenteToDelete;

    try {
      const response = await fetch(
        `http://localhost:3000/docentes/${docente.id}`,
        {
          method: 'DELETE'
        }
      );

      if (response.ok) {
        setRegistros(registros.filter((_, i) => i !== index));

        if (editIndex === index) {
          limpiarFormulario();
        }

        showNotification('Docente eliminado exitosamente', 'success');
      } else {
        const err = await response.json().catch(() => ({}));
        showNotification(err.error || 'Error al eliminar docente', 'error');
      }
    } catch (error) {
      showNotification('Error de conexión al eliminar', 'error');
    }

    cerrarModalEliminar();
  };

  const editarRegistro = (index) => {
    const reg = registros[index];

    setNombre(reg.nombre);
    setCorreo(reg.correo);
    setTelefono(reg.telefono);
    setTitulo(reg.titulo);
    setAreaAcademica(reg.area_academica);
    setDedicacion(reg.dedicacion);
    setAniosExperiencia(reg.anios_experiencia);

    setEditIndex(index);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const docentesFiltrados = registros.filter((docente) => {
    return (
      docente.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      docente.correo.toLowerCase().includes(busqueda.toLowerCase()) ||
      docente.area_academica.toLowerCase().includes(busqueda.toLowerCase())
    );
  });

  const totalDocentes = registros.length;

  const totalTiempoCompleto = registros.filter(
    (d) => d.dedicacion === 'Tiempo Completo'
  ).length;

  const totalMedioTiempo = registros.filter(
    (d) => d.dedicacion === 'Medio Tiempo'
  ).length;

  const totalCatedra = registros.filter(
    (d) => d.dedicacion === 'Cátedra'
  ).length;

  const promedioExperiencia =
    registros.length > 0
      ? (
        registros.reduce(
          (acc, doc) =>
            acc + Number(doc.anios_experiencia),
          0
        ) / registros.length
      ).toFixed(1)
    : 0;

  // Agrupar por áreas académicas
  const docentesPorArea = registros.reduce((acc, doc) => {
    const area = doc.area_academica || 'Sin área';
    acc[area] = (acc[area] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">D</div>
          <h2>Docentes</h2>
        </div>

        <nav className="menu">
          <button 
            className={`menu-item ${vistaActual === 'dashboard' ? 'active' : ''}`}
            onClick={() => setVistaActual('dashboard')}
          >
            Gestión de Docentes
          </button>

          <button 
            className={`menu-item ${vistaActual === 'estadisticas' ? 'active' : ''}`}
            onClick={() => setVistaActual('estadisticas')}
          >
            Estadísticas
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {vistaActual === 'dashboard' && (
          <>
            {/* Header */}
            <div className="topbar">
              <div>
                <h1>
                  Gestión de Docentes
                </h1>

                <p>
                  Administra, edita y organiza la información académica
                </p>
              </div>

              <div className="badge">
                {registros.length} Docentes
              </div>
            </div>

        {/* Formulario */}
        <div className="glass-card form-card">
          <div className="card-header">
            <h2>
              {editIndex !== null
                ? 'Editar Docente'
                : 'Registrar Docente'}
            </h2>

            {editIndex !== null && (
              <span className="edit-mode">
                Modo edición
              </span>
            )}
          </div>

          <form onSubmit={registrarDatos}>
            <div className="form-grid">
              <div className="input-group">
                <label>Nombre completo</label>

                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ingrese el nombre"
                  required
                />
              </div>

              <div className="input-group">
                <label>Correo electrónico</label>

                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>

              <div className="input-group">
                <label>Teléfono</label>

                <input
                  type="text"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="3000000000"
                />
              </div>

              <div className="input-group">
                <label>Título profesional</label>

                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ingeniero / Magister / Doctor"
                />
              </div>

              <div className="input-group">
                <label>Área académica</label>

                <input
                  type="text"
                  value={areaAcademica}
                  onChange={(e) =>
                    setAreaAcademica(e.target.value)
                  }
                  placeholder="Matemáticas, Sistemas..."
                />
              </div>

              <div className="input-group">
                <label>Dedicación</label>

                <select
                  value={dedicacion}
                  onChange={(e) =>
                    setDedicacion(e.target.value)
                  }
                >
                  <option value="">
                    Seleccione
                  </option>

                  <option value="Tiempo Completo">
                    Tiempo Completo
                  </option>

                  <option value="Medio Tiempo">
                    Medio Tiempo
                  </option>

                  <option value="Cátedra">
                    Cátedra
                  </option>
                </select>
              </div>

              <div className="input-group">
                <label>Años de experiencia</label>

                <input
                  type="number"
                  value={aniosExperiencia}
                  onChange={(e) =>
                    setAniosExperiencia(e.target.value)
                  }
                />
              </div>
            </div>

            <div className="actions">
              <button type="submit" className="primary-btn">
                {editIndex !== null
                  ? 'Actualizar Docente'
                  : 'Guardar Docente'}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={limpiarFormulario}
              >
                Limpiar
              </button>
            </div>
          </form>
        </div>

        {/* SEARCH */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar docente por nombre, correo o área..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Tabla */}
        <div className="glass-card">
          <div className="card-header">
            <h2>Listado de Docentes</h2>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Título</th>
                  <th>Área</th>
                  <th>Dedicación</th>
                  <th>Experiencia</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {registros.length > 0 ? (
                  docentesFiltrados.map((docente) => {
                    const indexOriginal = registros.findIndex(d => d.id === docente.id);
                    return (
                    <tr key={docente.id || indexOriginal}>
                      <td>{docente.nombre}</td>
                      <td>{docente.correo}</td>
                      <td>{docente.telefono}</td>
                      <td>{docente.titulo}</td>
                      <td>{docente.area_academica}</td>
                      <td>{docente.dedicacion}</td>
                      <td>
                        {docente.anios_experiencia} años
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            className="edit-btn"
                            onClick={() =>
                              editarRegistro(indexOriginal)
                            }
                          >
                            Editar
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              abrirModalEliminar(indexOriginal)
                            }
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})
                ) : registros.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty">
                      No hay docentes registrados
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="8" className="empty">
                      No se encontraron resultados para "{busqueda}"
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}

        {vistaActual === 'estadisticas' && (
          <>
            {/* Header Estadísticas */}
            <div className="topbar">
              <div>
                <h1>
                  Estadísticas y Análisis
                </h1>

                <p>
                  Visualiza métricas y busca docentes
                </p>
              </div>

              <div className="badge">
                {registros.length} Docentes
              </div>
            </div>

        {/* STATS */}

        <div className="stats-grid stats-grid-extended">

          <div className="stat-card">
            <h3>Total Docentes</h3>
            <span>{totalDocentes}</span>
          </div>

          <div className="stat-card">
            <h3>Tiempo Completo</h3>
            <span>{totalTiempoCompleto}</span>
          </div>

          <div className="stat-card">
            <h3>Medio Tiempo</h3>
            <span>{totalMedioTiempo}</span>
          </div>

          <div className="stat-card">
            <h3>Cátedra</h3>
            <span>{totalCatedra}</span>
          </div>

          <div className="stat-card">
            <h3>Promedio Experiencia</h3>
            <span>{promedioExperiencia} años</span>
          </div>

          <div className="stat-card">
            <h3>Áreas Registradas</h3>
            <span>{Object.keys(docentesPorArea).length}</span>
          </div>

        </div>
        {/* Distribución por Áreas - Todas */}
        {Object.keys(docentesPorArea).length > 0 && (
          <div className="glass-card">
            <div className="card-header">
              <h2>Todas las Áreas Académicas</h2>
            </div>
            <div className="areas-grid">
              {Object.entries(docentesPorArea)
                .sort((a, b) => b[1] - a[1])
                .map(([area, cantidad]) => (
                  <div key={area} className="area-badge">
                    <span className="area-nombre">{area}</span>
                    <span className="area-cantidad">{cantidad}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* GRÁFICOS */}
        <div className="charts-container">
          
          {/* Gráfico de Dedicación */}
          <div className="glass-card">
            <div className="card-header">
              <h2>Distribución por Dedicación</h2>
            </div>
            <div className="chart-content">
              <div className="bar-chart">
                <div className="bar-item">
                  <div className="bar-label">
                    <span>Tiempo Completo</span>
                    <span className="bar-value">{totalTiempoCompleto}</span>
                  </div>
                  <div className="bar-wrapper">
                    <div 
                      className="bar bar-blue"
                      style={{ 
                        width: totalDocentes > 0 
                          ? `${(totalTiempoCompleto / totalDocentes) * 100}%` 
                          : '0%' 
                      }}
                    >
                      {totalDocentes > 0 && (
                        <span className="bar-percentage">
                          {((totalTiempoCompleto / totalDocentes) * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bar-item">
                  <div className="bar-label">
                    <span>Medio Tiempo</span>
                    <span className="bar-value">{totalMedioTiempo}</span>
                  </div>
                  <div className="bar-wrapper">
                    <div 
                      className="bar bar-purple"
                      style={{ 
                        width: totalDocentes > 0 
                          ? `${(totalMedioTiempo / totalDocentes) * 100}%` 
                          : '0%' 
                      }}
                    >
                      {totalDocentes > 0 && (
                        <span className="bar-percentage">
                          {((totalMedioTiempo / totalDocentes) * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bar-item">
                  <div className="bar-label">
                    <span>Cátedra</span>
                    <span className="bar-value">{totalCatedra}</span>
                  </div>
                  <div className="bar-wrapper">
                    <div 
                      className="bar bar-green"
                      style={{ 
                        width: totalDocentes > 0 
                          ? `${(totalCatedra / totalDocentes) * 100}%` 
                          : '0%' 
                      }}
                    >
                      {totalDocentes > 0 && (
                        <span className="bar-percentage">
                          {((totalCatedra / totalDocentes) * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico de Top Áreas */}
          {Object.keys(docentesPorArea).length > 0 && (
            <div className="glass-card">
              <div className="card-header">
                <h2>Top Áreas Académicas</h2>
              </div>
              <div className="chart-content">
                <div className="bar-chart">
                  {Object.entries(docentesPorArea)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([area, cantidad]) => (
                      <div key={area} className="bar-item">
                        <div className="bar-label">
                          <span>{area}</span>
                          <span className="bar-value">{cantidad}</span>
                        </div>
                        <div className="bar-wrapper">
                          <div 
                            className="bar bar-gradient"
                            style={{ 
                              width: totalDocentes > 0 
                                ? `${(cantidad / totalDocentes) * 100}%` 
                                : '0%' 
                            }}
                          >
                            <span className="bar-percentage">
                              {((cantidad / totalDocentes) * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* SEARCH */}

        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar docente por nombre, correo o área..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Tabla */}
        <div className="glass-card">
          <div className="card-header">
            <h2>Listado de Docentes</h2>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Título</th>
                  <th>Área</th>
                  <th>Dedicación</th>
                  <th>Experiencia</th>
                </tr>
              </thead>

              <tbody>
                {registros.length > 0 ? (
                  docentesFiltrados.map((docente) => {
                    const indexOriginal = registros.findIndex(d => d.id === docente.id);
                    return (
                    <tr key={docente.id || indexOriginal}>
                      <td>{docente.nombre}</td>
                      <td>{docente.correo}</td>
                      <td>{docente.telefono}</td>
                      <td>{docente.titulo}</td>
                      <td>{docente.area_academica}</td>
                      <td>{docente.dedicacion}</td>
                      <td>
                        {docente.anios_experiencia} años
                      </td>
                    </tr>
                  )})
                ) : registros.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">
                      No hay docentes registrados
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="7" className="empty">
                      No se encontraron resultados para "{busqueda}"
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}
      </main>

      {/* Toast Notifications */}
      <div className="toast-container">
        {notifications.map(notif => (
          <div key={notif.id} className={`toast toast-${notif.type}`}>
            <div className="toast-icon">
              {notif.type === 'success' && '✓'}
              {notif.type === 'error' && '✕'}
              {notif.type === 'info' && 'ℹ'}
            </div>
            <span className="toast-message">{notif.message}</span>
          </div>
        ))}
      </div>

      {/* Modal de Confirmación */}
      {showDeleteModal && docenteToDelete && (
        <div className="modal-overlay" onClick={cerrarModalEliminar}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon-warning">⚠</div>
              <h2>Confirmar Eliminación</h2>
            </div>
            
            <div className="modal-body">
              <p>¿Estás seguro de que deseas eliminar al docente?</p>
              <div className="docente-info">
                <strong>{docenteToDelete.docente.nombre}</strong>
                <span>{docenteToDelete.docente.correo}</span>
              </div>
              <p className="warning-text">Esta acción no se puede deshacer.</p>
            </div>

            <div className="modal-actions">
              <button className="modal-btn-cancel" onClick={cerrarModalEliminar}>
                Cancelar
              </button>
              <button className="modal-btn-delete" onClick={confirmarEliminacion}>
                Eliminar Docente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;