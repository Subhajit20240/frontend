import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, Pressable, RefreshControl, ActivityIndicator } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import api from '@/services/api';
import { useAuth } from '@/auth/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function Favorites() {
  const { token } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFavorites = async () => {
    try {
      if (!token) return;
      setLoading(true);
      const r = await api.get('/api/users/favorites');
      setFavorites(r.data.data.recipes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [token])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#F8D57E" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Favorites</Text>
      </View>
      
      {favorites.length === 0 ? (
        <View style={styles.center}>
            <Ionicons name="heart-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No favorites yet</Text>
            <Pressable style={styles.btn} onPress={()=>router.replace('/(tabs)')}>
                <Text style={styles.btnText}>Explore Recipes</Text>
            </Pressable>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ padding: 16, gap: 16 }}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: item._id } })}>
              <Image source={{ uri: item.image }} style={styles.img} />
              <View style={styles.cardContent}>
                <Text style={styles.title}>{item.name}</Text>
                <View style={styles.meta}>
                   <View style={styles.ratingBadge}>
                        <Ionicons name="star" size={12} color="#F59E0B" />
                        <Text style={styles.ratingText}>{item.rating || 4.5}</Text>
                   </View>
                   <Text style={{color:'#666'}}>•</Text>
                   <Text style={{color:'#666'}}>{item.cuisine}</Text>
                </View>
              </View>
              <View style={styles.heartIcon}>
                   <Ionicons name="heart" size={20} color="#FF6F61" />
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7E6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#333' },
  emptyText: { fontSize: 18, color: '#666', marginTop: 20, marginBottom: 20 },
  btn: { backgroundColor: '#F8D57E', paddingHorizontal: 25, paddingVertical: 12, borderRadius: 20 },
  btnText: { fontWeight: 'bold', fontSize: 16 },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 10, elevation: 2, alignItems:'center' },
  img: { width: 80, height: 80, borderRadius: 12 },
  cardContent: { flex: 1, marginLeft: 15 },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  meta: { flexDirection: 'row', alignItems:'center', gap:8 },
  ratingBadge: { flexDirection:'row', alignItems:'center', backgroundColor:'#FFF7E6', paddingHorizontal:6, paddingVertical:2, borderRadius:6, gap:4 },
  ratingText: { fontSize:12, fontWeight:'bold', color:'#F59E0B' },
  heartIcon: { padding: 10 }
});
