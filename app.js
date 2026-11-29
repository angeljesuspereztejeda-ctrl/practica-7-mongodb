require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const Producto = require('./models/Producto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conexión exitosa a MongoDB (Base de datos: tienda)'))
    .catch((error) => console.error('Error al conectar con MongoDB:', error.message));

// 1. GET /productos -> Listar todos los productos
app.get('/productos', async (req, res) => {
    try {
        const productos = await Producto.find().sort({ creadoEn: -1 });
        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error interno al obtener los productos' });
    }
});

// 2. GET /productos/:id -> Obtener un producto por su _id
app.get('/productos/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.status(200).json(producto);
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' });
    }
});

// 3. POST /productos -> Crear un nuevo producto
app.post('/productos', async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body;
        const nuevoProducto = await Producto.create({
            nombre,
            descripcion,
            precio
        });
        res.status(201).json(nuevoProducto);
    } catch (error) {
        res.status(400).json({
            mensaje: 'Error de validación: verifica que nombre, descripcion y precio (no negativo) sean válidos',
            detalles: error.message
        });
    }
});

// 4. PUT /productos/:id -> Actualizar un producto existente
app.put('/productos/:id', async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body;

        if (nombre === undefined || descripcion === undefined || precio === undefined) {
            return res.status(400).json({
                mensaje: 'Faltan campos obligatorios: nombre, descripcion y precio son requeridos'
            });
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        );

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json(productoActualizado);
    } catch (error) {
        res.status(400).json({
            mensaje: 'Id no válido o datos de actualización incorrectos',
            detalles: error.message
        });
    }
});

// 5. DELETE /productos/:id -> Eliminar un producto
app.delete('/productos/:id', async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id);

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json({
            mensaje: 'Producto eliminado correctamente',
            producto: productoEliminado
        });
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
