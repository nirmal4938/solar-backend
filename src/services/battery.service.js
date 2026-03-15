// src/services/battery.service.js
import { BatteryRepository } from "../repositories/battery.repository.js";
import { PlantRepository } from "../repositories/plant.repository.js";
import UserPlantAccess from "../models/UserPlantAccess.js";
// import { auditService } from "./audit.service.js";

const batteryRepository = new BatteryRepository()
const plantRepository = new PlantRepository()

export const batteryService = {

  async getAllowedPlantIds(user) {
    if (user.is_super_admin) return [];

    const access = await UserPlantAccess.find({
      user_id: user.id
    }).lean();

    return access.map(a => a.plant_id);
  },

async getAll(user, plantId = null) {
  return batteryRepository.findAllByOrganization(user.organizationId, plantId);
},

  async getByPlant(user, plantId) {
    return batteryRepository.findByPlant(plantId);
  },

async getById(user, id) {
  try {
    if (!id) throw new Error("Battery ID is required");
    console.log("bid", id)
    const batteryDetails = await batteryRepository.findByIdWithDetails(id);

    if (!batteryDetails) {
      throw new Error("Battery not found");
    }

    // Optional: RBAC check based on user roles
    // if (!userHasAccess(user, batteryDetails)) throw new Error("Access denied");

    return batteryDetails;
  } catch (err) {
    console.error(`BatteryService.getById failed for id=${id}`, err);
    throw err; // propagate to controller
  }
},

async create(user, payload) {

    const { plant_id } = payload;

    if (!plant_id) {
      throw new Error("plant_id is required");
    }

    // Validate plant belongs to organization
    const plant = await plantRepository.findById(plant_id);

    if (!plant || plant.is_deleted) {
      throw new Error("Plant not found");
    }

    if (plant.organization_id.toString() !== user.organization_id) {
      throw new Error("Unauthorized plant access");
    }

    const battery = await batteryRepository.create({
      ...payload,
      soc_percent: payload.soc_percent || 0,
      health_pct: payload.health_pct || 100,
      status: payload.status || "IDLE"
    });


    return battery;
  },


  /* =====================================================
     UPDATE BATTERY
  ===================================================== */
  async update(user, id, payload) {

    const battery = await batteryRepository.findById(id);

    if (!battery) {
      throw new Error("Battery not found");
    }

    const plant = await plantRepository.findById(battery.plant_id, user.organizationId);
    if (!plant || plant.organization_id.toString() !== user.organizationId) {
      throw new Error("Unauthorized battery access");
    }

    const updated = await batteryRepository.update(id, payload);

    return updated;
  },

  async softDelete(user, id) {
    const deleted = await batteryRepository.softDelete(id);

    // await auditService.log({
    //   organization_id: user.organization_id,
    //   user_id: user.id,
    //   action: "BATTERY_DELETE",
    //   resource: "BATTERY",
    //   resource_id: id
    // });

    return deleted;
  }
};