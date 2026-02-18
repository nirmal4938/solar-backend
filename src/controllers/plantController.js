import Plant from "../models/Plant.js";

export const plantController = {
  async getAll(req, res) {
    const plants = await Plant.find();
    res.json({ success: true, data: plants });
  },

  async getById(req, res) {
    const plant = await Plant.findById(req.params.id);
    res.json({ success: true, data: plant });
  },

  async create(req, res) {
    const plant = await Plant.create(req.body);
    res.status(201).json({ success: true, data: plant });
  }
};