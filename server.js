// ---------------- IMPORTAR LIBRERÍAS ----------------
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// ---------------- CONEXIÓN A MYSQL ----------------
const conexion = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // tu contraseña de MySQL si tienes
  database: 'gimnasio'
});

conexion.connect(error => {
  if (error) {
    console.error('❌ Error al conectar con MySQL:', error);
  } else {
    console.log('✅ Conexión exitosa a MySQL');
  }
});

// ---------------- RUTA PRUEBA ----------------
app.get('/', (req, res) => {
  res.send('Servidor del gimnasio funcionando 💪');
});

// ---------------- LOGIN ----------------
app.post('/login', (req, res) => {
  const { usuario, contrasena } = req.body;
  const query = 'SELECT * FROM empleados WHERE usuario = ? AND contrasena = ?';

  conexion.query(query, [usuario, contrasena], (error, resultados) => {
    if (error) {
      console.error('❌ Error en /login:', error);
      return res.status(500).json({ success: false, message: 'Error en el servidor', error });
    }

    if (resultados.length > 0) {
      return res.json({ success: true });
    }

    res.json({ success: false, message: 'Usuario o contraseña incorrectos' });
  });
});

// ---------------- REGISTRAR MEMBRESÍA ----------------
app.post('/registrar-membresia', (req, res) => {
  const { nombre, apellido, fecha_inicio, fecha_vencimiento, turno, tipo_membresia, telefono } = req.body;

  const sql = `
    INSERT INTO membresias 
      (nombre, apellido, fecha_inicio, fecha_vencimiento, turno, tipo_membresia, telefono)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  conexion.query(
    sql,
    [nombre, apellido, fecha_inicio, fecha_vencimiento, turno, tipo_membresia, telefono],
    (err) => {
      if (err) {
        console.error('❌ Error al registrar membresía:', err);
        return res.status(500).json({ success: false, message: 'Error al registrar membresía', error: err });
      }
      res.json({ success: true, message: 'Membresía registrada correctamente' });
    }
  );
});

// ---------------- REGISTRAR COBRO DIARIO ----------------
app.post('/registrar-cobro-diario', (req, res) => {
  const { nombre, apellido, turno, fecha_pago, monto } = req.body;

  const sql = `
    INSERT INTO cobros_diarios 
      (nombre, apellido, turno, fecha_pago, monto)
    VALUES (?, ?, ?, ?, ?)
  `;

  conexion.query(
    sql,
    [nombre, apellido, turno, fecha_pago, monto],
    (err) => {
      if (err) {
        console.error('❌ Error al registrar cobro diario:', err);
        return res.status(500).json({ success: false, message: 'Error al registrar cobro diario', error: err });
      }
      res.json({ success: true, message: 'Cobro diario registrado correctamente' });
    }
  );
});

// ---------------- REGISTRO DIARIO - MOSTRAR TODOS LOS REGISTROS ----------------
app.get('/registro-diario', (req, res) => {
  const sqlMembresias = `
    SELECT nombre, apellido, turno, DATE(fecha_inicio) AS fecha_pago, tipo_membresia, 0 AS monto
    FROM membresias
    ORDER BY fecha_inicio DESC
  `;

  const sqlCobros = `
    SELECT nombre, apellido, turno, DATE(fecha_pago) AS fecha_pago, 'Cobro Diario' AS tipo_membresia, monto
    FROM cobros_diarios
    ORDER BY fecha_pago DESC
  `;

  conexion.query(sqlMembresias, (err, membs) => {
    if (err) {
      console.error('❌ Error al obtener membresías:', err);
      return res.status(500).json({ success: false, message: 'Error al obtener membresías', error: err });
    }

    conexion.query(sqlCobros, (err2, cobros) => {
      if (err2) {
        console.error('❌ Error al obtener cobros:', err2);
        return res.status(500).json({ success: false, message: 'Error al obtener cobros', error: err2 });
      }

      const registros = [...membs, ...cobros];
      const totalCobros = cobros.reduce(
        (acc, item) => acc + parseFloat(item.monto || 0),
        0
      );

      res.json({
        fecha: 'Todos los días',
        registros,
        total_cobros: totalCobros,
        total_membresias: membs.length,
        total_general: totalCobros
      });
    });
  });
});

// ---------------- REPORTE MENSUAL ----------------
app.get('/reporte-mensual', (req, res) => {
  const hoy = new Date();
  const mes = hoy.toISOString().slice(0, 7); // YYYY-MM

  const sqlCobros = `
    SELECT SUM(monto) AS total_cobros
    FROM cobros_diarios
    WHERE DATE_FORMAT(fecha_pago, '%Y-%m') = ?
  `;

  const sqlMembresias = `
    SELECT COUNT(*) AS total_membresias
    FROM membresias
    WHERE DATE_FORMAT(fecha_inicio, '%Y-%m') = ?
  `;

  conexion.query(sqlCobros, [mes], (err, cobros) => {
    if (err) {
      console.error('❌ Error al obtener cobros mensuales:', err);
      return res.status(500).json({ success: false, message: 'Error al obtener cobros mensuales', error: err });
    }

    conexion.query(sqlMembresias, [mes], (err2, membresias) => {
      if (err2) {
        console.error('❌ Error al obtener membresías mensuales:', err2);
        return res.status(500).json({ success: false, message: 'Error al obtener membresías mensuales', error: err2 });
      }

      const totalCobros = cobros[0]?.total_cobros || 0;
      const totalMembresias = membresias[0]?.total_membresias || 0;
      const totalGeneral = totalCobros + (totalMembresias * 200); // membresía = $200

      res.json({
        mes,
        total_cobros: totalCobros,
        total_membresias: totalMembresias,
        total_general: totalGeneral
      });
    });
  });
});

// ---------------- INICIAR SERVIDOR ----------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});



