import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import api from '@/services/api';
import { useAuth } from '@/auth/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function MealPlanner() {
  const { token } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPlans = async () => {
    try {
      if (!token) return;
      setLoading(true);
      const r = await api.get('/api/meal-plans');
      setPlans(r.data.data.mealPlans || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPlans();
    }, [token])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlans();
    setRefreshing(false);
  };

  const createPlan = async () => {

      try {
          const startDate = new Date().toISOString().split('T')[0];
          const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          
          await api.post('/api/meal-plans', {
              name: `Plan for ${startDate}`,
              startDate,
              endDate,
              meals: [],
              notes: "New weekly plan"
          });
          Alert.alert("Success", "New meal plan created!");
          loadPlans();
      } catch(e: any) {
          Alert.alert("Error", e.response?.data?.message || "Failed to create plan");
      }
  };

  if (loading && !refreshing) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#F8D57E" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Meal Planner</Text>
        <Pressable onPress={createPlan}>
            <Ionicons name="add-circle" size={32} color="#F8D57E" />
        </Pressable>
      </View>
      
      {plans.length === 0 ? (
        <View style={styles.center}>
            <Ionicons name="calendar-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No meal plans found</Text>
            <Pressable style={styles.btn} onPress={createPlan}>
                <Text style={styles.btnText}>Create Weekly Plan</Text>
            </Pressable>
        </View>
      ) : (
        <FlatList
          data={plans}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ padding: 16, gap: 16 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.title}>{item.name}</Text>
                    <Text style={styles.date}>{new Date(item.startDate).toDateString()} - {new Date(item.endDate).toDateString()}</Text>
                  </View>
                  {item.isActive && <View style={styles.activeBadge}><Text style={styles.activeText}>Active</Text></View>}
              </View>
              {item.notes && <Text style={styles.notes}>{item.notes}</Text>}
              <View style={styles.stats}>
                  <Text style={styles.statText}>{item.meals?.length || 0} Days Planned</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7E6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#333' },
  emptyText: { fontSize: 18, color: '#666', marginTop: 20, marginBottom: 20 },
  btn: { backgroundColor: '#F8D57E', paddingHorizontal: 25, paddingVertical: 12, borderRadius: 20 },
  btnText: { fontWeight: 'bold', fontSize: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 2 },
  cardHeader: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: 'bold', color:'#333' },
  date: { fontSize: 14, color: '#888', marginTop: 4 },
  activeBadge: { backgroundColor: '#E6FFFA', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth:1, borderColor:'#38B2AC' },
  activeText: { color: '#319795', fontSize: 12, fontWeight: 'bold' },
  notes: { fontStyle: 'italic', color: '#666', marginBottom: 15 },
  stats: { borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  statText: { color: '#888', fontSize: 12 }
});
