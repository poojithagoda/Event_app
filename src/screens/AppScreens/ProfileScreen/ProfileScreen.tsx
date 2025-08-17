import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  RefreshControl
} from "react-native";
import { firestore, auth } from "../../../firebase/config";

const { width, height } = Dimensions.get('window');

const ProfileScreen: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user , setUser] = useState<any>({});
  const [isDeregistering, setIsDeregistering] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const fetchEvents = async (retries = 3) => {
  const currentUser = auth().currentUser;
  if (!currentUser) {
    setIsLoading(false);
    return;
  }

  // Set user details
  setUser({
    email: currentUser.email,
    displayName: currentUser.displayName,
    photoURL: currentUser.photoURL,
    phoneNumber: currentUser.phoneNumber,
    emailVerified: currentUser.emailVerified,
  });

  try {
    setIsLoading(true);

    // Listen to registeredEvents collection with cache + real-time updates
    const unsubscribe = firestore()
      .collection("users")
      .doc(currentUser.uid)
      .collection("registeredEvents")
      .onSnapshot(
        snapshot => {
          const data = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .reverse(); // reverse here
          setEvents(data);
          setIsLoading(false);
        },
        error => {
          console.error("Error fetching events:", error);

          if (retries > 0) {
            console.log(`Retrying fetchEvents... attempts left: ${retries}`);
            setTimeout(() => fetchEvents(retries - 1), 1000);
          } else {
            setIsLoading(false);
          }
        }
      );

    // Cleanup listener when component unmounts
    return () => unsubscribe();
  } catch (error) {
    console.error("Unexpected error in fetchEvents:", error);
    setIsLoading(false);
  }
};

const handleDeregister = async (eventId: string) => {
  const currentUser = auth().currentUser;
  if (!currentUser) return;

  setIsDeregistering(true);

  try {
    await firestore()
      .collection("users")
      .doc(currentUser.uid)
      .collection("registeredEvents")
      .doc(String(eventId)) 
      .delete();

    console.log("Event deregistered successfully!");
  } catch (error) {
    console.error("Error deregistering event:", error);
  } finally {
    setIsDeregistering(false);
  }
};



  const onRefresh = async () => {
    setRefreshing(true);
    await fetchEvents();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    try {
      await auth().signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Separate EventItem component to fix hooks issue
  const EventItem: React.FC<{ item: any; index: number }> = ({ item, index }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    }, [index]);

    return (
      <Animated.View
        style={[
          styles.eventCardContainer,
          {
            opacity: animatedValue,
            transform: [
              {
                translateY: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <View style={styles.eventIcon}>
              <Text style={styles.eventIconText}>🎪</Text>
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.eventCategory}>{item.category}</Text>
            </View>
            <View style={styles.eventPrice}>
              <Text style={styles.priceText}>${item.price}</Text>
            </View>
          </View>

          <Text style={styles.eventDescription} numberOfLines={3}>
            {item.description}
          </Text>

          <View style={styles.eventDetails}>
            <View style={styles.eventDetailItem}>
              <Text style={styles.detailIcon}>📅</Text>
              <Text style={styles.detailText}>Aug 17, 2025</Text>
            </View>
            <View style={styles.eventDetailItem}>
              <Text style={styles.detailIcon}>📍</Text>
              <Text style={styles.detailText}>Online</Text>
            </View>
            <View style={styles.eventDetailItem}>
              <Text style={styles.detailIcon}>✓</Text>
              <Text style={styles.registeredText}>Registered</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.deregisterButton,
              isDeregistering && styles.deregisterButtonDisabled
            ]}
             onPress={() => handleDeregister(item.id)}
            activeOpacity={0.8}
          >
            <Text style={styles.deregisterButtonText}>
              {isDeregistering ? "Removing..." : "Remove Registration"}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📅</Text>
      <Text style={styles.emptyTitle}>No Registered Events</Text>
      <Text style={styles.emptyText}>
        You haven't registered for any events yet. Browse events to get started!
      </Text>
    </View>
  );

  const renderHeader = () => (
    <Animated.View 
      style={[
        styles.headerContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {user.email?.charAt(0).toUpperCase() || "U"}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>My Profile</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{events.length}</Text>
          <Text style={styles.statLabel}>Events Registered</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {new Date().toLocaleDateString('en-US', { month: 'short' })}
          </Text>
          <Text style={styles.statLabel}>Member Since</Text>
        </View>
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.9}
      >
        <Text style={styles.logoutButtonText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Registered Events Header */}
      {events.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Registered Events</Text>
          <Text style={styles.sectionSubtitle}>
            Events you've signed up for
          </Text>
        </View>
      )}
    </Animated.View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <FlatList
        data={events}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item, index }) => <EventItem item={item} index={index} />}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#1f2937']}
            tintColor="#1f2937"
          />
        }
      />
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  contentContainer: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  headerContainer: {
    backgroundColor: '#ffffff',
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 24,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  userInfo: {
    flex: 1,
    paddingLeft: 16,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 20,
    paddingBottom: 24,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 20,
  },
  logoutButton: {
    height: 48,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    marginTop:10
  },
  logoutButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionHeader: {
    paddingTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  eventCardContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  eventCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 12,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    // paddingRight: 12,
  },
  eventIconText: {
    fontSize: 16,
  },
  eventInfo: {
    flex: 1,
    paddingLeft: 12,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 4,
    lineHeight: 22,
  },
  eventCategory: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  eventPrice: {
    backgroundColor: '#1f2937',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  priceText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  eventDescription: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    paddingBottom: 16,
  },
  eventDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  eventDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailIcon: {
    fontSize: 12,
    paddingRight: 6,
  },
  detailText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  registeredText: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    paddingBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  deregisterButton: {
    height: 40,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    marginTop: 12,
  },
  deregisterButtonDisabled: {
    opacity: 0.6,
    backgroundColor: '#f9fafb',
  },
  deregisterButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
  },
});