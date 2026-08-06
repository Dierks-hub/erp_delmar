const { ClientesModel } = require('../models/clientes.model')
const { ClienteZod } = require('../forms/clientes.forms')

class ClientesController {
  static async getAllClientes(req, res) {
    try {
      const clientes = await ClientesModel.findAll()
      res.json(clientes)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener los clientes' })
    }
  }

  static async getClienteById(req, res) {
    try {
      const cliente = await ClientesModel.findById(req.params.id)
      if (!cliente) {
        return res.status(404).json({ message: 'Cliente no encontrado' })
      }
      res.json(cliente)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener el cliente' })
    }
  }

  static async createCliente(req, res) {
    const parsed = ClienteZod.insertCliente(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const cliente = await ClientesModel.create(parsed.data)
      res.status(201).json(cliente)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un cliente con ese RUT o email' })
      }
      res.status(500).json({ message: 'Error al crear el cliente' })
    }
  }

  static async updateCliente(req, res) {
    const parsed = ClienteZod.updateCliente({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const cliente = await ClientesModel.update(id, data)
      if (!cliente) {
        return res.status(404).json({ message: 'Cliente no encontrado' })
      }
      res.json(cliente)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un cliente con ese RUT o email' })
      }
      res.status(500).json({ message: 'Error al actualizar el cliente' })
    }
  }

  static async deleteCliente(req, res) {
    try {
      const cliente = await ClientesModel.remove(req.params.id)
      if (!cliente) {
        return res.status(404).json({ message: 'Cliente no encontrado' })
      }
      res.status(204).send()
    } catch (e) {
      res.status(500).json({ message: 'Error al eliminar el cliente' })
    }
  }
}

module.exports = { ClientesController }
