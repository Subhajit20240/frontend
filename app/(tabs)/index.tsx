import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, Image, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Link, router, useFocusEffect } from 'expo-router';
import api from '@/services/api';
import { useAuth } from '@/auth/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const CUISINES = ["All", "Italian", "Mexican", "Indian", "Chinese", "American"];

export default function Recipes(){
  useAuth(); 
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [cuisine, setCuisine] = useState('All');

  const load = async () => {
    try {
      setLoading(true);
      let url = '/api/recipes';
      if(q) url = `/api/recipes/search?q=${encodeURIComponent(q)}`;
      else if(cuisine !== 'All') url = `/api/recipes/cuisine/${cuisine}`;
      
      const r = await api.get(url);
      setItems(r.data.data.recipes || r.data.data || []);
    } catch (e: any) {
      console.error(e);
      // Alert.alert("Error", "Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [cuisine])
  );

  return (
    <View style={{ flex:1, backgroundColor:'#FFF7E6' }}>
      <View style={styles.header}>
        <Text style={styles.logo}>RecipeBook</Text>
        <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#999" style={{marginRight:10}} />
            <TextInput 
                style={{flex:1, fontSize:16}} 
                placeholder="Search recipes..." 
                value={q} 
                onChangeText={setQ} 
                onSubmitEditing={load}
            />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop:15}} contentContainerStyle={{paddingRight:20}}>
            {CUISINES.map(c => (
                <Pressable key={c} onPress={()=>setCuisine(c)} style={[styles.pill, cuisine===c && styles.pillActive]}>
                    <Text style={[styles.pillText, cuisine===c && styles.pillTextActive]}>{c}</Text>
                </Pressable>
            ))}
        </ScrollView>
      </View>

      {loading ? <ActivityIndicator size="large" color="#F8D57E" style={{marginTop:50}}/> : (
        <FlatList
          data={items}
          keyExtractor={(it)=>it._id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 20 }}
          renderItem={({item}) => (
            <Link href={{ pathname:'/recipe/[id]', params:{ id:item._id } }} asChild>
              <Pressable style={styles.card}>
                <Image source={{ uri: item.image || 'https://via.placeholder.com/300' }} style={styles.img} />
                <View style={styles.cardContent}>
                    <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
                        <Text style={styles.title}>{item.name}</Text>
                        <View style={styles.ratingBadge}>
                             <Ionicons name="star" size={12} color="#F59E0B" />
                             <Text style={styles.ratingText}>{item.rating || 4.5}</Text>
                        </View>
                    </View>
                    <View style={styles.metaRow}>
                        <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
                            <Ionicons name="time-outline" size={14} color="#666" />
                            <Text style={styles.metaText}>{item.prepTimeMinutes + item.cookTimeMinutes} min</Text>
                        </View>
                        <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
                            <Ionicons name="flame-outline" size={14} color="#666" />
                            <Text style={styles.metaText}>{item.caloriesPerServing || 0} kcal</Text>
                        </View>
                    </View>
                    <View style={{flexDirection:'row', gap:8, marginTop:10}}>
                        {item.tags?.slice(0,3).map((t:string) => (
                             <Text key={t} style={styles.tag}>#{t}</Text>
                        ))}
                    </View>
                </View>
              </Pressable>
            </Link>
          )}
        />
      )}

      <Pressable style={styles.fab} onPress={()=>router.push('/recipe/create')}>
          <Ionicons name="add" size={30} color="#000" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 20, paddingTop: 60, backgroundColor: '#fff', paddingBottom:15, borderBottomLeftRadius:30, borderBottomRightRadius:30, elevation:5, shadowColor:'#000', shadowOpacity:0.05, shadowRadius:10 },
  logo: { fontSize: 28, fontWeight: '800', color: '#ff6f61', marginBottom: 15 },
  searchBar: { flexDirection:'row', alignItems:'center', backgroundColor: '#F3F4F6', borderRadius: 16, padding: 12 },
  pill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 10 },
  pillActive: { backgroundColor: '#F8D57E' },
  pillText: { color: '#666', fontWeight: '600' },
  pillTextActive: { color: '#000' },
  
  card: { backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden', elevation: 3, shadowColor:'#000', shadowOpacity:0.1, shadowRadius:8 },
  img: { width: '100%', height: 200 },
  cardContent: { padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', flex:1 },
  ratingBadge: { flexDirection:'row', alignItems:'center', backgroundColor:'#FFF7E6', paddingHorizontal:8, paddingVertical:4, borderRadius:8, gap:4 },
  ratingText: { fontSize:12, fontWeight:'bold', color:'#F59E0B' },
  metaRow: { flexDirection:'row', gap:15, marginTop:8 },
  metaText: { color:'#666', fontSize:13 },
  tag: { fontSize:12, color:'#FF6F61', backgroundColor:'#FFF0EE', paddingHorizontal:6, paddingVertical:2, borderRadius:4 },
  
  fab: { position:'absolute', bottom:20, right:20, width:60, height:60, borderRadius:30, backgroundColor:'#F8D57E', alignItems:'center', justifyContent:'center', elevation:10, shadowColor:'#F8D57E', shadowOpacity:0.5, shadowRadius:10 }
});
