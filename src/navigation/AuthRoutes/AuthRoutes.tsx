import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import Login from "../../screens/AuthScreens/Login";
import Signup from "../../screens/AuthScreens/Signup";
import { AuthStackParamList } from "./AuthRoutes.types";


const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Signup" component={Signup} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
