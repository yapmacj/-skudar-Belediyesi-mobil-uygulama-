import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, FlatList, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScrollView } from 'react-native';

export default function FilterScreen({ navigation, route }) {
  const { applyFilter, data } = route.params;

  const [name, setName] = useState('');
  const [departmentValue, setDepartmentValue] = useState([]);
  const [departmentItems, setDepartmentItems] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);

  const [roleValue, setRoleValue] = useState([]);
  const [roleItems, setRoleItems] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);

  const [departmentSearch, setDepartmentSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');

  const [departmentDropdownVisible, setDepartmentDropdownVisible] = useState(false);
  const [roleDropdownVisible, setRoleDropdownVisible] = useState(false);

  useEffect(() => {
    const departments = require('../assets/Birim.json');
    const roles = require('../assets/Görev.json');

    setDepartmentItems(departments.departments);
    setRoleItems(roles.roles);
  }, []);

  useEffect(() => {
    setFilteredDepartments(
      departmentSearch === ''
        ? departmentItems
        : departmentItems.filter(item =>
            item.label.toLowerCase().includes(departmentSearch.toLowerCase())
          )
    );
  }, [departmentSearch, departmentItems]);

  useEffect(() => {
    setFilteredRoles(
      roleSearch === ''
        ? roleItems
        : roleItems.filter(item =>
            item.label.toLowerCase().includes(roleSearch.toLowerCase()))
    );
  }, [roleSearch, roleItems]);

  const handleApplyFilter = () => {
    if (!name.trim() && departmentValue.length === 0 && roleValue.length === 0) {
      Alert.alert('Uyarı', 'Lütfen en az bir filtreleme kriteri girin.');
      return;
    }

    if (!data || !Array.isArray(data)) {
      Alert.alert('Hata', 'Kullanıcı verisi yüklenemedi.');
      return;
    }

    const filters = {
      name: name.trim(),
      department: departmentValue.length > 0 ? departmentValue : undefined,
      role: roleValue.length > 0 ? roleValue : undefined,
    };

    const filtered = data.filter(item => {
      const departmentMatch = filters.department
        ? filters.department.some(dep => item.department.toLowerCase().includes(dep.toLowerCase()))
        : true;

      const roleMatch = filters.role
        ? filters.role.some(role => item.role.toLowerCase().includes(role.toLowerCase()))
        : true;

      return (
        (!filters.name || item.name.toLowerCase().includes(filters.name.toLowerCase())) &&
        departmentMatch &&
        roleMatch
      );
    });

    if (filtered.length === 0) {
      Alert.alert(
        'Uyarı',
        'Bu kriterlere uygun kişi bulunamadı.',
        [{ text: 'Tamam', onPress: () => console.log('No results found') }]
      );
    } else {
      applyFilter(filters);
      navigation.goBack();
    }
  };

  const renderDropdownItem = ({ item, value, setValue }) => (
    <TouchableOpacity
      style={styles.dropdownItem}
      onPress={() => {
        if (value.includes(item.value)) {
          setValue(value.filter(val => val !== item.value));
        } else {
          setValue([...value, item.value]);
        }
      }}
    >
      <Text style={{ color: value.includes(item.value) ? '#007bff' : '#000' }}>
        {item.label}
      </Text>
      {value.includes(item.value) && (
        <MaterialIcons name="close" size={15} color="#FF0000" />
      )}
    </TouchableOpacity>
  );

  const renderSelectedFilter = (label, value, setValue) => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      contentContainerStyle={{ flexDirection: 'row', alignItems: 'center' }} 
      style={{ maxWidth: '100%' }}
    >
      {value.map(val => (
        <TouchableOpacity
          key={val}
          style={styles.selectedFilter}
          onPress={() => setValue(value.filter(v => v !== val))}
        >
          <Text style={styles.selectedFilterText}>
            {label.find(item => item.value === val)?.label}
          </Text>
          <MaterialIcons name="close" size={15} color="#FFF" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        setDepartmentDropdownVisible(false);
        setRoleDropdownVisible(false);
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : null}
        style={styles.container}
      >
        <View style={styles.filterContainer}>
          <TextInput
            style={[styles.input, { textAlign: 'left' }]} // Yazıyı sola hizalama
            placeholder="İsim"
            value={name}
            onChangeText={setName}
          />

          <TouchableOpacity
            style={styles.dropdownToggle}
            onPress={() => setDepartmentDropdownVisible(!departmentDropdownVisible)}
          >
            <View style={styles.input2}>
              {renderSelectedFilter(departmentItems, departmentValue, setDepartmentValue)}
              <TextInput
                style={{ flex: 100, paddingLeft: departmentValue.length ? 5 : 10, textAlign: 'left' }} // Yazıyı sola hizalama
                placeholder={departmentValue.length === 0 ? "Müdürlük Ara..." : ""}
                value={departmentSearch}
                onChangeText={setDepartmentSearch}
                onFocus={() => setDepartmentDropdownVisible(true)}
              />
              <MaterialIcons
                name={departmentDropdownVisible ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                size={24}
                color="black"
                style={styles.icon}
              />
            </View>
          </TouchableOpacity>

          {departmentDropdownVisible && (
            <FlatList
              data={filteredDepartments}
              renderItem={(props) => renderDropdownItem({ ...props, value: departmentValue, setValue: setDepartmentValue })}
              keyExtractor={(item) => item.value.toString()}
              style={styles.dropdownList}
            />
          )}

          <TouchableOpacity
            style={styles.dropdownToggle}
            onPress={() => setRoleDropdownVisible(!roleDropdownVisible)}
          >
            <View style={styles.input2}>
              {renderSelectedFilter(roleItems, roleValue, setRoleValue)}
              <TextInput
                style={{ flex: 100, paddingLeft: roleValue.length ? 5 : 10, textAlign: 'left' }} // Yazıyı sola hizalama
                placeholder={roleValue.length === 0 ? "Görev Ara..." : ""}
                value={roleSearch}
                onChangeText={setRoleSearch}
                onFocus={() => setRoleDropdownVisible(true)}
              />
              <MaterialIcons
                name={roleDropdownVisible ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                size={24}
                color="black"
                style={styles.icon}
              />
            </View>
          </TouchableOpacity>

          {roleDropdownVisible && (
            <FlatList
              data={filteredRoles}
              renderItem={(props) => renderDropdownItem({ ...props, value: roleValue, setValue: setRoleValue })}
              keyExtractor={(item) => item.value.toString()}
              style={styles.dropdownList}
            />
          )}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleApplyFilter}>
          <Text style={styles.buttonText}>Filtreyi Uygula</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  filterContainer: {
    flex: 1,
    justifyContent: 'flex-start', // Filtre kutularının aralarını açmak için
    paddingHorizontal: 20,
    top:'10%'
    
  },
  input: {
    minHeight: 46,
    borderColor: '#ccc',
    borderWidth: 1,
    paddingLeft: 10,
    fontSize: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10, // Kutu köşelerini yuvarlama
    backgroundColor: '#f9f9f9', // Arka plan rengi ekleme
    shadowColor: '#000', // Gölgeler ekleme
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    width: '100%', // Genişliği sabitliyoruz
    marginBottom: '12%',
  },
  input2: {
    minHeight: 46,
    borderColor: '#ccc',
    borderWidth: 1,
    paddingLeft: 10,
    fontSize: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10, // Kutu köşelerini yuvarlama
    backgroundColor: '#f9f9f9', // Arka plan rengi ekleme
    shadowColor: '#000', // Gölgeler ekleme
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    width: '100%', // Genişliği sabitliyoruz
    marginBottom: 100,
  },
  dropdownToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: -60,
    marginTop: 0,
  },
  dropdownList: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginTop: -40, // Açılan listenin biraz aşağıda başlaması için
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10, // Açılan listenin biraz aşağıda başlaması için

    
    zIndex: 1, // Diğer öğelerin üstünde kalmasını sağlamak için
  },
  dropdownItem: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  selectedFilter: {
    backgroundColor: '#007bff',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 5,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '90%',
  },
  selectedFilterText: {
    color: '#FFF',
    fontSize: 12,
    marginRight: 5,
    flexShrink: 1,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 10,
    alignItems: 'center',
    borderRadius: 5,
    alignSelf: 'center', // Ortada konumlanması için
    width: '90%', // Ekranda daha geniş bir şekilde görünmesi için
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
