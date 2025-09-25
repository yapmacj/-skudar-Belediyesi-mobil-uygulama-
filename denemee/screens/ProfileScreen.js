import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, Modal, TouchableOpacity, Linking } from 'react-native';
import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { resetData } from './HomeScreen'; // HomeScreen'deki resetData fonksiyonunu içe aktarın

export default function ProfileScreen({ navigation, route }) {
  const { user } = route.params;
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    return () => {
      resetData(); // ProfileScreen'den çıkıldığında resetData'yı çağır
    };
  }, []);

  const makeCall = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  const viewCV = async () => {
    try {
      const asset = Asset.fromModule(require('../assets/cvler/yunusemremetecv.pdf'));
      await asset.downloadAsync();

      const fileUri = `${FileSystem.documentDirectory}yunusemremetecv.pdf`;
      await FileSystem.copyAsync({
        from: asset.localUri,
        to: fileUri,
      });

      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'CV Görüntüle',
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      console.error('CV görüntülenirken bir hata oluştu:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => setModalVisible(true)}>
        <Image source={require('../assets/profil/foto.jpg')} style={styles.image} />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCloseButton}>
            <Text style={styles.modalCloseText}>Kapat</Text>
          </TouchableOpacity>
          <Image source={require('../assets/profil/foto.jpg')} style={styles.modalImage} />
        </View>
      </Modal>

      <View style={styles.infoContainer}>
        <Image source={require('../assets/icons/isim.png')} style={styles.icon} />
        <Text style={styles.text}>İsim: {user.name}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Image source={require('../assets/icons/birim.png')} style={styles.icon} />
        <Text style={styles.text}>Müdürlük: {user.department}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Image source={require('../assets/icons/gorev.png')} style={styles.icon} />
        <Text style={styles.text}>Görev: {user.role}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Image source={require('../assets/icons/dahili.png')} style={styles.icon} />
        <Text style={styles.text} onPress={() => makeCall(user.internalPhone)}>Dahili: {user.internalPhone}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Image source={require('../assets/icons/cep.png')} style={styles.icon} />
        <Text style={{ color: 'blue' }} onPress={() => makeCall(user.mobilePhone)}>Mobil: {user.mobilePhone}</Text>
      </View>

      <TouchableOpacity style={styles.cvButton} onPress={viewCV}>
        <Text style={styles.cvButtonText}>CV Görüntüle</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f0f4f8',
    marginTop: 0,
    
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderColor: '#000',
    borderWidth: 2,
    marginBottom: 70,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  modalImage: {
    width: '90%',  // Modal içinde esnek bir genişlik
    height: undefined,  // Yükseklik oranını korumak için undefined ayarlıyoruz
    aspectRatio: 1,  // Resmin en-boy oranını korur
    borderColor: '#000',
    borderWidth: 0,
    resizeMode: 'contain', // Resmin tamamını gösterecek şekilde ayarlar
    margin: 0,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoContainer: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginBottom: 10,
    backgroundColor: '#fff',
    flexDirection: 'row', 
    alignItems: 'center',
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  text: {
    fontSize: 18,
    color: '#333',
  },
  cvButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 70,
  },
  cvButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
