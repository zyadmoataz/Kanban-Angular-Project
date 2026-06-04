import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';


// WHAT HAPPENS WITHOUT IT: The app will crash if it tries to use things like Routers or APIs because they aren't globally provided.

export const appConfig: ApplicationConfig = {

  // WHY IT'S HERE: provideBrowserGlobalErrorListeners ensures that if an uncaught JS error happens,
  // Angular catches it and logs it properly instead of failing silently.
  // WHAT HAPPENS WITHOUT IT: Silent frontend crashes.
  providers: [provideBrowserGlobalErrorListeners()],
};
