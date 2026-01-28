import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await api.get(`/api/recipes/${id}`);
        setRecipe(r.data.data);
        // Check favorites
        const me = await api.get('/api/users/favorites');
        const favs = me.data.data.favoriteRecipes || [];
        // Handle both object populate and string ID cases
        setIsFav(favs.some((f: any) => (f._id || f) === id));
      } catch (e) { Alert.alert("Error", "Could not load recipe"); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const toggleFav = async () => {
    try {
        if(isFav) {
            await api.delete(`/api/users/favorites/${id}`);
            setIsFav(false);
        } else {
            await api.post(`/api/users/favorites/${id}`);
            setIsFav(true);
        }
    } catch(e) { Alert.alert("Error", "Action failed"); }
  };

  if (loading) return <View style={{flex:1, justifyContent:'center'}}><ActivityIndicator color="#F8D57E"/></View>;
  if (!recipe) return <Text style={{padding:20, marginTop:50}}>Not Found</Text>;

  return (
    <View style={{flex:1}}>
      <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>
        <Image source={{ uri: recipe.image }} style={styles.image} />
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Pressable>
        <Pressable style={styles.favBtn} onPress={toggleFav}>
          <Ionicons name={isFav ? "heart" : "heart-outline"} size={26} color={isFav ? "#FF6F61" : "#000"} />
        </Pressable>

        <View style={styles.content}>
          <Text style={styles.title}>{recipe.name}</Text>
          <View style={styles.meta}>
             <View style={styles.badge}><Text>⏱ {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</Text></View>
             <View style={styles.badge}><Text>🔥 {recipe.caloriesPerServing} kcal</Text></View>
             <View style={styles.badge}><Text>🍽 {recipe.servings} Servings</Text></View>
          </View>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.map((ing: string, i: number) => (
            <View key={i} style={styles.row}>
                <View style={styles.bullet}/>
                <Text style={styles.text}>{ing}</Text>
            </View>
          ))}

          <Text style={styles.sectionTitle}>Instructions</Text>
          {recipe.instructions.map((step: string, i: number) => (
            <View key={i} style={{marginBottom:15}}>
                <Text style={[styles.text, {fontWeight:'bold', color:'#FF6F61'}]}>Step {i+1}</Text>
                <Text style={styles.text}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 350 },
  backBtn: { position: 'absolute', top: 50, left: 20, backgroundColor: '#fff', borderRadius: 20, padding: 8, elevation:5 },
  favBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: '#fff', borderRadius: 20, padding: 8, elevation:5 },
  content: { flex: 1, backgroundColor: '#fff', marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 15, color:'#333' },
  meta: { flexDirection: 'row', gap: 10, marginBottom: 25, flexWrap:'wrap' },
  badge: { backgroundColor: '#F3F4F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 10, marginBottom: 15, color:'#333' },
  row: { flexDirection:'row', alignItems:'center', marginBottom:8 },
  bullet: { width:6, height:6, borderRadius:3, backgroundColor:'#F8D57E', marginRight:10 },
  text: { fontSize: 16, lineHeight: 24, color: '#4b5563' }
});
