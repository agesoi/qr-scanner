import { StyleSheet, Dimensions, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// ====== ЦВЕТА ======
export const colors = {
  primary: '#6C63FF',
  primaryDark: '#4A44C6',
  darkBlue: '#1A1A2E',
  darkerBlue: '#16213E',
  background: '#0F3460',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#E5E5E5',
  darkGray: '#6C757D',
  success: '#28A745',
  error: '#DC3545',
  warning: '#FFC107',
};

// ====== СТИЛИ ======
export const styles = StyleSheet.create({
  // Общие стили
  container: {
    flex: 1,
    backgroundColor: colors.darkBlue,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.darkBlue,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  // Тексты
  title: {
    fontFamily: 'Phorssa',
    fontSize: 36,
    color: colors.white,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Phorssa',
    fontSize: 18,
    color: colors.gray,
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 24,
  },

  // Кнопки
  button: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginVertical: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  buttonText: {
    fontFamily: 'Phorssa',
    fontSize: 18,
    color: colors.white,
    letterSpacing: 0.5,
  },
  buttonTextSecondary: {
    color: colors.primary,
  },

  // Сканер
  scannerContainer: {
    flex: 1,
    backgroundColor: colors.black,
  },
  scannerOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerFrame: {
    width: width * 0.7,
    height: width * 0.7,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 20,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  scannerCorner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: colors.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },

  // История
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkerBlue,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  qrIcon: {
    width: 50,
    height: 50,
    backgroundColor: colors.primary + '20',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  historyContent: {
    flex: 1,
  },
  historyText: {
    fontFamily: 'Phorssa',
    fontSize: 14,
    color: colors.white,
    marginBottom: 4,
  },
  historyDate: {
    fontFamily: 'Phorssa',
    fontSize: 12,
    color: colors.gray,
  },
});

// ====== ХРАНИЛИЩЕ ======
const HISTORY_KEY = '@qr_scanner_history';

export const storage = {
  async saveQRCode(data) {
    try {
      const history = await this.getHistory();
      const newItem = {
        id: Date.now().toString(),
        data: data,
        timestamp: new Date().toISOString(),
        type: this.detectType(data),
      };
      const updatedHistory = [newItem, ...history.slice(0, 49)];
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      return newItem;
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      return null;
    }
  },

  async getHistory() {
    try {
      const history = await AsyncStorage.getItem(HISTORY_KEY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Ошибка получения истории:', error);
      return [];
    }
  },

  async clearHistory() {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      return true;
    } catch (error) {
      console.error('Ошибка очистки:', error);
      return false;
    }
  },

  async removeFromHistory(id) {
    try {
      const history = await this.getHistory();
      const updatedHistory = history.filter(item => item.id !== id);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      return true;
    } catch (error) {
      console.error('Ошибка удаления:', error);
      return false;
    }
  },

  detectType(data) {
    if (data.startsWith('http://') || data.startsWith('https://')) return 'URL';
    if (data.startsWith('tel:')) return 'Телефон';
    if (data.startsWith('mailto:')) return 'Email';
    if (data.startsWith('WIFI:')) return 'Wi-Fi';
    if (data.startsWith('BEGIN:VCARD')) return 'Контакты';
    return 'Текст';
  }
};

// ====== УТИЛИТЫ ======
export function getIconByType(type) {
  switch (type) {
    case 'URL': return 'link';
    case 'Телефон': return 'call';
    case 'Email': return 'mail';
    case 'Wi-Fi': return 'wifi';
    case 'Контакты': return 'person';
    default: return 'text';
  }
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}