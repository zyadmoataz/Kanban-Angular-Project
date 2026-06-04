// WHY IT'S HERE: This is the engine that actually takes your Angular code and mounts it to the browser.
// WHAT HAPPENS WITHOUT IT: The app will never start. The screen will be completely blank.
import { bootstrapApplication } from '@angular/platform-browser';

// REACT EQUIVALENT: Creating a global Context Provider or Redux Store configuration.
// WHY IT'S HERE: This file holds all global settings (like Routers or HTTP Clients) that the entire app needs.
// WHAT HAPPENS WITHOUT IT: The app won't know how to handle routing or API calls.
import { appConfig } from './app/app.config';

// WHY IT'S HERE: This is the absolute root component of your application. Everything else lives inside this.
import { App } from './app/app';
// WHY IT'S HERE: It binds the `App` component to the <app-root> tag inside `index.html`.
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
