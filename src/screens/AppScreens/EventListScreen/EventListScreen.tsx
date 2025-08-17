import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  StatusBar,
  SafeAreaView,
  Dimensions,
  Animated,
  RefreshControl
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../../navigation/AppRoutes/AppRoutes.types";

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<AppStackParamList, "EventList">;

const EventListScreen: React.FC<Props> = ({ navigation }) => {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  console.log(events,'evnts')

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (events.length > 0) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [events]);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("https://dummyjson.com/products");
      const data = await response.json();
      setEvents(data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchEvents();
    setRefreshing(false);
  };

  const handleProfilePress = () => {
    navigation.navigate("Profile");
  };

  const EventCard: React.FC<{ item: any; index: number }> = ({ item, index }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View
        style={[
          styles.cardContainer,
          {
            opacity: animatedValue,
            transform: [
              {
                translateY: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [30, 0],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate("EventDetail", { event: item })}
          activeOpacity={0.95}
        >
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.thumbnail }} style={styles.image} />
            <View style={styles.priceTag}>
              <Text style={styles.priceText}>${item.price}</Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

            <View style={styles.eventDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📅</Text>
                <Text style={styles.detailText}>Aug 17, 2025</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📍</Text>
                <Text style={styles.detailText}>Online Event</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>⭐</Text>
                <Text style={styles.detailText}>{item.rating || "4.5"}</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <View style={styles.categoryContainer}>
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
              <Text style={styles.attendees}>+{Math.floor(Math.random() * 500) + 50} attending</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <View>
          <Text style={styles.headerTitle}>Discover Events</Text>
          <Text style={styles.headerSubtitle}>Find amazing events happening around you</Text>
        </View>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={handleProfilePress}
          activeOpacity={0.8}
        >
          <Text style={styles.profileIcon}>👤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🎪</Text>
      <Text style={styles.emptyTitle}>No Events Found</Text>
      <Text style={styles.emptyText}>Pull down to refresh and discover new events</Text>
    </View>
  );

  if (isLoading && events.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <FlatList
          data={events}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => <EventCard item={item} index={index} />}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContainer}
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
      </Animated.View>
    </SafeAreaView>
  );
};

export default EventListScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { flex: 1 },
  header: { backgroundColor: '#ffffff', paddingTop: 16, paddingBottom: 24, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#1f2937' },
  headerSubtitle: { fontSize: 14, color: '#6b7280', paddingTop: 4 },
  profileButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center', shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  profileIcon: { fontSize: 20 },
  listContainer: { paddingBottom: 20 },
  cardContainer: { paddingHorizontal: 20, paddingTop: 16 },
  card: { backgroundColor: '#ffffff', borderRadius: 12, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, overflow: 'hidden' },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 180, backgroundColor: '#f3f4f6' },
  priceTag: { position: 'absolute', top: 12, right: 12, backgroundColor: '#1f2937', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  priceText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  cardContent: { padding: 16 },
  title: { fontSize: 18, fontWeight: '700', color: '#1f2937', paddingBottom: 8, lineHeight: 24 },
  description: { fontSize: 14, color: '#6b7280', lineHeight: 20, paddingBottom: 16 },
  eventDetails: { paddingBottom: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 6 },
  detailIcon: { fontSize: 14, paddingRight: 8, width: 24 },
  detailText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  categoryContainer: { backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  categoryText: { fontSize: 12, color: '#1f2937', fontWeight: '600', textTransform: 'capitalize' },
  attendees: { fontSize: 12, color: '#9ca3af', fontWeight: '500' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, color: '#6b7280', fontWeight: '500' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyIcon: { fontSize: 48, paddingBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1f2937', paddingBottom: 8 },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
});
