
// import {
//   createContext,
//   useContext,
//   useState
// } from "react";

// import {
//   loginUser,
//   registerUser,
//   updateProfile as updateProfileApi
// } from "../services/api";

// const AuthContext = createContext(null);

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(() => {
//     try {
//       const savedUser = localStorage.getItem("eyeinsight_user");
//       return savedUser ? JSON.parse(savedUser) : null;
//     } catch {
//       return null;
//     }
//   });

//   // Save login and registration data
//   const saveAuth = (data) => {
//     const userData = {
//       id: data.user.id,
//       name: data.user.full_name,
//       full_name: data.user.full_name,
//       email: data.user.email,
//       role: data.user.role
//     };

//     localStorage.setItem(
//       "eyeinsight_user",
//       JSON.stringify(userData)
//     );

//     localStorage.setItem(
//       "eyeinsight_token",
//       data.access_token
//     );

//     setUser(userData);

//     return userData;
//   };

//   // Login
//   const login = async (email, password) => {
//     const data = await loginUser({
//       email,
//       password
//     });

//     return saveAuth(data);
//   };

//   // Register
//   const register = async (name, email, password) => {
//     const data = await registerUser({
//       full_name: name,
//       email,
//       password
//     });

//     return saveAuth(data);
//   };

//   // Update Profile
//   const updateUserProfile = async (profileData) => {
//     const data = await updateProfileApi(profileData);

//     const updatedUser = {
//       ...user,
//       id: data.id,
//       name: data.full_name,
//       full_name: data.full_name,
//       email: data.email,
//       role: data.role
//     };

//     localStorage.setItem(
//       "eyeinsight_user",
//       JSON.stringify(updatedUser)
//     );

//     setUser(updatedUser);

//     return updatedUser;
//   };

//   // Logout
//   const logout = () => {
//     localStorage.removeItem("eyeinsight_user");
//     localStorage.removeItem("eyeinsight_token");

//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         login,
//         register,
//         logout,
//         updateUserProfile
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   return useContext(AuthContext);
// }




import {
  createContext,
  useContext,
  useState
} from "react";

import {
  loginUser,
  registerUser,
  updateProfile as updateProfileApi
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("eyeinsight_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Save authentication data only after verification
  const saveAuth = (data) => {
    const userData = {
      id: data.user.id,
      name: data.user.full_name,
      full_name: data.user.full_name,
      email: data.user.email,
      role: data.user.role
    };

    localStorage.setItem(
      "eyeinsight_user",
      JSON.stringify(userData)
    );

    localStorage.setItem(
      "eyeinsight_token",
      data.access_token
    );

    setUser(userData);

    return userData;
  };

  // Login with role verification
  const login = async (email, password, selectedRole) => {

    // Clear any previous session before a new login attempt
    localStorage.removeItem("eyeinsight_user");
    localStorage.removeItem("eyeinsight_token");
    setUser(null);

    const data = await loginUser({
      email,
      password
    });

    const actualRole = data.user.role;

    // Verify selected login type
    if (selectedRole && actualRole !== selectedRole) {
      throw new Error(
        `Please select the correct login type for this account.`
      );
    }

    return saveAuth(data);
  };

  // Register
  const register = async (name, email, password) => {
    const data = await registerUser({
      full_name: name,
      email,
      password
    });

    return saveAuth(data);
  };

  // Update Profile
  const updateUserProfile = async (profileData) => {

    const data = await updateProfileApi(profileData);

    const updatedUser = {
      ...user,
      id: data.id,
      name: data.full_name,
      full_name: data.full_name,
      email: data.email,
      role: data.role
    };

    localStorage.setItem(
      "eyeinsight_user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);

    return updatedUser;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("eyeinsight_user");
    localStorage.removeItem("eyeinsight_token");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
