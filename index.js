import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent вызывает AppRegistry.registerComponent('main', () => App);
// Это также гарантирует, что вы используете тот же корневой компонент на всех платформах
registerRootComponent(App);