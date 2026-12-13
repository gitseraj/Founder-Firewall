import React from 'react';import ReactDOM from 'react-dom/client';import {BrowserRouter} from 'react-router-dom';
import {DemoActorProvider} from './lib/demo-actor';import App from './App';import './styles.css';
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><DemoActorProvider><App/></DemoActorProvider></BrowserRouter></React.StrictMode>);
