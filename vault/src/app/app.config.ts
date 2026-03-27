import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideHttpClient } from '@angular/common/http';
import { provideHashbrown } from '@hashbrownai/angular';
import { provideQueryClient, provideQueryClientOptions } from '@ngneat/query';
import { QueryClient } from '@tanstack/query-core';

import { routes } from './app.routes';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideCharts(withDefaultRegisterables()),
    provideHttpClient(),
    provideHashbrown({
      baseUrl: environment.aiChatBaseUrl + '/api/chat',
      emulateStructuredOutput: true,
    }),
    provideQueryClient(new QueryClient()),
    provideQueryClientOptions({
      defaultOptions: {
        queries: {
          staleTime: 2 * 60 * 1000,
          gcTime: 10 * 60 * 1000,
          retry: 1,
          refetchOnWindowFocus: true,
        },
      },
    }),
  ]
};
