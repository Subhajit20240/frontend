import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/auth/AuthContext';

export default function CreateRecipe() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    name: '',
    image: '',
    description: '',
    prepTimeMinutes: '',
    cookTimeMinutes: '',
    servings: '',
    cuisine: '',
    difficulty: 'Medium'
  });
  const [ingredients, setIngredients] = useState<string[]>(['']);
  const [instructions, setInstructions] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);

  const addIngredient = () => setIngredients([...ingredients, '']);
  const updateIngredient = (text: string, index: number) => {
    const newList = [...ingredients]; newList[index] = text; setIngredients(newList);
  };

  const addInstruction = () => setInstructions([...instructions, '']);
  const updateInstruction = (text: string, index: number) => {
    const newList = [...instructions]; newList[index] = text; setInstructions(newList);
  };

  const submit = async () => {
    if (!form.name || !form.cuisine) return Alert.alert("Error", "Name and Cuisine are required");
    try {
      setLoading(true);
      const payload = {
        ...form,
        prepTimeMinutes: parseInt(form.prepTimeMinutes) || 0,
        cookTimeMinutes: parseInt(form.cookTimeMinutes) || 0,
        servings: parseInt(form.servings) || 1,
        ingredients: ingredients.filter(i => i.trim()),
        instructions: instructions.filter(i => i.trim()),
        mealType: ["Dinner"] // Default for now
      };
      await api.post('/api/recipes', payload);
      Alert.alert("Success", "Recipe created!");
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message || "Failed to create recipe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color="#333" /></Pressable>
        <Text style={styles.headerTitle}>Create New Recipe</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Recipe Name</Text>
        <TextInput style={styles.input} placeholder="e.g. Grandma's Apple Pie" value={form.name} onChangeText={t => setForm({ ...form, name: t })} />

        <Text style={styles.label}>Image URL</Text>
        <TextInput style={styles.input} placeholder="https://..." value={form.image} onChangeText={t => setForm({ ...form, image: t })} />
        {!!form.image && <Image source={{ uri: form.image }} style={styles.previewParams} />}

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.label}>Prep Time (min)</Text>
            <TextInput style={styles.input} placeholder="30" keyboardType="numeric" value={form.prepTimeMinutes} onChangeText={t => setForm({ ...form, prepTimeMinutes: t })} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Cook Time (min)</Text>
            <TextInput style={styles.input} placeholder="45" keyboardType="numeric" value={form.cookTimeMinutes} onChangeText={t => setForm({ ...form, cookTimeMinutes: t })} />
          </View>
        </View>

        <Text style={styles.label}>Cuisine</Text>
        <TextInput style={styles.input} placeholder="Italian, Mexican..." value={form.cuisine} onChangeText={t => setForm({ ...form, cuisine: t })} />

        <Text style={styles.label}>Ingredients</Text>
        {ingredients.map((ing, i) => (
          <TextInput key={i} style={[styles.input, { marginBottom: 8 }]} placeholder={`Ingredient ${i + 1}`} value={ing} onChangeText={t => updateIngredient(t, i)} />
        ))}
        <Pressable onPress={addIngredient} style={styles.addBtn}><Text style={styles.addBtnText}>+ Add Ingredient</Text></Pressable>

        <Text style={[styles.label, { marginTop: 20 }]}>Instructions</Text>
        {instructions.map((inst, i) => (
          <TextInput key={i} style={[styles.input, { marginBottom: 8, height: 60 }]} placeholder={`Step ${i + 1}`} multiline value={inst} onChangeText={t => updateInstruction(t, i)} />
        ))}
        <Pressable onPress={addInstruction} style={styles.addBtn}><Text style={styles.addBtnText}>+ Add Step</Text></Pressable>

        <Pressable style={styles.submitBtn} onPress={submit} disabled={loading}>
            <Text style={styles.submitBtnText}>{loading ? "Creating..." : "Publish Recipe"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7E6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  form: { padding: 20, paddingBottom: 50 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#333' },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 15, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  previewParams: { width: '100%', height: 200, borderRadius: 12, marginBottom: 15 },
  addBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#eee' },
  addBtnText: { color: '#555', fontWeight: '600' },
  submitBtn: { backgroundColor: '#F8D57E', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 40 },
  submitBtnText: { fontSize: 18, fontWeight: 'bold', color: '#000' }
});
