const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const SECRET_KEY = "mysecretkey123";
const usersFile = path.join(__dirname, "../data/users.json");

const readUsers = () => {
  try {
    return JSON.parse(fs.readFileSync(usersFile, "utf8"));
  } catch {
    return [];
  }
};

const writeUsers = (users) =>
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

// 🔹 LOGIN
exports.login = async (email, password) => {
  const users = readUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return null;

  if (user.status === "pending") {
    throw new Error("Your account is awaiting admin validation.");
  }
  if (user.status === "rejected") {
    throw new Error("Your account was rejected by admin.");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    SECRET_KEY,
    { expiresIn: "2h" }
  );

  return { user, token };
};

// 🔹 SIGNUP
exports.signup = async (data, file) => {
  const users = readUsers();

  if (users.some((u) => u.email === data.email)) {
    throw new Error("Email already exists");
  }

  const nextId = (users.reduce((m, u) => Math.max(m, u.id || 0), 0) || 0) + 1;
  let status = "active";
  let certificatePath = null;

  if (["owner", "driver"].includes(data.role)) {
    status = "pending";
    certificatePath = file ? file.path : null;
  }

  const newUser = {
    id: nextId,
    username: data.username,
    password: data.password,
    name: data.name,
    email: data.email,
    role: data.role,
    phone: data.phone || "",
    certificateFile: certificatePath,
    status,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);

  return { user: newUser };
};

// 🔹 ADMIN FUNCTIONS
exports.getPendingUsers = () => {
  const users = readUsers();
  return users.filter((u) => u.status === "pending");
};

exports.approveUser = (id) => {
  const users = readUsers();
  const user = users.find((u) => u.id == id);
  if (!user) return null;
  user.status = "active";
  user.validatedAt = new Date().toISOString();
  writeUsers(users);
  return user;
};

exports.rejectUser = (id) => {
  const users = readUsers();
  const user = users.find((u) => u.id == id);
  if (!user) return null;
  user.status = "rejected";
  writeUsers(users);
  return user;
};
