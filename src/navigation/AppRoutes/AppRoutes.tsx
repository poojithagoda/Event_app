import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import EventListScreen from "../../screens/AppScreens/EventListScreen";
import EventDetailScreen from "../../screens/AppScreens/EventDetailScreen";
import ProfileScreen from "../../screens/AppScreens/ProfileScreen";
import { AppStackParamList } from "./AppRoutes.types";


const Stack = createStackNavigator<AppStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EventList" component={EventListScreen} />
      <Stack.Screen name="EventDetail" component={EventDetailScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
