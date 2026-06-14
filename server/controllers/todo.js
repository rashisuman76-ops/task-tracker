// controllers/todoController.js
const User = require("../models/user");

// todo controller
const addTodo = async (req, res) => {
  try {
      const { email, todo } = req.body;

      // Assuming you're finding the user by email to add a new todo to their list
      let user = await User.findOne({ email });
      if (!user) {
          // If user doesn't exist, handle it appropriately
          return res.status(404).json({ error: "User not found" });
      }

      // Initialize `todos` as an array if it doesn't already exist on the user document
      if (!Array.isArray(user.todos)) {
          user.todos = [];
      }

      // Add the new todo item to the `todos` array
      user.todos.push(todo);

      // Save the updated user document
      await user.save();

      res.status(200).json({ message: "Todo added successfully", todos: user.todos });
  } catch (error) {
      console.error("Error adding todos:", error);
      res.status(500).json({ error: "Internal Server Error" });
  }
};


// Controller to update a todo for a user
const updateTodo = async (req, res) => {
  try {
    const { email, todos } = req.body;
    console.log(todos);
    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (todos.length > 0) {
      user.todos = todos;
      await user.save();
      res.status(200).json({ message: "Todos updated successfully" });
    } else {
      res.status(400).json({ message: "New todos array is empty" });
    }
  } catch (error) {
    console.error("Error updating todos:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const getAllTodos = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const todos = user.todos;

    res.status(200).json({ todos });
  } catch (error) {
    console.error("Error getting todos:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { addTodo, updateTodo, getAllTodos };
