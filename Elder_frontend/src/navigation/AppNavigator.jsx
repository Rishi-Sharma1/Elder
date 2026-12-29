import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext, useEffect, useState, useCallback } from "react";
import { ActivityIndicator, View, Alert } from "react-native";

import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import useResponsive from "../hooks/useResponsive";
import api from "../api";
import { displayFontFamily } from "../theme/kineticTokens";

import ElderSidebar, { ElderMobileBottomBar } from "../components/ElderSidebar";
import VolunteerSidebar, { VolunteerMobileBottomBar } from "../components/VolunteerSidebar";
import NGOSidebar, { NGOMobileBottomBar } from "../components/NGOSidebar";
import AdminSidebar, { MobileBottomBar as AdminMobileBottomBar } from "../components/AdminSidebar";

import HomeScreen from "../screens/HomeScreen";
import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";

import ElderDashboard from "../screens/ElderDashboard";
import CompanionScreen from "../screens/CompanionScreen";
import VolunteerDashboard from "../screens/VolunteerDashboard";
import NGODashboard from "../screens/NGODashboard";
import AdminDashboard from "../screens/AdminDashboard";

import CreateRequest from "../screens/CreateRequest";
import MyRequests from "../screens/MyRequests";
import AvailableRequests from "../screens/AvailiableRequests";
import MyTasks from "../screens/MyTasks";

import NGOStats from "../screens/NGOStats";
import NGORequests from "../screens/NGORequests";
import AssignVolunteer from "../screens/AssignVolunteer";
import NGOVolunteers from "../screens/NGOVolunteers";
import ManageUsers from "../screens/ManageUsers";
import AdminUserManagement from "../screens/AdminUserManagement";
import AdminNGOApprovals from "../screens/AdminNGOApprovals";
import AdminActivityMonitoring from "../screens/AdminActivityMonitoring";
import AdminFlaggedReports from "../screens/AdminFlaggedReports";
import { AccessibilityButton } from "../components/AccessibilityControls";
import MyProfile from "../screens/MyProfile";
import DeliveryOrderScreen from "../screens/DeliveryOrderScreen";
import DeliveryTrackingScreen from "../screens/DeliveryTrackingScreen";
import DeliveryHistoryScreen from "../screens/DeliveryHistoryScreen";
import VolunteerActiveDelivery from "../screens/VolunteerActiveDelivery";
import NGOsScreen from "../screens/NGOsScreen";
import EventsScreen from "../screens/EventsScreen";
import CommunityFeedScreen from "../screens/CommunityFeedScreen";
import GroupDetailScreen from "../screens/GroupDetailScreen";
import MyNGOsScreen from "../screens/MyNGOsScreen";
import NGODetailScreen from "../screens/NGODetailScreen";

const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

// Screens where the persistent sidebar & mobile bottom bar should be hidden
const HIDDEN_SIDEBAR_ROUTES = new Set(["Home", "Login", "Signup"]);

// URL-based linking so browser address bar, bookmarks, and refresh work cleanly on web
const linking = {
  prefixes: ["elderconnect://", "https://elder-connect-kkme.onrender.com"],
  config: {
    screens: {
      Home: "",
      Login: "login",
      Signup: "signup",
      ElderDashboard: "elder",
      CreateRequest: "requests/new",
      MyRequests: "requests",
      DeliveryOrderScreen: "delivery/new",
      DeliveryTrackingScreen: "delivery/track",
      DeliveryHistoryScreen: "deliveries",
      CompanionScreen: "companion",
      VolunteerDashboard: "volunteer",
      AvailableRequests: "volunteer/requests",
      MyTasks: "volunteer/tasks",
      VolunteerActiveDelivery: "volunteer/delivery",
      NGODashboard: "ngo",
      NGOStats: "ngo/stats",
      NGORequests: "ngo/requests",
      AssignVolunteer: "ngo/assign",
      NGOVolunteers: "ngo/volunteers",
      AdminDashboard: "admin",
      ManageUsers: "admin/manage-users",
      AdminUserManagement: "admin/users",
      AdminNGOApprovals: "admin/ngo-approvals",
      AdminActivityMonitoring: "admin/activity",
      AdminFlaggedReports: "admin/verifications",
      NGOsScreen: "ngos",
      MyNGOsScreen: "my-ngos",
      NGODetailScreen: "ngo-detail",
      EventsScreen: "events",
      CommunityScreen: "community",
      GroupDetailScreen: "community/group",
      MyProfile: "profile",
    },
  },
};

function getDefaultRouteForRole(role) {
  if (role === "elder") return "ElderDashboard";
  if (role === "volunteer") return "VolunteerDashboard";
  if (role === "ngo") return "NGODashboard";
  if (role === "admin") return "AdminDashboard";
  return "Home";
}

export default function AppNavigator() {
  const { user, loading } = useContext(AuthContext);
  const { colors } = useAccessibility();
  const responsive = useResponsive();

  const [currentRoute, setCurrentRoute] = useState(
    user ? getDefaultRouteForRole(user.role) : "Home"
  );
  const [activeDelivery, setActiveDelivery] = useState(null);

  const syncCurrentRoute = useCallback(() => {
    if (navigationRef.isReady()) {
      const name = navigationRef.getCurrentRoute()?.name;
      if (name) setCurrentRoute(name);
    }
  }, []);

  // Reset active route state when auth status changes
  useEffect(() => {
    setCurrentRoute(user ? getDefaultRouteForRole(user.role) : "Home");
  }, [user]);

  // Keep VolunteerSidebar's "Active Delivery" shortcut synced on delivery-relevant screens only
  useEffect(() => {
    if (!user || user.role !== "volunteer") {
      setActiveDelivery(null);
      return;
    }
    const deliveryRoutes = new Set([
      "VolunteerDashboard",
      "AvailableRequests",
      "MyTasks",
      "VolunteerActiveDelivery",
    ]);
    if (!deliveryRoutes.has(currentRoute)) return;

    let cancelled = false;
    api
      .get("/delivery/active")
      .then((res) => {
        if (!cancelled) setActiveDelivery(res.data || null);
      })
      .catch(() => {
        if (!cancelled) setActiveDelivery(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user?._id, user?.role, currentRoute]);

  useEffect(() => {
    if (user && !user.profileCompleted) {
      Alert.alert(
        "Incomplete Profile",
        "Please complete your profile information.",
        [{ text: "Later" }, { text: "Go to Profile" }]
      );
    }
  }, [user]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const showSidebarShell = Boolean(user) && !HIDDEN_SIDEBAR_ROUTES.has(currentRoute);

  const renderRoleSidebar = () => {
    if (!showSidebarShell) return null;
    if (user.role === "elder") {
      return <ElderSidebar navigation={navigationRef} activeKey={currentRoute} />;
    }
    if (user.role === "volunteer") {
      return (
        <VolunteerSidebar
          navigation={navigationRef}
          activeKey={currentRoute}
          activeDelivery={activeDelivery}
        />
      );
    }
    if (user.role === "ngo") {
      return <NGOSidebar navigation={navigationRef} activeKey={currentRoute} />;
    }
    return <AdminSidebar navigation={navigationRef} activeKey={currentRoute} />;
  };

  const renderRoleBottomBar = () => {
    if (!showSidebarShell) return null;
    if (user.role === "elder") {
      return <ElderMobileBottomBar navigation={navigationRef} activeKey={currentRoute} />;
    }
    if (user.role === "volunteer") {
      return (
        <VolunteerMobileBottomBar
          navigation={navigationRef}
          activeKey={currentRoute}
          activeDelivery={activeDelivery}
        />
      );
    }
    if (user.role === "ngo") {
      return <NGOMobileBottomBar navigation={navigationRef} activeKey={currentRoute} />;
    }
    return <AdminMobileBottomBar navigation={navigationRef} activeKey={currentRoute} />;
  };

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.foreground,
      border: colors.borderVariant,
      primary: colors.accent,
    },
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      theme={navTheme}
      onReady={syncCurrentRoute}
      onStateChange={syncCurrentRoute}
    >
      <View
        style={{
          flex: 1,
          flexDirection: responsive.showSidebar ? "row" : "column",
          backgroundColor: colors.background,
        }}
      >
        {/* Persistent Role Side Panel (desktop/tablet, hidden on MyProfile & logged-out screens) */}
        {renderRoleSidebar()}

        {/* Main Screen Stack */}
        <View style={{ flex: 1 }}>
          <Stack.Navigator
            screenOptions={{
              headerShown: !user,
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.accent,
              headerTitleStyle: {
                color: colors.foreground,
                fontFamily: displayFontFamily,
                fontWeight: "700",
                fontSize: 18,
              },
              headerShadowVisible: true,
              headerRight: () =>
                !user ? <AccessibilityButton style={{ marginRight: 10 }} /> : null,
            }}
          >
            {!user ? (
              <>
                <Stack.Screen
                  name="Home"
                  component={HomeScreen}
                  options={{ headerShown: false, title: "ElderConnect" }}
                />
                <Stack.Screen
                  name="Login"
                  component={LoginScreen}
                  options={{ title: "Log In" }}
                />
                <Stack.Screen
                  name="Signup"
                  component={SignupScreen}
                  options={{ title: "Create Account" }}
                />
              </>
            ) : user.role === "elder" ? (
              <>
                <Stack.Screen
                  name="ElderDashboard"
                  component={ElderDashboard}
                  options={{ title: "Elder Dashboard" }}
                />
                <Stack.Screen
                  name="CreateRequest"
                  component={CreateRequest}
                  options={{ title: "Create Request" }}
                />
                <Stack.Screen
                  name="MyRequests"
                  component={MyRequests}
                  options={{ title: "My Requests" }}
                />
                <Stack.Screen
                  name="DeliveryOrderScreen"
                  component={DeliveryOrderScreen}
                  options={{ title: "New Delivery" }}
                />
                <Stack.Screen
                  name="DeliveryTrackingScreen"
                  component={DeliveryTrackingScreen}
                  options={{ title: "Track Delivery" }}
                />
                <Stack.Screen
                  name="DeliveryHistoryScreen"
                  component={DeliveryHistoryScreen}
                  options={{ title: "My Deliveries" }}
                />
                <Stack.Screen
                  name="CompanionScreen"
                  component={CompanionScreen}
                  options={{ title: "AI Companion" }}
                />
                <Stack.Screen
                  name="NGOsScreen"
                  component={NGOsScreen}
                  options={{ title: "Partner NGOs" }}
                />
                <Stack.Screen
                  name="MyNGOsScreen"
                  component={MyNGOsScreen}
                  options={{ title: "My NGOs" }}
                />
                <Stack.Screen
                  name="EventsScreen"
                  component={EventsScreen}
                  options={{ title: "Community Events" }}
                />
                <Stack.Screen
                  name="CommunityScreen"
                  component={CommunityFeedScreen}
                  options={{ title: "Community" }}
                />
                <Stack.Screen
                  name="GroupDetailScreen"
                  component={GroupDetailScreen}
                  options={{ title: "Group" }}
                />
              </>
            ) : user.role === "volunteer" ? (
              <>
                <Stack.Screen
                  name="VolunteerDashboard"
                  component={VolunteerDashboard}
                  options={{ title: "Volunteer Dashboard" }}
                />
                <Stack.Screen
                  name="AvailableRequests"
                  component={AvailableRequests}
                  options={{ title: "Available Requests" }}
                />
                <Stack.Screen
                  name="MyTasks"
                  component={MyTasks}
                  options={{ title: "My Tasks" }}
                />
                <Stack.Screen
                  name="VolunteerActiveDelivery"
                  component={VolunteerActiveDelivery}
                  options={{ title: "Active Delivery" }}
                />
                <Stack.Screen
                  name="CommunityScreen"
                  component={CommunityFeedScreen}
                  options={{ title: "Community" }}
                />
                <Stack.Screen
                  name="GroupDetailScreen"
                  component={GroupDetailScreen}
                  options={{ title: "Group" }}
                />
                <Stack.Screen
                  name="NGOsScreen"
                  component={NGOsScreen}
                  options={{ title: "Partner NGOs" }}
                />
                <Stack.Screen
                  name="MyNGOsScreen"
                  component={MyNGOsScreen}
                  options={{ title: "My NGOs" }}
                />
                <Stack.Screen
                  name="EventsScreen"
                  component={EventsScreen}
                  options={{ title: "Community Events" }}
                />
              </>
            ) : user.role === "ngo" ? (
              <>
                <Stack.Screen
                  name="NGODashboard"
                  component={NGODashboard}
                  options={{ title: "NGO Dashboard" }}
                />
                <Stack.Screen
                  name="NGOStats"
                  component={NGOStats}
                  options={{ title: "Statistics" }}
                />
                <Stack.Screen
                  name="NGORequests"
                  component={NGORequests}
                  options={{ title: "Requests" }}
                />
                <Stack.Screen
                  name="AssignVolunteer"
                  component={AssignVolunteer}
                  options={{ title: "Assign Volunteer" }}
                />
                <Stack.Screen
                  name="NGOVolunteers"
                  component={NGOVolunteers}
                  options={{ title: "Volunteers" }}
                />
                <Stack.Screen
                  name="EventsScreen"
                  component={EventsScreen}
                  options={{ title: "Community Events" }}
                />
                <Stack.Screen
                  name="CommunityScreen"
                  component={CommunityFeedScreen}
                  options={{ title: "Community" }}
                />
                <Stack.Screen
                  name="GroupDetailScreen"
                  component={GroupDetailScreen}
                  options={{ title: "Group" }}
                />
              </>
            ) : (
              <>
                <Stack.Screen
                  name="AdminDashboard"
                  component={AdminDashboard}
                  options={{ title: "Admin Dashboard" }}
                />
                <Stack.Screen
                  name="ManageUsers"
                  component={ManageUsers}
                  options={{ title: "Manage Users" }}
                />
                <Stack.Screen
                  name="AdminUserManagement"
                  component={AdminUserManagement}
                  options={{ title: "User Management" }}
                />
                <Stack.Screen
                  name="AdminNGOApprovals"
                  component={AdminNGOApprovals}
                  options={{ title: "NGO Approvals" }}
                />
                <Stack.Screen
                  name="AdminActivityMonitoring"
                  component={AdminActivityMonitoring}
                  options={{ title: "Activity Monitoring" }}
                />
                <Stack.Screen
                  name="AdminFlaggedReports"
                  component={AdminFlaggedReports}
                  options={{ title: "Pending Verifications" }}
                />
              </>
            )}
            <Stack.Screen
              name="MyProfile"
              component={MyProfile}
              options={{ title: "My Profile" }}
            />
            <Stack.Screen
              name="NGODetailScreen"
              component={NGODetailScreen}
              options={{ title: "NGO Details" }}
            />
          </Stack.Navigator>
        </View>

        {/* Persistent Role Mobile Bottom Bar (mobile only, hidden on MyProfile & logged-out screens) */}
        {renderRoleBottomBar()}
      </View>
    </NavigationContainer>
  );
}
