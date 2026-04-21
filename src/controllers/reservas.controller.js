const pool = require("../config/db");

// 🔹 Crear reserva
const crearReserva = async (req, res) => {
  try {
    const { espacio_id, fecha, hora_inicio, hora_fin, motivo } = req.body;

    // 🔴 VALIDACIÓN: evitar solapamiento
    const existe = await pool.query(
      `
      SELECT * FROM reservas
      WHERE espacio_id = $1
      AND fecha = $2
      AND (
        hora_inicio < $4 AND
        hora_fin > $3
      )
      `,
      [espacio_id, fecha, hora_inicio, hora_fin],
    );

    if (existe.rows.length > 0) {
      return res.status(400).json({
        error: "El horario ya está ocupado",
      });
    }

    // ✅ Insertar reserva
    const nueva = await pool.query(
      `
      INSERT INTO reservas (espacio_id, fecha, hora_inicio, hora_fin)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [espacio_id, fecha, hora_inicio, hora_fin],
    );

    res.json(nueva.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear reserva" });
  }
};

// 🔹 Listar reservas
const listarReservas = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM reservas");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error al listar reservas" });
  }
};

module.exports = {
  crearReserva,
  listarReservas,
};
