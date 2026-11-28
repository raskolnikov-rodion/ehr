import '@angular/compiler';
import '@analogjs/vitest-angular/setup-zone';

import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { getTestBed } from '@angular/core/testing';
import { expect } from 'vitest';
import type {} from 'vitest-axe/extend-expect';
import * as axeMatchers from 'vitest-axe/matchers';

getTestBed().initTestEnvironment(
  BrowserTestingModule,
  platformBrowserTesting(),
);

expect.extend(axeMatchers);
