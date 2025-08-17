import React, { useState, useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  StatusBar,
  SafeAreaView,
  Dimensions,
  Animated,
  ToastAndroid, 
  Platform, 
  Alert
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../../navigation/AppRoutes/AppRoutes.types";
import { firestore, auth } from "../../../firebase/config";

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<AppStackParamList, "EventDetail">;

const EventDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { event } = route.params;
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Animate screen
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
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

useEffect(() => {
  const currentUser = auth().currentUser;
  if (!currentUser) return;

  const docRef = firestore()
    .collection("users")
    .doc(currentUser.uid)
    .collection("registeredEvents")
    .doc(event.id.toString()); // <- specific event

  const unsubscribe = docRef.onSnapshot(docSnap => {
    // Only set true if this particular event exists
    setIsRegistered(docSnap.exists);
  });

  return () => unsubscribe();
}, [event.id]);

 const handleRegister = async () => {
  const currentUser = auth().currentUser;
  if (!currentUser) {
    alert("Please login to register for events");
    return;
  }

  setIsRegistering(true);

  try {
    await firestore()
      .collection("users")
      .doc(currentUser.uid)
      .collection("registeredEvents")
      .doc(event.id.toString())
      .set({
        ...event,
        registeredAt: new Date().toISOString(),
      });

    setIsRegistering(false);

    // Success message
    setTimeout(() => {
      if (Platform.OS === "android") {
        ToastAndroid.show("Event registered successfully! 🎉", ToastAndroid.SHORT);
      } else {
        Alert.alert("Success", "Event registered successfully! 🎉");
      }
    }, 100);
  } catch (error) {
    console.error("Registration error:", error);
    setIsRegistering(false);
    Alert.alert("Error", "Registration failed. Please try again.");
  }
};





  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header with Image */}
        <Animated.View 
          style={[
            styles.imageContainer,
            { transform: [{ scale: scaleAnim }] }
          ]}
        >
          <Image source={{ uri: event.thumbnail }} style={styles.image} />

          {/* Price Tag */}
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>${event.price}</Text>
          </View>
        </Animated.View>

        {/* Content */}
        <Animated.View 
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          {/* Event Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{event.title}</Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingIcon}>⭐</Text>
              <Text style={styles.rating}>{event.rating || "4.5"}</Text>
            </View>
          </View>

          {/* Event Details */}
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>📅</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Date & Time</Text>
                <Text style={styles.detailValue}>August 17, 2025 • 10:00 AM</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>📍</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>Online Event • Zoom Meeting</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🏷️</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Category</Text>
                <Text style={styles.detailValue}>{event.category}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>👥</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Attendees</Text>
                <Text style={styles.detailValue}>{Math.floor(Math.random() * 500) + 50} people registered</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>About This Event</Text>
            <Text style={styles.description}>{event.description}</Text>
            
            {/* Additional Info */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>What's Included:</Text>
              <Text style={styles.infoText}>• Live interactive sessions</Text>
              <Text style={styles.infoText}>• Access to event recordings</Text>
              <Text style={styles.infoText}>• Networking opportunities</Text>
              <Text style={styles.infoText}>• Certificate of participation</Text>
            </View>
          </View>

          {/* Organizer Info */}
          <View style={styles.organizerContainer}>
            <Text style={styles.sectionTitle}>Event Organizer</Text>
            <View style={styles.organizerCard}>
              <View style={styles.organizerAvatar}>
                <Text style={styles.organizerInitial}>EH</Text>
              </View>
              <View style={styles.organizerInfo}>
                <Text style={styles.organizerName}>EventHub Team</Text>
                <Text style={styles.organizerRole}>Professional Event Organizer</Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Register Button */}
      <View style={styles.registerContainer}>
        <TouchableOpacity
          style={[styles.registerButton, (isRegistering || isRegistered) && styles.registerButtonDisabled]}
          onPress={handleRegister}
          disabled={isRegistering || isRegistered}
          activeOpacity={0.9}
        >
          <Text style={styles.registerButtonText}>
            {isRegistered 
              ? "✓ Registered Successfully" 
              : isRegistering 
                ? "Registering..." 
                : "Register for Event"
            }
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default EventDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 280,
    backgroundColor: '#f3f4f6',
  },
  backButton: {
    position: 'absolute',
    top: 44,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backIcon: {
    fontSize: 18,
    color: '#1f2937',
    fontWeight: '600',
  },
  priceTag: {
    position: 'absolute',
    top: 44,
    right: 20,
    backgroundColor: '#1f2937',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  priceText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 24,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    lineHeight: 32,
    paddingRight: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  ratingIcon: {
    fontSize: 14,
    paddingRight: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  detailsContainer: {
    paddingBottom: 32,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20,
  },
  detailIcon: {
    fontSize: 20,
    width: 32,
  },
  detailContent: {
    flex: 1,
    paddingLeft:5
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  descriptionContainer: {
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    paddingBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
    paddingBottom: 20,
  },
  infoBox: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1f2937',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    paddingBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    paddingBottom: 4,
  },
  organizerContainer: {
    paddingBottom: 100,
  },
  organizerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
  },
  organizerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 16,
  },
  organizerInitial: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  organizerInfo: {
    paddingLeft: 16,
  },
  organizerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    paddingBottom: 2,
  },
  organizerRole: {
    fontSize: 14,
    color: '#6b7280',
  },
  registerContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  registerButton: {
    height: 52,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1f2937',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  registerButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0.1,
  },
  registerButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});