import {AppRegistry} from 'react-native';
import App from './App'; // Make sure this is 'App' or './App' depending on your structure
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
