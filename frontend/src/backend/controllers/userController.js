
import User from "../models/User.js";

// =================================
// GET ALL USERS
// =================================

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users fetched successfully",
      total: users.length,
      users
    });

  } catch (error) {
    console.error("Get Users Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch users"
    });
  }
};


// =================================
// SEARCH USERS
// =================================

export const searchUsers = async (req, res) => {
  try {
    const { keyword } = req.query;

    if (!keyword || !keyword.trim()) {
      return res.status(400).json({
        message: "Please enter a search keyword"
      });
    }

    const users = await User.find({
      $or: [
        {
          name: {
            $regex: keyword.trim(),
            $options: "i"
          }
        },
        {
          email: {
            $regex: keyword.trim(),
            $options: "i"
          }
        }
      ]
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Search completed successfully",
      total: users.length,
      users
    });

  } catch (error) {
    console.error("Search Users Error:", error.message);

    return res.status(500).json({
      message: "Unable to search users"
    });
  }
};


// =================================
// UPDATE USER ROLE
// =================================

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const { id } = req.params;

    // Validate role
    if (!["customer", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid user role"
      });
    }

    // Find user
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Prevent changing own role
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        message: "You cannot change your own role"
      });
    }

    // Update role
    user.role = role;
    await user.save();

    return res.status(200).json({
      message: "User role updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Update Role Error:", error.message);

    return res.status(500).json({
      message: "Unable to update user role"
    });
  }
};


// =================================
// DELETE USER
// =================================

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Prevent deleting own account
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        message: "You cannot delete your own account"
      });
    }

    // Delete user
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {
    console.error("Delete User Error:", error.message);

    return res.status(500).json({
      message: "Unable to delete user"
    });
  }
};
