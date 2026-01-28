import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Pressable, ScrollView, RefreshControl } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function Profile() {
  const { user, token, logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadProfile = async () => {
    try {
      if(!token) return;
      const r = await api.get('/api/users/profile');
      setProfile(r.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { loadProfile(); }, [token]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  if (!user) {
    return (
      <View style={[styles.container, {justifyContent:'center', alignItems:'center'}]}>
        <Text style={{fontSize:18, color:'#666', marginBottom:20}}>Please login to view profile</Text>
        <Pressable onPress={()=>router.push('/login')} style={styles.btn}><Text style={styles.btnText}>Login</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container} 
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Image source={{ uri: profile?.image || user.image || 'https://via.placeholder.com/150' }} style={styles.avatar} />
        <Text style={styles.name}>{profile?.firstName} {profile?.lastName}</Text>
        <Text style={styles.username}>@{profile?.username}</Text>
        <Text style={styles.bio}>{profile?.bio || "No bio yet"}</Text>
        
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{profile?.createdRecipes?.length || 0}</Text>
            <Text style={styles.statLabel}>Recipes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{profile?.favoriteRecipes?.length || 0}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>
        </View>

        <View style={{flexDirection:'row', gap:10, marginTop:20}}>
            <Pressable style={[styles.btn, {backgroundColor:'#ff6f61'}]} onPress={logout}>
                <Ionicons name="log-out-outline" size={20} color="#fff" style={{marginRight:5}}/>
                <Text style={[styles.btnText, {color:'#fff'}]}>Logout</Text>
            </Pressable>

        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Favorites</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:15, paddingHorizontal:20}}>
            {profile?.favoriteRecipes?.length === 0 && <Text style={{color:'#999', fontStyle:'italic'}}>No favorites yet</Text>}
            {profile?.favoriteRecipes?.map((recipe: any) => (
                <Pressable key={recipe._id} style={styles.recipeCard} onPress={()=>router.push({pathname: '/recipe/[id]', params: {id: recipe._id}})}>
                    <Image source={{uri: recipe.image}} style={styles.recipeImg}/>
                    <Text style={styles.recipeTitle} numberOfLines={1}>{recipe.name}</Text>
                </Pressable>
            ))}
        </ScrollView>
      </View>

      <View style={[styles.section, {marginBottom:40}]}>
        <Text style={styles.sectionTitle}>My Recipes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:15, paddingHorizontal:20}}>
             {profile?.createdRecipes?.length === 0 && <Text style={{color:'#999', fontStyle:'italic'}}>No recipes created yet</Text>}
             {profile?.createdRecipes?.map((recipe: any) => (
                <Pressable key={recipe._id} style={styles.recipeCard} onPress={()=>router.push({pathname: '/recipe/[id]', params: {id: recipe._id}})}>
                     <Image source={{uri: recipe.image}} style={styles.recipeImg}/>
                     <Text style={styles.recipeTitle} numberOfLines={1}>{recipe.name}</Text>
                </Pressable>
            ))}
        </ScrollView>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7E6' },
  header: { alignItems: 'center', padding: 30, backgroundColor: '#fff', borderBottomLeftRadius: 40, borderBottomRightRadius: 40, elevation: 5, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 15, borderWidth: 4, borderColor: '#F8D57E' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  username: { fontSize: 16, color: '#888', marginBottom: 10 },
  bio: { textAlign: 'center', color: '#666', marginBottom: 20, paddingHorizontal: 20 },
  stats: { flexDirection: 'row', gap: 40 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 14, color: '#888' },
  btn: { flexDirection:'row', backgroundColor: '#F8D57E', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, alignItems: 'center' },
  btnText: { fontWeight: 'bold', color: '#333' },
  section: { marginTop: 30 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 20, marginBottom: 15, color:'#333' },
  recipeCard: { width: 160, backgroundColor:'#fff', borderRadius:16, padding:10, elevation:3 },
  recipeImg: { width:'100%', height:120, borderRadius:12, marginBottom:10 },
  recipeTitle: { fontSize:16, fontWeight:'600', color:'#333' }
});
