import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ImageBackground, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Link, router } from 'expo-router';
import api from '@/services/api';
import { LinearGradient } from 'expo-linear-gradient';

export default function Register() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', username: '', bio: '' });
  const [loading, setLoading] = useState(false);

  const register = async () => {
    if (!form.email || !form.password || !form.username) return Alert.alert("Error", "Please fill required fields");
    try {
      setLoading(true);
      await api.post('/api/auth/register', form);
      Alert.alert("Success", "Account created! Please login.");
      router.replace('/login');
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=2626&auto=format&fit=crop' }} style={styles.bg}>
      <LinearGradient colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']} style={styles.gradient} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.glass}>
          <Text style={styles.title}>Join RecipeBook</Text>
          <Text style={styles.subtitle}>Start your culinary journey</Text>

          <View style={styles.row}>
            <TextInput placeholder="First Name" placeholderTextColor="#ccc" style={[styles.input, {flex:1}]} value={form.firstName} onChangeText={t=>setForm({...form, firstName:t})} />
            <View style={{width:10}}/>
            <TextInput placeholder="Last Name" placeholderTextColor="#ccc" style={[styles.input, {flex:1}]} value={form.lastName} onChangeText={t=>setForm({...form, lastName:t})} />
          </View>
          
          <TextInput placeholder="Username" placeholderTextColor="#ccc" style={styles.input} value={form.username} onChangeText={t=>setForm({...form, username:t})} />
          <TextInput placeholder="Email" placeholderTextColor="#ccc" style={styles.input} value={form.email} onChangeText={t=>setForm({...form, email:t})} autoCapitalize="none" />
          <TextInput placeholder="Password" placeholderTextColor="#ccc" style={styles.input} value={form.password} onChangeText={t=>setForm({...form, password:t})} secureTextEntry />
          <TextInput placeholder="Bio (Optional)" placeholderTextColor="#ccc" style={styles.input} value={form.bio} onChangeText={t=>setForm({...form, bio:t})} multiline />

          <Pressable style={styles.btn} onPress={register} disabled={loading}>
            {loading ? <ActivityIndicator color="#000"/> : <Text style={styles.btnText}>Create Account</Text>}
          </Pressable>
          
          <Link href="/login" asChild>
            <Pressable><Text style={styles.link}>Already have an account? Login</Text></Pressable>
          </Link>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent: 'center' },
  gradient: { ...StyleSheet.absoluteFillObject },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20,
    elevation: 10
  },
  title: { fontSize: 32, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: 32 },
  row: { flexDirection: 'row' },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  btn: {
    backgroundColor: '#F8D57E',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#F8D57E', shadowOpacity: 0.4, shadowRadius: 10
  },
  btnText: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  link: { color: '#F8D57E', textAlign: 'center', marginTop: 24, fontSize: 16, fontWeight: '600' }
});
