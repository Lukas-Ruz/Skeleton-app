import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';

import { defineCustomElements as defineCustomElementsJeep } from 'jeep-sqlite/loader';
defineCustomElementsJeep(window);

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
