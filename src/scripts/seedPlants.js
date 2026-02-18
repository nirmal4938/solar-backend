import dotenv from "dotenv";
import {connectDB} from "../config/db.js";
import Plant from "../models/Plant.js";
import Inverter from "../models/Inverter.js";
import { logger } from "../utils/logger.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  await Plant.deleteMany();
  await Inverter.deleteMany();

  const plant = await Plant.create({
    name: "Demo Solar Plant",
    capacity_kw: 500,
    location: "Bihar, India",
    latitude: 25.5941,
    longitude: 85.1376
  });

  await Inverter.insertMany([
    {
      plant_id: plant._id,
      name: "INV-1",
      capacity_kw: 250,
      status: "ON"
    },
    {
      plant_id: plant._id,
      name: "INV-2",
      capacity_kw: 250,
      status: "ON"
    }
  ]);

  logger.info("Seed data inserted");
  process.exit();
};

seed();