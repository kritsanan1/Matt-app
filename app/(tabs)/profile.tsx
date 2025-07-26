import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  type ViewStyle, // Added ViewStyle import
} from 'react-native';
import { SafeAreaView, type NativeSafeAreaViewProps } from 'react-native-safe-area-context';
import { User, Settings, Bell, Shield, Target, Calendar, DollarSign, CreditCard as Edit2, Save, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { DataManager } from '@/utils/DataManager';
import { type StyleProp } from 'react-native'; // Added StyleProp import

interface UserProfile {
  name: string;
  soberStartDate: string;
  dailyExpense: number;
  goals: string[];
  notifications: {
    dailyMotivation: boolean;
    cravingReminders: boolean;
    milestoneAlerts: boolean;
  };
  privacy: {
    anonymousMode: boolean;
    dataSharing: boolean;
  };
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    soberStartDate: '',
    dailyExpense: 200,
    goals: [],
    notifications: {
      dailyMotivation: true,
      cravingReminders: true,
      milestoneAlerts: true,
    },
    privacy: {
      anonymousMode: true,
      dataSharing: false,
    },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [newGoal, setNewGoal] = useState('');
  const [showDataManagement, setShowDataManagement] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const userData = await DataManager.getUserData();
      if (userData) {
        setProfile({
          name: userData.name || '',
          soberStartDate: userData.soberStartDate || '',
          dailyExpense: userData.dailyExpense || 200,
          goals: userData.goals || [],
          notifications: userData.notifications || {
            dailyMotivation: true,
            cravingReminders: true,
            milestoneAlerts: true,
          },
          privacy: userData.privacy || {
            anonymousMode: true,
            dataSharing: false,
          },
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    try {
      await DataManager.updateUserData(profile);
      setIsEditing(false);
      Alert.alert('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว');
    } catch (error) {
      Alert.alert('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const addGoal = () => {
    if (!newGoal.trim()) return;
    
    setProfile({
      ...profile,
      goals: [...profile.goals, newGoal.trim()],
    });
    setNewGoal('');
  };

  const removeGoal = (index: number) => {
    setProfile({
      ...profile,
      goals: profile.goals.filter((_, i) => i !== index),
    });
  };

  const calculateSoberDays = () => {
    if (!profile.soberStartDate) return 0;
    const start = new Date(profile.soberStartDate);
    const now = new Date();
    return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const calculateMoneySaved = () => {
    return calculateSoberDays() * profile.dailyExpense;
  };

  const handleDeleteAllData = () => {
    Alert.alert(
      'ลบข้อมูลทั้งหมด',
      'คุณแน่ใจหรือไม่ที่จะลบข้อมูลทั้งหมด? การกระทำนี้ไม่สามารถย้อนกลับได้',
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ',
          style: 'destructive',
          onPress: async () => {
            try {
              await DataManager.clearAllData();
              setProfile({
                name: '',
                soberStartDate: '',
                dailyExpense: 200,
                goals: [],
                notifications: {
                  dailyMotivation: true,
                  cravingReminders: true,
                  milestoneAlerts: true,
                },
                privacy: {
                  anonymousMode: true,
                  dataSharing: false,
                },
              });
              Alert.alert('สำเร็จ', 'ลบข้อมูลทั้งหมดเรียบร้อยแล้ว');
            } catch (error) {
              Alert.alert('ข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
            }
          },
        },
      ]
    );
  };

  const soberDays = calculateSoberDays();
  const moneySaved = calculateMoneySaved();

  return (
    <SafeAreaView style={styles.container as StyleProp<ViewStyle>}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#4CAF50', '#66BB6A']}
          style={styles.header}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <User size={32} color="white" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>
                {profile.name || 'ผู้ใช้งาน'}
              </Text>
              <Text style={styles.profileSubtitle}>
                การฟื้นฟูของคุณ
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditing(!isEditing)}
            >
              {isEditing ? (
                <Save size={24} color="white" />
              ) : (
                <Edit2 size={24} color="white" />
              )}
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{soberDays}</Text>
              <Text style={styles.statLabel}>วันที่สะอาด</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>฿{moneySaved.toLocaleString()}</Text>
              <Text style={styles.statLabel}>เงินประหยัด</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.goals.length}</Text>
              <Text style={styles.statLabel}>เป้าหมาย</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ข้อมูลส่วนตัว</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ชื่อ</Text>
            <TextInput
              style={[styles.textInput, !isEditing && styles.disabledInput]}
              value={profile.name}
              onChangeText={(text: string) => setProfile({ ...profile, name: text })}
              placeholder="ระบุชื่อของคุณ"
              editable={isEditing}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>วันที่เริ่มสะอาด</Text>
            <TextInput
              style={[styles.textInput, !isEditing && styles.disabledInput]}
              value={profile.soberStartDate}
              onChangeText={(text: string) => setProfile({ ...profile, soberStartDate: text })}
              placeholder="YYYY-MM-DD"
              editable={isEditing}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ค่าใช้จ่ายต่อวัน (บาท)</Text>
            <TextInput
              style={[styles.textInput, !isEditing && styles.disabledInput]}
              value={profile.dailyExpense.toString()}
              onChangeText={(text: string) => setProfile({ 
                ...profile, 
                dailyExpense: parseInt(text) || 0 
              })}
              placeholder="200"
              keyboardType="numeric"
              editable={isEditing}
            />
          </View>

          {isEditing && (
            <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
              <Save size={20} color="white" />
              <Text style={styles.saveButtonText}>บันทึก</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Goals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>เป้าหมายส่วนตัว</Text>
          
          {profile.goals.map((goal, index) => (
            <View key={index} style={styles.goalItem}>
              <Target size={20} color="#4CAF50" />
              <Text style={styles.goalText}>{goal}</Text>
              {isEditing && (
                <TouchableOpacity onPress={() => removeGoal(index)}>
                  <Trash2 size={18} color="#F44336" />
                </TouchableOpacity>
              )}
            </View>
          ))}

          {isEditing && (
            <View style={styles.addGoalContainer}>
              <TextInput
                style={styles.goalInput}
                value={newGoal}
                onChangeText={setNewGoal}
                placeholder="เพิ่มเป้าหมายใหม่"
                onSubmitEditing={addGoal}
              />
              <TouchableOpacity style={styles.addGoalButton} onPress={addGoal}>
                <Text style={styles.addGoalButtonText}>เพิ่ม</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>การแจ้งเตือน</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Bell size={20} color="#FF9800" />
              <Text style={styles.settingLabel}>แรงจูงใจรายวัน</Text>
            </View>
            <Switch
              value={profile.notifications.dailyMotivation}
              onValueChange={(value: boolean) => setProfile({
                ...profile,
                notifications: { ...profile.notifications, dailyMotivation: value }
              })}
              trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Bell size={20} color="#FF9800" />
              <Text style={styles.settingLabel}>เตือนความอยาก</Text>
            </View>
            <Switch
              value={profile.notifications.cravingReminders}
              onValueChange={(value: boolean) => setProfile({
                ...profile,
                notifications: { ...profile.notifications, cravingReminders: value }
              })}
              trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Bell size={20} color="#FF9800" />
              <Text style={styles.settingLabel}>การแจ้งเตือนความสำเร็จ</Text>
            </View>
            <Switch
              value={profile.notifications.milestoneAlerts}
              onValueChange={(value: boolean) => setProfile({
                ...profile,
                notifications: { ...profile.notifications, milestoneAlerts: value }
              })}
              trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ความเป็นส่วนตัว</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Shield size={20} color="#2196F3" />
              <Text style={styles.settingLabel}>โหมดไม่ระบุตัวตน</Text>
            </View>
            <Switch
              value={profile.privacy.anonymousMode}
              onValueChange={(value: boolean) => setProfile({
                ...profile,
                privacy: { ...profile.privacy, anonymousMode: value }
              })}
              trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Shield size={20} color="#2196F3" />
              <Text style={styles.settingLabel}>แบ่งปันข้อมูลเพื่อการวิจัย</Text>
            </View>
            <Switch
              value={profile.privacy.dataSharing}
              onValueChange={(value: boolean) => setProfile({
                ...profile,
                privacy: { ...profile.privacy, dataSharing: value }
              })}
              trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>การจัดการข้อมูล</Text>
          
          <TouchableOpacity 
            style={styles.dataButton}
            onPress={() => setShowDataManagement(!showDataManagement)}
          >
            <Settings size={20} color="#666" />
            <Text style={styles.dataButtonText}>จัดการข้อมูล</Text>
          </TouchableOpacity>

          {showDataManagement && (
            <View style={styles.dataManagement}>
              <Text style={styles.dataManagementTitle}>
                สิทธิของคุณภายใต้ PDPA
              </Text>
              <Text style={styles.dataManagementText}>
                • สิทธิในการเข้าถึงข้อมูลส่วนบุคคล{'\n'}
                • สิทธิในการแก้ไขข้อมูลส่วนบุคคล{'\n'}
                • สิทธิในการลบข้อมูลส่วนบุคคล{'\n'}
                • สิทธิในการขอให้หยุดการประมวลผลข้อมูล
              </Text>
              
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={handleDeleteAllData}
              >
                <Trash2 size={20} color="white" />
                <Text style={styles.deleteButtonText}>ลบข้อมูลทั้งหมด</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>เกี่ยวกับแอป</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>Thai Recovery v1.0</Text>
            <Text style={styles.aboutText}>
              แอปพลิเคชันสำหรับสนับสนุนการฟื้นฟูจากการเสพติด
              พัฒนาโดยทีมงานที่เข้าใจและใส่ใจในปัญหาสังคมไทย
            </Text>
            <Text style={styles.aboutContact}>
              ติดต่อสอบถาม: support@thairecovery.com
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingBottom: 30,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  profileSubtitle: {
    fontSize: 14,
    color: 'white',
    opacity: 0.8,
    marginTop: 4,
  },
  editButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginTop: 4,
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  disabledInput: {
    backgroundColor: '#F9F9F9',
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 8,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  goalText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  addGoalContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  goalInput: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  addGoalButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addGoalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  dataButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  dataButtonText: {
    fontSize: 16,
    color: '#333',
  },
  dataManagement: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  dataManagementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  dataManagementText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  deleteButton: {
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  aboutCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  aboutContact: {
    fontSize: 14,
    color: '#2196F3',
  },
});