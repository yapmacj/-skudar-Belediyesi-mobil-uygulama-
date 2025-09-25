import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Modal, Image } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import * as Device from 'expo-device';
import * as Clipboard from 'expo-clipboard';

const data = [
  { id: '1', name: 'Ahmet Yılmaz', department: 'Müdürlük', role: 'Yazılım Geliştirici', internalPhone: '123', mobilePhone: '456789123' },
  { id: '2', name: 'Mehmet Kara', department: 'Satış', role: 'Satış Müdürü', internalPhone: '456', mobilePhone: '456789123' },
  { id: '3', name: 'Ayşe Demir', department: 'Finance', role: 'Designer', internalPhone: '789', mobilePhone: '456789123' },
  { id: '4', name: 'Murat Yılmaz', department: 'Müdürlük', role: 'Yazılım Geliştirici', internalPhone: '123', mobilePhone: '456789123' },
  { id: '5', name: 'Yasin Kara', department: 'Satış', role: 'Satış Müdürü', internalPhone: '456', mobilePhone: '456789123' },
  { id: '6', name: 'Yunus Demir', department: 'Finance', role: 'Designer', internalPhone: '789', mobilePhone: '456789123' },
  { id: '7', name: 'Yusuf Yılmaz', department: 'Müdürlük', role: 'Yazılım Geliştirici', internalPhone: '123', mobilePhone: '456789123' },
  { id: '8', name: 'Özlem Kara', department: 'Satış', role: 'Satış Müdürü', internalPhone: '456', mobilePhone: '456789123' },
  { id: '9', name: 'Zafer Demir', department: 'Finance', role: 'Designer', internalPhone: '789', mobilePhone: '456789123' },
];

export let resetData;

export default function HomeScreen({ navigation }) {
  const [filteredData, setFilteredData] = useState(data);
  const [guid, setGuid] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [shouldReset, setShouldReset] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const fetchDeviceId = async () => {
      const deviceId = Device.osInternalBuildId || 'default-device-id';
      setGuid(deviceId);
    };
    fetchDeviceId();
  }, []);

  const handleGenerateGuid = () => {
    setModalVisible(true);
  };

  const handleCopyGuid = async () => {
    if (guid) {
      await Clipboard.setStringAsync(guid);
      Alert.alert('Başarılı', 'GUID panoya kopyalandı.');
    } else {
      Alert.alert('Hata', 'GUID alınamadı.');
    }
  };
  resetData = () => {
    setFilteredData(data);
  };
  
  const handleRefresh = () => {
    setFilteredData(data); // Veri listesini sıfırlamak için
    Alert.alert('Yenilendi', 'Anasayfa yenilendi.');
  };

  const applyFilter = (filters) => {
    if (!filters.name && (!filters.department || filters.department.length === 0) && (!filters.role || filters.role.length === 0)) {
      setFilteredData(data);
    } else {
      const filtered = data.filter(item => {
        const departmentMatch = filters.department && filters.department.length > 0 
          ? filters.department.some(dep => dep && typeof dep === 'string' && item.department.toLowerCase().includes(dep.toLowerCase()))
          : true;

        const roleMatch = filters.role && filters.role.length > 0 
          ? filters.role.some(role => role && typeof role === 'string' && item.role.toLowerCase().includes(role.toLowerCase()))
          : true;

        return (
          (filters.name === '' || (filters.name && item.name.toLowerCase().includes(filters.name.toLowerCase()))) &&
          departmentMatch &&
          roleMatch
        );
      });
      setFilteredData(filtered);
    }
  };

  const handleProfileNavigation = (user) => {
    navigation.navigate('Profile', { user });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => handleProfileNavigation(item)}
      style={styles.listItem}
    >
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.department}>Müdürlük: {item.department}</Text>
      <Text style={styles.role}>Görev: {item.role}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity 
          style={styles.refreshButton} 
          onPress={handleRefresh}
        >
          <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/61/61449.png' }} 
            style={styles.refreshImage} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.guidButtonHeader} 
          onPress={handleGenerateGuid}
        >
          <Text style={styles.guidButtonText}>GUID Al</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
  style={styles.filterButton} 
  onPress={() => navigation.navigate('Filter', { applyFilter, data: filteredData })}
>
  <Text style={styles.filterButtonText}>Filtrele</Text>
</TouchableOpacity>

      
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>Cihazın GUID'si:</Text>
            <Text style={styles.modalText}>{guid}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyGuid}>
              <Image
                style={styles.copyImage}
                source={{ uri: 'https://cdn-icons-png.flaticon.com/512/60/60990.png' }} 
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(!modalVisible)}
            >
              <Text style={styles.textStyle}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f4f8',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  refreshButton: {
    padding: 10,
    marginRight: 10,
  },
  refreshImage: {
    width: 24,
    height: 24,
  },
  guidButtonHeader: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  guidButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  filterButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  filterButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  copyButton: {
    backgroundColor: '#34C759',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  copyImage: {
    width: 24,
    height: 24,
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 18,
  },
  closeButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    marginTop: 15,
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  listItem: {
    padding: 15,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  department: {
    fontSize: 14,
    color: '#555',
  },
  role: {
    fontSize: 14,
    color: '#555',
  },
});
