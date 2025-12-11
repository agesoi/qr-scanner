import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  FlatList,
  Linking,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { styles, colors, storage, getIconByType, formatDate } from './Styles';

// ====== ДОМАШНИЙ ЭКРАН ======
export function HomeScreen({ navigation }) {
  const [recentScans, setRecentScans] = useState([]);

  useEffect(() => {
    loadRecentScans();
  }, []);

  const loadRecentScans = async () => {
    const history = await storage.getHistory();
    setRecentScans(history.slice(0, 3));
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Очистить историю',
      'Вы уверены, что хотите удалить всю историю?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Очистить',
          style: 'destructive',
          onPress: async () => {
            await storage.clearHistory();
            setRecentScans([]);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.content, { paddingTop: 40 }]}>
          <Text style={styles.title}>QR Сканер</Text>
          <Text style={styles.subtitle}>
            Сканируйте QR-коды мгновенно{'\n'}
            Стильный интерфейс со шрифтом Phorssa
          </Text>

          <TouchableOpacity
            style={[styles.button, { marginTop: 20 }]}
            onPress={() => navigation.navigate('Scan')}
            activeOpacity={0.8}
          >
            <Ionicons name="scan" size={24} color={colors.white} style={{ marginRight: 10 }} />
            <Text style={styles.buttonText}>Начать сканирование</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => navigation.navigate('History')}
            activeOpacity={0.8}
          >
            <Ionicons name="time" size={24} color={colors.primary} style={{ marginRight: 10 }} />
            <Text style={[styles.buttonText, styles.buttonTextSecondary]}>История</Text>
          </TouchableOpacity>

          {recentScans.length > 0 && (
            <View style={{ marginTop: 40 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                <Text style={[styles.subtitle, { fontSize: 20, marginBottom: 0, textAlign: 'left' }]}>
                  Недавние сканирования
                </Text>
                <TouchableOpacity onPress={handleClearHistory}>
                  <Text style={{ color: colors.error, fontFamily: 'Phorssa' }}>Очистить</Text>
                </TouchableOpacity>
              </View>

              {recentScans.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.historyItem}
                  onPress={() => Alert.alert('Содержимое', item.data)}
                  activeOpacity={0.7}
                >
                  <View style={styles.qrIcon}>
                    <Ionicons name={getIconByType(item.type)} size={24} color={colors.primary} />
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyText} numberOfLines={1}>
                      {item.data.length > 40 ? item.data.substring(0, 40) + '...' : item.data}
                    </Text>
                    <Text style={styles.historyDate}>
                      {new Date(item.timestamp).toLocaleDateString('ru-RU')}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.gray} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ====== ЭКРАН СКАНИРОВАНИЯ ======
export function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, []);

  if (!permission) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="camera-off" size={64} color={colors.gray} style={{ marginBottom: 20 }} />
        <Text style={[styles.title, { fontSize: 24 }]}>Нет доступа к камере</Text>
        <Text style={[styles.subtitle, { marginBottom: 30 }]}>
          Для сканирования QR-кодов необходим доступ к камере
        </Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Разрешить доступ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned) return;

    setScanned(true);
    const savedItem = await storage.saveQRCode(data);

    Alert.alert(
      'QR-код распознан!',
      data,
      [
        {
          text: 'Закрыть',
          style: 'cancel',
          onPress: () => {
            setScanned(false);
          },
        },
        {
          text: 'Открыть',
          onPress: () => {
            if (data.startsWith('http://') || data.startsWith('https://')) {
              Linking.openURL(data).catch(err =>
                Alert.alert('Ошибка', 'Не удалось открыть ссылку')
              );
            } else if (data.startsWith('tel:')) {
              Linking.openURL(data);
            } else if (data.startsWith('mailto:')) {
              Linking.openURL(data);
            } else {
              Alert.alert('Содержимое QR-кода', data);
            }
            setScanned(false);
          },
        },
        {
          text: 'Сканировать снова',
          onPress: () => {
            setScanned(false);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.scannerContainer}>
        <CameraView
          style={{ flex: 1 }}
          facing={CameraType.back}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          enableTorch={torch}
        >
          <View style={styles.scannerOverlay}>
            <View style={styles.scannerFrame}>
              <View style={[styles.scannerCorner, styles.topLeft]} />
              <View style={[styles.scannerCorner, styles.topRight]} />
              <View style={[styles.scannerCorner, styles.bottomLeft]} />
              <View style={[styles.scannerCorner, styles.bottomRight]} />
            </View>

            <View style={{ position: 'absolute', top: 100, alignItems: 'center' }}>
              <Text style={{
                color: colors.white,
                fontFamily: 'Phorssa',
                fontSize: 18,
                textAlign: 'center',
                paddingHorizontal: 40,
              }}>
                Наведите камеру на QR-код
              </Text>
            </View>

            <View style={{
              position: 'absolute',
              bottom: 40,
              flexDirection: 'row',
              justifyContent: 'space-around',
              width: '80%',
            }}>
              <TouchableOpacity
                style={{
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={() => setTorch(!torch)}
              >
                <Ionicons name={torch ? 'flash' : 'flash-off'} size={30} color={colors.white} />
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: colors.primary,
                  width: 70,
                  height: 70,
                  borderRadius: 35,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 4,
                  borderColor: colors.white,
                }}
                onPress={() => {
                  setScanned(false);
                }}
              >
                <Ionicons name="scan" size={35} color={colors.white} />
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="close" size={30} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      </View>
    </SafeAreaView>
  );
}

// ====== ЭКРАН ИСТОРИИ ======
export function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setRefreshing(true);
    const data = await storage.getHistory();
    setHistory(data);
    setRefreshing(false);
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Очистить историю',
      'Вы уверены, что хотите удалить всю историю?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Очистить',
          style: 'destructive',
          onPress: async () => {
            await storage.clearHistory();
            loadHistory();
          },
        },
      ]
    );
  };

  const handleDeleteItem = (id) => {
    Alert.alert(
      'Удалить запись',
      'Вы уверены, что хотите удалить эту запись?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await storage.removeFromHistory(id);
            loadHistory();
          },
        },
      ]
    );
  };

  const renderHistoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => Alert.alert('Содержимое QR-кода', item.data)}
      activeOpacity={0.7}
    >
      <View style={styles.qrIcon}>
        <Ionicons name={getIconByType(item.type)} size={24} color={colors.primary} />
      </View>
      <View style={styles.historyContent}>
        <Text style={styles.historyText} numberOfLines={2}>
          {item.data}
        </Text>
        <Text style={styles.historyDate}>
          {formatDate(item.timestamp)}
        </Text>
      </View>
      <TouchableOpacity onPress={() => handleDeleteItem(item.id)} style={{ padding: 5 }}>
        <Ionicons name="trash-outline" size={20} color={colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={history}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.content, { paddingTop: 20 }]}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={loadHistory}
        ListEmptyComponent={
          <View style={[styles.centerContent, { paddingTop: 100 }]}>
            <Ionicons name="time-outline" size={80} color={colors.gray} />
            <Text style={[styles.subtitle, { marginTop: 20 }]}>
              История сканирований пуста{'\n'}
              Отсканируйте свой первый QR-код!
            </Text>
            <TouchableOpacity
              style={[styles.button, { marginTop: 30 }]}
              onPress={() => navigation.navigate('Scan')}
            >
              <Text style={styles.buttonText}>Сканировать QR-код</Text>
            </TouchableOpacity>
          </View>
        }
        ListHeaderComponent={
          history.length > 0 && (
            <View style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.title, { fontSize: 28, marginBottom: 5 }]}>История</Text>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={handleClearHistory}>
                  <Ionicons name="trash" size={20} color={colors.error} style={{ marginRight: 5 }} />
                  <Text style={{ color: colors.error, fontFamily: 'Phorssa' }}>Очистить все</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.subtitle, { textAlign: 'left', marginBottom: 0 }]}>
                Всего записей: {history.length}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}