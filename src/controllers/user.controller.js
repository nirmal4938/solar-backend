import { userService } from "../services/user.service.js";

export class UserController {
  async getAll(req, res) {
    try {
      const users = await userService.getAllUsers(req.user);
      res.json({ success: true, data: users });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  async getById(req, res) {
    try {
      const user = await userService.getUserById(req.params.id, req.user);
      res.json({ success: true, data: user });
    } catch (err) {
      res.status(404).json({ success: false, message: err.message });
    }
  }

  async createUser(req, res) {
    try {
      const user = await userService.createUser(req.body, req.user);
      res.status(201).json({ success: true, data: user });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  async updateUser(req, res) {
    try {
      const user = await userService.updateUser(req.params.id, req.body, req.user);
      res.json({ success: true, data: user });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  async deleteUser(req, res) {
    try {
      await userService.deleteUser(req.params.id, req.user);
      res.json({ success: true, message: "User deleted successfully" });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

//   async getUserAudit(req, res) {
//     try {
//       const logs = await userService.getUserAudit(req.params.id, req.user);
//       res.json({ success: true, data: logs });
//     } catch (err) {
//       res.status(400).json({ success: false, message: err.message });
//     }
//   }
}

export const userController = new UserController();