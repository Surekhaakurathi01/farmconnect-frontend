import axios from "axios";

const API_URL = "http://localhost:8080/api/auth";
const USERS_STORAGE_KEY = "farmconnect_users";

const DEMO_USERS = [
  {
    id: 101,
    name: "Ravi Kumar",
    email: "farmer.demo@farmconnect.com",
    password: "Farmer@123",
    role: "FARMER",
    profile: {
      location: "Coimbatore",
      farmSize: "5 Acres",
      cropTypes: "Rice, Tomato"
    }
  },
  {
    id: 102,
    name: "Dr. Priya Nair",
    email: "expert.demo@farmconnect.com",
    password: "Expert@123",
    role: "EXPERT",
    profile: {
      specialization: "Crop Disease Management",
      experienceYears: "8",
      qualification: "M.Sc Agriculture"
    }
  },
  {
    id: 103,
    name: "Admin User",
    email: "admin.demo@farmconnect.com",
    password: "Admin@123",
    role: "ADMIN",
    profile: {
      department: "Farm Operations"
    }
  },
  {
    id: 104,
    name: "Meera Public",
    email: "public.demo@farmconnect.com",
    password: "Public@123",
    role: "PUBLIC",
    profile: {
      interest: "Buy Fresh Crops"
    }
  }
];

export const DEMO_CREDENTIALS = DEMO_USERS.map((user) => ({
  name: user.name,
  email: user.email,
  password: user.password,
  role: user.role
}));

const getStoredUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const buildApiPayload = (user) => ({
  name: user.name,
  email: user.email,
  password: user.password,
  role: user.role
});

const ensureSeedUsers = () => {
  const existingUsers = getStoredUsers();
  const existingEmails = new Set(existingUsers.map((user) => normalizeEmail(user.email || "")));

  const missingDemoUsers = DEMO_USERS.filter(
    (user) => !existingEmails.has(normalizeEmail(user.email))
  );

  if (missingDemoUsers.length > 0) {
    saveUsers([...existingUsers, ...missingDemoUsers]);
  }
};

const findLocalUser = (credentials) => {
  const users = getStoredUsers();
  const email = normalizeEmail(credentials.email || "");

  return users.find((storedUser) => {
    const sameEmail = normalizeEmail(storedUser.email || "") === email;
    const samePassword = storedUser.password === credentials.password;
    const sameRole = credentials.role ? storedUser.role === credentials.role : true;
    return sameEmail && samePassword && sameRole;
  });
};

ensureSeedUsers();

export const registerUser = async (user) => {
  const apiPayload = buildApiPayload(user);

  try {
    return await axios.post(`${API_URL}/register`, apiPayload);
  } catch (error) {
    if (error.response) {
      throw error;
    }

    const users = getStoredUsers();
    const email = normalizeEmail(apiPayload.email);

    const exists = users.some((storedUser) => storedUser.email === email);
    if (exists) {
      throw new Error("User already exists. Please login.");
    }

    const newUser = {
      id: Date.now(),
      name: apiPayload.name.trim(),
      email,
      password: apiPayload.password,
      role: apiPayload.role || "FARMER",
      profile: user.profile || {}
    };

    users.push(newUser);
    saveUsers(users);

    return {
      data: {
        message: "Registered successfully",
        user: {
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
    };
  }
};

export const loginUser = async (credentials) => {
  try {
    return await axios.post(`${API_URL}/login`, credentials);
  } catch (error) {
    const localUser = findLocalUser(credentials);
    if (!localUser && error.response) {
      throw error;
    }

    if (!localUser) {
      throw new Error("Invalid credentials. Please check email, password and role.");
    }

    return {
      data: {
        name: localUser.name,
        email: localUser.email,
        role: localUser.role,
        profile: localUser.profile || {}
      },
    };
  }
};
